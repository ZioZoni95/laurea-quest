// Server statico per giocare dal PC o, sulla stessa rete Wi-Fi, da telefono e tablet.
// Pubblica solo i file del gioco: documenti, test e materiale originale restano privati.

import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 8080;
const PUBLIC_FILES = ['index.html', 'styles.css', 'manifest.webmanifest'];
const PUBLIC_FOLDERS = ['src', 'assets'];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function isPublic(relativePath) {
  const [firstSegment, ...rest] = relativePath.split(path.sep);
  if (rest.length === 0) return PUBLIC_FILES.includes(firstSegment);
  return PUBLIC_FOLDERS.includes(firstSegment);
}

/** Percorso reale del file richiesto, oppure null se non esiste o non è pubblico. */
async function resolvePublicFile(requestUrl) {
  try {
    const { pathname } = new URL(requestUrl, 'http://localhost');
    const requested = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).slice(1);
    // realpath risolve anche "..", codificati o no, e i collegamenti simbolici:
    // il controllo avviene quindi sul file che verrebbe letto davvero.
    const file = await realpath(path.join(ROOT, requested));
    if (!isPublic(path.relative(ROOT, file))) return null;
    return (await stat(file)).isFile() ? file : null;
  } catch {
    return null;
  }
}

function sendText(response, status, text) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(text);
}

async function handleRequest(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    sendText(response, 405, 'Metodo non consentito');
    return;
  }
  const file = await resolvePublicFile(request.url);
  if (!file) {
    sendText(response, 404, 'File non trovato');
    return;
  }
  response.writeHead(200, {
    'Content-Type': MIME_TYPES[path.extname(file)] ?? 'application/octet-stream',
    // Durante lo sviluppo una modifica deve vedersi ricaricando la pagina.
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(file).on('error', () => response.destroy()).pipe(response);
}

function localNetworkAddresses() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((address) => address.family === 'IPv4' && !address.internal)
    .map((address) => address.address);
}

const server = createServer(handleRequest);

server.on('error', (error) => {
  const message = error.code === 'EADDRINUSE'
    ? `La porta ${PORT} è già occupata. Prova con: PORT=8090 npm start`
    : `Impossibile avviare il server: ${error.message}`;
  console.error(message);
  process.exitCode = 1;
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('Laurea Quest è pronto.');
  console.log(`  Su questo PC:            http://localhost:${PORT}`);
  for (const address of localNetworkAddresses()) {
    console.log(`  Da telefono (stessa rete): http://${address}:${PORT}`);
  }
  console.log('Per fermarlo premi Ctrl+C.');
});
