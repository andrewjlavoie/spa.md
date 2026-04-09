/**
 * Remark plugin to strip Obsidian %%comments%%.
 * Removes both single-line and multi-line %%...%% blocks from the raw markdown
 * before parsing, so they never appear in the output.
 */
import type { Plugin } from 'unified';
import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';

const COMMENT_REGEX = /%%[\s\S]*?%%/g;

const remarkObsidianComments: Plugin<[], Root> = () => {
  return (tree: Root) => {
    visit(tree, 'text', (node) => {
      if (node.value.includes('%%')) {
        node.value = node.value.replace(COMMENT_REGEX, '');
      }
    });
  };
};

export default remarkObsidianComments;
