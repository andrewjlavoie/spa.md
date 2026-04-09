import type { NoteData, VaultManifest } from '../types';

export function renderBacklinks(container: HTMLElement, note: NoteData, manifest: VaultManifest): void {
  container.innerHTML = '';

  if (note.backlinks.length === 0) {
    container.innerHTML = '<div class="backlinks-empty">No backlinks</div>';
    return;
  }

  const header = document.createElement('h3');
  header.className = 'backlinks-header';
  header.textContent = `Backlinks (${note.backlinks.length})`;

  const list = document.createElement('ul');
  list.className = 'backlinks-list';

  for (const slug of note.backlinks) {
    const linked = manifest.notes[slug];
    if (!linked) continue;

    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#/note/${slug}`;
    link.textContent = linked.title;
    li.appendChild(link);
    list.appendChild(li);
  }

  container.append(header, list);
}

export function clearBacklinks(container: HTMLElement): void {
  container.innerHTML = '';
}
