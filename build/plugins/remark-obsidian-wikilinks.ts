/**
 * Remark plugin to parse Obsidian [[wikilinks]] and convert them to HTML links.
 *
 * Supports:
 * - [[Page Name]]
 * - [[Page Name|Display Text]]
 * - [[Page Name#Heading]]
 * - [[Page Name#^block-id]]
 */
import type { Plugin } from 'unified';
import type { Root, Text, PhrasingContent } from 'mdast';
import { visit } from 'unist-util-visit';

export type LinkResolver = (target: string) => { slug: string; exists: boolean } | null;

interface Options {
  resolveLink: LinkResolver;
}

// Match [[...]] but not ![[...]] (embeds handled separately)
const WIKILINK_REGEX = /(?<!!)\[\[([^\]]+?)\]\]/g;

function parseWikilink(raw: string): { target: string; fragment: string; display: string } {
  // Split on | for display text
  const pipeIdx = raw.indexOf('|');
  let ref: string;
  let display: string;
  if (pipeIdx !== -1) {
    ref = raw.slice(0, pipeIdx).trim();
    display = raw.slice(pipeIdx + 1).trim();
  } else {
    ref = raw.trim();
    display = ref;
  }

  // Split on # for heading/block fragment
  const hashIdx = ref.indexOf('#');
  let target: string;
  let fragment = '';
  if (hashIdx !== -1) {
    target = ref.slice(0, hashIdx).trim();
    fragment = ref.slice(hashIdx + 1).trim();
    // If display wasn't customized, show just the target name (or fragment if target is empty)
    if (pipeIdx === -1) {
      display = target || fragment;
    }
  } else {
    target = ref;
  }

  return { target, fragment, display };
}

const remarkObsidianWikilinks: Plugin<[Options], Root> = (options) => {
  const { resolveLink } = options;

  return (tree: Root) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined) return;

      const text = (node as Text).value;
      if (!text.includes('[[')) return;

      const children: PhrasingContent[] = [];
      let lastIndex = 0;

      for (const match of text.matchAll(WIKILINK_REGEX)) {
        const fullMatch = match[0];
        const inner = match[1];
        const matchStart = match.index!;

        // Add text before the match
        if (matchStart > lastIndex) {
          children.push({ type: 'text', value: text.slice(lastIndex, matchStart) });
        }

        const { target, fragment, display } = parseWikilink(inner);
        const resolved = target ? resolveLink(target) : null;

        let href: string;
        let className: string;

        if (resolved) {
          href = `#/note/${resolved.slug}`;
          if (fragment) {
            // Slugify the heading fragment
            const fragSlug = fragment.startsWith('^')
              ? fragment.slice(1)
              : fragment.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
            href += `#${fragSlug}`;
          }
          className = resolved.exists ? 'wikilink' : 'wikilink wikilink-broken';
        } else if (!target && fragment) {
          // Same-note heading/block reference
          const fragSlug = fragment.startsWith('^')
            ? fragment.slice(1)
            : fragment.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
          href = `#${fragSlug}`;
          className = 'wikilink';
        } else {
          href = '#';
          className = 'wikilink wikilink-broken';
        }

        children.push({
          type: 'link',
          url: href,
          data: { hProperties: { className } },
          children: [{ type: 'text', value: display }],
        });

        lastIndex = matchStart + fullMatch.length;
      }

      // Add remaining text
      if (lastIndex < text.length) {
        children.push({ type: 'text', value: text.slice(lastIndex) });
      }

      if (children.length > 0) {
        parent.children.splice(index, 1, ...children);
      }
    });
  };
};

export default remarkObsidianWikilinks;
export { parseWikilink };
