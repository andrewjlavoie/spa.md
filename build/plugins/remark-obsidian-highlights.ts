/**
 * Remark plugin to parse ==highlighted text== and convert to <mark> elements.
 */
import type { Plugin } from 'unified';
import type { Root, Text, PhrasingContent } from 'mdast';
import { visit } from 'unist-util-visit';

const HIGHLIGHT_REGEX = /==((?:(?!==).)+)==/g;

const remarkObsidianHighlights: Plugin<[], Root> = () => {
  return (tree: Root) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined) return;

      const text = (node as Text).value;
      if (!text.includes('==')) return;

      const children: PhrasingContent[] = [];
      let lastIndex = 0;

      for (const match of text.matchAll(HIGHLIGHT_REGEX)) {
        const matchStart = match.index!;

        if (matchStart > lastIndex) {
          children.push({ type: 'text', value: text.slice(lastIndex, matchStart) });
        }

        children.push({
          type: 'emphasis',
          data: { hName: 'mark' },
          children: [{ type: 'text', value: match[1] }],
        });

        lastIndex = matchStart + match[0].length;
      }

      if (children.length === 0) return;

      if (lastIndex < text.length) {
        children.push({ type: 'text', value: text.slice(lastIndex) });
      }

      parent.children.splice(index, 1, ...children);
    });
  };
};

export default remarkObsidianHighlights;
