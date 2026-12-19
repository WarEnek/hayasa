import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import edge from '../site/edge.mjs';

const types = {
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.html': 'text/html',
  '.css': 'text/css',
  '.json': 'application/json',
  '.md': 'text/markdown',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.png': 'image/png',
};
const port = Number(process.argv[2] ?? 4173);
const origin = 'http://127.0.0.1:' + port;
// Serve the build behind the same routing logic as the public site.
globalThis.fetch = async (request) => {
  const path = new URL(request.url).pathname;
  if (!/^\/[a-z0-9_./-]*$/i.test(path) || path.includes('..'))
    return new Response(null, { status: 404 });
  const file = 'artifacts/pages' + (path === '/' ? '/index.html' : path);
  const bytes = await readFile(file).catch(() => null);
  return new Response(bytes, {
    status: bytes ? 200 : 404,
    headers: {
      'Content-Type': types[extname(file)] || 'text/plain',
      'Cache-Control': 'no-store',
    },
  });
};
createServer(async (req, res) => {
  try {
    const response = await edge.fetch(
      new Request(origin + req.url, { headers: req.headers, method: req.method }),
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(500);
    res.end();
  }
}).listen(port, '127.0.0.1', () => console.log(origin));
