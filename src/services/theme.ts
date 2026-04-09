type Theme = 'light' | 'dark';

const STORAGE_KEY = 'vault-theme';

export function initTheme(): void {
  const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  }
  // If no saved preference, let CSS prefers-color-scheme handle it
}

export function toggleTheme(): Theme {
  const current = getCurrentTheme();
  const next: Theme = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(STORAGE_KEY, next);
  return next;
}

export function getCurrentTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
