// Minimal app under test for the PoC: a canvas "grid" page + a WebSocket feed, loopback only.
import http from 'node:http';
import crypto from 'node:crypto';

const PAGE = `<!doctype html><html><body style="margin:0;font:14px sans-serif">
<h1 style="margin:8px">PoC grid</h1>
<canvas id="grid" width="400" height="500" style="display:block;margin-left:20px"></canvas>
<p>Selected: <span id="selected" data-testid="selected">none</span></p>
<p>Feed: <span id="feed">0</span></p>
<script>
  const ROW = 25, rows = Array.from({ length: 20 }, (_, i) => 'VB-' + String(40 + i).padStart(4, '0'));
  const c = document.getElementById('grid'), g = c.getContext('2d');
  rows.forEach((id, i) => { g.fillStyle = i % 2 ? '#fff' : '#eef'; g.fillRect(0, i * ROW, 400, ROW); g.fillStyle = '#000'; g.fillText(id, 8, i * ROW + 16); });
  c.addEventListener('click', (e) => { const r = c.getBoundingClientRect(); const i = Math.floor((e.clientY - r.top) / ROW); document.getElementById('selected').textContent = rows[i] ?? 'none'; });
  const ws = new WebSocket('ws://' + location.host + '/ws/feed'); let n = 0;
  ws.onmessage = () => { document.getElementById('feed').textContent = String(++n); };
</script></body></html>`;

function frame(text) {
  const body = Buffer.from(text);
  if (body.length >= 126) throw new Error('PoC frames must be short');
  return Buffer.concat([Buffer.from([0x81, body.length]), body]);
}

const server = http.createServer((req, res) => {
  if (req.url === '/health') { res.end('ok'); return; }
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(PAGE);
});
server.on('upgrade', (req, socket) => {
  const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  let i = 0;
  const t = setInterval(() => {
    i += 1;
    socket.write(frame(JSON.stringify({ type: 'bike', id: 'VB-' + String(39 + i).padStart(4, '0'), battery: 90 - i })));
    if (i === 3) clearInterval(t);
  }, 100);
  socket.on('error', () => clearInterval(t));
  socket.on('close', () => clearInterval(t));
});
server.listen(4173, '127.0.0.1');
