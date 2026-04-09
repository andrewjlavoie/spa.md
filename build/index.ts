import * as fs from 'node:fs';
import * as path from 'node:path';
import { scanVault, slugify } from './scanner.ts';
import { parseMarkdown } from './parser.ts';
import { buildSearchIndex } from './search-index.ts';
import type { BlockIdRegistry } from './plugins/remark-obsidian-block-ids.ts';
import type { VaultManifest, NoteData, GraphData } from './manifest.ts';

export async function buildVault(vaultDir: string, outputDir: string): Promise<void> {
  if (!fs.existsSync(vaultDir)) {
    throw new Error(`Vault directory not found: ${vaultDir}`);
  }

  console.log(`Scanning vault: ${vaultDir}`);
  const { files, assets, fileTree } = scanVault(vaultDir);
  console.log(`Found ${files.length} notes, ${assets.length} assets`);

  if (files.length === 0) {
    throw new Error(`No markdown files found in: ${vaultDir}`);
  }

  // Build name-to-slug resolution map (Obsidian shortest-path matching)
  const nameToSlugs = new Map<string, string[]>();
  for (const file of files) {
    const name = file.path.replace(/\.md$/i, '').split('/').pop()!.toLowerCase();
    if (!nameToSlugs.has(name)) nameToSlugs.set(name, []);
    nameToSlugs.get(name)!.push(file.slug);

    const fullName = file.path.replace(/\.md$/i, '').toLowerCase();
    if (!nameToSlugs.has(fullName)) nameToSlugs.set(fullName, []);
    nameToSlugs.get(fullName)!.push(file.slug);
  }

  const slugSet = new Set(files.map(f => f.slug));

  function resolveLink(target: string): { slug: string; exists: boolean } | null {
    const targetSlug = slugify(target + '.md');
    if (slugSet.has(targetSlug)) {
      return { slug: targetSlug, exists: true };
    }

    const normalizedTarget = target.toLowerCase().trim();
    const candidates = nameToSlugs.get(normalizedTarget);
    if (candidates && candidates.length > 0) {
      return { slug: candidates[0], exists: true };
    }

    for (const [name, slugs] of nameToSlugs) {
      if (name === normalizedTarget || name.endsWith('/' + normalizedTarget)) {
        return { slug: slugs[0], exists: true };
      }
    }

    return { slug: targetSlug, exists: false };
  }

  function resolveEmbed(target: string): { type: 'note' | 'image'; html?: string; src?: string; alt?: string } | null {
    const imageExts = /\.(png|jpg|jpeg|gif|svg|webp)$/i;
    if (imageExts.test(target)) {
      return { type: 'image', src: `./vault-assets/${target}`, alt: target };
    }

    const hashIdx = target.indexOf('#');
    const noteName = hashIdx !== -1 ? target.slice(0, hashIdx).trim() : target.trim();

    const resolved = resolveLink(noteName);
    if (!resolved?.exists) return null;

    return {
      type: 'note',
      html: `<p><em>Embedded content from: ${noteName}</em></p>`,
    };
  }

  const blockIdRegistry: BlockIdRegistry = {};
  const notes: Record<string, NoteData> = {};

  for (const file of files) {
    const result = await parseMarkdown(file.content, file.path, {
      resolveLink,
      resolveEmbed,
      blockIdRegistry,
      noteSlug: file.slug,
    });

    notes[file.slug] = {
      slug: file.slug,
      title: result.title,
      path: file.path,
      html: result.html,
      frontmatter: result.frontmatter,
      tags: result.tags,
      headings: result.headings,
      blockIds: blockIdRegistry[file.slug] ? [...blockIdRegistry[file.slug]] : [],
      outlinks: result.outlinks,
      backlinks: [],
      wordCount: result.wordCount,
      readingTime: result.readingTime,
    };
  }

  // Compute backlinks
  for (const note of Object.values(notes)) {
    for (const targetSlug of note.outlinks) {
      const targetNote = notes[targetSlug];
      if (targetNote && !targetNote.backlinks.includes(note.slug)) {
        targetNote.backlinks.push(note.slug);
      }
    }
  }

  // Build tag index
  const tags: Record<string, string[]> = {};
  for (const note of Object.values(notes)) {
    for (const tag of note.tags) {
      if (!tags[tag]) tags[tag] = [];
      tags[tag].push(note.slug);
    }
  }

  // Build graph data
  const graph: GraphData = {
    nodes: Object.values(notes).map(note => ({
      id: note.slug,
      label: note.title,
      group: note.path.includes('/') ? note.path.split('/')[0] : undefined,
      linkCount: note.outlinks.length + note.backlinks.length,
    })),
    edges: Object.values(notes).flatMap(note =>
      note.outlinks.map(target => ({
        source: note.slug,
        target,
      }))
    ),
  };

  const manifest: VaultManifest = {
    generatedAt: new Date().toISOString(),
    notes,
    fileTree,
    graph,
    tags,
    searchIndex: buildSearchIndex(notes),
  };

  // Ensure output directory exists
  fs.mkdirSync(outputDir, { recursive: true });

  // Copy assets
  if (assets.length > 0) {
    const assetsDir = path.join(outputDir, 'vault-assets');
    fs.mkdirSync(assetsDir, { recursive: true });
    for (const asset of assets) {
      const dest = path.join(assetsDir, asset.path);
      const resolvedDest = path.resolve(dest);
      if (!resolvedDest.startsWith(path.resolve(assetsDir) + path.sep)) {
        console.warn(`Skipping asset with suspicious path: ${asset.path}`);
        continue;
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(asset.absolutePath, dest);
    }
    console.log(`Copied ${assets.length} assets`);
  }

  // Write manifest
  const manifestPath = path.join(outputDir, 'vault-manifest.json');
  const manifestJson = JSON.stringify(manifest);
  fs.writeFileSync(manifestPath, manifestJson);
  const size = (manifestJson.length / 1024).toFixed(1);
  console.log(`Wrote manifest (${size} KB) — ${Object.keys(notes).length} notes, ${Object.keys(tags).length} tags, ${graph.edges.length} links`);
}

// Run directly when executed as a script (not imported by CLI)
const isDirectRun = process.argv[1]?.includes('build/index') || process.argv[1]?.includes('build:vault');
if (isDirectRun) {
  const defaultVault = path.resolve(import.meta.dirname, '..', 'vault');
  const defaultOutput = path.resolve(import.meta.dirname, '..', 'public');
  const vaultDir = process.env.VAULT_PATH || defaultVault;

  buildVault(path.resolve(vaultDir), defaultOutput).catch(err => {
    console.error('Build failed:', err);
    process.exit(1);
  });
}
