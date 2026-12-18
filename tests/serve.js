// Minimal statisk server til tests og lokal visning. Ingen afhængigheder.
// Serverer kun de filer, der hører til selve sitet.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/timeline.js': ['timeline.js', 'text/javascript; charset=utf-8']
};
const PORT = Number(process.env.PORT || 4173);

http.createServer((req, res) => {
  const entry = FILES[new URL(req.url, 'http://x').pathname];
  if (!entry) { res.writeHead(404).end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': entry[1], 'Cache-Control': 'no-store' });
  fs.createReadStream(path.join(ROOT, entry[0])).pipe(res);
}).listen(PORT, () => console.log(`Reformstatus på http://localhost:${PORT}`));
