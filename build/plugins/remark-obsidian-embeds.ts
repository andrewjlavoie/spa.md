/**
 * Remark plugin to handle Obsidian ![[embeds]] (transclusion).
 *
 * Supports:
 * - ![[Note Name]] — embed full note
 * - ![[Note Name#Heading]] — embed heading section
 * - ![[Note Name^block-id]] — embed specific block
 * - ![[image.png]] — embed image
 */
import type { Plugin } from 'unified';
import type { Root, Text, PhrasingContent } from 'mdast';
import { visit } from 'unist-util-visit';

const IMAGE_EXTS = /\.(png|jpg|jpeg|gif|svg|webp)$/i;
const EMBED_REGEX = /!\[\[([^\]]+?)\]\]/g;

export type EmbedResolver = (target: string) => {
  type: 'note' | 'image';
  html?: string;
  src?: string;
  alt?: string;
} | null;

interface Options {
  resolveEmbed: EmbedResolver;
}

const remarkObsidianEmbeds: Plugin<[Options], Root> = (options) => {
  const { resolveEmbed } = options;

  return (tree: Root) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined) return;

      const text = (node as Text).value;
      if (!text.includes('![[')) return;

      const children: PhrasingContent[] = [];
      let lastIndex = 0;

      for (const match of text.matchAll(EMBED_REGEX)) {
        const fullMatch = match[0];
        const inner = match[1].trim();
        const matchStart = match.index!;

        if (matchStart > lastIndex) {
          children.push({ type: 'text', value: text.slice(lastIndex, matchStart) });
        }

        if (IMAGE_EXTS.test(inner)) {
          // Image embed
          const resolved = resolveEmbed(inner);
          if (resolved && resolved.type === 'image') {
            children.push({
              type: 'image',
              url: resolved.src || `./vault-assets/${inner}`,
              alt: resolved.alt || inner,
            });
          } else {
            children.push({
              type: 'image',
              url: `./vault-assets/${inner}`,
              alt: inner,
            });
          }
        } else {
          // Note embed — resolve to inline HTML
          const resolved = resolveEmbed(inner);
          if (resolved && resolved.type === 'note' && resolved.html) {
            children.push({
              type: 'html',
              value: `<div class="transclusion"><div class="transclusion-header">${escapeHtml(inner)}</div>${resolved.html}</div>`,
            } as unknown as PhrasingContent);
          } else {
            // Unresolved embed
            children.push({
              type: 'html',
              value: `<div class="transclusion transclusion-broken">Could not embed: ${escapeHtml(inner)}</div>`,
            } as unknown as PhrasingContent);
          }
        }

        lastIndex = matchStart + fullMatch.length;
      }

      if (lastIndex < text.length) {
        children.push({ type: 'text', value: text.slice(lastIndex) });
      }

      if (children.length > 0) {
        parent.children.splice(index, 1, ...children);
      }
    });
  };
};

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default remarkObsidianEmbeds;
