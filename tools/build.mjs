// Dựng dữ liệu game trung gian (window.DB = {CH, TR, IT, AU, ver}) từ bản trích dữ liệu game.
//   node tools/build.mjs [tools/raw/mt.json] [tools/cache/data.js]
// Thường được gọi từ tools/sync.mjs; dùng riêng khi chỉ sửa cách dựng (render/tidy).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const STAT = { ad: 'SMCK', ap: 'SMPT', health: 'Máu', armor: 'Giáp', mr: 'Kháng Phép', magicresist: 'Kháng Phép',
  as: 'Tốc Đánh', critchance: 'Tỉ Lệ Chí Mạng', critdamage: 'ST Chí Mạng', mana: 'Năng Lượng',
  manaregen: 'Hồi Năng Lượng', omnivamp: 'Hút Máu Toàn Phần', damageamp: 'Khuếch Đại ST', durability: 'Chống Chịu' };
const SCALE = { AbilityPower: 'SMPT', AttackDamage: 'SMCK', HealthMax: 'Máu', Armor: 'Giáp', MagicResist: 'KP' };
const STYLE = { colorMagic: 'mg', colorPhysical: 'ph', colorTrue: 'tr', colorHealth: 'hp' };
const W = '[\\p{L}\\p{N}\\p{M}_]'; /* \w của Python (Unicode) */

/** round(x, n) của Python: làm tròn theo giá trị nhị phân thật, nửa chính xác thì về số chẵn */
export function pyRound(x, n = 0) {
  const p = 10 ** n, s = x * p, f = Math.floor(s);
  if (s - f === 0.5 && s / p === x) return (f % 2 === 0 ? f : f + 1) / p + 0;
  return Number(x.toFixed(n)) + 0;
}
const str = v => String(v); /* Python str(float) và String(number) cùng cho dạng ngắn nhất */

function fmt(v, pct) {
  if (v === null || v === undefined) return '?';
  if (pct === 'percentMinusOne') v = (v - 1) * 100;
  else if (pct) v = v * 100;
  v = pyRound(v, 1);
  return (v === Math.trunc(v) ? str(Math.trunc(v)) : str(v)) + (pct ? '%' : '');
}

function look(curve, row, col) {
  const pts = curve?.[row];
  if (!pts || !pts.length) return null;
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (col <= p[0][0]) return p[0][1];
  for (let i = 0; i + 1 < p.length; i++) {
    const [c0, v0] = p[i], [c1, v1] = p[i + 1];
    if (c0 <= col && col <= c1) return c1 === c0 ? v0 : v0 + (v1 - v0) * (col - c0) / (c1 - c0);
  }
  return p[p.length - 1][1];
}

const attrs = s => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
const uniq = l => [...new Set(l)];
const pyStrip = (s, chars) => { let a = 0, b = s.length; while (a < b && chars.includes(s[a])) a++; while (b > a && chars.includes(s[b - 1])) b--; return s.slice(a, b); };

function tidy(s) {
  s = s.replaceAll('\r\n', '<br>').replaceAll('\n', '<br>');
  s = s.replace(/<img[^>]*\/?>/g, '');
  s = s.replace(/<(bright|keyword)>/gi, '<b>');
  s = s.replace(/<rules>/gi, '<i class="ru">');
  s = s.replace(/<(dim)>/gi, '<i class="dm">');
  s = s.replace(new RegExp(`<(color${W}+)>`, 'gu'), (_, c) => `<span class="${c}">`);
  s = s.replace(/<TFTConditionalStyle[^>]*>/g, '').replace(/<\/TFTConditionalStyle>/g, '');
  /* đóng thẻ chung </> theo thứ tự mở */
  const out = [], stack = [];
  const close = new RegExp(`^</(bright|keyword|rules|dim|color${W}+)>$`, 'iu');
  for (const tok of s.split(new RegExp(`(<b>|<i class="${W}+">|<span class="${W}+">|</>|</${W}+>)`, 'u'))) {
    if (tok === '<b>') { stack.push('</b>'); out.push(tok); }
    else if (tok.startsWith('<i class')) { stack.push('</i>'); out.push(tok); }
    else if (tok.startsWith('<span class')) { stack.push('</span>'); out.push(tok); }
    else if (tok === '</>' || close.test(tok)) out.push(stack.length ? stack.pop() : '');
    else out.push(tok);
  }
  out.push(...stack.reverse());
  s = out.join('');
  s = s.replace(/(<br>\s*){3,}/g, '<br><br>').trim();
  return s.replace(/^(<br>)+|(<br>)+$/g, '');
}

/** stars: các cột hiện theo sao tướng; col: một cột */
function render(s, curve, { stars, attrs: calcs, col } = {}) {
  if (!s) return '';
  const src = s;
  const ct = (m, off) => {
    const a = attrs(m), row = a.row, c = a.column;
    let pct = ['percent', 'percentMinusOne'].includes(a.format) ? a.format : false;
    if (!pct) {
      const after = src.slice(off + m.length, off + m.length + 80).replace(/^(\s*<(?!TFT)[^>]*>)+/, '').slice(0, 12);
      const probe = look(curve, row, c !== undefined ? parseInt(c, 10) : (stars || [col || 1])[0]);
      if (typeof probe === 'number' && Math.abs(probe) > 0 && Math.abs(probe) < 1 && !/^\s*(giây|ô|<TFT)/.test(after)) pct = 'percent';
    }
    if (c !== undefined) return `<em>${fmt(look(curve, row, parseInt(c, 10)), pct)}</em>`;
    const cols = stars || (col ? [col] : null);
    let vals;
    if (cols) vals = cols.map(k => fmt(look(curve, row, k), pct));
    else {
      const pts = [...(curve?.[row] || [])].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      vals = pts.map(p => fmt(p[1], pct));
      if (!vals.length) vals = ['?'];
    }
    if (new Set(vals).size === 1) vals = vals.slice(0, 1);
    return '<em>' + (stars ? vals : uniq(vals)).join(' / ') + '</em>';
  };
  const at = m => {
    const a = attrs(m), calc = (calcs || {})[a.attributeID] || {};
    const vals = calc.resolved ? calc.values : null;
    const sc = (calc.terms || []).filter(t => t.type === 'scaled').map(t => t.scaling);
    let tag = sc.length ? ' <small>' + uniq(sc.filter(x => x in SCALE).map(x => SCALE[x])).join('+') + '</small>' : '';
    if (tag === ' <small></small>') tag = '';
    const cls = STYLE[a.style || ''] || 'st';
    if (!vals || !vals.length) return `<em class="${cls}">…</em>`;
    let v = vals.slice(0, 3).map(x => fmt(x, false));
    if (new Set(v).size === 1) v = v.slice(0, 1);
    return `<em class="${cls}">${v.join(' / ')}</em>${tag}`;
  };
  s = s.replace(/<TFTCurveTable[^>]*\/>/g, ct);
  s = s.replace(/<TFTAttribute[^>]*\/>/g, at);
  s = s.replace(/<TFTUnitProperty[^>]*\/>/g, '…');
  s = s.replace(/<TFT\w+[^>]*\/>/g, '');
  return tidy(s);
}

function statLine(it) {
  const cur = it.curveTable || it.curveValues || {}, parts = [];
  for (const m of (it.statLine || '').matchAll(/<TFTCurveTable[^>]*\/>/g)) {
    const a = attrs(m[0]), v = look(cur, a.row, 1);
    if (v === null || v === 0) continue;
    const ic = (a.icon || '').toLowerCase().replace('icon.', '');
    const pct = ['percent', 'percentMinusOne'].includes(a.format) ? a.format : false;
    parts.push(`+${fmt(v, pct)} ${STAT[ic] ?? a.row ?? 'null'}`);
  }
  return parts;
}

export const slug = n => n.toLowerCase().replace(/[^a-z0-9]/g, '');

function dmgTerms(ab) {
  const calcs = ab.attributeCalcs || {}, labels = {};
  for (const f of ab.footer || []) {
    const m = /^(.*?):?\s*<TFTAttribute[^>]*attributeID="([^"]+)"/.exec(f.desc || '');
    if (m) labels[m[2]] = pyStrip(m[1].replace(/<[^>]+>/g, '').trim(), ' :');
  }
  const out = [];
  let n = 0;
  for (const mm of (ab.desc || '').matchAll(/<TFTAttribute[^>]*\/>/g)) {
    const a = attrs(mm[0]);
    const st = { colorMagic: 'mg', colorPhysical: 'ph', colorTrue: 'tr' }[a.style];
    const c = calcs[a.attributeID];
    if (!st || !c || !c.resolved) continue;
    const terms = [];
    let ok = true;
    for (const t of c.terms) {
      if (!['add', 'override'].includes(t.op)) { ok = false; break; }
      const sc = t.type === 'scaled' ? { AbilityPower: 'ap', AttackDamage: 'ad' }[t.scaling] : (t.type === 'flat' ? 'f' : null);
      const co = t.coefficient || t.values || t.value;
      if (!sc || !Array.isArray(co)) { ok = false; break; }
      terms.push([sc, co.slice(0, 3).map(x => pyRound(x, 3))]);
    }
    if (!ok || !terms.length) continue;
    n++;
    const lab = labels[a.attributeID] || `Sát thương ${n}`;
    if (out.some(o => o.id === a.attributeID)) continue;
    out.push({ id: a.attributeID, l: lab, ty: st, t: terms, v: c.values.slice(0, 3).map(x => pyRound(x)) });
  }
  return out.map(({ id, ...o }) => o);
}

/** bản trích dữ liệu game (mt.json) → { CH, TR, IT, AU, ver } */
export function build(d) {
  /* ---------- tộc hệ ---------- */
  const traits = new Map();
  for (const t of d.traits) {
    const cur = t.curveTable || t.curveValues || {}, lv = [];
    (t.effects || []).forEach((e, i) => {
      if (!e.desc) return;
      lv.push([e.minUnits, render(e.desc.replace(/^\(\d+\)\s*/, ''), cur, { col: i + 1 })]);
    });
    traits.set(t.apiName, { k: t.apiName, n: t.name, ty: t.type || 'origin', d: render(t.desc || '', cur), lv,
      ic: slug(t.apiName.replace('DA_', '').replace('19', '').replace('_UniqueTrait', 'u')), src: t.apiName, u: [] });
  }
  /* ---------- tướng ---------- */
  const units = [], seen = new Set();
  for (const u of d.units) {
    if (!u.traits?.length || !u.cost || u.cost > 7) continue;
    const an = u.apiName;
    if (an.startsWith('TFT') && d.units.some(x => x.name === u.name && x.apiName.startsWith('DA_'))) continue;
    let name = u.name;
    if (name === 'Akali') name = an.includes('KDA') ? 'Akali K/DA' : 'Akali True Damage';
    if (name === 'Ngộ Không') name = 'Wukong';
    if (seen.has(name)) continue;
    seen.add(name);
    const s = u.stats, ab = u.ability || {}, cur = u.curveTable || u.curveValues || {};
    const desc = render(ab.desc || '', cur, { stars: [1, 2, 3], attrs: ab.attributeCalcs });
    const unl = u.unlock || {};
    let ul = '';
    if (Object.keys(unl).length) {
      const conds = (unl.conditions || []).map(c => c.text || render(c.description || '', c.curveValues || {}));
      ul = (unl.levelRequired ? `Cấp ${unl.levelRequired} trở lên. ` : '') + conds.filter(Boolean).join(' ');
      ul = ul.replace(/<[^>]+>/g, '').trim();
    }
    const rd = d.roleData[u.role || ''] || {};
    const dmg = s.damageByStar || [s.damage, s.damage, s.damage];
    const hp = s.hp || 0;
    const row = { k: slug(name), n: name, c: u.cost, tr: u.traitApiNames, ro: rd.name || '', rd: tidy(rd.desc || ''),
      rt: u.role || '', r: s.range ?? null, hp: [pyRound(hp), pyRound(hp * 1.8), pyRound(hp * 3.24)],
      ad: dmg.slice(0, 3).map(x => pyRound(x || 0)), as: s.attackSpeed ?? null, ar: s.armor ?? null, mr: s.magicResist ?? null,
      m0: s.initialMana ?? null, m: s.mana ?? null, an: ab.name || '', ab: desc, ul, tp: u.code || '', pc: u.poolCount || 0,
      ic: u.tileIcon || u.squareIcon || null, api: an, dm: dmgTerms(ab) };
    units.push(row);
    for (const tk of u.traitApiNames) traits.get(tk)?.u.push(row.k);
  }
  /* ---------- trang bị ---------- */
  const items = [], names = new Set(d.items.map(i => i.apiName));
  for (const it of d.items) {
    const tg = new Set(it.tags || []), an = it.apiName;
    if (an.includes('CHANGEME') || an.includes('Selector') || !it.name) continue;
    let g;
    if (tg.has('Item.Equippable.Item.Radiant')) g = 'radiant';
    else if (tg.has('Item.Equippable.Item.Artifact')) g = 'artifact';
    else if (tg.has('Item.Equippable.Item.Emblem')) g = 'emblem';
    else if (tg.has('Component')) g = 'comp';
    else if (tg.has('Item.Equippable.Item.Support')) g = 'support';
    else if (it.composition && it.composition.length === 2) g = 'core';
    else g = 'other';
    if (g === 'other' && !/Unique|Contract|Quest|Heavenscale|Thief|Tactician|Duplicator/.test(an)) continue;
    const cur = it.curveTable || it.curveValues || {};
    items.push({ k: an, n: it.name, g, d: render(it.desc || '', cur, { col: 1 }), st: statLine(it),
      en: it.en_name || '', f: it.composition || [], up: it.upgrade || '', tr: it.associatedTraits || [] });
  }
  for (const i of items) i.f = i.f.filter(x => names.has(x));
  /* ---------- lõi ---------- */
  /* Nhãn lõi: dữ liệu gốc chỉ có econ/combat/trait/misc, không gắn "item" hay "unit".
     Tự suy ra từ mô tả: nhắc tới đồ (tên món, Trang Bị, Mảnh, Tạo Tác, Rương, Găng, Nam Châm) → item;
     nhắc tới tên tướng, bản sao, nâng sao, tướng N vàng → unit; có tộc hệ đi kèm hoặc Ấn → trait. misc chỉ giữ khi không có nhãn nào khác. */
  const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRe = l => new RegExp(`(?<![\\p{L}\\p{N}])(${l.map(esc).sort((x, y) => y.length - x.length).join('|')})(?![\\p{L}\\p{N}])`, 'u');
  const itemRe = wordRe([...new Set(items.filter(i => ['comp', 'core', 'artifact', 'radiant', 'support', 'emblem'].includes(i.g)).map(i => i.n))]);
  const unitRe = wordRe([...new Set(units.map(u => u.n))]);
  const ITEM_W = /trang bị|tạo tác|mảnh|rương|găng|nam châm|thần tích/i;
  const UNIT_W = /bản sao|nâng (lên )?\d sao|lên \d sao|tướng \d vàng|tướng ngẫu nhiên|\d+ tướng|tướng (miễn phí|mới)/i;
  const augTags = (a, html) => {
    const t = html.replace(/<[^>]+>/g, ' ');
    const src = (a.manual_tags || []).filter(x => ['econ', 'combat', 'item', 'trait', 'unit'].includes(x));
    const tg = new Set(src);
    if (itemRe.test(t) || ITEM_W.test(t)) tg.add('item');
    if (unitRe.test(t) || UNIT_W.test(t)) tg.add('unit');
    if ((a.associatedTraits || []).length || /(?<![\p{L}])Ấn(?![\p{L}])|tộc hệ|tộc\/hệ/iu.test(t)) tg.add('trait');
    if (!tg.size) tg.add('misc');
    return ['econ', 'combat', 'item', 'unit', 'trait', 'misc'].filter(x => tg.has(x));
  };
  let augs = [];
  for (const a of d.augments) {
    if (!a.name || !a.desc || !['regular', 'trait', null].includes(a.type ?? null)) continue;
    const cur = a.curveTable || a.curveValues || {};
    augs.push({ k: a.apiName, n: a.name, r: { Silver: 1, Gold: 2, Prismatic: 3 }[a.rarity] || 0, d: render(a.desc, cur, { col: 1 }),
      at: a.associatedTraits || [], tg: augTags(a, render(a.desc, cur, { col: 1 })) });
  }
  const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  augs = augs.filter(a => a.r).sort((x, y) => y.r - x.r || cmp(x.n, y.n));
  const ORD = { origin: 0, class: 1, unique: 2 };
  const T = [...traits.values()].filter(t => t.u.length).sort((x, y) => (ORD[x.ty] ?? 3) - (ORD[y.ty] ?? 3) || cmp(x.n, y.n));
  return { CH: units, TR: T, IT: items, AU: augs, ver: d._metadata?.patch ?? null };
}

/** đọc tools/cache/data.js (window.DB = ...; có thể kèm window.DB.SP) */
export function loadDataJs(file) {
  if (!fs.existsSync(file)) return null;
  const win = {};
  new Function('window', fs.readFileSync(file, 'utf8'))(win);
  return win.DB;
}
export const writeDataJs = (file, db) => fs.writeFileSync(file, 'window.DB=' + JSON.stringify(db) + ';');

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const [src = 'tools/raw/mt.json', out = 'tools/cache/data.js'] = process.argv.slice(2);
  const db = build(JSON.parse(fs.readFileSync(path.resolve(ROOT, src), 'utf8')));
  writeDataJs(path.resolve(ROOT, out), db);
  const js = fs.readFileSync(path.resolve(ROOT, out), 'utf8');
  console.log('tướng', db.CH.length, 'tộc hệ', db.TR.length, 'đồ', db.IT.length, 'lõi', db.AU.length, 'byte', Buffer.byteLength(js));
  const left = js.match(/<TFT\w+|%i:\w+%|@\w+@/g) || [];
  console.log('còn sót', left.slice(0, 10), left.length);
}
