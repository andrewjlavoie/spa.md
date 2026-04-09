import * as fs from 'node:fs';
import * as path from 'node:path';
import type { FileTreeNode } from './manifest.ts';

export interface ScannedFile {
  path: string;       // relative to vault root, e.g. "Syntax Examples/Wikilinks Demo.md"
  content: string;    // raw file content
  slug: string;       // URL-safe: "syntax-examples/wikilinks-demo"
}

export interface ScannedAsset {
  path: string;       // relative to vault root
  absolutePath: string;
}

export interface ScanResult {
  files: ScannedFile[];
  assets: ScannedAsset[];
  fileTree: FileTreeNode[];
}

const MARKDOWN_EXT = /\.md$/i;
const ASSET_EXTS = /\.(png|jpg|jpeg|gif|svg|webp|pdf|mp3|mp4|wav|ogg)$/i;
const IGNORED_DIRS = new Set(['.obsidian', '.trash', '.git', 'node_modules']);

export function slugify(filePath: string): string {
  return filePath
    .replace(/\.md$/i, '')
    .split('/')
    .map(part =>
      part
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
    )
    .join('/');
}

export function scanVault(vaultDir: string): ScanResult {
  const files: ScannedFile[] = [];
  const assets: ScannedAsset[] = [];
  const fileTree: FileTreeNode[] = [];

  function walk(dir: string, relativePath: string, treeNodes: FileTreeNode[]): void {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => {
        // Folders first, then alphabetical
        if (a.isDirectory() && !b.isDirectory()) return -1;
        if (!a.isDirectory() && b.isDirectory()) return 1;
        return a.name.localeCompare(b.name);
      });

    for (const entry of entries) {
      if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;

      const fullPath = path.join(dir, entry.name);
      const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        const node: FileTreeNode = { name: entry.name, type: 'folder', children: [] };
        treeNodes.push(node);
        walk(fullPath, relPath, node.children!);
      } else if (MARKDOWN_EXT.test(entry.name)) {
        const content = fs.readFileSync(fullPath, 'utf-8');
        const slug = slugify(relPath);
        files.push({ path: relPath, content, slug });
        treeNodes.push({ name: entry.name.replace(/\.md$/i, ''), type: 'file', slug });
      } else if (ASSET_EXTS.test(entry.name)) {
        assets.push({ path: relPath, absolutePath: fullPath });
      }
    }
  }

  walk(vaultDir, '', fileTree);
  return { files, assets, fileTree };
}
