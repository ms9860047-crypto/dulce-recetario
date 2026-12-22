import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

// Servidor estático mínimo (sin dependencias) para probar o compartir `dist/`:
//   node scripts/serve-web.mjs [carpeta=dist] [puerto=4173]
// Sirve /recetas → recetas.html y /receta/<id> → receta/<id>.html como hacen
// los alojamientos estáticos (Netlify, Cloudflare Pages, Vercel, GitHub Pages...).

const root = resolve(process.argv[2] ?? 'dist');
const port = Number(process.argv[3] ?? process.env.PORT ?? 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

/** Traduce una ruta URL al archivo correspondiente dentro de `root` (o null). */
function resolveFile(urlPath) {
  let pathname;
  try {
    pathname = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }

  const target = resolve(root, normalize(pathname).replace(/^([/\\])+/, ''));
  if (target !== root && !target.startsWith(root + sep)) return null;

  const candidates = pathname.endsWith('/')
    ? [join(target, 'index.html')]
    : [target, `${target}.html`, join(target, 'index.html')];

  return candidates.find(isFile) ?? null;
}

function find404Page() {
  const candidates = ['404.html', '404/index.html', '+not-found.html'];
  return candidates.map((file) => join(root, file)).find(isFile) ?? null;
}

if (!existsSync(join(root, 'index.html'))) {
  console.error(`No encuentro ${join(root, 'index.html')}. Ejecuta antes: npm run export:web`);
  process.exit(1);
}

const notFoundPage = find404Page();

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8', allow: 'GET, HEAD' });
    res.end('Método no permitido');
    return;
  }

  let status = 200;
  let file = resolveFile(req.url ?? '/');
  if (!file) {
    status = 404;
    file = notFoundPage;
  }
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('No encontrado');
    return;
  }

  const ext = extname(file).toLowerCase();
  const immutable = file.includes(`${sep}_expo${sep}`);
  res.writeHead(status, {
    'content-type': MIME[ext] ?? 'application/octet-stream',
    'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(file).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Sirviendo ${root} en http://localhost:${port}`);
});
