import { search, type SearchResult } from '../services/search-engine';

let modal: HTMLElement | null = null;
let input: HTMLInputElement | null = null;
let resultsList: HTMLElement | null = null;
let selectedIndex = 0;

export function initSearchModal(): void {
  // Create modal
  modal = document.createElement('div');
  modal.className = 'search-modal';
  modal.innerHTML = `
    <div class="search-overlay"></div>
    <div class="search-dialog">
      <div class="search-input-wrap">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="7" cy="7" r="5"/>
          <line x1="11" y1="11" x2="15" y2="15"/>
        </svg>
        <input type="text" class="search-input" placeholder="Search notes..." autocomplete="off" />
      </div>
      <div class="search-results"></div>
    </div>
  `;

  document.body.appendChild(modal);

  input = modal.querySelector('.search-input')!;
  resultsList = modal.querySelector('.search-results')!;

  // Events
  modal.querySelector('.search-overlay')!.addEventListener('click', closeSearch);
  input.addEventListener('input', onInput);
  input.addEventListener('keydown', onKeydown);

  // Ctrl+K / Cmd+K to open
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape' && modal?.classList.contains('open')) {
      closeSearch();
    }
  });

  // Wire up the header search button
  document.querySelector('.search-trigger')?.addEventListener('click', openSearch);
}

function openSearch(): void {
  if (!modal || !input) return;
  modal.classList.add('open');
  input.value = '';
  input.focus();
  resultsList!.innerHTML = '';
  selectedIndex = 0;
}

function closeSearch(): void {
  modal?.classList.remove('open');
}

function onInput(): void {
  const query = input?.value || '';
  const results = search(query);
  selectedIndex = 0;
  renderResults(results);
}

function onKeydown(e: KeyboardEvent): void {
  const items = resultsList?.querySelectorAll('.search-result-item') || [];
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
    updateSelection(items);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    selectedIndex = Math.max(selectedIndex - 1, 0);
    updateSelection(items);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const selected = items[selectedIndex] as HTMLElement | undefined;
    const slug = selected?.dataset.slug;
    if (slug) {
      window.location.hash = `/note/${slug}`;
      closeSearch();
    }
  }
}

function updateSelection(items: NodeListOf<Element>): void {
  items.forEach((item, i) => {
    item.classList.toggle('selected', i === selectedIndex);
  });
  (items[selectedIndex] as HTMLElement)?.scrollIntoView({ block: 'nearest' });
}

function renderResults(results: SearchResult[]): void {
  if (!resultsList) return;

  if (results.length === 0 && (input?.value || '').trim()) {
    resultsList.innerHTML = '<div class="search-empty">No results found</div>';
    return;
  }

  if (results.length === 0) {
    resultsList.innerHTML = '';
    return;
  }

  resultsList.innerHTML = results.map((r, i) => `
    <div class="search-result-item ${i === 0 ? 'selected' : ''}" data-slug="${r.slug}">
      <div class="search-result-title">${escapeHtml(r.title)}</div>
      <div class="search-result-path">${escapeHtml(r.path)}</div>
    </div>
  `).join('');

  // Click to navigate
  resultsList.querySelectorAll('.search-result-item').forEach(item => {
    item.addEventListener('click', () => {
      const slug = (item as HTMLElement).dataset.slug;
      if (slug) {
        window.location.hash = `/note/${slug}`;
        closeSearch();
      }
    });
  });
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
