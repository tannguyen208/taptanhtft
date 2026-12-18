/* ---------- Bảng luật game dùng chung, Encounter, True Damage, Xếp đội, các khối ở trang Hướng dẫn ----------
   Số liệu luật: window.RULES (db/rules.aon). Bể tướng: đếm từ dữ liệu game (POOL, NPC ở 60-model.js). */
const RU2=window.RULES;
const PVP=RU2.RND.filter(r=>r.kind==='pvp').map(r=>r.id);
const stageOf=id=>+id.split('-')[0];

/* bảng tỉ lệ shop theo cấp + số bản và số tướng */
function oddsTable(){
 const costs=[1,2,3,4,5];
 return `<div class="scroll"><table class="st odds"><thead><tr><th>Cấp</th>${costs.map(c=>`<th style="color:${CC[c]}">${c} vàng</th>`).join('')}</tr></thead>
 <tbody>${Object.entries(ODDS).map(([l,r])=>`<tr><th>${l}</th>${r.map((v,i)=>`<td><span class="ob" style="--w:${v}%;--kc:${CC[i+1]}"></span>${v?v+'%':'·'}</td>`).join('')}</tr>`).join('')}</tbody>
 <tfoot><tr><th>Số bản mỗi tướng</th>${costs.map(c=>`<td>${POOL[c]}</td>`).join('')}</tr><tr><th>Số tướng trong bể</th>${costs.map(c=>`<td>${NPC[c]||0}</td>`).join('')}</tr></tfoot></table></div>`;
}
/* số tướng theo giá: tướng có sẵn, tướng mở khoá, bản mỗi tướng, tổng bản */
function poolTable(){
 const costs=[1,2,3,4,5];
 const ul=c=>CH.filter(u=>u.c===c&&u.ul).length;
 return `<div class="scroll"><table class="st pool"><thead><tr><th>Giá</th><th>Tướng có sẵn</th><th>Tướng mở khoá</th><th>Bản mỗi tướng</th><th>Tổng bản trong bể</th></tr></thead>
 <tbody>${costs.map(c=>`<tr><th style="color:${CC[c]}">${c} vàng</th><td>${NPC[c]||0}</td><td>${ul(c)||'·'}</td><td>${POOL[c]}</td><td><b>${(NPC[c]||0)*POOL[c]}</b></td></tr>`).join('')}</tbody></table></div>`;
}

/* ---------- KHỐI Ở TRANG HƯỚNG DẪN (#basics) ---------- */
const HP={hp:100,from:'3-1',alive:3};
function guideBlocks(){
 const el=$('#gdmg');if(!el)return;
 const stages=Object.keys(RU2.DMG).filter(s=>s>=2);
 el.innerHTML=`<div class="gx-dmg"><div><h4>Sát thương cơ bản theo giai đoạn</h4>
  <table class="st gdt"><thead><tr><th>Giai đoạn</th>${stages.map(s=>`<th>${s}</th>`).join('')}</tr></thead><tbody><tr><th>Cơ bản</th>${stages.map(s=>`<td>${RU2.DMG[s]}</td>`).join('')}</tr></tbody></table>
  <p class="leg">Máu mất khi thua = sát thương cơ bản của giai đoạn + số tướng địch còn sống. Ví dụ: thua ở giai đoạn 4, địch còn 3 tướng thì mất ${RU2.DMG[4]} + 3 = ${RU2.DMG[4]+3} máu.</p></div>
  <form class="form" id="fhp" onsubmit="return false"><fieldset><legend>Còn trụ được bao lâu?</legend>
  <label class="fld"><span>Máu hiện tại</span><span class="in"><input type="number" id="h-hp" value="${HP.hp}" min="1" max="100" inputmode="numeric"></span></label>
  <label class="fld"><span>Từ vòng</span><select id="h-from">${PVP.filter(r=>stageOf(r)<8).map(r=>`<option${r===HP.from?' selected':''}>${r}</option>`).join('')}</select></label>
  <label class="fld"><span>Địch còn sống mỗi trận</span><span class="in"><input type="number" id="h-al" value="${HP.alive}" min="0" max="10" inputmode="numeric"><i>tướng</i></span></label></fieldset></form>
  <div class="out" id="ohp" aria-live="polite"></div></div>`;
 $('#godds').innerHTML=oddsTable();
 $('#gpool').innerHTML=poolTable();
 $('#gpool-n').textContent=`Lên 2 sao cần 3 bản, 3 sao cần 9 bản. Tướng 4 vàng chỉ có ${POOL[4]} bản mỗi tướng, nên hai người cùng săn một tướng thì rất khó lên 3 sao.`;
 const f=$('#fhp');f.addEventListener('input',calcHP);f.addEventListener('change',calcHP);calcHP();
}
function calcHP(){
 HP.hp=Math.max(1,Math.min(100,+$('#h-hp').value||0));HP.from=$('#h-from').value;HP.alive=Math.max(0,Math.min(10,+$('#h-al').value||0));
 let hp=HP.hp,dead='';const rows=[];
 for(const r of PVP.slice(PVP.indexOf(HP.from))){const d=RU2.DMG[stageOf(r)]+HP.alive;hp-=d;rows.push([r,d,Math.max(0,hp)]);if(hp<=0){dead=r;break}}
 $('#ohp').innerHTML=`<p class="big">${dead?`Thua liên tục thì hết máu ở vòng <b>${dead}</b>`:'Trụ được tới cuối trận'}</p>
 <p class="leg">${rows.length} trận thua liên tiếp, mỗi trận địch còn ${HP.alive} tướng. Thắng xen kẽ thì lâu hơn nhiều.</p>
 <div class="hpl">${rows.map(([r,d,h])=>`<span class="${h?'':'x'}"><b>${r}</b>−${d}<i>${h}</i></span>`).join('')}</div>`;
}

/* ---------- ENCOUNTER ---------- */
function pgEnc(){
 const L=[...RU2.ENC].sort((a,b)=>b.rate-a.rate);const mx=L[0].rate;
 return `${head('Encounter Mùa 19',`Encounter là sự kiện đầu trận (vòng 1-1) đổi luật chơi cho cả sảnh: lõi bậc cao hơn, đồ hoặc tướng tặng sẵn, lên cấp rẻ hơn… Mỗi trận có tối đa một Encounter. Tỉ lệ dưới đây là khả năng ra từng loại.`)}
 <div class="encl">${L.map(e=>{const u=UK[e.champ];return `<article class="enc">${u?uimg(u,52):'<span class="up enc-x" aria-hidden="true">🦀</span>'}
  <div><h4>${esc(e.name)}</h4><p>${esc(e.text)}</p>${e.tip?`<p class="tip">${esc(e.tip)}</p>`:''}</div>
  <span class="erate"><b>${e.rate}%</b><i style="--w:${e.rate/mx*100}%"></i></span></article>`}).join('')}</div>`;
}

/* ---------- TRUE DAMAGE ---------- */
const TDS={lv:0,start:'2-1',kills:3,r:{},cash:{}};
function pgTD(){
 const t=TR.DA_TrueDamage19,L=RU2.TDL,B=RU2.TDB;
 return `${head('Tính Hào Nhoáng True Damage',`True Damage tích Hào Nhoáng qua các trận đấu người chơi. Cứ 4 trận (khi tộc hệ đang kích) bạn chọn đổi Hào Nhoáng lấy một gói thưởng theo bậc, hoặc giữ lại để lên bậc cao hơn. Bấm từng vòng để chọn mặt và kết quả.`)}
 <div class="tdi">${t?`<a class="tz" href="#toc-he/${t.k}"><span class="thx">${tico(t.k,20)}</span><span class="tzn"><b>${esc(t.n)}</b><small>${t.u.length} tướng</small></span></a>`:''}
  <ul class="steps-l"><li><b>Mặt A (thắng):</b> mỗi tướng địch gục +${L.map(x=>x.kill).join(' / ')}, thắng trận +${L.map(x=>x.win).join(' / ')} (theo mốc ${L.map(x=>x.level).join(' / ')}). Tướng True Damage gây thêm ${L.map(x=>x.true_pct+'%').join(' / ')} sát thương chuẩn.</li>
  <li><b>Mặt B (thua):</b> mỗi trận thua +${B.lose} cộng ${B.per_streak} cho mỗi trận thua liên tiếp ở mặt B (trận đầu +${B.lose+B.per_streak}). Thắng ở mặt B thì mất ${100-B.win_keep}% Hào Nhoáng (không mất sau khi hoàn thành nhiệm vụ Kim Cương) và chuỗi thua về 0.</li>
  <li><b>Đổi thưởng</b> đưa Hào Nhoáng về 0. Mỗi bậc có vài gói, khả năng ra mỗi gói như nhau.</li></ul></div>
 <section class="tool"><h3>Tính theo từng vòng</h3><form class="form td-f" id="ftd" onsubmit="return false">
  <fieldset><legend>Thiết lập</legend>
  <div class="seg" role="radiogroup" aria-label="Mốc True Damage">${L.map((x,i)=>`<label><input type="radio" name="tdl" value="${i}"${TDS.lv===i?' checked':''}><span>Mốc ${esc(x.level)}</span></label>`).join('')}</div>
  <label class="fld"><span>Kích từ vòng</span><select id="td-st">${PVP.filter(r=>stageOf(r)<=5).map(r=>`<option${r===TDS.start?' selected':''}>${r}</option>`).join('')}</select></label>
  <label class="fld"><span>Tướng địch gục mỗi trận (mặt A)</span><span class="in"><input type="number" id="td-k" value="${TDS.kills}" min="0" max="10" inputmode="numeric"></span></label></fieldset></form>
  <div class="tdg"><div class="tdrows" id="tdrows"></div><div class="out" id="otd" aria-live="polite"></div></div></section>
 <section class="box"><h4>Bậc thưởng khi đổi</h4><div class="tdt">${RU2.TDT.map(x=>`<div><b>${x.min}+</b><em>~${x.value} vàng</em><ul>${x.opts.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div>`).join('')}</div></section>`;
}
const tdTier=b=>[...RU2.TDT].reverse().find(x=>b>=x.min);
function calcTD(){
 TDS.lv=+(pg.querySelector('[name=tdl]:checked')?.value||0);TDS.start=$('#td-st').value;TDS.kills=Math.max(0,Math.min(10,+$('#td-k').value||0));
 const L=RU2.TDL[TDS.lv],B=RU2.TDB,rs=PVP.slice(PVP.indexOf(TDS.start));
 let b=0,streak=0,n=0,got=0;const out=[],cashes=[];
 for(const r of rs){const st=TDS.r[r]||{s:'A',w:1};n++;
  if(st.s==='A'){b+=TDS.kills*L.kill+(st.w?L.win:0)}
  else if(st.w){b=Math.floor(b*(String(L.level)==='Kim Cương'?(B.win_keep_prismatic??100):B.win_keep)/100);streak=0}else{streak++;b+=B.lose+B.per_streak*streak}
  let cp='';if(n%4===0){const t=tdTier(b);const on=!!TDS.cash[r];cp=`<label class="tdcp${on?' on':''}"><input type="checkbox" data-cash="${r}"${on?' checked':''}> Đổi: bậc ${t.min}+ (~${t.value} vàng)</label>`;if(on){got+=t.value;cashes.push([r,t]);b=0}}
  out.push(`<div class="tdr"><b>${r}</b><span class="tdsw" role="group" aria-label="Mặt ở ${r}"><button data-td="${r}" data-k="s" aria-pressed="${st.s==='A'}">A</button><button data-td="${r}" data-k="s" aria-pressed="${st.s==='B'}">B</button></span><span class="tdsw" role="group" aria-label="Kết quả ở ${r}"><button data-td="${r}" data-k="w" aria-pressed="${!!st.w}">Thắng</button><button data-td="${r}" data-k="w" aria-pressed="${!st.w}">Thua</button></span><em>${b}</em>${cp}</div>`)}
 $('#tdrows').innerHTML=out.join('');
 const t=tdTier(b);
 $('#otd').innerHTML=`<p class="big">${got?`Đã đổi được ~<b>${got}</b> vàng`:'Chưa đổi lần nào'}</p>
 <p>Hào Nhoáng cuối trận: <b>${b}</b> (bậc ${t.min}+, ~${t.value} vàng)</p>
 ${cashes.length?`<ul class="steps-l">${cashes.map(([r,x])=>`<li>${r}: bậc ${x.min}+ (~${x.value} vàng)</li>`).join('')}</ul>`:''}
 <p class="leg">Bậc từ 500+ trở lên lời hơn hẳn mỗi Hào Nhoáng; nếu máu còn chắc, giữ thêm 4 trận thường đáng hơn đổi sớm ở bậc thấp.</p>`;
 pg.querySelectorAll('[data-td]').forEach(x=>x.addEventListener('click',()=>{const r=x.dataset.td,st=TDS.r[r]||(TDS.r[r]={s:'A',w:1});if(x.dataset.k==='s')st.s=x.textContent;else st.w=x.textContent==='Thắng'?1:0;calcTD()}));
 pg.querySelectorAll('[data-cash]').forEach(x=>x.addEventListener('change',()=>{TDS.cash[x.dataset.cash]=x.checked;calcTD()}));
}

/* ---------- XẾP ĐỘI ---------- */
/* hai bàn A và B (so đội hiện tại với đội muốn chuyển sang); TB.cells luôn là bàn đang sửa */
const TB={b:[Array(28).fill(null),Array(28).fill(null)],cur:0,q:'',c:0,sel:-1,get cells(){return this.b[this.cur]},set cells(v){this.b[this.cur]=v}};
const codeOf=cells=>cells.map((x,i)=>x?`${i}-${x.k}-${x.s}`:'').filter(Boolean).join('.');
const tbCode=()=>codeOf(TB.cells);
const tbHash=()=>{const a=codeOf(TB.b[0]),b=codeOf(TB.b[1]);return a||b?'/'+a+(b?'~'+b:''):''};
function tbLoad(code){TB.cells=Array(28).fill(null);(code||'').split('.').forEach(p=>{const[i,k,s]=p.split('-');if(UK[k]&&+i>=0&&+i<28)TB.cells[+i]={k,s:Math.min(3,Math.max(1,+s||1))}})}
function pgTB(arg){
 if(arg!==undefined){const[a,b]=String(arg).split('~');const k=TB.cur;TB.cur=1;tbLoad(b||'');TB.cur=0;tbLoad(a||'');TB.cur=b&&k?1:0}
 const costs=[...new Set(CH.map(u=>u.c))].sort((a,b)=>a-b);
 return `${head('Xếp đội',`Bấm tướng ở danh sách để đưa lên bàn, kéo thả để đổi chỗ. Bấm một tướng trên bàn để chọn rồi bấm ô khác để chuyển (dùng được trên điện thoại). Tộc hệ tự tính bên cạnh. Link trang luôn chứa đội đang xếp để gửi cho bạn bè. Dùng bàn B để so đội hiện tại với đội muốn chuyển sang.`)}
 <div class="tb-bar"><label class="fld"><span>Nạp đội có sẵn</span><select id="tb-comp"><option value="">Chọn đội…</option>${A.C.map((c,i)=>`<option value="${i}">${esc(c.n)} (${c.t})</option>`).join('')}</select></label>
  <div class="seg tb-ab" role="tablist" aria-label="Bàn đang sửa">${['A','B'].map((x,i)=>`<label><input type="radio" name="tbab" value="${i}"${TB.cur===i?' checked':''}><span>Bàn ${x}</span></label>`).join('')}</div>
  <button class="chip" id="tb-dup">Chép sang bàn ${TB.cur?'A':'B'}</button>
  <button class="chip" id="tb-tp">Copy đội hình</button><button class="chip" id="tb-copy">Chép link bàn</button><button class="chip" id="tb-clr">Xoá bàn</button><span class="tb-n" id="tb-n"></span></div>
 <div class="xd"><div class="tb-board" id="tb-board" aria-label="Bàn cờ 4 hàng × 7 ô"></div><div id="tb-tr"></div></div>
 <section class="box tb-cmp" id="tb-cmp" aria-live="polite"></section>
 <section class="box"><div class="tb-f"><input type="search" id="tb-q" placeholder="Tìm tướng hoặc tộc hệ" value="${esc(TB.q)}" aria-label="Tìm tướng">
  <div class="seg" role="radiogroup" aria-label="Lọc theo giá"><label><input type="radio" name="tbc" value="0"${!TB.c?' checked':''}><span>Tất cả</span></label>${costs.map(c=>`<label><input type="radio" name="tbc" value="${c}"${TB.c===c?' checked':''}><span style="color:${CC[c]}">${c} vàng</span></label>`).join('')}</div></div>
 <div class="tb-pool" id="tb-pool"></div></section>`;
}
/* số ô tướng chiếm trong đội hình (Baron Nashor = 2): META.SLOTS, suy từ mô tả tộc hệ của game trong js/db.js */
const slotsOf=u=>(u&&window.META.SLOTS[u.k])||1;
const slotTag=n=>n>1?`<span class="slot2" title="Chiếm ${n} ô trong đội hình">${n} ô</span>`:'';
function tbDraw(){
 const b=$('#tb-board');if(!b)return;
 b.innerHTML=[0,1,2,3].map(r=>`<div class="tb-row${r%2?' odd':''}">${[0,1,2,3,4,5,6].map(c=>{const i=r*7+c,x=TB.cells[i],u=x&&UK[x.k];
  return `<div class="tb-cell${u?' has':''}${TB.sel===i?' sel':''}" data-cell="${i}" ${u?`draggable="true" title="${esc(u.n)} ${x.s}★"`:''} style="${u?`--kc:${CC[u.c]}`:''}">${u?`<img src="img/c/${u.k}.webp" alt="${esc(u.n)}" width="64" height="64">${slotTag(slotsOf(u))}<span class="tb-st" data-star="${i}" title="Đổi số sao">${'★'.repeat(x.s)}</span><button class="tb-x" data-rm="${i}" aria-label="Bỏ ${esc(u.n)}">×</button>`:''}</div>`}).join('')}</div>`).join('');
 const us=[...new Map(TB.cells.filter(Boolean).map(x=>[x.k,UK[x.k]])).values()];
 $('#tb-tr').innerHTML=us.length?traitBox({us}):'<p class="leg tb-empty">Tộc hệ hiện ở đây khi có tướng trên bàn.</p>';
 const on=TB.cells.filter(Boolean),n=on.length,sl=on.reduce((a,x)=>a+slotsOf(UK[x.k]),0);$('#tb-n').textContent=`${n} tướng${sl>n?` (${sl} ô)`:''} · cần cấp ${Math.max(1,sl)}${sl>10?' (quá 10 ô)':''}`;
 history.replaceState(null,'','#xep-doi'+tbHash());
 tbCmp();
 pg.querySelectorAll('.tb-pool [data-add]').forEach(x=>x.classList.toggle('on',TB.cells.some(c=>c&&c.k===x.dataset.add)));
}
/* so bàn A và B: tướng thêm/bớt, tộc hệ đổi mốc, số ô, vàng mua tướng cần thêm (chưa tính roll) */
function tbCmp(){const el=$('#tb-cmp');if(!el)return;
 const [A0,B0]=TB.b.map(cs=>cs.filter(Boolean));
 if(!A0.length||!B0.length){el.innerHTML=`<h3 class="gx-h">So hai bàn</h3><p class="leg">${!A0.length&&!B0.length?'Xếp đội vào bàn A và bàn B để so.':`Bàn ${A0.length?'B':'A'} đang trống. Bấm "Chép sang bàn" rồi sửa, hoặc nạp một đội có sẵn vào bàn đó.`}</p>`;return}
 const mp=cs=>{const m={};cs.forEach(x=>{m[x.k]=Math.max(m[x.k]||0,x.s)});return m},ma=mp(A0),mb=mp(B0);
 const add=Object.keys(mb).filter(k=>!(k in ma)),rm=Object.keys(ma).filter(k=>!(k in mb)),up=Object.keys(mb).filter(k=>k in ma&&mb[k]!==ma[k]);
 const cp=s=>3**(s-1);const buy=Object.keys(mb).reduce((g,k)=>g+Math.max(0,cp(mb[k])-(k in ma?cp(ma[k]):0))*UK[k].c,0);
 const tiers=m=>{const cnt={};Object.keys(m).forEach(k=>UK[k].tr.forEach(t=>{if(TR[t])cnt[t]=(cnt[t]||0)+1}));const o={};for(const t in cnt){const lv=lvls(TR[t]),n=lv.filter(x=>x[0]<=cnt[t]).length;o[t]={n,c:cnt[t],need:lv.map(x=>x[0])}}return o};
 const ta=tiers(ma),tb=tiers(mb),tk=[...new Set([...Object.keys(ta),...Object.keys(tb)])].filter(t=>(ta[t]?.n||0)!==(tb[t]?.n||0)).sort((x,y)=>((tb[y]?.n||0)-(ta[y]?.n||0))-((tb[x]?.n||0)-(ta[x]?.n||0)));
 const sl=cs=>cs.reduce((a,x)=>a+slotsOf(UK[x.k]),0),sa=sl(A0),sb=sl(B0);
 const chip=(k,s)=>{const u=UK[k];return `<span class="tb-cu" style="--kc:${CC[u.c]}" title="${esc(u.n)}"><img src="img/c/${k}.webp" alt="" width="36" height="36" loading="lazy"><small>${esc(u.n)}${s?` ${s}`:''}</small></span>`};
 const lvTxt=t=>{const x=ta[t],y=tb[t],need=(x||y).need;const f=v=>v&&v.n?`${need[v.n-1]}`:'0';return `${f(x)} → ${f(y)}`};
 el.innerHTML=`<h3 class="gx-h">Từ bàn A sang bàn B</h3>
 <dl class="res"><div><dt>Số ô</dt><dd>${sa} → ${sb}</dd></div><div><dt>Tộc hệ kích</dt><dd>${Object.values(ta).filter(x=>x.n).length} → ${Object.values(tb).filter(x=>x.n).length}</dd></div><div><dt>Vàng mua tướng cần thêm</dt><dd>~${buy}<small>chưa tính roll và vàng bán lại</small></dd></div></dl>
 <div class="tb-cg"><div><h5>Thêm (${add.length})</h5><div>${add.map(k=>chip(k,mb[k]>1?mb[k]+'★':'')).join('')||'<span class="leg">Không</span>'}</div></div>
 <div><h5>Bỏ (${rm.length})</h5><div>${rm.map(k=>chip(k)).join('')||'<span class="leg">Không</span>'}</div></div>
 ${up.length?`<div><h5>Đổi số sao</h5><div>${up.map(k=>chip(k,`${ma[k]}★ → ${mb[k]}★`)).join('')}</div></div>`:''}</div>
 ${tk.length?`<h5 style="margin-top:12px">Tộc hệ đổi mốc</h5><ul class="tb-tl">${tk.map(t=>{const d=(tb[t]?.n||0)-(ta[t]?.n||0);return `<li class="${d>0?'up':'dn'}">${tico(t,18)} <b>${esc(TR[t].n)}</b> <span>mốc ${lvTxt(t)}</span></li>`}).join('')}</ul>`:'<p class="leg">Tộc hệ kích giữ nguyên mốc.</p>'}
 <p class="leg">Đổi dần: giữ các tướng có ở cả hai bàn, thay từng tướng khi đã có bản thay thế để không yếu đi giữa chừng.</p>`}
function tbPool(){
 const q=TB.q.trim().toLowerCase();
 const L=CH.filter(u=>(!TB.c||u.c===TB.c)&&(!q||u.n.toLowerCase().includes(q)||u.tr.some(t=>TR[t]&&TR[t].n.toLowerCase().includes(q)))).sort((a,b)=>a.c-b.c||a.n.localeCompare(b.n));
 $('#tb-pool').innerHTML=L.map(u=>`<button class="pu${u.ul?' ul':''}" data-add="${u.k}" title="${esc(u.n)}: ${u.tr.map(t=>TR[t]?.n).filter(Boolean).join(', ')}" style="--kc:${CC[u.c]}">${uimg(u,48)}${slotTag(slotsOf(u))}<small>${esc(u.n)}</small></button>`).join('')||'<p class="leg">Không có tướng khớp.</p>';
 pg.querySelectorAll('[data-add]').forEach(x=>x.addEventListener('click',()=>{const i=TB.cells.findIndex(c=>!c);if(i<0)return;TB.cells[i]={k:x.dataset.add,s:1};tbDraw()}));
 tbDraw();
}
function wireTB(){
 tbPool();
 $('#tb-q').addEventListener('input',e=>{TB.q=e.target.value;tbPool()});
 pg.querySelectorAll('[name=tbc]').forEach(x=>x.addEventListener('change',()=>{TB.c=+x.value;tbPool()}));
 $('#tb-clr').addEventListener('click',()=>{TB.cells=Array(28).fill(null);TB.sel=-1;tbDraw()});
 pg.querySelectorAll('[name=tbab]').forEach(x=>x.addEventListener('change',()=>{TB.cur=+x.value;TB.sel=-1;$('#tb-dup').textContent='Chép sang bàn '+(TB.cur?'A':'B');tbDraw()}));
 $('#tb-dup').addEventListener('click',()=>{const o=1-TB.cur;if(TB.b[o].some(Boolean)&&!confirm(`Ghi đè bàn ${o?'B':'A'} bằng bàn đang sửa?`))return;TB.b[o]=TB.cells.map(x=>x&&{...x});tbDraw()});
 $('#tb-comp').addEventListener('change',e=>{const c=A.C[+e.target.value];if(!c)return;TB.cells=Array(28).fill(null);TB.sel=-1;
  /* cùng vị trí và sao với thẻ đội (comp_pos + cấp sao mục tiêu); đội chưa có sơ đồ thì carry ở hàng sau */
  const code=compCode(c);
  if(code)tbLoad(code);
  else{const m=model(c),ks=c.u.map(n=>ck(n)).filter(k=>UK[k]),car=new Set(c.c.map(ck));let f=0,bk=27;
   ks.forEach(k=>{const s=compStar(m,UK[k]);if(car.has(k)){TB.cells[bk--]={k,s}}else{TB.cells[f++]={k,s}}})}
  tbDraw();e.target.value=''});
 $('#tb-tp').addEventListener('click',()=>copyTeam(TB.cells.filter(Boolean).map(x=>UK[x.k]),'bàn '+(TB.cur?'B':'A')));
 $('#tb-copy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.href);b.textContent='Đã chép link'}catch(_){b.textContent='Chép tay link trên thanh địa chỉ'}setTimeout(()=>b.textContent='Sao chép link',1800)});
 const bd=$('#tb-board');let from=-1;
 bd.addEventListener('click',e=>{const rm=e.target.closest('[data-rm]');if(rm){TB.cells[+rm.dataset.rm]=null;TB.sel=-1;tbDraw();return}
  const st=e.target.closest('[data-star]');if(st){const x=TB.cells[+st.dataset.star];x.s=x.s%3+1;tbDraw();return}
  const c=e.target.closest('[data-cell]');if(!c)return;const i=+c.dataset.cell;
  if(TB.sel>=0&&TB.sel!==i){[TB.cells[TB.sel],TB.cells[i]]=[TB.cells[i],TB.cells[TB.sel]];TB.sel=-1}else TB.sel=TB.sel===i||!TB.cells[i]?-1:i;tbDraw()});
 bd.addEventListener('dragstart',e=>{const c=e.target.closest('[data-cell]');from=c?+c.dataset.cell:-1;e.dataTransfer.effectAllowed='move'});
 bd.addEventListener('dragover',e=>{if(from>=0&&e.target.closest('[data-cell]'))e.preventDefault()});
 bd.addEventListener('drop',e=>{const c=e.target.closest('[data-cell]');if(!c||from<0)return;e.preventDefault();const i=+c.dataset.cell;[TB.cells[from],TB.cells[i]]=[TB.cells[i],TB.cells[from]];from=-1;TB.sel=-1;tbDraw()});
}

/* ---------- MỞ KHOÁ TƯỚNG ---------- */
const ULV={3:['Khó','Cần cấp cao, chuỗi trận hoặc tích luỹ cả trận: lên kế hoạch từ giai đoạn 2–3.','#e05d5d'],2:['Vừa','Cần một hệ hoặc cách xếp đội riêng trong vài vòng.','#e0a84a'],1:['Dễ','Thường tự mở khi chơi đúng đội hình.','#5cb87a']};
function pgUnlock(){
 const L=window.META.UL.map(x=>({...x,u:UK[ck(x.n)]})).filter(x=>x.u);
 const card=x=>`<article class="ulk" id="mk-${x.u.k}"><a class="ulk-h" href="#tuong/${x.u.k}">${uimg(x.u,48)}<span><b>${esc(x.u.n)}</b><small>${x.u.c} vàng · ${x.u.tr.map(t=>TR[t]?esc(TR[t].n):'').filter(Boolean).join(', ')}</small></span></a>
  <p class="ulk-c"><b>Điều kiện:</b> ${esc(x.u.ul)}</p>
  ${x.how.length?`<ol class="ulk-s">${x.how.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:`<p class="ulk-t">${esc(x.t.charAt(0).toUpperCase()+x.t.slice(1))}</p>`}
  ${x.u.k==='akalitruedamage'?'<p class="leg"><a href="#true-damage">Mở trang Tính True Damage →</a></p>':''}
  ${x.cs.length?`<p class="ulk-cs">Đội dùng: ${x.cs.map(n=>`<a href="#comps" data-open="${esc(n)}">${esc(n)}</a>`).join(', ')}</p>`:''}</article>`;
 return `${head('Mở khoá tướng',`Mùa 19 có ${L.length} tướng không xuất hiện trong cửa hàng cho tới khi bạn đạt điều kiện riêng của từng tướng. Mở xong, tướng đó vào cửa hàng của riêng bạn. Dưới đây xếp theo độ khó, kèm các bước để mở chắc chắn.`)}
 <ul class="steps-l ulk-g"><li><b>Chọn trước tướng muốn mở</b> từ đầu trận và xếp đội theo điều kiện đó; đa số điều kiện được xét trong hoặc ngay sau giao tranh, nên xếp đúng trước khi trận bắt đầu.</li>
 <li><b>Mở xong có thể đổi lại đội:</b> tướng đã mở vẫn ở trong cửa hàng của bạn tới hết trận.</li>
 <li><b>Hai Akali loại trừ nhau:</b> mở Akali K/DA thì không mở được Akali True Damage và ngược lại.</li></ul>
 ${[3,2,1].map(h=>{const l=L.filter(x=>x.h===h).sort((a,b)=>b.u.c-a.u.c);const[n,d,c]=ULV[h];return l.length?`<h3 class="gx-h ulk-lv" style="--c:${c}"><span>${n}</span> ${l.length} tướng <small>${d}</small></h3><div class="ulkl">${l.map(card).join('')}</div>`:''}).join('')}`;
}

guideBlocks();
