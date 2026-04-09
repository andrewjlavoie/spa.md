import type { VaultManifest } from '../types';
import { escapeHtml } from '../utils/escape';

export function renderTagIndex(container: HTMLElement, manifest: VaultManifest): void {
  container.innerHTML = '';

  const article = document.createElement('article');
  article.className = 'note-content';

  const title = document.createElement('h1');
  title.className = 'note-title';
  title.textContent = 'Tags';

  const tagEntries = Object.entries(manifest.tags).sort((a, b) => a[0].localeCompare(b[0]));

  const grid = document.createElement('div');
  grid.className = 'tag-grid';

  for (const [tag, slugs] of tagEntries) {
    const card = document.createElement('a');
    card.href = `#/tags/${encodeURIComponent(tag)}`;
    card.className = 'tag-card';
    card.innerHTML = `
      <span class="tag-card-name">#${escapeHtml(tag)}</span>
      <span class="tag-card-count">${slugs.length}</span>
    `;
    grid.appendChild(card);
  }

  article.append(title, grid);
  container.appendChild(article);
}

export function renderTagNotes(container: HTMLElement, tag: string, manifest: VaultManifest): void {
  container.innerHTML = '';

  const article = document.createElement('article');
  article.className = 'note-content';

  const title = document.createElement('h1');
  title.className = 'note-title';
  title.textContent = `#${tag}`;

  const slugs = manifest.tags[tag] || [];

  if (slugs.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No notes with this tag.';
    article.append(title, empty);
    container.appendChild(article);
    return;
  }

  const list = document.createElement('ul');
  list.className = 'tag-notes-list';

  for (const slug of slugs) {
    const note = manifest.notes[slug];
    if (!note) continue;

    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#/note/${slug}`;
    link.innerHTML = `
      <span class="tag-note-title">${escapeHtml(note.title)}</span>
      <span class="tag-note-path">${escapeHtml(note.path)}</span>
    `;
    li.appendChild(link);
    list.appendChild(li);
  }

  const backLink = document.createElement('a');
  backLink.href = '#/tags';
  backLink.className = 'tag-back-link';
  backLink.textContent = 'All tags';

  article.append(title, backLink, list);
  container.appendChild(article);
}
