const { createServer } = require('node:http');
const { existsSync } = require('node:fs');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');

const port = Number(process.env.FIREBALL_PORT || 8765);
const host = `127.0.0.1:${port}`;
const feeds = import('./worker.mjs');
const publicFolder = existsSync(join(__dirname, 'public')) ? join(__dirname, 'public') : __dirname;
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/data.js', ['data.js', 'text/javascript']],
  ['/api.js', ['api.js', 'text/javascript']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/ads.txt', ['ads.txt', 'text/plain']]
]);

const server = createServer(async (request, response) => {
  if (![host, `localhost:${port}`].includes(request.headers.host)) {
    response.writeHead(403).end();
    return;
  }
  if (request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET' }).end();
    return;
  }

  try {
    const url = new URL(request.url, `http://${host}`);
    if (url.pathname.startsWith('/feeds/')) {
      const { handleFeed } = await feeds;
      const result = await handleFeed(new Request(url, { headers: request.headers }), process.env);
      response.writeHead(result.status, Object.fromEntries(result.headers))
        .end(Buffer.from(await result.arrayBuffer()));
    } else if (files.has(url.pathname)) {
      const [name, type] = files.get(url.pathname);
      const body = await readFile(join(publicFolder, name));
      response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-cache' }).end(body);
    } else {
      response.writeHead(404).end();
    }
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Fireball is running at http://127.0.0.1:${port}/#scores`);
});
