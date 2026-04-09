export interface RouteMatch {
  name: string;
  params: Record<string, string>;
}

interface RouteDefinition {
  name: string;
  pattern: RegExp;
  paramNames: string[];
}

type RouteHandler = (params: Record<string, string>) => void;

export class Router {
  private routes: RouteDefinition[] = [];
  private handlers = new Map<string, RouteHandler>();
  private started = false;

  on(name: string, pattern: string, handler: RouteHandler): void {
    // Convert pattern like "/note/:slug+" to regex
    const paramNames: string[] = [];
    const regexStr = pattern
      .replace(/:(\w+)\+/g, (_match, name) => {
        paramNames.push(name);
        return '(.+)';
      })
      .replace(/:(\w+)/g, (_match, name) => {
        paramNames.push(name);
        return '([^/]+)';
      });

    this.routes.push({
      name,
      pattern: new RegExp(`^${regexStr}$`),
      paramNames,
    });
    this.handlers.set(name, handler);
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    window.addEventListener('hashchange', () => this.resolve());
    this.resolve();
  }

  resolve(): void {
    const hash = window.location.hash.slice(1) || '/';
    // Split off any query string
    const [path] = hash.split('?');

    for (const route of this.routes) {
      const match = path.match(route.pattern);
      if (match) {
        const params: Record<string, string> = {};
        route.paramNames.forEach((name, i) => {
          params[name] = decodeURIComponent(match[i + 1]);
        });
        const handler = this.handlers.get(route.name);
        handler?.(params);
        return;
      }
    }

    // No match — go to home
    const homeHandler = this.handlers.get('home');
    homeHandler?.({});
  }

  navigate(path: string): void {
    window.location.hash = path;
  }
}
