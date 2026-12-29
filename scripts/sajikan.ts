/** Server statis kecil yang meniru GitHub Pages: BASE_PATH, index.html per folder, dan 404.html. */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const TIPE: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};
const TEKS = new Set(['.html', '.js', '.css', '.json', '.svg', '.xml', '.txt']);

const akar = process.argv[2] ?? 'dist';
const port = Number(process.argv[3] ?? 4321);
const base = `/${(process.env.BASE_PATH ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');

createServer((req, res) => {
  const jalur = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  let berkas = '';
  if (jalur.startsWith(base)) {
    berkas = join(akar, normalize(jalur.slice(base.length)));
    if (existsSync(berkas) && statSync(berkas).isDirectory()) {
      if (!jalur.endsWith('/')) {
        res.writeHead(301, { Location: `${jalur}/` }).end();
        return;
      }
      berkas = join(berkas, 'index.html');
    }
  }
  const ada = berkas !== '' && existsSync(berkas);
  if (!ada) berkas = join(akar, '404.html');
  const ext = extname(berkas);
  const gzip = TEKS.has(ext) && (req.headers['accept-encoding'] ?? '').includes('gzip');
  res.writeHead(ada ? 200 : 404, {
    'Content-Type': TIPE[ext] ?? 'application/octet-stream',
    'Cache-Control': 'max-age=600',
    ...(gzip ? { 'Content-Encoding': 'gzip' } : {}),
  });
  const isi = createReadStream(berkas);
  if (gzip) isi.pipe(createGzip()).pipe(res);
  else isi.pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`Tersaji di http://127.0.0.1:${port}${base}`));
