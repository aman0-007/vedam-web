// Serves the site locally at the same sub-folder GitHub Pages uses. Nothing to install: npm start
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BASE = '/vedam-web';
const PORT = 4173;
const TYPES = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png'
};

createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/' || path === BASE) return response.writeHead(302, { Location: `${BASE}/` }).end();

    let file = path.startsWith(`${BASE}/`) ? join(ROOT, normalize(path.slice(BASE.length))) : '';
    if (file && existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!file || !existsSync(file)) {
        response.writeHead(404, { 'Content-Type': TYPES['.html'] });
        return createReadStream(join(ROOT, '404.html')).pipe(response);
    }
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
}).listen(PORT, 'localhost', () => console.log(`Vedam is running at http://localhost:${PORT}${BASE}/`));
