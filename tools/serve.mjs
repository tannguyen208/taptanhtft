// Máy chủ dev cho trang tĩnh: npm run dev  (cổng 8765, đổi bằng PORT=...)
// Không lưu đệm, để sửa file xong chỉ cần tải lại trang. Chỉ phục vụ các thư mục của trang, không lộ tools/.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './db.mjs';

const PORT = Number(process.env.PORT) || 8765;
const PUBLIC = ['index.html', 'css', 'js', 'db', 'img', 'vendor'];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.aon': 'text/plain', '.txt': 'text/plain', '.md': 'text/plain', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'; }
  catch { res.writeHead(400).end(); return; }
  const file = path.resolve(ROOT, rel);
  const top = path.relative(ROOT, file).split(path.sep)[0];
  const ok = file.startsWith(ROOT + path.sep) && PUBLIC.includes(top) && fs.existsSync(file) && fs.statSync(file).isFile();
  if (!ok || rel.endsWith('schema.md')) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Không có: ' + rel); console.log(404, rel); return; }
  const t = TYPE[path.extname(file).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': t.startsWith('image/') ? t : t + '; charset=utf-8', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Trang chạy ở http://localhost:${PORT}`));
