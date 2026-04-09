import { Router } from './router';
import { loadManifest } from './services/manifest-loader';
import { initSearch } from './services/search-engine';
import { initTheme, toggleTheme, getCurrentTheme } from './services/theme';
import { createLayout } from './components/layout';
import { renderSidebar } from './components/sidebar';
import { renderNote, renderNotFound } from './components/note-view';
import { renderBacklinks, clearBacklinks } from './components/backlinks';
import { renderGraphView } from './components/graph-view';
import { initSearchModal } from './components/search';
import { renderTagIndex, renderTagNotes } from './components/tag-index';
import type { VaultManifest } from './types';
import './styles/main.css';

let mermaidGeneration = 0;

async function init(): Promise<void> {
  const app = document.getElementById('app')!;
  app.innerHTML = '<div class="loading">Loading vault...</div>';

  // Initialize theme early
  initTheme();

  let manifest: VaultManifest;
  try {
    manifest = await loadManifest();
  } catch {
    app.innerHTML = `<div class="error">Failed to load vault manifest. Run <code>npm run build:vault</code> first.</div>`;
    return;
  }

  initSearch(manifest.searchIndex);

  const layout = createLayout();
  app.innerHTML = '';
  app.appendChild(layout.root);

  initSearchModal();

  const homeSlug = findHomeSlug(manifest);
  const router = new Router();
  let currentSlug = '';

  function showNote(slug: string): void {
    currentSlug = slug;
    const note = manifest.notes[slug];
    if (note) {
      renderNote(layout.main, note);
      // Show backlinks + local graph
      renderBacklinks(layout.backlinks, note, manifest);
      renderLocalGraph(layout.backlinks, manifest, slug);
      document.title = `${note.title} - Vault`;
      renderMermaid(layout.main);
    } else {
      renderNotFound(layout.main, slug);
      clearBacklinks(layout.backlinks);
      document.title = 'Not Found - Vault';
    }
    renderSidebar(layout.sidebar, manifest.fileTree, currentSlug);
    layout.main.scrollTop = 0;
  }

  router.on('home', '/', () => {
    if (homeSlug) {
      showNote(homeSlug);
    } else {
      layout.main.innerHTML = '<div class="welcome"><h1>Vault</h1><p>Select a note from the sidebar.</p></div>';
      clearBacklinks(layout.backlinks);
      renderSidebar(layout.sidebar, manifest.fileTree, '');
    }
  });

  router.on('note', '/note/:slug+', (params) => {
    showNote(params.slug);
  });

  router.on('graph', '/graph', () => {
    layout.main.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'graph-page';
    wrapper.innerHTML = '<div class="graph-page-header"><h1>Graph View</h1></div>';
    const graphContainer = document.createElement('div');
    graphContainer.className = 'graph-container';
    wrapper.appendChild(graphContainer);
    layout.main.appendChild(wrapper);
    clearBacklinks(layout.backlinks);
    renderSidebar(layout.sidebar, manifest.fileTree, '');
    document.title = 'Graph - Vault';

    // Defer rendering so the container has dimensions
    requestAnimationFrame(() => {
      renderGraphView(graphContainer, manifest.graph, {
        onNodeClick: (slug) => router.navigate(`/note/${slug}`),
      });
    });
  });

  router.on('tags', '/tags', () => {
    renderTagIndex(layout.main, manifest);
    clearBacklinks(layout.backlinks);
    renderSidebar(layout.sidebar, manifest.fileTree, '');
    document.title = 'Tags - Vault';
    layout.main.scrollTop = 0;
  });

  router.on('tag', '/tags/:tag', (params) => {
    renderTagNotes(layout.main, params.tag, manifest);
    clearBacklinks(layout.backlinks);
    renderSidebar(layout.sidebar, manifest.fileTree, '');
    document.title = `#${params.tag} - Vault`;
    layout.main.scrollTop = 0;
  });

  // Sidebar toggle
  layout.header.querySelector('.sidebar-toggle')?.addEventListener('click', () => {
    layout.root.classList.toggle('sidebar-collapsed');
  });

  // Theme toggle
  layout.header.querySelector('.theme-toggle')?.addEventListener('click', () => {
    toggleTheme();
  });

  router.start();
}

function findHomeSlug(manifest: VaultManifest): string | undefined {
  const candidates = ['welcome', 'home', 'index', 'readme'];
  for (const name of candidates) {
    const match = Object.keys(manifest.notes).find(slug => slug.split('/').pop() === name);
    if (match) return match;
  }
  return Object.keys(manifest.notes)[0];
}

function renderLocalGraph(backlinksPanel: HTMLElement, manifest: VaultManifest, currentSlug: string): void {
  // Add a local graph below the backlinks
  const graphSection = document.createElement('div');
  graphSection.className = 'local-graph-section';
  graphSection.innerHTML = '<h3 class="backlinks-header" style="margin-top:16px">Local Graph</h3>';
  const graphContainer = document.createElement('div');
  graphContainer.className = 'local-graph-container';
  graphSection.appendChild(graphContainer);
  backlinksPanel.appendChild(graphSection);

  requestAnimationFrame(() => {
    renderGraphView(graphContainer, manifest.graph, {
      currentSlug,
      localOnly: true,
    });
  });
}

async function renderMermaid(container: HTMLElement): Promise<void> {
  const codeBlocks = container.querySelectorAll('code.language-mermaid');
  if (codeBlocks.length === 0) return;

  const gen = ++mermaidGeneration;

  const { default: mermaid } = await import('mermaid');
  if (gen !== mermaidGeneration) return;

  const theme = getCurrentTheme() === 'dark' ? 'dark' : 'default';
  mermaid.initialize({ startOnLoad: false, theme });

  for (let i = 0; i < codeBlocks.length; i++) {
    if (gen !== mermaidGeneration) return;
    const block = codeBlocks[i];
    const pre = block.parentElement;
    if (!pre) continue;

    const source = block.textContent || '';
    const id = `mermaid-${Date.now()}-${i}`;

    try {
      const { svg } = await mermaid.render(id, source);
      if (gen !== mermaidGeneration) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'mermaid-diagram';
      wrapper.innerHTML = svg;
      pre.replaceWith(wrapper);
    } catch (err) {
      console.warn('Mermaid render error:', err);
    }
  }
}

init();
