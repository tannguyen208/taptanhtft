/* Khởi động: tải db/*.aon, giải mã thành window.DB (dữ liệu game), window.META (nội dung biên tập) và window.RULES (luật game nhập tay),
   rồi chạy các mô-đun giao diện theo đúng thứ tự trong js/scripts.json. */
import { decode } from '../vendor/aon.js';
import { tablesToGame, tablesToMeta, tablesToRules, tablesToLearn } from './db.js';

const get = async (f, as) => { const r = await fetch(f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r[as](); };
const run = src => new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = src; s.async = false;
  s.onload = ok; s.onerror = () => no(new Error('không tải được ' + src));
  document.body.appendChild(s);
});

try {
  const [game, meta, rules, learn, scripts] = await Promise.all([get('db/game.aon', 'text'), get('db/meta.aon', 'text'), get('db/rules.aon', 'text'), get('db/learn.aon', 'text'), get('js/scripts.json', 'json')]);
  window.DB = tablesToGame(decode(game));
  window.META = tablesToMeta(decode(meta), window.DB);
  window.RULES = tablesToRules(decode(rules));
  window.LEARN = tablesToLearn(decode(learn));
  for (const s of scripts) await run(s);
} catch (e) {
  console.error(e);
  const m = document.createElement('p');
  m.className = 'boot-err';
  m.textContent = 'Không tải được dữ liệu trang. Tải lại trang để thử lại.';
  document.body.prepend(m);
}
