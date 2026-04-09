import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeShiki from '@shikijs/rehype';
import rehypeStringify from 'rehype-stringify';
import { parse as parseYaml } from 'yaml';
import remarkObsidianComments from './plugins/remark-obsidian-comments.ts';
import remarkObsidianBlockIds from './plugins/remark-obsidian-block-ids.ts';
import remarkObsidianHighlights from './plugins/remark-obsidian-highlights.ts';
import remarkObsidianCallouts from './plugins/remark-obsidian-callouts.ts';
import remarkObsidianWikilinks from './plugins/remark-obsidian-wikilinks.ts';
import remarkObsidianEmbeds from './plugins/remark-obsidian-embeds.ts';
import type { BlockIdRegistry } from './plugins/remark-obsidian-block-ids.ts';
import type { LinkResolver } from './plugins/remark-obsidian-wikilinks.ts';
import type { EmbedResolver } from './plugins/remark-obsidian-embeds.ts';
import type { Heading } from './manifest.ts';

export interface ParseResult {
  html: string;
  title: string;
  headings: Heading[];
  frontmatter: Record<string, unknown>;
  tags: string[];
  outlinks: string[];
  wordCount: number;
  readingTime: number;
}

export interface ParserOptions {
  resolveLink: LinkResolver;
  resolveEmbed: EmbedResolver;
  blockIdRegistry: BlockIdRegistry;
  noteSlug: string;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function extractTitle(content: string, filePath: string, frontmatter: Record<string, unknown>): string {
  if (frontmatter.title && typeof frontmatter.title === 'string') {
    return frontmatter.title;
  }
  const h1Match = content.match(/^#\s+(.+)$/m);
  if (h1Match) return h1Match[1].trim();
  const parts = filePath.split('/');
  return parts[parts.length - 1].replace(/\.md$/i, '');
}

function extractHeadings(content: string): Heading[] {
  const headings: Heading[] = [];
  const lines = content.split('\n');
  let inCodeBlock = false;
  let inFrontmatter = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && line === '---') { inFrontmatter = true; continue; }
    if (inFrontmatter) { if (line === '---') inFrontmatter = false; continue; }
    if (line.startsWith('```')) { inCodeBlock = !inCodeBlock; continue; }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{1,6})\s+(.+)$/);
    if (match) {
      headings.push({ depth: match[1].length, text: match[2].trim(), id: slugifyHeading(match[2].trim()) });
    }
  }
  return headings;
}

function extractFrontmatter(content: string): { frontmatter: Record<string, unknown>; body: string } {
  const match = content.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { frontmatter: {}, body: content };
  try {
    const fm = parseYaml(match[1]);
    return { frontmatter: fm && typeof fm === 'object' ? fm : {}, body: content.slice(match[0].length) };
  } catch {
    return { frontmatter: {}, body: content };
  }
}

function extractTags(content: string, frontmatter: Record<string, unknown>): string[] {
  const tags = new Set<string>();
  if (Array.isArray(frontmatter.tags)) {
    for (const t of frontmatter.tags) { if (typeof t === 'string') tags.add(t); }
  } else if (typeof frontmatter.tags === 'string') {
    tags.add(frontmatter.tags);
  }
  const tagRegex = /(?:^|\s)#([\w][\w/\-]*)/g;
  let m;
  while ((m = tagRegex.exec(content)) !== null) tags.add(m[1]);
  return [...tags];
}

function extractOutlinks(content: string): string[] {
  const links: string[] = [];
  // Match [[target]] and [[target|display]] but not ![[embeds]]
  const regex = /(?<!!)\[\[([^\]|#]+?)(?:[#|][^\]]*?)?\]\]/g;
  let m;
  while ((m = regex.exec(content)) !== null) {
    links.push(m[1].trim());
  }
  return [...new Set(links)];
}

function countWords(content: string): number {
  const plain = content
    .replace(/^---[\s\S]*?---/m, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/%%[\s\S]*?%%/g, '')
    .replace(/[#*_~`>\[\]()!|]/g, '')
    .trim();
  return plain.split(/\s+/).filter(Boolean).length;
}

export function createProcessor(options: ParserOptions) {
  return unified()
    .use(remarkParse)
    .use(remarkFrontmatter, ['yaml'])
    .use(remarkObsidianComments)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkObsidianBlockIds, {
      registry: options.blockIdRegistry,
      noteSlug: options.noteSlug,
    })
    .use(remarkObsidianHighlights)
    .use(remarkObsidianCallouts)
    .use(remarkObsidianWikilinks, { resolveLink: options.resolveLink })
    .use(remarkObsidianEmbeds, { resolveEmbed: options.resolveEmbed })
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeKatex)
    .use(rehypeShiki, {
      theme: 'github-dark',
      fallbackLanguage: 'text',
    })
    .use(rehypeStringify, { allowDangerousHtml: true });
}

export async function parseMarkdown(content: string, filePath: string, options: ParserOptions): Promise<ParseResult> {
  const { frontmatter, body } = extractFrontmatter(content);
  const processor = createProcessor(options);
  const result = await processor.process(content);
  const html = String(result);
  const title = extractTitle(body, filePath, frontmatter);
  const headings = extractHeadings(content);
  const tags = extractTags(body, frontmatter);
  const rawOutlinks = extractOutlinks(body);
  const wordCount = countWords(content);
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  // Resolve outlink names to slugs
  const outlinks: string[] = [];
  for (const linkTarget of rawOutlinks) {
    const resolved = options.resolveLink(linkTarget);
    if (resolved?.exists) {
      outlinks.push(resolved.slug);
    }
  }

  return { html, title, headings, frontmatter, tags, outlinks, wordCount, readingTime };
}
