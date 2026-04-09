import MiniSearch from 'minisearch';

export interface SearchResult {
  slug: string;
  title: string;
  path: string;
  score: number;
}

let miniSearch: MiniSearch | null = null;

export function initSearch(serializedIndex: object): void {
  miniSearch = MiniSearch.loadJSON(JSON.stringify(serializedIndex), {
    fields: ['title', 'content', 'tags'],
    storeFields: ['title', 'slug', 'path'],
    searchOptions: {
      boost: { title: 3, tags: 2 },
      fuzzy: 0.2,
      prefix: true,
    },
  });
}

export function search(query: string): SearchResult[] {
  if (!miniSearch || !query.trim()) return [];

  const results = miniSearch.search(query, { limit: 20 });
  return results.map(r => ({
    slug: r.slug as string,
    title: r.title as string,
    path: r.path as string,
    score: r.score,
  }));
}
