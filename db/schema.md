# Cơ sở dữ liệu trang Leo rank ĐTCL

Dữ liệu lưu ở dạng **AON** (Adaptive Object Notation, thư viện `@aon-format/aon`, mã nguồn https://github.com/tannguyen208/aon): dạng văn bản dạng bảng, mã hoá và giải mã không mất dữ liệu, ít token hơn JSON khi gửi cho AI. Mỗi bảng là một khối `tên: @table(n) cột,...` theo sau là các dòng.

Hai file, tách theo nguồn và theo người sửa:

| File | Nội dung | Ai sửa |
|---|---|---|
| `db/game.aon` | Dữ liệu game của Riot: tướng, tộc hệ, đồ, lõi, sprite | Chỉ công cụ: `npm run sync` (tải, dựng `tools/cache/data.js`, icon, sprite, rồi mã hoá) |
| `db/meta.aon` | Nội dung biên tập: đội meta, hướng dẫn, mở khoá, rank, bảng minh hoạ | Skill `tft-meta-trend` hoặc sửa tay, sau đó `node tools/db.mjs fmt` và `node tools/check.mjs` |

Trình duyệt tải hai file này trong `js/boot.js`, giải mã bằng `vendor/aon.js`, rồi `js/db.js` dựng lại đối tượng cho giao diện (`window.DB`, `window.META`). Node dùng cùng `js/db.js` qua `tools/db.mjs`, nên công cụ thấy y hệt trình duyệt.

Quy ước: khoá chính ghi **PK**, khoá ngoại ghi **→ bảng.cột**. Thứ tự dòng có nghĩa (thứ tự hiển thị), giữ nguyên khi sửa.

## game.aon

| Bảng | Cột | Ghi chú |
|---|---|---|
| `info` | ver | đối tượng, không phải bảng: bản dữ liệu (`pbe` hoặc số bản) |
| `champions` | **k** PK, name, cost, role, role_desc, role_type, range, as, armor, mr, mana0, mana, ability, ability_html, unlock, tp, pc, ic, api | `unlock` khác rỗng là tướng cần mở khoá (chữ điều kiện). `cost` 7 là tướng đặc biệt |
| `champion_stars` | champ → champions.k, star, hp, ad | 1 dòng mỗi mốc sao |
| `champion_traits` | champ → champions.k, trait → traits.k | thứ tự = thứ tự tộc hệ trên thẻ tướng |
| `champion_damage` | champ → champions.k, i, label, type, v | các dòng sát thương của kỹ năng; `type` ph/mg/tr; `v` = giá trị theo sao |
| `damage_scaling` | champ, i → champion_damage(champ, i), stat, v | hệ số theo chỉ số (ad, ap, hp...) |
| `traits` | **k** PK, name, type, desc, icon, src | `type`: origin, class, unique |
| `trait_levels` | trait → traits.k, **slot**, count, text | mốc kích hoạt; khoá (trait, slot) vì một mốc có thể nhiều dòng (True Damage mặt A/B) |
| `items` | **k** PK, name, group, desc, en, up | `group`: core, emblem, radiant, artifact, support, comp, other; `en` = tên tiếng Anh (khoá dùng trong meta) |
| `item_stats` | item → items.k, text | dòng chỉ số |
| `item_recipe` | item → items.k, **slot**, component → items.k | công thức ghép; khoá (item, slot) vì 2 mảnh có thể giống nhau |
| `item_traits` | item → items.k, trait → traits.k | ấn cho tộc hệ |
| `augments` | **id** PK, k, name, tier, desc | `k` có thể trùng giữa các bậc (Bó Nấm, Bó Nấm II) nên dùng `id`; `tier` 1 Bạc, 2 Vàng, 3 Kim Cương |
| `augment_traits` | aug → augments.id, trait → traits.k | lõi riêng của tộc hệ |
| `augment_tags` | aug → augments.id, tag | econ, combat, item, trait, unit, misc |
| `sprite_sheets` | **sheet** PK, cols, rows | `img/<sheet>.webp` |
| `sprite_cells` | sheet → sprite_sheets.sheet, key, idx | ô của từng icon trong sprite |

Thành viên của tộc hệ không lưu riêng: suy ra từ `champion_traits`.

## meta.aon

| Bảng | Cột | Ghi chú |
|---|---|---|
| `tiers` | **tier** PK, color, note | S, A, B |
| `cost_colors` | **cost** PK, color | màu viền theo giá |
| `name_alias` | **name** PK, champ → game.champions.k | tên viết trong đội khác mã tướng (Nunu, Akali) |
| `cost_override` | **name** PK, cost | giá khác dữ liệu game (thường rỗng) |
| `comps` | **id** PK, name, tier → tiers.tier, easy, new, style, when | `id` = tên viết thường bỏ ký tự đặc biệt; `style` ví dụ "Reroll cấp 6", "Lên cấp 8" (trang đọc số cấp từ đây); `when` = khi nào nên chơi |
| `comp_units` | comp → comps.id, champ (tên tướng), carry | thứ tự = thứ tự hiển thị; `carry` true cho carry chính |
| `comp_items` | comp → comps.id, champ, **slot**, item (tên tiếng Anh, = game.items.en, không phân biệt hoa thường) | khoá (comp, champ, slot); cầm 2 món giống nhau là 2 slot. Tên tiếng Việt lấy từ game.items |
| `comp_traits` | comp → comps.id, text | nhãn tộc hệ tuỳ chọn, ví dụ "Rock 4" |
| `comp_notes` | comp → comps.id, kind, text | `kind`: step (cách chơi), item (ghi chú đồ), tip (mẹo) |
| `unlock_tips` | **champ** PK (tên tướng như trong comp_units), text, hard (1 dễ, 2 vừa, 3 khó), how (các bước, cách nhau bởi " \| ", có thể rỗng) | cách mở khoá tướng, viết một lần. Mọi tướng khoá đều phải có dòng (trang `#mo-khoa`); ở đội hiện là "Tên: text" |
| `comp_unlocks` | comp → comps.id, champ → unlock_tips.champ | đội nào hiện mẹo mở khoá của tướng nào, theo thứ tự (có thể là tướng ngoài đội, như Tibbers) |
| `comp_pos` | comp → comps.id, champ → comp_units.champ, row (1 hàng đầu … 4 hàng sau cùng), col (1–7 từ trái) | vị trí xếp đội, hiện thành bàn cờ nhỏ trong thẻ đội và link mở trang Xếp đội; tuỳ chọn, đội nào có thì tướng nào cũng phải có ô |
| `ranks` | **id** PK, name, color, goal, who, warn, easy, top | `easy`/`top` chọn "đội nên thử" cho rank |
| `rank_habits` | rank → ranks.id, title, text | thói quen nên tập |
| `level_timeline` | stage, label, color | mốc lên cấp ở mục Kiến thức nền |
| `rules` | title, text | quy tắc cơ bản |
| `hero` | comp → comps.name, carry | đối tượng: đội trên bàn cờ minh hoạ trang chủ |
| `hero_units` | row, col, champ, star, label | vị trí trên bàn cờ minh hoạ; `label` hiện tên |
| `hero_notes` | n, x, y, lines, link, row, col, dx, dy, arrow | chú thích đánh số: vị trí chữ, ô được trỏ tới, đường mũi tên SVG |

## Thao tác thường dùng

```
node tools/db.mjs tables                 # danh sách bảng, số dòng
node tools/db.mjs comp "Rock Aurora"     # toàn bộ dữ liệu một đội, dạng AON
node tools/db.mjs show champions vayne   # dòng của một bảng, lọc theo chữ
node tools/db.mjs fmt                    # sau khi sửa tay meta.aon: kiểm tra và ghi lại dạng chuẩn
node tools/check.mjs                     # kiểm tra tướng, đồ, khoá ngoại của meta so với game
node tools/check.mjs --dupes             # dòng trùng, trùng khoá, chữ lặp giữa các đội (phải sạch lỗi)
```

Thêm một đội: thêm 1 dòng `comps`, các dòng `comp_units` (đánh dấu carry), `comp_items` (slot 1, 2, 3 cho mỗi tướng), `comp_notes`, `comp_unlocks` (cùng `comp` = id; tướng mở khoá chưa có thì thêm 1 dòng `unlock_tips`), cập nhật số trong `@table(n)` hoặc chạy `node tools/db.mjs fmt` sau khi sửa bằng script. Bỏ một đội: xoá dòng của nó ở cả 6 bảng.

## Cấu trúc code

```
index.html            khung trang (HTML tĩnh), nạp css/* và js/boot.js
css/                  base, home, pages, header, plan (lộ trình đội), champ (ổ khoá, thẻ xem nhanh)
js/boot.js            tải db/*.aon, giải mã, chạy các mô-đun theo js/scripts.json
js/db.js              bảng ⇄ đối tượng (dùng chung trình duyệt và Node)
js/home.js            trang chủ: bàn cờ minh hoạ, rank, đội hình, meta, kiến thức nền
js/pages/NN-*.js      trang con và tính năng, chạy nối tiếp, dùng chung phạm vi toàn cục:
                      00-core, 10-champions, 20-traits, 30-items, 40-augments, 50-tools, 60-model (mô hình sát thương, TFX),
                      70-analysis, 75-shop, 80-flex, 85-comp-traits, 86-stars, 87-plan, 88-champ-tip, 90-nav (điều hướng, chạy cuối)
vendor/aon.js         thư viện AON (ESM), giấy phép vendor/aon.LICENSE.txt
img/                  ảnh tướng, tộc hệ, đồ và sprite
package.json          dự án Node: npm run dev | sync | sync:offline | build:data | check | fmt | db | vendor (không xuất bản)
tools/                công cụ Node (không xuất bản):
                      sync.mjs  tải dữ liệu game, icon, sprite (sharp), báo thay đổi
                      build.mjs dữ liệu trích từ game → tools/cache/data.js (render mô tả, chỉ số)
                      db.mjs    mã hoá game.aon, fmt meta.aon, xem bảng/đội; check.mjs kiểm tra; serve.mjs máy chủ dev
                      vendor.mjs chép thư viện AON vào vendor/; cache/, raw/ dữ liệu làm việc; legacy/ bản cũ (Python, script một lần)
```

Thêm một mô-đun: tạo `js/pages/NN-ten.js` và thêm đường dẫn vào `js/scripts.json` trước `90-nav.js`.

## db/rules.aon — luật game nhập tay (window.RULES)

Sửa tay khi Riot đổi luật; đối chiếu ít nhất 2 nguồn. Không chép số bể tướng vào đây: số bản mỗi tướng và số tướng theo giá luôn đếm từ db/game.aon.

| Bảng | Cột | Dùng ở |
|---|---|---|
| shop_odds | level, c1..c5 (%) | ODDS: bảng tỉ lệ shop, mô phỏng roll |
| stage_damage | stage, base | Hướng dẫn: máu mất mỗi vòng |
| level_xp | level, xp | (dự phòng) |
| rounds | id, kind (pvp/pve/boss/carousel/encounter), aug | lịch vòng, danh sách vòng PvP |
| td_levels | level, kill, win, true_pct | Tính True Damage, mặt A |
| td_side_b | lose, per_streak, win_keep | mặt B |
| td_tiers / td_rewards | min, value / min, slot, text | bậc thưởng khi đổi Hào Nhoáng |
| encounters | champ, name, rate, text, tip | trang Encounter (lời tự viết) |


## db/learn.aon (bài học, trang `#hoc`)

Viết tay, tiếng Việt, lời của mình. Trang đọc qua `tablesToLearn` → `window.LEARN`.

| Bảng | Cột | Ý nghĩa |
|---|---|---|
| `lessons` | **id** PK, no (thứ tự), title, rank → meta `ranks.id`, sum | một bài; tab rank ở trang chủ hiện các bài có `rank` của nó |
| `lesson_parts` | lesson → lessons.id, kind (why, how, bad, drill), text | vì sao, các bước, lỗi hay gặp, bài tập ván tới (theo thứ tự dòng) |
| `lesson_links` | lesson, href (`#trang` hoặc `#trang/x`), label | nút "Xem thêm trên trang" |
| `quiz` | **id** PK, lesson, q, why | câu hỏi tự kiểm tra và lời giải thích |
| `quiz_opts` | quiz → quiz.id, i, text, ok | đáp án; đúng 1 đáp án `ok: true` (trang tự xáo thứ tự) |
| `cases` | **id** PK, lesson, stage, level, gold, hp, streak (+thắng / −thua), units (tên tướng cách nhau `, `), text, q, xp ("48/60" hoặc rỗng) | tình huống luyện tập (`#hoc/tinh-huong` và cuối bài học); hp 0 = tình huống sau trận |
| `case_opts` | case → cases.id, i, text, ok, note | lựa chọn; đúng 1 `ok: true`, `note` giải thích vì sao đúng/sai |
| `glossary` | term, en, text, href | thuật ngữ, có link tới bài hoặc trang |

Bảng tính trong bài (lịch vòng, tính vàng, kinh nghiệm theo cấp) lấy số từ `db/rules.aon`: `rounds`, `stage_damage`, `level_xp`, `econ` (key, v, text: vàng cơ bản, thắng, lãi, giá kinh nghiệm, giá đổi cửa hàng) và `streak_gold` (min trận, gold).

### `db/rules.aon` → `patch_fix`

| Cột | Ý nghĩa |
|---|---|
| date, kind (champ, trait), name (tên trong game), what, old, now | chỉ số Riot đã đổi sau bản dữ liệu game đang dùng (ghi chú bản chính thức). Trang tướng và tộc hệ hiện hộp "Đã đổi". Khi `npm run sync` lấy được dữ liệu mới có số mới thì xoá các dòng đã khớp. Mô hình `60-model.js` (TFX) sửa tay theo số mới. |

Tiền mỗi vòng chỉ tính qua `window.RULES.income(vàng, độ dài chuỗi tính cả vòng này, thắng)` (js/db.js), dùng ở `#cong-cu` và `#hoc/kinh-te`. Mốc vàng chuỗi `streak_gold` chưa có trong ghi chú bản Riot: trang ghi rõ "kiểm lại trong game".

## learn.aon · skills
`id, no, name, lessons (id bài cách nhau bằng dấu cách), task (một việc cho ván tới)`. Dùng ở #chan-doan, #nhat-ky và khối "Tiếp tục" ở #hoc.

## learn.aon · cases.kind, case_opts.half
`kind`: rỗng = một đáp án, `multi` = chọn mọi lựa chọn đúng. `half`: lựa chọn chấp nhận được (tính 1 điểm, không phải tốt nhất).
