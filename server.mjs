import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, 'site');
const PORT = Number(process.env.PORT || 4173);
const TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
  ['.json', 'application/json; charset=utf-8']
]);

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';
    if (!path.extname(pathname)) pathname = path.join(pathname, 'index.html');
    const file = path.resolve(ROOT, `.${pathname}`);
    if (!file.startsWith(ROOT)) throw new Error('fora da raiz');
    const info = await stat(file);
    if (!info.isFile()) throw new Error('não é arquivo');
    res.writeHead(200, {
      'content-type': TYPES.get(path.extname(file).toLowerCase()) || 'application/octet-stream',
      'cache-control': 'public, max-age=300',
      'x-content-type-options': 'nosniff'
    });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Clone local: http://127.0.0.1:${PORT}`);
});
