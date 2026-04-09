#!/usr/bin/env node

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as http from 'node:http';
import { buildVault } from './build/index.ts';

const HELP = `
  spa.md — Serve an Obsidian vault as a web app

  Usage:
    npx tsx cli.ts <vault-path> [options]

  Options:
    --port, -p <port>   Port to serve on (default: 3000)
    --open, -o          Open in browser after starting
    --help, -h          Show this help

  Examples:
    npx tsx cli.ts ~/Documents/MyVault
    npx tsx cli.ts ~/Documents/MyVault --port 8080
    npx tsx cli.ts . -p 4000 --open
`;

interface CliArgs {
  vaultPath: string;
  port: number;
  open: boolean;
}

function parseArgs(argv: string[]): CliArgs | null {
  const args = argv.slice(2);
  let vaultPath = '';
  let port = 3000;
  let open = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') {
      console.log(HELP);
      process.exit(0);
    } else if (arg === '--port' || arg === '-p') {
      port = parseInt(args[++i], 10);
      if (isNaN(port) || port < 1 || port > 65535) {
        console.error('Error: --port requires a number between 1 and 65535');
        return null;
      }
    } else if (arg === '--open' || arg === '-o') {
      open = true;
    } else if (!arg.startsWith('-')) {
      vaultPath = arg;
    } else {
      console.error(`Unknown option: ${arg}`);
      return null;
    }
  }

  if (!vaultPath) {
    console.error('Error: vault path is required\n');
    console.log(HELP);
    return null;
  }

  return { vaultPath: path.resolve(vaultPath), port, open };
}

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
};

function serve(dir: string, port: number): http.Server {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', `http://localhost:${port}`);
    let filePath = path.join(dir, decodeURIComponent(url.pathname));

    // Default to index.html for directory requests (SPA)
    if (filePath.endsWith('/') || !path.extname(filePath)) {
      const asFile = filePath + (path.extname(filePath) ? '' : '.html');
      if (fs.existsSync(asFile)) {
        filePath = asFile;
      } else {
        filePath = path.join(dir, 'index.html');
      }
    }

    if (!fs.existsSync(filePath)) {
      // SPA fallback — serve index.html for all unknown routes
      filePath = path.join(dir, 'index.html');
    }

    // Security: prevent directory traversal
    const resolvedDir = path.resolve(dir);
    const resolvedFile = path.resolve(filePath);
    if (!resolvedFile.startsWith(resolvedDir + path.sep) && resolvedFile !== resolvedDir) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    try {
      const content = fs.readFileSync(filePath);
      const ext = path.extname(filePath);
      const mime = MIME_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': mime,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'max-age=3600',
      });
      res.end(content);
    } catch {
      res.writeHead(500);
      res.end('Internal Server Error');
    }
  });

  server.listen(port);
  return server;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv);
  if (!args) process.exit(1);

  const projectRoot = import.meta.dirname;
  const distDir = path.join(projectRoot, 'dist');
  const publicDir = path.join(projectRoot, 'public');

  // Step 1: Build the vault manifest
  console.log('');
  try {
    await buildVault(args.vaultPath, publicDir);
  } catch (err) {
    console.error(`\n  ${(err as Error).message}`);
    process.exit(1);
  }

  // Step 2: Run Vite build
  console.log('\nBuilding SPA...');
  const { build } = await import('vite');
  await build({
    root: projectRoot,
    logLevel: 'warn',
    build: { outDir: 'dist', sourcemap: false },
  });

  // Step 3: Serve
  const server = serve(distDir, args.port);
  const url = `http://localhost:${args.port}`;

  console.log(`\n  Vault:   ${args.vaultPath}`);
  console.log(`  Server:  ${url}`);
  console.log(`\n  Press Ctrl+C to stop\n`);

  if (args.open) {
    const { execFile } = await import('node:child_process');
    if (process.platform === 'win32') {
      execFile('cmd', ['/c', 'start', url]);
    } else {
      const cmd = process.platform === 'darwin' ? 'open' : 'xdg-open';
      execFile(cmd, [url]);
    }
  }

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n  Shutting down...');
    server.close();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    server.close();
    process.exit(0);
  });
}

main();
