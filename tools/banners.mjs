// Ảnh nền rộng cho thẻ đội (img/b/<k>.webp, 480x240) cắt từ ảnh splash Data Dragon. Chạy riêng: node tools/banners.mjs [--force]
// sync.mjs gọi hàm banners() sau khi tải icon.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const RAW = path.join(ROOT, 'tools/raw');
export async function banners(force = false) {
  const V = JSON.parse(fs.readFileSync(path.join(RAW, 'versions.json'), 'utf8'))[0];
  const dd = JSON.parse(fs.readFileSync(path.join(RAW, 'tft-champion.json'), 'utf8')).data;
  const src = fs.readFileSync(path.join(ROOT, 'tools/cache/data.js'), 'utf8');
  const CH = JSON.parse(src.slice(src.indexOf('{'), src.indexOf(';window.DB.SP'))).CH;
  const out = path.join(ROOT, 'img/b'); fs.mkdirSync(out, { recursive: true });
  let n = 0, miss = [];
  for (const u of CH) {
    const e = dd[u.api], dst = path.join(out, u.k + '.webp');
    if (!e) { miss.push(u.k); continue; }
    if (!force && fs.existsSync(dst)) continue;
    const r = await fetch(`https://ddragon.leagueoflegends.com/cdn/${V}/img/tft-champion/${e.image.full}`);
    if (!r.ok) { miss.push(u.k); continue; }
    const buf = Buffer.from(await r.arrayBuffer());
    const im = sharp(buf); const { width: w, height: h } = await im.metadata();
    const ch = Math.min(h, Math.round(w / 2)), cw = ch * 2, x = Math.max(0, Math.min(Math.round(w * 0.6 - cw / 2), w - cw));
    await im.extract({ left: x, top: 0, width: cw, height: ch }).resize(480, 240).webp({ quality: 68 }).toFile(dst);
    n++;
  }
  console.log('banner', n, 'mới', miss.length ? 'thiếu ' + miss.join(',') : '');
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))) await banners(process.argv.includes('--force'));
