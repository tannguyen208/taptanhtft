// Kiểm tra nội dung trang so với dữ liệu game (db/meta.aon so với db/game.aon).
//   node tools/check.mjs            kiểm tra danh sách đội meta (comps, comp_units, comp_items, comp_notes, unlock_tips, comp_unlocks)
//   node tools/check.mjs --traits   liệt kê mô tả mốc tộc hệ và hệ chưa có trong bảng TFX (js/pages/60-model.js)
//   node tools/check.mjs --sources  tìm tên trang nguồn bị lọt vào trang (phải là 0)
//   node tools/check.mjs --dupes    tìm dữ liệu trùng trong db/*.aon (dòng trùng, trùng khoá, chữ lặp giữa các đội)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, load, readTables } from './db.mjs';

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { DB, META, meta, game } = load();
const PAGES = fs.readdirSync(path.join(ROOT, 'js/pages')).sort().map(f => 'js/pages/' + f);
const pages = PAGES.map(read).join('\n');
const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
let bad = 0;
const err = m => { bad++; console.log('LỖI  ' + m); };
const warn = m => console.log('CHÚ Ý ' + m);

const arg = process.argv[2] || '';

if (arg === '--sources') {
  const re = /tftips|sotaydtcl|datatft|tactics\.tools|metatft|seemeta|op\.gg|mobalytics|lolchess|ladder/ig;
  const css = fs.readdirSync(path.join(ROOT, 'css')).map(f => 'css/' + f);
  for (const f of ['index.html', 'js/home.js', 'js/boot.js', 'js/db.js', ...PAGES, ...css, 'db/meta.aon', 'db/rules.aon', 'db/learn.aon', 'db/game.aon']) {
    /* game.aon là chữ trong game (có lõi tên "Ladder"), chỉ dò tên trang web */
    const m = (read(f).match(re) || []).filter(x => f !== 'db/game.aon' || x.toLowerCase() !== 'ladder');
    if (m.length || f.startsWith('db/') || f === 'index.html') console.log(f, m.length, [...new Set(m)].join(', '));
    bad += m.length;
  }
  console.log(bad ? `${bad} chỗ lọt tên nguồn` : 'Không có tên nguồn trên trang');
  process.exit(bad ? 1 : 0);
}

if (arg === '--dupes') {
  /* khoá của từng bảng: hai dòng cùng khoá là trùng */
  const KEYS = {
    champions: ['k'], champion_stars: ['champ', 'star'], champion_traits: ['champ', 'trait'], champion_damage: ['champ', 'i'],
    damage_scaling: ['champ', 'i', 'stat'], traits: ['k'], trait_levels: ['trait', 'slot'], items: ['k'], item_stats: ['item', 'text'],
    item_recipe: ['item', 'slot'], item_traits: ['item', 'trait'], augments: ['id'], augment_traits: ['aug', 'trait'], augment_tags: ['aug', 'tag'],
    sprite_sheets: ['sheet'], sprite_cells: ['sheet', 'key'],
    tiers: ['tier'], cost_colors: ['cost'], name_alias: ['name'], cost_override: ['name'], comps: ['id'], comp_units: ['comp', 'champ'],
    comp_items: ['comp', 'champ', 'slot'], comp_traits: ['comp', 'text'], comp_notes: ['comp', 'kind', 'text'], unlock_tips: ['champ'],
    comp_unlocks: ['comp', 'champ'], comp_pos: ['comp', 'champ'], ranks: ['id'], rank_habits: ['rank', 'title'], level_timeline: ['stage'], rules: ['title'],
    hero_units: ['row', 'col'], hero_notes: ['n'],
  };
  for (const [file, t] of [['game', game], ['meta', meta]]) for (const [name, rows] of Object.entries(t)) {
    if (!Array.isArray(rows)) continue;
    const key = KEYS[name];
    if (!key) { err(`${file}.${name}: chưa khai báo khoá trong check.mjs --dupes`); continue; }
    const seen = new Map();
    for (const r of rows) { const k = key.map(c => r[c]).join(' · '); seen.set(k, (seen.get(k) || 0) + 1); }
    for (const [k, n] of seen) if (n > 1) err(`${file}.${name}: khoá (${key}) = ${k} lặp ${n} lần`);
  }
  /* chữ giống hệt nhau ở nhiều đội: nên là dữ liệu chung (như unlock_tips) */
  const rep = new Map();
  for (const r of meta.comp_notes) rep.set(r.text, [...(rep.get(r.text) || []), r.comp]);
  for (const [tx, l] of rep) if (l.length > 1) warn(`comp_notes lặp ở ${l.join(', ')}: ${tx.slice(0, 70)}`);
  const lower = new Map();
  for (const r of meta.comp_items) { const k = r.item.toLowerCase(); if (!lower.has(k)) lower.set(k, new Set()); lower.get(k).add(r.item); }
  for (const [, s] of lower) if (s.size > 1) warn(`comp_items: một món viết nhiều kiểu: ${[...s].join(' / ')}`);
  const tips = new Set(meta.unlock_tips.map(x => x.champ));
  for (const r of meta.comp_unlocks) if (!tips.has(r.champ)) err(`comp_unlocks: ${r.comp} trỏ tới "${r.champ}" chưa có trong unlock_tips`);
  for (const x of meta.unlock_tips) if (![1, 2, 3].includes(x.hard)) err(`unlock_tips: "${x.champ}" thiếu độ khó (hard 1–3)`);
  /* vị trí xếp đội: tướng phải thuộc đội, ô trong bàn 4×7, không hai tướng một ô */
  const cell = new Set();
  for (const p of meta.comp_pos || []) {
    if (!meta.comp_units.some(u => u.comp === p.comp && u.champ === p.champ)) err(`comp_pos: ${p.comp} có "${p.champ}" không nằm trong đội`);
    if (!(p.row >= 1 && p.row <= 4 && p.col >= 1 && p.col <= 7)) err(`comp_pos: ${p.comp} ${p.champ} ở ô ngoài bàn (${p.row}, ${p.col})`);
    const k = `${p.comp} ${p.row} ${p.col}`; if (cell.has(k)) err(`comp_pos: ${p.comp} hai tướng cùng ô (${p.row}, ${p.col})`); cell.add(k);
  }
  for (const c of meta.comps) if (!(meta.comp_pos || []).some(p => p.comp === c.id)) warn(`comp_pos: đội ${c.id} chưa có sơ đồ xếp đội`);
  console.log(bad ? `${bad} chỗ trùng` : 'Không có dữ liệu trùng');
  process.exit(bad ? 1 : 0);
}

if (arg === '--traits') {
  const tfx = new Set([...pages.matchAll(/^\s*(DA_\w+):/gm)].map(m => m[1]));
  for (const t of DB.TR) {
    if (t.ty === 'unique') continue;
    const mark = tfx.has(t.k) ? '   ' : 'MỚI';
    console.log(`${mark} ${t.k}  ${t.n} (${t.ty}) | ${strip(t.d).slice(0, 260)}`);
    for (const l of t.lv) if (l[0] > 0) console.log(`        ${l[0]}: ${strip(l[1]).slice(0, 200)}`);
  }
  const gone = [...tfx].filter(k => !DB.TR.some(t => t.k === k));
  if (gone.length) console.log('\nTrong TFX nhưng không còn trong game:', gone.join(', '));
  process.exit(0);
}

// --- đội meta ---
const { C, G, IT, alias } = META;
const sl = n => n.toLowerCase().replace(/[^a-z0-9]/g, '');
const UK = Object.fromEntries(DB.CH.map(u => [u.k, u]));
const unit = n => UK[alias[n] || sl(n)];
const EN = new Set(DB.IT.filter(i => i.en).map(i => i.en.toLowerCase()));
const names = new Set(), noVi = new Set();
const tiers = {};
for (const c of C) {
  if (names.has(c.n)) err(`Trùng tên đội: ${c.n}`); names.add(c.n);
  tiers[c.t] = (tiers[c.t] || 0) + 1;
  if (!/^[SABC]$/.test(c.t)) err(`${c.n}: bậc "${c.t}" không hợp lệ`);
  for (const n of new Set([...(c.u || []), ...Object.keys(c.i || {})])) if (!unit(n)) err(`${c.n}: không có tướng "${n}" trong db/game.aon`);
  if (!c.c.length) err(`${c.n}: chưa có carry (comp_units.carry)`);
  for (const n of Object.keys(c.i || {})) if (!c.u.includes(n)) warn(`${c.n}: có đồ cho "${n}" nhưng tướng này không nằm trong đội`);
  for (const [n, l] of Object.entries(c.i || {})) for (const x of l) {
    if (!EN.has(x.toLowerCase())) err(`${c.n}: đồ "${x}" (của ${n}) không có trong db/game.aon`);
    if (!IT[x.toLowerCase()]) noVi.add(x);
  }
  if ((c.u || []).length < 6 || (c.u || []).length > 10) warn(`${c.n}: ${c.u.length} tướng`);
  if (!G[c.n]) warn(`${c.n}: chưa có hướng dẫn (style, when, comp_notes)`);
  { const st = (G[c.n] || {}).s || '', cc = (c.c || []).map(unit).filter(Boolean);
    /* "Reroll" = ở lại cấp thấp săn 3★ tướng rẻ; carry 4 vàng trở lên ở cấp 8 là đội lên cấp roll mạnh */
    if (/^Reroll/.test(st) && cc.length && cc.every(u => u.c >= 4)) err(`${c.n}: ghi "${st}" nhưng carry đều từ 4 vàng: đổi thành "Lên cấp …, roll mạnh"`); }
  const units = (c.u || []).map(unit).filter(Boolean);
  if (units.some(u => u.c >= 7) && !/9|10/.test((G[c.n] || {}).s || '')) warn(`${c.n}: có tướng 7 vàng`);
}
/* bài học (db/learn.aon): mỗi câu hỏi đúng 1 đáp án, rank có thật, link trỏ tới trang có thật */
{
  const ln = readTables('learn'), rk = new Set(meta.ranks.map(r => r.id)), les = new Set(ln.lessons.map(l => l.id));
  for (const l of ln.lessons) { if (!rk.has(l.rank)) err(`lessons: ${l.id} có rank "${l.rank}" không có trong ranks`); if (!ln.quiz.some(q => q.lesson === l.id)) warn(`lessons: ${l.id} chưa có câu hỏi`); }
  for (const q of ln.quiz) { const o = ln.quiz_opts.filter(x => x.quiz === q.id); if (o.filter(x => x.ok).length !== 1) err(`quiz: ${q.id} cần đúng 1 đáp án đúng`); if (!les.has(q.lesson)) err(`quiz: ${q.id} trỏ tới bài không có`); }
  for (const c of ln.cases || []) {
    if (!les.has(c.lesson)) err(`cases: ${c.id} trỏ tới bài không có`);
    const nOk = (ln.case_opts || []).filter(x => x.case === c.id && x.ok).length;
    if (c.kind === 'multi') {
      if (nOk < 2) err(`cases: ${c.id} chọn nhiều cần ít nhất 2 lựa chọn đúng`);
      if (!(ln.case_opts || []).some(x => x.case === c.id && !x.ok)) err(`cases: ${c.id} chọn nhiều cần ít nhất 1 lựa chọn sai`);
      if ((ln.case_opts || []).some(x => x.case === c.id && x.half)) err(`cases: ${c.id} chọn nhiều không dùng half`);
    } else if (nOk !== 1) err(`cases: ${c.id} cần đúng 1 lựa chọn đúng`);
    if ((ln.case_opts || []).some(x => x.case === c.id && x.ok && x.half)) err(`cases: ${c.id} có lựa chọn vừa ok vừa half`);
    for (const n of (c.units || '').split(', ').filter(Boolean)) {
      const u = unit(n);
      if (!u) { err(`cases: ${c.id} có tướng "${n}" không có trong db/game.aon`); continue; }
      const lv = /Cấp (\d+) trở lên/i.exec(u.ul || '');
      if (lv && c.hp && c.level < +lv[1]) err(`cases: ${c.id} có ${n} trên bàn cấp ${c.level}, nhưng ${n} cần cấp ${lv[1]} để mở khoá`);
    }
  }
  if (new Set((ln.cases || []).map(c => c.id)).size !== (ln.cases || []).length) err('cases: trùng id');
  for (const s of ln.skills || []) {
    const ls = s.lessons.split(' ');
    for (const l of ls) if (!les.has(l)) err(`skills: ${s.id} trỏ tới bài "${l}" không có`);
    const n = (ln.cases || []).filter(c => ls.includes(c.lesson)).length;
    if (n < 2) err(`skills: ${s.id} cần ít nhất 2 tình huống để chẩn đoán (đang có ${n})`);
  }
  const hashes = new Set([...pages.matchAll(/'?([a-z-]+)'?:pg[A-Z]\w*/g)].map(m => m[1]).concat(['rank', 'comps', 'meta', 'basics', 'top']));
  for (const h of [...ln.lesson_links.map(x => x.href), ...ln.glossary.map(x => x.href).filter(Boolean)]) {
    const [p, a] = h.slice(1).split('/');
    if (!hashes.has(p)) err(`learn: link "${h}" không trỏ tới trang nào`); else if (p === 'hoc' && a && !les.has(a)) err(`learn: link "${h}" trỏ tới bài không có`);
  }
}
const ids = new Set(meta.comps.map(c => c.id));
if (ids.size !== meta.comps.length) err('comps: trùng id');
for (const k of ['comp_units', 'comp_items', 'comp_traits', 'comp_notes', 'comp_unlocks']) for (const r of meta[k]) if (!ids.has(r.comp)) err(`${k}: dòng trỏ tới đội "${r.comp}" không tồn tại`);
for (const r of meta.comp_notes) if (!['step', 'item', 'tip'].includes(r.kind)) err(`comp_notes: loại "${r.kind}" không hợp lệ (${r.comp})`);
if (!C.some(c => c.n === META.HERO.comp)) err(`hero.comp "${META.HERO.comp}" không có trong danh sách đội`);
for (const u of META.HERO.units) if (!unit(u.champ)) err(`hero_units: không có tướng "${u.champ}"`);
for (const r of meta.comp_unlocks) if (!meta.unlock_tips.some(x => x.champ === r.champ)) err(`comp_unlocks: "${r.champ}" (${r.comp}) chưa có trong unlock_tips`);
/* trang #mo-khoa liệt kê mọi tướng khoá: tướng nào cũng phải có dòng unlock_tips */
for (const u of DB.CH.filter(u => u.ul)) if (!meta.unlock_tips.some(x => unit(x.champ) === u)) err(`unlock_tips: thiếu tướng khoá "${u.n}"`);
for (const x of meta.unlock_tips) if (!unit(x.champ)) err(`unlock_tips: không có tướng "${x.champ}"`);
else if (!unit(x.champ).ul) warn(`unlock_tips: "${x.champ}" không phải tướng cần mở khoá`);
if (noVi.size) warn(`Đồ hiện tên tiếng Anh ở thẻ đội trang chủ (món không có trong game.items): ${[...noVi].join(', ')}`);
console.log(`${C.length} đội: ` + Object.entries(tiers).map(([t, n]) => `${t}=${n}`).join(' ') + `; dữ liệu game bản ${DB.ver}, ${DB.CH.length} tướng`);
console.log(bad ? `${bad} lỗi` : 'Không có lỗi');
process.exit(bad ? 1 : 0);
