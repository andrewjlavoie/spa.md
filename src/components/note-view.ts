import type { NoteData } from '../types';

export function renderNote(container: HTMLElement, note: NoteData): void {
  container.innerHTML = '';

  const article = document.createElement('article');
  article.className = 'note-content';

  // Title
  const title = document.createElement('h1');
  title.className = 'note-title';
  title.textContent = note.title;

  // Metadata bar
  const meta = document.createElement('div');
  meta.className = 'note-meta';
  const metaParts: string[] = [
    `<span class="note-path">${escapeHtml(note.path)}</span>`,
    `<span class="note-reading-time">${note.readingTime} min read</span>`,
    `<span class="note-word-count">${note.wordCount.toLocaleString()} words</span>`,
  ];
  meta.innerHTML = metaParts.join('');

  // Tags
  const tagsEl = renderTags(note.tags);

  // Frontmatter
  const frontmatterEl = renderFrontmatter(note.frontmatter);

  // Rendered content
  const content = document.createElement('div');
  content.className = 'note-body';
  content.innerHTML = note.html;

  article.append(title, meta);
  if (tagsEl) article.appendChild(tagsEl);
  if (frontmatterEl) article.appendChild(frontmatterEl);
  article.appendChild(content);
  container.appendChild(article);

  // Post-render: intercept internal links for SPA navigation
  interceptLinks(content);
}

export function renderNotFound(container: HTMLElement, slug: string): void {
  container.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'note-not-found';
  div.innerHTML = `
    <h1>Note not found</h1>
    <p>No note matches the path: <code>${slug}</code></p>
    <a href="#/">Back to home</a>
  `;
  container.appendChild(div);
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderTags(tags: string[]): HTMLElement | null {
  if (tags.length === 0) return null;
  const div = document.createElement('div');
  div.className = 'note-tags';
  for (const tag of tags) {
    const span = document.createElement('a');
    span.className = 'tag';
    span.href = `#/tags/${encodeURIComponent(tag)}`;
    span.textContent = `#${tag}`;
    div.appendChild(span);
  }
  return div;
}

function renderFrontmatter(fm: Record<string, unknown>): HTMLElement | null {
  const keys = Object.keys(fm).filter(k => k !== 'tags');
  if (keys.length === 0) return null;

  const details = document.createElement('details');
  details.className = 'note-frontmatter';
  const summary = document.createElement('summary');
  summary.textContent = 'Metadata';
  const table = document.createElement('table');
  table.className = 'frontmatter-table';

  for (const key of keys) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = key;
    const td = document.createElement('td');
    const val = fm[key];
    td.textContent = typeof val === 'object' ? JSON.stringify(val) : String(val);
    tr.append(th, td);
    table.appendChild(tr);
  }

  details.append(summary, table);
  return details;
}

function interceptLinks(container: HTMLElement): void {
  container.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const link = target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    if (href && href.startsWith('#/')) {
      // Internal SPA link — let the router handle it
      return;
    }

    // External links open in new tab
    if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });
}
