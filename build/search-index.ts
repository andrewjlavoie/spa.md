import MiniSearch from 'minisearch';
import type { NoteData } from './manifest.ts';

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[^;]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildSearchIndex(notes: Record<string, NoteData>): object {
  const miniSearch = new MiniSearch({
    fields: ['title', 'content', 'tags'],
    storeFields: ['title', 'slug', 'path'],
    searchOptions: {
      boost: { title: 3, tags: 2 },
      fuzzy: 0.2,
      prefix: true,
    },
  });

  const documents = Object.values(notes).map(note => ({
    id: note.slug,
    title: note.title,
    content: stripHtml(note.html),
    tags: note.tags.join(' '),
    slug: note.slug,
    path: note.path,
  }));

  miniSearch.addAll(documents);
  return JSON.parse(JSON.stringify(miniSearch));
}
