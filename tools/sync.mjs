// Đồng bộ dữ liệu game cho trang Leo rank ĐTCL.
//   npm run sync                      tải dữ liệu mới nhất, dựng db/game.aon, icon, sprite, báo cáo thay đổi
//   node tools/sync.mjs --set 20      khi Riot ra mùa mới
//   npm run sync:offline              dùng lại tools/raw/*.json đã tải, chỉ dựng lại
//   node tools/sync.mjs --force-icons tải lại toàn bộ icon
// Kết quả: db/game.aon (qua tools/cache/data.js), img/c/*.webp, img/t/*.webp, img/it/*.webp,
//          img/items.webp, img/traits.webp, img/augs.webp, tools/raw/changes.json (thêm/bớt/đổi so với bản trước)
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { ROOT, writeGame } from './db.mjs';
import { build, loadDataJs, writeDataJs } from './build.mjs';

const P = (...f) => path.join(ROOT, ...f);
const RAW = P('tools', 'raw'), AUG = P('tools', 'cache', 'aug');
const DJ = P('tools', 'cache', 'data.js'); /* dữ liệu trung gian, không xuất bản */
const UA = { 'User-Agent': 'Mozilla/5.0 (tft-guide-builder)' };
const DD = 'https://ddragon.leagueoflegends.com';
const CDR = 'https://raw.communitydragon.org/latest/game/assets/maps/tft/icons/augments/hexcore/';
const CDF = 'https://raw.communitydragon.org/pbe/'; /* + đường dẫn trong cdragon/files.exported.txt */
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function get(url, timeout = 60) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(timeout * 1000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return Buffer.from(await r.arrayBuffer());
}

async function fetchRaw(setNo) {
  fs.mkdirSync(RAW, { recursive: true });
  const vers = JSON.parse(await get(DD + '/api/versions.json'));
  const V = vers[0];
  fs.writeFileSync(path.join(RAW, 'versions.json'), JSON.stringify(vers.slice(0, 5)));
  for (const f of ['tft-champion', 'tft-trait', 'tft-item', 'tft-augments'])
    fs.writeFileSync(path.join(RAW, f + '.json'), await get(`${DD}/cdn/${V}/data/vi_VN/${f}.json`));
  fs.writeFileSync(path.join(RAW, 'mt.json'), await get(`https://data.metatft.com/lookups/TFTSet${setNo}_latest_vi_vn.json`, 180));
  console.log('ddragon', V);
  return V;
}

/** ảnh vuông size×size dạng webp; crop: ảnh splash → khung vuông lệch phải (mặt tướng) */
async function square(buf, size, crop) {
  let im = sharp(buf).ensureAlpha();
  if (crop) {
    const { width: w, height: h } = await im.metadata();
    const s = Math.min(w, h), x = Math.max(0, Math.min(Math.trunc(w * 0.62 - s / 2), w - s));
    im = im.extract({ left: x, top: 0, width: s, height: s });
  }
  return im.resize(size, size, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
}

/** chạy fn trên từng phần tử, tối đa n việc cùng lúc */
async function pool(list, n, fn) {
  const out = new Array(list.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]); } }));
  return out;
}

async function icons(db, V, force) {
  const B = `${DD}/cdn/${V}/img/`;
  const dd = f => readJson(path.join(RAW, f + '.json')).data;
  const [ddc, ddt, ddi, dda] = ['tft-champion', 'tft-trait', 'tft-item', 'tft-augments'].map(dd);
  for (const d of ['img/c', 'img/t', 'img/it']) fs.mkdirSync(P(d), { recursive: true });
  fs.mkdirSync(AUG, { recursive: true });
  const jobs = [];
  const want = (dst) => force || !fs.existsSync(dst);
  for (const u of db.CH) { const e = ddc[u.api], dst = P('img/c', u.k + '.webp'); if (e && want(dst)) jobs.push([[B + 'tft-champion/' + e.image.full], dst, 96, true]); }
  for (const t of db.TR) { const e = ddt[t.k], dst = P('img/t', t.k + '.webp'); if (e && want(dst)) jobs.push([[B + 'tft-trait/' + e.image.full], dst, 48, false]); }
  for (const i of db.IT) { const e = ddi[i.k], dst = P('img/it', i.k + '.webp'); if (e && want(dst)) jobs.push([[B + 'tft-item/' + e.image.full], dst, 64, false]); }
  const mt = Object.fromEntries(readJson(path.join(RAW, 'mt.json')).augments.map(a => [a.apiName, a]));
  for (const a of db.AU) {
    const dst = path.join(AUG, a.k + '.png');
    if (!want(dst)) continue;
    const urls = [];
    if (dda[a.k]) urls.push(B + 'tft-augment/' + dda[a.k].image.full);
    const ic = (mt[a.k]?.icon || '').toLowerCase().split('/').pop().replace('.tex', '');
    if (ic) urls.push(CDR + ic + '.png');
    jobs.push([urls, dst, 0, false]);
  }
  const go = async ([urls, dst, size, crop]) => {
    for (const url of urls) {
      try {
        const b = await get(url, 30);
        if (size) fs.writeFileSync(dst, await square(b, size, crop));
        else if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) fs.writeFileSync(dst, b);
        else continue;
        return null;
      } catch { /* thử nguồn kế tiếp */ }
    }
    return path.basename(dst);
  };
  let miss = (await pool(jobs, 12, go)).filter(Boolean);
  /* đồ và lõi không có trên Data Dragon (đồ Ornn, hợp đồng riêng của tướng, lõi mới): tìm theo tên trong danh sách tệp CommunityDragon */
  const token = k => k.replace(/^(DA|TFT\d*)_/, '').replace(/^Artifact_/, '').toLowerCase();
  const noItem = db.IT.filter(i => !fs.existsSync(P('img/it', i.k + '.webp')));
  const noAug = [...new Set(db.AU.map(a => a.k))].filter(k => !fs.existsSync(path.join(AUG, k + '.png')));
  if (noItem.length || noAug.length) {
    /* ưu tiên đường dẫn icon ghi trong bản trích dữ liệu game (lõi mới hay dùng lại ảnh của lõi cũ dưới tên khác), sau đó mới dò theo tên */
    const byIcon = await cdragonIcons();
    const found = await cdragonFind([...noItem.map(i => token(i.k)), ...noAug.map(token)]);
    for (const i of noItem) if (byIcon[i.k]) found[token(i.k)] = byIcon[i.k];
    for (const k of noAug) if (byIcon[k]) found[token(k)] = byIcon[k];
    for (const i of noItem) {
      const dst = P('img/it', i.k + '.webp'), url = found[token(i.k)];
      try { if (url) { fs.writeFileSync(dst, await square(await get(CDF + url, 30), 64, false)); continue; } } catch { /* thử cách sau */ }
      /* đồ riêng của tướng (TFT19_MundoUnique_Contract): dùng chân dung tướng đó */
      const m = /^TFT\d+_(\w+?)Unique/.exec(i.k), u = m && db.CH.find(c => c.k.includes(m[1].toLowerCase()));
      if (u && fs.existsSync(P('img/c', u.k + '.webp'))) fs.writeFileSync(dst, await square(fs.readFileSync(P('img/c', u.k + '.webp')), 64, false));
    }
    for (const k of noAug) {
      const url = found[token(k)];
      try { if (url) fs.writeFileSync(path.join(AUG, k + '.png'), await sharp(await get(CDF + url, 30)).png().toBuffer()); } catch { /* để vòng màu theo bậc */ }
    }
    const still = [...noItem.filter(i => !fs.existsSync(P('img/it', i.k + '.webp'))).map(i => i.k),
      ...noAug.filter(k => !fs.existsSync(path.join(AUG, k + '.png')))];
    console.log('icon bổ sung từ CommunityDragon', noItem.length + noAug.length - still.length, '/', noItem.length + noAug.length, still);
    miss = miss.filter(f => !fs.existsSync(P('img/it', f)) && !fs.existsSync(path.join(AUG, f)));
  }
  console.log('icon', jobs.length, 'thiếu', miss.length, miss.slice(0, 15));
  return miss;
}

/** apiName → đường dẫn ảnh .png trên CommunityDragon, theo trường icon (.tex) của bản trích dữ liệu TFT; lưu tạm ở tools/raw */
async function cdragonIcons() {
  const f = path.join(RAW, 'cdragon-pbe-en.json');
  try {
    if (!fs.existsSync(f) || Date.now() - fs.statSync(f).mtimeMs > 86400000) fs.writeFileSync(f, await get(CDF + 'cdragon/tft/en_us.json', 300));
    const j = readJson(f), out = {};
    for (const x of [...(j.items || []), ...Object.values(j.sets || {}).flatMap(s => s.augments || [])])
      if (x.apiName && x.icon) out[x.apiName] = 'game/' + x.icon.toLowerCase().replace(/\.(tex|dds)$/, '.png');
    return out;
  } catch { return {}; }
}

/** dò danh sách tệp CommunityDragon (đọc luồng) tìm ảnh .png trong thư mục TFT có chứa từng token */
async function cdragonFind(tokens) {
  const out = {}, r = await fetch(CDF + 'cdragon/files.exported.txt', { headers: UA, signal: AbortSignal.timeout(300000) });
  if (!r.ok) return out;
  const dec = new TextDecoder();
  let buf = '';
  const scan = l => { if (!l.endsWith('.png') || !l.includes('/tft/')) return; const low = l.toLowerCase(); for (const t of tokens) if (!out[t] && low.includes(t)) out[t] = l; };
  for await (const ch of r.body) { buf += dec.decode(ch, { stream: true }); const lines = buf.split('\n'); buf = lines.pop(); lines.forEach(scan); }
  scan(buf);
  return out;
}

/** ghép icon thành sprite (16 cột) và ghi bảng vị trí vào data.js (window.DB.SP) */
async function sprites(db) {
  const sp = {};
  const sets = [['img/it', 'items', 64, null], ['img/t', 'traits', 48, null], [AUG, 'augs', 48, [...new Set(db.AU.map(a => a.k))]]];
  for (const [folder, name, cell, keys] of sets) {
    const base = path.isAbsolute(folder) ? folder : P(folder);
    const ext = name === 'augs' ? '.png' : '.webp';
    const list = (keys || fs.readdirSync(base).filter(f => f.endsWith(ext)).map(f => f.slice(0, -ext.length)).sort())
      .filter(k => fs.existsSync(path.join(base, k + ext)));
    const C = 16, R = Math.max(1, Math.ceil(list.length / C));
    const parts = await Promise.all(list.map(async (k, i) => {
      const im = sharp(path.join(base, k + ext)).ensureAlpha();
      const buf = await (name === 'augs' ? im.resize(cell, cell, { fit: 'fill', kernel: 'lanczos3' })
        : im.resize(cell, cell, { fit: 'inside', withoutEnlargement: true })).png().toBuffer({ resolveWithObject: true });
      const { width: w, height: h } = buf.info;
      return { input: buf.data, left: (i % C) * cell + Math.floor((cell - w) / 2), top: Math.floor(i / C) * cell + Math.floor((cell - h) / 2) };
    }));
    await sharp({ create: { width: C * cell, height: R * cell, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite(parts).webp({ quality: name === 'augs' ? 82 : 85, effort: 6 }).toFile(P('img', name + '.webp'));
    sp[name] = { c: C, r: R, i: Object.fromEntries(list.map((k, i) => [k, i])) };
    console.log('sprite', name, list.length);
  }
  const d = loadDataJs(DJ);
  writeDataJs(DJ, { ...d, SP: sp });
}

function diff(old, nw) {
  const out = { ver_old: old?.ver ?? null, ver_new: nw.ver };
  if (!old) return { ...out, first_build: true };
  for (const [key, label] of [['CH', 'units'], ['TR', 'traits'], ['IT', 'items'], ['AU', 'augments']]) {
    const a = new Map(old[key].map(x => [x.k, x])), b = new Map(nw[key].map(x => [x.k, x]));
    out[label] = { added: [...b.keys()].filter(k => !a.has(k)).map(k => b.get(k).n), removed: [...a.keys()].filter(k => !b.has(k)).map(k => a.get(k).n) };
    out[label].changed = [...b.keys()].filter(k => a.has(k) && !same(a.get(k), b.get(k)))
      .map(k => ({ k, n: b.get(k).n, fields: Object.keys(b.get(k)).filter(f => !same(a.get(k)[f], b.get(k)[f])) }));
  }
  const setOf = d => new Set(d.TR.map(t => t.k.slice(-2).replace(/\D/g, '')));
  out.new_set = !same([...setOf(old)].sort(), [...setOf(nw)].sort());
  return out;
}

const { values: a } = parseArgs({ options: { set: { type: 'string', default: '19' }, offline: { type: 'boolean' }, 'force-icons': { type: 'boolean' } } });
const old = loadDataJs(DJ);
if (old) fs.copyFileSync(DJ, path.join(RAW, 'data.prev.js'));
const V = a.offline ? readJson(path.join(RAW, 'versions.json'))[0] : await fetchRaw(a.set);
const db = build(readJson(path.join(RAW, 'mt.json')));
fs.mkdirSync(path.dirname(DJ), { recursive: true });
writeDataJs(DJ, db);
console.log('tướng', db.CH.length, 'tộc hệ', db.TR.length, 'đồ', db.IT.length, 'lõi', db.AU.length);
const left = JSON.stringify(db).match(/<TFT\w+|%i:\w+%|@\w+@/g) || [];
if (left.length) console.log('còn sót thẻ chưa thay', left.length, left.slice(0, 10));
const miss = await icons(db, V, a['force-icons']);
await sprites(db);
console.log(writeGame());
const ch = { ...diff(old, db), ddragon: V, icons_missing: miss };
fs.writeFileSync(path.join(RAW, 'changes.json'), JSON.stringify(ch, null, 1));
const summary = Object.fromEntries(Object.entries(ch).filter(([k]) => k !== 'icons_missing')
  .map(([k, v]) => [k, v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([kk, vv]) => [kk, vv.length])) : v]));
console.log('thay đổi', JSON.stringify(summary));
