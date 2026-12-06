const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 40;
const page = path.join(__dirname, 'public', 'index.html');

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') { res.end('ok'); return; }
  fs.readFile(page, (err, data) => {
    if (err) { res.writeHead(500); res.end('index.html is missing'); return; }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 4096 });
const players = new Map();
let nextId = 1;
let dirty = false;

const NUM_KEYS = ['x', 'y', 'z', 'yaw', 'c', 'h', 'pc', 'sc', 'dc', 'tn', 'ph'];
function clean(state, d) {
  for (const k of NUM_KEYS) {
    if (k in d && Number.isFinite(d[k])) state[k] = Math.max(-100000, Math.min(100000, d[k]));
  }
  if (typeof d.n === 'string') state.n = d.n.replace(/[^\w \-]/g, '').slice(0, 16);
  if (typeof d.tg === 'string') state.tg = d.tg.replace(/[^\w]/g, '').slice(0, 12);
}

wss.on('connection', (ws) => {
  if (players.size >= MAX_PLAYERS) { ws.close(); return; }
  const id = 'p' + nextId++;
  const me = { ws, s: {}, count: 0 };
  players.set(id, me);
  ws.send(JSON.stringify({ t: 'hi', id }));

  ws.on('message', (raw) => {
    me.count++;
    if (me.count > 80) return; // about 80 messages per second at most
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || m.t !== 'p' || typeof m.d !== 'object' || m.d === null) return;
    clean(me.s, m.d);
    dirty = true;
  });
  ws.on('close', () => { players.delete(id); dirty = true; });
  ws.on('error', () => {});
});

setInterval(() => { for (const p of players.values()) p.count = 0; }, 1000);

setInterval(() => {
  if (!dirty) return;
  dirty = false;
  const snap = JSON.stringify({
    t: 'snap',
    p: [...players.entries()].map(([id, p]) => ({ id, s: p.s })),
  });
  for (const p of players.values()) if (p.ws.readyState === 1) p.ws.send(snap);
}, 50);

server.listen(PORT, () => console.log('Monkrot Jungle running on port ' + PORT));
