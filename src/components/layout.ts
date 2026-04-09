export function createLayout(): {
  root: HTMLElement;
  sidebar: HTMLElement;
  main: HTMLElement;
  backlinks: HTMLElement;
  header: HTMLElement;
} {
  const root = document.createElement('div');
  root.className = 'app-shell';

  // Header
  const header = document.createElement('header');
  header.className = 'app-header';
  header.innerHTML = `
    <div class="header-left">
      <button class="sidebar-toggle" aria-label="Toggle sidebar">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="2" y1="4" x2="16" y2="4"/>
          <line x1="2" y1="9" x2="16" y2="9"/>
          <line x1="2" y1="14" x2="16" y2="14"/>
        </svg>
      </button>
      <a href="#/" class="app-title">Vault</a>
    </div>
    <div class="header-right">
      <a href="#/tags" class="header-btn" aria-label="Tags" title="Tags">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M2 2h5l7 7-5 5-7-7V2z"/>
          <circle cx="5.5" cy="5.5" r="1" fill="currentColor"/>
        </svg>
      </a>
      <a href="#/graph" class="header-btn" aria-label="Graph" title="Graph View">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="4" cy="4" r="2"/>
          <circle cx="12" cy="4" r="2"/>
          <circle cx="8" cy="12" r="2"/>
          <line x1="5.5" y1="5.2" x2="7" y2="10.5"/>
          <line x1="10.5" y1="5.2" x2="9" y2="10.5"/>
          <line x1="6" y1="4" x2="10" y2="4"/>
        </svg>
      </a>
      <button class="search-trigger" aria-label="Search">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="7" cy="7" r="5"/>
          <line x1="11" y1="11" x2="15" y2="15"/>
        </svg>
        <span class="search-hint">Ctrl+K</span>
      </button>
      <button class="theme-toggle" aria-label="Toggle theme" title="Toggle light/dark theme">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="8" cy="8" r="4"/>
          <line x1="8" y1="1" x2="8" y2="3"/>
          <line x1="8" y1="13" x2="8" y2="15"/>
          <line x1="1" y1="8" x2="3" y2="8"/>
          <line x1="13" y1="8" x2="15" y2="8"/>
        </svg>
      </button>
    </div>
  `;

  // Sidebar
  const sidebar = document.createElement('aside');
  sidebar.className = 'app-sidebar';

  // Main content
  const main = document.createElement('main');
  main.className = 'app-main';

  // Backlinks panel
  const backlinks = document.createElement('aside');
  backlinks.className = 'app-backlinks';

  root.append(header, sidebar, main, backlinks);

  return { root, sidebar, main, backlinks, header };
}
