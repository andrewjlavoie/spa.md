/**
 * Remark plugin to extract ^block-id references from paragraphs/list items
 * and convert them to HTML id attributes for anchor linking.
 */
import type { Plugin } from 'unified';
import type { Root, Paragraph, ListItem, Text } from 'mdast';
import { visit } from 'unist-util-visit';

export interface BlockIdRegistry {
  [noteSlug: string]: Set<string>;
}

interface Options {
  registry: BlockIdRegistry;
  noteSlug: string;
}

const BLOCK_ID_REGEX = /\s*\^([\w-]+)\s*$/;

const remarkObsidianBlockIds: Plugin<[Options], Root> = (options) => {
  return (tree: Root) => {
    visit(tree, ['paragraph', 'listItem'], (node) => {
      const block = node as Paragraph | ListItem;
      const children = block.children;
      if (!children || children.length === 0) return;

      const lastChild = children[children.length - 1];
      if (lastChild.type !== 'text') return;

      const textNode = lastChild as Text;
      const match = textNode.value.match(BLOCK_ID_REGEX);
      if (!match) return;

      const blockId = match[1];

      // Strip the ^block-id from text
      textNode.value = textNode.value.replace(BLOCK_ID_REGEX, '');

      // Add id to the block's data for hast conversion
      if (!block.data) block.data = {};
      block.data.hProperties = { ...(block.data.hProperties as object || {}), id: blockId };

      // Register the block ID
      if (!options.registry[options.noteSlug]) {
        options.registry[options.noteSlug] = new Set();
      }
      options.registry[options.noteSlug].add(blockId);
    });
  };
};

export default remarkObsidianBlockIds;
