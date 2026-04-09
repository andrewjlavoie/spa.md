/**
 * Remark plugin to transform Obsidian callout syntax into styled HTML.
 *
 * Syntax:
 *   > [!type] Optional title
 *   > Content here
 *
 * Collapsible:
 *   > [!type]+ Title (default open)
 *   > [!type]- Title (default closed)
 */
import type { Plugin } from 'unified';
import type { Root, Blockquote, Paragraph, Text } from 'mdast';
import { visit } from 'unist-util-visit';

const CALLOUT_TYPES: Record<string, string> = {
  note: 'note',
  abstract: 'abstract', summary: 'abstract', tldr: 'abstract',
  info: 'info', todo: 'info',
  tip: 'tip', hint: 'tip', important: 'tip',
  success: 'success', check: 'success', done: 'success',
  question: 'question', help: 'question', faq: 'question',
  warning: 'warning', caution: 'warning', attention: 'warning',
  failure: 'failure', fail: 'failure', missing: 'failure',
  danger: 'danger', error: 'danger',
  bug: 'bug',
  example: 'example',
  quote: 'quote', cite: 'quote',
};

const CALLOUT_ICONS: Record<string, string> = {
  note: '&#x1F4DD;',
  abstract: '&#x1F4CB;',
  info: '&#x2139;&#xFE0F;',
  tip: '&#x1F4A1;',
  success: '&#x2705;',
  question: '&#x2753;',
  warning: '&#x26A0;&#xFE0F;',
  failure: '&#x274C;',
  danger: '&#x26D4;',
  bug: '&#x1F41B;',
  example: '&#x1F4D6;',
  quote: '&#x1F4AC;',
};

// Match: [!type], [!type]+, [!type]-
const CALLOUT_REGEX = /^\[!(\w+)\]([+-])?\s*(.*)?$/;

const remarkObsidianCallouts: Plugin<[], Root> = () => {
  return (tree: Root) => {
    visit(tree, 'blockquote', (node: Blockquote, index, parent) => {
      if (!parent || index === undefined) return;
      if (!node.children.length) return;

      // Check if first child is a paragraph starting with [!type]
      const firstChild = node.children[0];
      if (firstChild.type !== 'paragraph') return;

      const para = firstChild as Paragraph;
      if (!para.children.length) return;

      // Get text content of first line
      let firstText = '';
      const firstNode = para.children[0];
      if (firstNode.type === 'text') {
        firstText = (firstNode as Text).value;
      } else {
        return;
      }

      // Check for callout pattern in first line
      const firstLine = firstText.split('\n')[0];
      const match = firstLine.match(CALLOUT_REGEX);
      if (!match) return;

      const rawType = match[1].toLowerCase();
      const foldChar = match[2] || '';
      const customTitle = match[3]?.trim() || '';

      const calloutType = CALLOUT_TYPES[rawType] || 'note';
      const icon = CALLOUT_ICONS[calloutType] || '&#x1F4DD;';
      const title = customTitle || calloutType.charAt(0).toUpperCase() + calloutType.slice(1);
      const isCollapsible = foldChar === '+' || foldChar === '-';
      const isOpen = foldChar !== '-';

      // Remove the callout marker from the first text node
      const remainingText = firstText.slice(firstLine.length);
      if (remainingText.trim()) {
        (firstNode as Text).value = remainingText.replace(/^\n/, '');
      } else if (para.children.length > 1) {
        // Remove the first text node entirely
        para.children.shift();
        // If next child is a break, remove it too
        if (para.children[0]?.type === 'break') {
          para.children.shift();
        }
      } else {
        // Remove the empty paragraph
        node.children.shift();
      }

      // Build HTML for the callout
      let html: string;
      if (isCollapsible) {
        html = `<details class="callout callout-${calloutType}" data-callout="${calloutType}" ${isOpen ? 'open' : ''}>` +
          `<summary class="callout-title"><span class="callout-icon">${icon}</span> ${escapeHtml(title)}</summary>` +
          `<div class="callout-content">`;
      } else {
        html = `<div class="callout callout-${calloutType}" data-callout="${calloutType}">` +
          `<div class="callout-title"><span class="callout-icon">${icon}</span> ${escapeHtml(title)}</div>` +
          `<div class="callout-content">`;
      }

      const closeTag = isCollapsible ? '</div></details>' : '</div></div>';

      // Replace the blockquote with raw HTML wrapping the remaining content
      const openNode = {
        type: 'html' as const,
        value: html,
      };

      const closeNode = {
        type: 'html' as const,
        value: closeTag,
      };

      // Replace blockquote with: open HTML + blockquote children + close HTML
      parent.children.splice(index, 1, openNode, ...node.children, closeNode);
    });
  };
};

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default remarkObsidianCallouts;
