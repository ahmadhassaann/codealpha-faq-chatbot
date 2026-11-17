import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ...['app.mjs', 'matcher.mjs', 'faqs.mjs'].map((name) => ['/' + name, [name, 'text/javascript']]),
]);
const port = Number(process.env.PORT ?? 3001);

createServer(async (req, res) => {
  const asset = req.method === 'GET' && assets.get(req.url.split('?', 1)[0]);
  if (!asset) {
    res.writeHead(404).end('Page not found.');
    return;
  }
  try {
    const [file, type] = asset;
    const content = await readFile(new URL('./' + file, import.meta.url));
    res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }).end(content);
  } catch {
    res.writeHead(500).end('Could not load the page.');
  }
}).listen(port, '127.0.0.1', () => console.log('FAQ chatbot: http://127.0.0.1:' + port));
