/* Lớp dữ liệu: chuyển bảng (db/*.aon) ⇄ đối tượng mà giao diện dùng.
   Chạy được cả trong trình duyệt và Node (không đụng DOM). Lược đồ: db/schema.md */

const group = (rows, key) => {
  const m = new Map();
  for (const r of rows) { const k = r[key]; if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
  return m;
};
const pick = (m, k) => m.get(k) || [];
const bySlot = l => [...l].sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
/* AON không nhận undefined: bỏ khoá rỗng khi ghi, đặt lại mặc định khi đọc */
const clean = o => { for (const k in o) if (o[k] === undefined) delete o[k]; return o; };

/* ---------- DỮ LIỆU GAME ---------- */

/** window.DB (CH, TR, IT, AU, ver, SP) → bảng */
export function gameToTables(D) {
  const t = {
    info: { ver: D.ver },
    champions: [], champion_stars: [], champion_traits: [], champion_damage: [], damage_scaling: [],
    traits: [], trait_levels: [],
    items: [], item_stats: [], item_recipe: [], item_traits: [],
    augments: [], augment_traits: [], augment_tags: [],
    sprite_sheets: [], sprite_cells: [],
  };
  for (const u of D.CH) {
    t.champions.push({ k: u.k, name: u.n, cost: u.c, role: u.ro, role_desc: u.rd, role_type: u.rt, range: u.r,
      as: u.as, armor: u.ar, mr: u.mr, mana0: u.m0, mana: u.m, ability: u.an, ability_html: u.ab, unlock: u.ul,
      tp: u.tp, pc: u.pc, ic: u.ic, api: u.api });
    const n = Math.max(u.hp.length, u.ad.length);
    for (let s = 0; s < n; s++) t.champion_stars.push(clean({ champ: u.k, star: s + 1, hp: u.hp[s], ad: u.ad[s] }));
    u.tr.forEach(tr => t.champion_traits.push({ champ: u.k, trait: tr }));
    (u.dm || []).forEach((d, i) => {
      t.champion_damage.push({ champ: u.k, i, label: d.l, type: d.ty, v: d.v });
      (d.t || []).forEach(([stat, v]) => t.damage_scaling.push({ champ: u.k, i, stat, v }));
    });
  }
  for (const x of D.TR) {
    t.traits.push({ k: x.k, name: x.n, type: x.ty, desc: x.d, icon: x.ic, src: x.src });
    /* một mốc có thể có nhiều dòng (True Damage mặt A/B), slot giữ thứ tự và làm khoá */
    x.lv.forEach(([count, text], j) => t.trait_levels.push({ trait: x.k, slot: j + 1, count, text }));
  }
  for (const i of D.IT) {
    t.items.push({ k: i.k, name: i.n, group: i.g, desc: i.d, en: i.en, up: i.up });
    i.st.forEach(text => t.item_stats.push({ item: i.k, text }));
    i.f.forEach((c, j) => t.item_recipe.push({ item: i.k, slot: j + 1, component: c })); /* 2 mảnh có thể giống nhau */
    i.tr.forEach(tr => t.item_traits.push({ item: i.k, trait: tr }));
  }
  /* mã lõi có thể trùng giữa các bậc (Bó Nấm và Bó Nấm II), nên dùng khoá thay thế id */
  D.AU.forEach((a, id) => {
    t.augments.push({ id, k: a.k, name: a.n, tier: a.r, desc: a.d });
    a.at.forEach(tr => t.augment_traits.push({ aug: id, trait: tr }));
    a.tg.forEach(tag => t.augment_tags.push({ aug: id, tag }));
  });
  for (const [sheet, s] of Object.entries(D.SP || {})) {
    t.sprite_sheets.push({ sheet, cols: s.c, rows: s.r });
    for (const [key, idx] of Object.entries(s.i)) t.sprite_cells.push({ sheet, key, idx });
  }
  return t;
}

/** bảng → window.DB (đúng hình dạng cũ để các trang không phải đổi) */
export function tablesToGame(t) {
  const st = group(t.champion_stars, 'champ'), ct = group(t.champion_traits, 'champ');
  const dm = group(t.champion_damage, 'champ'), ds = group(t.damage_scaling, 'champ');
  const CH = t.champions.map(r => {
    const stars = pick(st, r.k), sc = pick(ds, r.k);
    return {
      k: r.k, n: r.name, c: r.cost, tr: pick(ct, r.k).map(x => x.trait), ro: r.role, rd: r.role_desc, rt: r.role_type, r: r.range,
      hp: stars.filter(s => 'hp' in s).map(s => s.hp), ad: stars.filter(s => 'ad' in s).map(s => s.ad),
      as: r.as, ar: r.armor, mr: r.mr, m0: r.mana0, m: r.mana, an: r.ability, ab: r.ability_html, ul: r.unlock,
      tp: r.tp, pc: r.pc, ic: r.ic, api: r.api,
      dm: pick(dm, r.k).map(d => ({ l: d.label, ty: d.type, t: sc.filter(s => s.i === d.i).map(s => [s.stat, s.v]), v: d.v })),
    };
  });
  const tl = group(t.trait_levels, 'trait');
  const TR = t.traits.map(r => ({ k: r.k, n: r.name, ty: r.type, d: r.desc, lv: bySlot(pick(tl, r.k)).map(l => [l.count, l.text]), ic: r.icon, src: r.src,
    u: CH.filter(u => u.tr.includes(r.k)).map(u => u.k) }));
  const is = group(t.item_stats, 'item'), ir = group(t.item_recipe, 'item'), it = group(t.item_traits, 'item');
  const IT = t.items.map(r => ({ k: r.k, n: r.name, g: r.group, d: r.desc, st: pick(is, r.k).map(x => x.text), en: r.en,
    f: bySlot(pick(ir, r.k)).map(x => x.component), up: r.up, tr: pick(it, r.k).map(x => x.trait) }));
  const at = group(t.augment_traits, 'aug'), ag = group(t.augment_tags, 'aug');
  const AU = t.augments.map(r => ({ k: r.k, n: r.name, r: r.tier, d: r.desc, at: pick(at, r.id).map(x => x.trait), tg: pick(ag, r.id).map(x => x.tag) }));
  const cells = group(t.sprite_cells, 'sheet'), SP = {};
  for (const s of t.sprite_sheets) SP[s.sheet] = { c: s.cols, r: s.rows, i: Object.fromEntries(pick(cells, s.sheet).map(c => [c.key, c.idx])) };
  return { CH, TR, IT, AU, ver: t.info.ver, SP };
}

/* ---------- NỘI DUNG BIÊN TẬP (đội hình, rank, bảng minh hoạ) ---------- */

/* điều kiện mở khoá không nằm ở comp_notes: viết một lần cho mỗi tướng (unlock_tips), đội trỏ tới bằng comp_unlocks */
const NOTE_KINDS = { step: 'p', item: 'it', unlock: 'un', tip: 'tips' };

/** bảng meta → các đối tượng trang chủ dùng (C, G, R, ...). game: kết quả tablesToGame, để suy ra giá tướng */
export function tablesToMeta(t, game) {
  const alias = Object.fromEntries(t.name_alias.map(a => [a.name, a.champ]));
  const byKey = Object.fromEntries(game.CH.map(u => [u.k, u]));
  const slug = n => n.toLowerCase().replace(/[^a-z0-9]/g, '');
  const COST = {};
  const costOf = n => { const u = byKey[alias[n] || slug(n)]; return u ? u.c : undefined; };

  const cu = group(t.comp_units, 'comp'), ci = group(t.comp_items, 'comp'), cn = group(t.comp_notes, 'comp'), ctr = group(t.comp_traits, 'comp');
  const cpos = group(t.comp_pos || [], 'comp');
  const cul = group(t.comp_unlocks, 'comp'), tip = Object.fromEntries(t.unlock_tips.map(x => [x.champ, x.text]));
  const C = [], G = {};
  for (const r of t.comps) {
    const us = pick(cu, r.id), c = { n: r.name, t: r.tier };
    if (r.easy) c.e = 1;
    if (r.new) c.n2 = 1;
    c.u = us.map(x => x.champ);
    c.c = us.filter(x => x.carry).map(x => x.champ);
    c.i = {};
    for (const x of bySlot(pick(ci, r.id))) (c.i[x.champ] = c.i[x.champ] || []).push(x.item);
    const tr = pick(ctr, r.id).map(x => x.text);
    if (tr.length) c.tr = tr;
    const ps = pick(cpos, r.id).map(x => [x.champ, x.row, x.col]);
    if (ps.length) c.pos = ps;
    const g = {};
    if (r.style) g.s = r.style;
    if (r.when) g.w = r.when;
    for (const [kind, key] of Object.entries(NOTE_KINDS)) {
      const l = kind === 'unlock' ? pick(cul, r.id).map(x => `${x.champ}: ${tip[x.champ]}`)
        : pick(cn, r.id).filter(x => x.kind === kind).map(x => x.text);
      if (l.length) g[key] = l;
    }
    Object.assign(c, g);
    if (Object.keys(g).length) G[r.name] = g;
    c.u.forEach(n => { const v = costOf(n); if (v !== undefined) COST[n] = v; });
    C.push(c);
  }
  for (const o of t.cost_override) COST[o.name] = o.cost;
  const hb = group(t.rank_habits, 'rank');
  const R = t.ranks.map(r => ({ id: r.id, n: r.name, c: r.color, goal: r.goal, who: r.who, w: r.warn,
    f: clean({ e: r.easy ? 1 : undefined, top: r.top || undefined }), h: pick(hb, r.id).map(x => [x.title, x.text]) }));
  return {
    C, G, R, COST, alias,
    /* số ô tướng chiếm trên bàn (chỉ tướng khác 1): tộc hệ độc nhất ghi "chiếm N vị trí", như Baron Nashor */
    SLOTS: game.CH.reduce((o, u) => { for (const k of u.tr) { const tr = game.TR.find(x => x.k === k), m = tr && tr.ty === 'unique' && /chiếm (\d+) vị trí/.exec(tr.d || ''); if (m && +m[1] > 1) o[u.k] = +m[1]; } return o; }, {}),
    /* trang #mo-khoa: mọi tướng khoá, độ khó, các bước, đội dùng tướng đó */
    UL: t.unlock_tips.map(x => ({ n: x.champ, t: x.text, h: x.hard, how: x.how ? x.how.split(' | ') : [],
      cs: t.comp_unlocks.filter(r => r.champ === x.champ).map(r => t.comps.find(c => c.id === r.comp)?.name).filter(Boolean) })),
    /* tên đồ tiếng Việt lấy thẳng từ bảng items của game; khoá là tên tiếng Anh viết thường */
    IT: game.IT.reduce((o, i) => { const k = (i.en || '').toLowerCase(); if (k && i.g !== 'radiant' && !(k in o)) o[k] = i.n; return o; }, {}),
    CC: Object.fromEntries(t.cost_colors.map(x => [x.cost, x.color])),
    TC: Object.fromEntries(t.tiers.map(x => [x.tier, x.color])),
    TN: Object.fromEntries(t.tiers.map(x => [x.tier, x.note])),
    S: t.level_timeline.map(x => [x.stage, x.label, x.color]),
    RU: t.rules.map(x => [x.title, x.text]),
    HERO: { comp: t.hero.comp, carry: t.hero.carry, units: t.hero_units, notes: t.hero_notes },
  };
}

/* ---------- LUẬT GAME (db/rules.aon, nhập tay) ---------- */

/** bảng → window.RULES */
export function tablesToRules(t) {
  const rew = group(t.td_rewards, 'min');
  const R = {
    ODDS: Object.fromEntries(t.shop_odds.map(r => [r.level, [r.c1, r.c2, r.c3, r.c4, r.c5]])),
    DMG: Object.fromEntries(t.stage_damage.map(r => [r.stage, r.base])),
    XP: Object.fromEntries(t.level_xp.map(r => [r.level, r.xp])),
    RND: t.rounds,
    TDL: t.td_levels, TDB: t.td_side_b,
    TDT: t.td_tiers.map(x => ({ ...x, opts: bySlot(pick(rew, x.min)).map(r => r.text) })),
    ENC: t.encounters,
    ECON: Object.fromEntries((t.econ || []).map(r => [r.key, r.v])),
    STREAK: t.streak_gold || [],
  };
  /* chỉ số Riot đã đổi sau bản dữ liệu game đang dùng: hiện nhãn trên trang tướng, tộc hệ */
  R.PFX = {};
  for (const x of t.patch_fix || []) (R.PFX[x.name.toLowerCase()] = R.PFX[x.name.toLowerCase()] || []).push(x);
  const E = R.ECON, S = R.STREAK;
  /** Một hàm tính vàng dùng chung cho mọi trang: vàng đang giữ (trước khi nhận), độ dài chuỗi tính cả vòng này, thắng hay thua */
  R.streakGold = n => S.reduce((g, s) => (n >= s.min ? s.gold : g), 0);
  R.income = (gold, streak, win) => {
    const it = Math.min(E.int_max, Math.floor(Math.max(0, gold) / E.int_step)), sb = R.streakGold(streak), w = win ? E.win : 0;
    return { base: E.base, it, sb, w, tot: E.base + it + sb + w };
  };
  R.streakTxt = S.map((s, i) => `${s.min}${S[i + 1] ? (S[i + 1].min - 1 > s.min ? '–' + (S[i + 1].min - 1) : '') : '+'} trận: +${s.gold}`).join(', ');
  return R;
}

/** db/learn.aon → bài học (L), câu hỏi theo bài, thuật ngữ (G) cho trang #hoc */
export function tablesToLearn(t) {
  const parts = group(t.lesson_parts, 'lesson'), links = group(t.lesson_links, 'lesson'), qz = group(t.quiz, 'lesson'), op = group(t.quiz_opts, 'quiz');
  const L = t.lessons.map(l => {
    const p = pick(parts, l.id), k = kind => p.filter(x => x.kind === kind).map(x => x.text);
    return { id: l.id, no: l.no, t: l.title, rank: l.rank, sum: l.sum, why: k('why'), how: k('how'), bad: k('bad'), drill: k('drill'),
      links: pick(links, l.id).map(x => [x.href, x.label]),
      quiz: pick(qz, l.id).map(q => ({ id: q.id, q: q.q, why: q.why, opts: pick(op, q.id).map(o => ({ t: o.text, ok: !!o.ok })) })) };
  });
  const co = group(t.case_opts || [], 'case');
  const CS = (t.cases || []).map(c => ({ id: c.id, lesson: c.lesson, st: c.stage, lv: c.level, g: c.gold, hp: c.hp, sk: c.streak, xp: c.xp || '',
    u: c.units ? c.units.split(', ') : [], t: c.text, q: c.q, multi: c.kind === 'multi',
    /* g: 2 tốt nhất (ok), 1 chấp nhận được (half), 0 sai */
    opts: pick(co, c.id).map(o => ({ t: o.text, ok: !!o.ok, g: o.ok ? 2 : o.half ? 1 : 0, note: o.note })) }));
  /* kỹ năng (chẩn đoán, nhật ký): gom bài học, lấy tình huống của các bài đó */
  const SK = (t.skills || []).map(s => { const ls = s.lessons.split(' '); return { id: s.id, no: s.no, n: s.name, ls, task: s.task, cs: CS.filter(c => ls.includes(c.lesson)).map(c => c.id) }; });
  return { L, G: t.glossary, CS, SK };
}
