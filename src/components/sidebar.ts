import type { FileTreeNode } from '../types';

export function renderSidebar(container: HTMLElement, tree: FileTreeNode[], currentSlug: string): void {
  container.innerHTML = '';
  const nav = document.createElement('nav');
  nav.className = 'file-tree';
  nav.appendChild(renderTree(tree, currentSlug));
  container.appendChild(nav);
}

function renderTree(nodes: FileTreeNode[], currentSlug: string): HTMLUListElement {
  const ul = document.createElement('ul');

  for (const node of nodes) {
    const li = document.createElement('li');

    if (node.type === 'folder') {
      const storageKey = `folder-${node.name}`;
      const isExpanded = localStorage.getItem(storageKey) !== 'false';

      li.className = 'tree-folder';

      const toggle = document.createElement('button');
      toggle.className = `folder-toggle ${isExpanded ? 'expanded' : ''}`;
      toggle.innerHTML = `
        <svg class="folder-arrow" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
          <path d="M4 2 L9 6 L4 10"/>
        </svg>
        <span>${node.name}</span>
      `;

      const children = renderTree(node.children || [], currentSlug);
      children.style.display = isExpanded ? '' : 'none';

      toggle.addEventListener('click', () => {
        const expanded = children.style.display !== 'none';
        children.style.display = expanded ? 'none' : '';
        toggle.classList.toggle('expanded', !expanded);
        localStorage.setItem(storageKey, String(!expanded));
      });

      li.append(toggle, children);
    } else {
      li.className = 'tree-file';
      const link = document.createElement('a');
      link.href = `#/note/${node.slug}`;
      link.textContent = node.name;
      if (node.slug === currentSlug) {
        link.classList.add('active');
      }
      li.appendChild(link);
    }

    ul.appendChild(li);
  }

  return ul;
}
