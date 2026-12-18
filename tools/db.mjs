// Công cụ cơ sở dữ liệu (db/*.aon). Lược đồ: db/schema.md
//   node tools/db.mjs game [tools/cache/data.js]   mã hoá dữ liệu game (đầu ra của build.mjs/sync.mjs) → db/game.aon
//   node tools/db.mjs fmt                          kiểm tra và ghi lại db/meta.aon theo dạng chuẩn sau khi sửa tay
//   node tools/db.mjs tables                       liệt kê bảng, số dòng, cột
//   node tools/db.mjs show <bảng> [chữ cần lọc]    in các dòng của một bảng (dạng AON, gọn để gửi cho AI)
//   node tools/db.mjs comp <tên hoặc id đội>        in đủ dữ liệu một đội (đội, tướng, đồ, tộc hệ, ghi chú, mở khoá)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encode, decode } from '@aon-format/aon';
import { gameToTables, tablesToGame, tablesToMeta } from '../js/db.js';

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const P = f => path.resolve(ROOT, f);
export const readTables = name => decode(fs.readFileSync(P(`db/${name}.aon`), 'utf8'));
/** dữ liệu y như trình duyệt thấy: { DB, META, game (bảng), meta (bảng) } */
export function load() {
  const game = readTables('game'), meta = readTables('meta');
  const DB = tablesToGame(game);
  return { DB, META: tablesToMeta(meta, DB), game, meta };
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** tools/cache/data.js (đầu ra của build.mjs, kèm sprite) → db/game.aon, kiểm tra giải mã lại ra đúng dữ liệu */
export function writeGame(src = 'tools/cache/data.js') {
  const win = {}; new Function('window', fs.readFileSync(P(src), 'utf8'))(win);
  const text = encode(gameToTables(win.DB));
  const back = tablesToGame(decode(text));
  for (const k of Object.keys(win.DB)) if (!same(win.DB[k], back[k])) throw new Error(`game.${k} không khớp sau khi giải mã`);
  fs.writeFileSync(P('db/game.aon'), text);
  return `db/game.aon: ${text.length} ký tự, ${win.DB.CH.length} tướng, ${win.DB.TR.length} tộc hệ, ${win.DB.IT.length} đồ, ${win.DB.AU.length} lõi`;
}
const main = () => {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'game') {
    console.log(writeGame(args[0]));
  } else if (cmd === 'fmt') {
    const t = readTables('meta');
    const { META } = load();
    fs.writeFileSync(P('db/meta.aon'), encode(t));
    console.log(`db/meta.aon hợp lệ: ${META.C.length} đội, ${META.R.length} rank`);
  } else if (cmd === 'tables') {
    for (const name of ['game', 'meta']) {
      const t = readTables(name);
      console.log(`# ${name}.aon`);
      for (const [k, v] of Object.entries(t)) console.log(Array.isArray(v) ? `${k}: ${v.length} dòng · ${Object.keys(v[0] || {}).join(', ')}` : `${k}: ${JSON.stringify(v)}`);
    }
  } else if (cmd === 'show') {
    const [table, q] = args;
    const t = { ...readTables('game'), ...readTables('meta') };
    if (!(table in t)) throw new Error(`không có bảng "${table}"; xem: node tools/db.mjs tables`);
    let rows = t[table];
    if (q && Array.isArray(rows)) rows = rows.filter(r => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
    console.log(encode({ [table]: rows }));
  } else if (cmd === 'comp') {
    const q = (args.join(' ') || '').toLowerCase();
    const m = readTables('meta');
    const c = m.comps.find(x => x.id === q || x.name.toLowerCase() === q) || m.comps.find(x => x.name.toLowerCase().includes(q));
    if (!c) throw new Error('không thấy đội ' + q);
    const of = k => m[k].filter(r => r.comp === c.id);
    const ul = of('comp_unlocks');
    console.log(encode({ comps: [c], comp_units: of('comp_units'), comp_items: of('comp_items'), comp_traits: of('comp_traits'), comp_notes: of('comp_notes'),
      comp_pos: of('comp_pos'), comp_unlocks: ul, unlock_tips: m.unlock_tips.filter(x => ul.some(u => u.champ === x.champ)) }));
  } else {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n'));
  }
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
