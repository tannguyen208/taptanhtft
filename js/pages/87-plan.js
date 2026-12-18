/* ---------- LỘ TRÌNH ĐỘI: đội theo cấp, vị trí, lịch lên cấp, băng chuyền, lõi ---------- */
/* tự suy ra từ đội cuối và dữ liệu tộc hệ, không phải số liệu trận đấu */
const trScore=us=>{const cnt={};us.forEach(u=>u.tr.forEach(t=>{if(TR[t]&&TR[t].ty!=='unique')cnt[t]=(cnt[t]||0)+1}));let s=0;const on=[];
 for(const k in cnt){const n=lvls(TR[k]).filter(x=>x[0]<=cnt[k]).length;if(n){s+=n;on.push(TR[k])}}return{s,on}};
function boardAt(m,lv,prev){
 const mc=lv<=4?2:lv<=6?3:4,tr=new Set(m.us.flatMap(u=>u.tr));
 const cand=[...new Set(m.us.filter(u=>u.c<=mc).concat(POOLU.filter(u=>u.c<=Math.min(mc,2)&&u.tr.some(t=>tr.has(t)))))];
 const sel=[];
 while(sel.length<lv&&sel.length<cand.length){let best=null,bs=-1e9;
  for(const u of cand){if(sel.includes(u))continue;
   const s=trScore(sel.concat(u)).s+(m.us.includes(u)?1:0)+(prev.includes(u)?.5:0)+(m.cs.includes(u)?1.2:0)+u.c*.05;
   if(s>bs){bs=s;best=u}}
  sel.push(best)}
 return sel;
}
function nextUnit(m){let best=null,bs=-1e9;const base=trScore(m.us).s;
 for(const u of POOLU){if(m.us.includes(u)||u.c<4)continue;const s=trScore(m.us.concat(u)).s-base+u.c*.3;if(s>bs){bs=s;best=u}}return best}
const ORD=[3,2,4,1,5,0,6];
function place(m,us){const g=[...Array(4)].map(()=>Array(7).fill(null));
 const put=(r,o,u)=>{for(const rr of[r,r===0?1:r===3?2:r-1,r===3?1:2,0,3]){const c=o.find(i=>!g[rr][i]);if(c!==undefined){g[rr][c]=u;return}}};
 /* tướng có trong sơ đồ comp_pos đứng đúng ô đó (cùng vị trí với thẻ đội); tướng khác mới xếp tự động */
 const fixed=new Set();(m.c.pos||[]).forEach(([n,r,k])=>{const u=us.find(x=>x.k===UK[ck(n)]?.k);if(u&&!g[r-1][k-1]){g[r-1][k-1]=u;fixed.add(u)}});
 us=us.filter(u=>!fixed.has(u));
 const car=us.filter(u=>m.cs.includes(u)),rest=us.filter(u=>!m.cs.includes(u));
 const sin=u=>/Assassin/.test(u.rt);
 rest.filter(u=>u.r<=1&&!sin(u)).sort((a,b)=>b.hp[1]*(b.ar+b.mr)-a.hp[1]*(a.ar+a.mr)).forEach(u=>put(0,ORD,u));
 car.forEach((u,i)=>{if(sin(u))put(3,[6,5,0,1],u);else if(u.r<=2)put(1,[2,4,3,1,5],u);else put(3,i?[6,5,0]:[0,6,1],u)});
 rest.filter(u=>sin(u)).forEach(u=>put(3,[6,5,1,0],u));
 rest.filter(u=>u.r===2&&!sin(u)).forEach(u=>put(1,ORD,u));
 rest.filter(u=>u.r>=3&&!sin(u)).forEach(u=>put(3,[1,5,2,4,3,0,6],u));
 return g}
/* bàn cờ 3D: nền lục giác nghiêng, tướng đứng thẳng trên ô (sao, đồ trên đầu; vòng sáng dưới chân carry), hàng tướng kèm đồ bên dưới */
const gbStar=(m,u)=>u.c>=5?'★':(typeof compStar==='function'?compStar(m,u):2)===3?'★★★':'★★';
/* thứ tự hiện: carry trước, rồi tướng cầm đồ hoặc cần 3★, sau cùng tướng kích hệ/phụ (đắt trước); tướng vừa thêm khi lên cấp hiện cuối */
const gbOrder=(m,us,hl)=>{const s3=typeof s3set==='function'?s3set(m):new Set(),grp=u=>u===hl?3:m.cs.includes(u)?0:((m.its[u.k]||[]).length||s3.has(u.k))?1:2;
 const o=us.slice().sort((a,b)=>grp(a)-grp(b)||(grp(a)?b.c-a.c:m.cs.indexOf(a)-m.cs.indexOf(b)));const d={};o.forEach((u,i)=>d[u.k]=(i*.07+grp(u)*.14).toFixed(2));return d};
const hexB=(m,us,hl)=>{const dl=gbOrder(m,us,hl),slots=us.reduce((a,u)=>a+(window.META.SLOTS[u.k]||1),0);let s3=0;
 const rows=place(m,us).map((row,r)=>`<div class="gb-r${r%2?' odd':''}" data-r="${r+1}">${row.map(u=>{if(!u)return '<span class="gb-c"><i class="gb-h"></i></span>';const car=m.cs.includes(u),its=m.its[u.k]||[],st=gbStar(m,u);if(st.length===3)s3++;
  return `<span class="gb-c on${car?' car':''}${hl===u?' nw':''}" style="--d:${dl[u.k]}s"><i class="gb-h"></i><span class="gb-u" style="--kc:${CC[u.c]}"><span class="gb-p"><img src="img/c/${u.k}.webp" alt="" loading="lazy" title="${esc(u.n)}"></span><b class="gb-st${st.length===3?' s3':''}">${st}</b>${its.length?`<span class="gb-it">${its.map(i=>iico(i.k,18)).join('')}</span>`:''}</span></span>`}).join('')}</div>`).join('');
 return `<div class="gb" role="img" aria-label="Vị trí: ${esc(us.map(u=>u.n).join(', '))}"><div class="gb-fl">${rows}</div>
 <div class="gb-ft"><span class="gb-ax"><b>${us.length} tướng</b>${slots>us.length?` · ${slots} ô`:''} · hàng 1 gần đối thủ</span><span class="gb-lg"><span><i class="l-car">C</i>Carry</span>${s3?'<span><i class="l-3">★★★</i>Lên 3 sao</span>':''}${hl?`<span><i class="l-nw"></i>Thêm ở cấp này</span>`:''}</span></div></div>`};
/* khối Vị trí dùng riêng (trang Phân tích): dựng sẵn bàn đội cuối và bàn khi lên thêm một cấp, nút chọn cấp chuyển qua lại */
function posBox(m){
 const slots=m.us.reduce((a,u)=>a+(window.META.SLOTS[u.k]||1),0),capL=Math.min(10,Math.max(m.L,slots));
 const nx=capL<10?nextUnit(m):null,code=typeof compCode==='function'?compCode(m.c):'';
 return `<section class="box gp-pos gp-pos2"><div class="gp-ph"><h4>Vị trí</h4><span class="gp-lvt" role="group" aria-label="Chọn cấp">Cấp<button type="button" data-lv2="0" aria-pressed="true">${capL}</button>${nx?`<button type="button" data-lv2="1" aria-pressed="false">${capL+1}</button>`:''}</span></div>
 <div data-b2="0">${hexB(m,m.us)}</div>${nx?`<div data-b2="1" hidden>${hexB(m,m.us.concat(nx),nx)}</div>`:''}
 ${code?`<p class="gp-pl"><a href="#xep-doi/${code}">Mở trong Xếp đội →</a></p>`:''}</section>`;
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lv2]');if(!b)return;const box=b.closest('.gp-pos2');
 box.querySelectorAll('[data-lv2]').forEach(x=>x.setAttribute('aria-pressed',x===b));box.querySelectorAll('[data-b2]').forEach(x=>x.hidden=x.dataset.b2!==b.dataset.lv2)});
const LVP={6:['Reroll cấp 6',[[4,'2-1'],[5,'2-5'],[6,'3-2'],[7,'4-2'],[8,'5-1']]],
 7:['Reroll cấp 7',[[4,'2-1'],[5,'2-5'],[6,'3-2'],[7,'3-5'],[8,'4-5'],[9,'5-5']]],
 8:['Nhanh cấp 8',[[4,'2-1'],[5,'2-5'],[6,'3-2'],[7,'3-5'],[8,'4-1'],[9,'5-1']]],
 9:['Lên cấp 9',[[4,'2-1'],[5,'2-5'],[6,'3-2'],[7,'3-5'],[8,'4-1'],[9,'4-5'],[10,'6-1']]]};
function carousel(m){const n={},first={};let i=0;
 m.cs.concat(m.us.filter(u=>!m.cs.includes(u))).forEach(u=>(m.its[u.k]||[]).forEach(it=>(it.f||[]).forEach(f=>{n[f]=(n[f]||0)+(m.cs.includes(u)?1.01:1);if(!(f in first))first[f]=i++})));
 return Object.entries(n).sort((a,b)=>b[1]-a[1]||first[a[0]]-first[b[0]]).slice(0,8).map(([k,v])=>({i:IT[k],n:Math.round(v)})).filter(x=>x.i)}
const gpUnit=(m,u,keep)=>`<span class="gp-u${keep?'':' nw'}" title="${esc(u.n)}"><img class="up" src="img/c/${u.k}.webp" alt="" width="48" height="48" loading="lazy" style="--kc:${CC[u.c]}"><small>${esc(u.n)}</small></span>`;
/* lộ trình từng giai đoạn: suy từ lịch lên cấp (LVP), cấp roll và carry; không phải số liệu trận đấu */
function stagePlan(m,lp,capL){
 const car=m.car[0],cn=car?esc(car.u.n):'carry',rr=typeof isReroll3==='function'&&isReroll3(m),nx=capL<10?nextUnit(m):null;
 const gold=car?rollCost(car.u,car.star,m.L):null;
 const rows=lp[1].map(([l,st])=>{let act,g;
  if(l<m.L){g=st.startsWith('2-')?(l===4?'giữ mảnh, ghép sớm':'giữ 10–20'):'giữ 30–50';
   act=l===4?'Đặt tướng mạnh nhất đang có, ghép món đầu tiên cho tướng đánh tạm. Chọn lõi giữ lựa chọn mở.'
    :st.startsWith('2-')?`Lên cấp ${l}. Mua tướng ra cặp hoặc cùng tộc hệ với đội cuối; thắng hoặc thua liền đều được, đừng nửa vời.`
    :`Lên cấp ${l}. Xem sảnh: có ai gom ${cn} không. Chưa roll, giữ lãi.`}
  else if(l===m.L){
   if(rr){g='roll phần trên 50';act=`Lên cấp ${l} rồi roll chậm: mỗi vòng chỉ tiêu phần vàng trên 50 tới khi ${cn} ${car?car.star:3}★${gold!=null?` (tổng ~${gold} vàng)`:''}. Máu dưới 50 thì roll mạnh hơn.`}
   else{g='roll còn 10–20';act=`Lên cấp ${l} rồi roll mạnh một lần: tìm ${cn} 2★ và cặp tướng đỡ đòn chính${gold!=null&&car.star===2?` (~${gold} vàng)`:''}. Ổn định xong mới dừng.`}}
  else{g='giữ lãi, lên cấp';act=l<=capL?`Giữ lãi, lên cấp ${l} để thêm ô cho đội cuối; tướng thêm vào là tướng kích tộc hệ, không cần roll tìm.`:l===capL+1&&nx?`Đội đã ổn: giữ lãi, lên cấp ${l} để thêm ${esc(nx.n)}.`:`Đội đã ổn: giữ lãi, lên cấp ${l} để thêm tướng 4–5 vàng hoặc lên 2★ tướng chính.`}
  return {l,st,g,act,roll:l===m.L}});
 /* đội dự phòng: dùng chung nhiều mảnh đồ nhất mà không tranh cùng carry chính */
 const myC=Object.fromEntries(carousel(m).map(x=>[x.i.k,x.n]));
 const alt=A.C.filter(c=>c!==m.c).map(c=>{const o=model(c);if(car&&o.cs.some(u=>u.k===car.u.k))return null;
  const sh=carousel(o).filter(x=>myC[x.i.k]).map(x=>({i:x.i,n:Math.min(x.n,myC[x.i.k])}));const su=o.us.filter(u=>m.us.includes(u)).length;
  return {c,o,s:sh.reduce((a,x)=>a+x.n,0)+su*.5,sh,su}}).filter(x=>x&&x.s>0).sort((a,b)=>b.s-a.s).slice(0,2);
 return `<ol class="gp-route">${rows.map(r=>`<li class="${r.roll?'roll':''}"><span class="gp-rs"><b>${esc(r.st)}</b><small>Cấp ${r.l}</small></span><span class="gp-ra">${r.act}</span><span class="gp-rg">${r.g}</span></li>`).join('')}</ol>
 ${alt.length?`<div class="gp-alt"><h5>Bị tranh ${cn} thì đổi sang</h5>${alt.map(a=>`<a href="#phan-tich/${cslug(a.c)}"><b>${esc(a.c.n)}</b><small>${a.sh.length?`dùng chung mảnh ${a.sh.slice(0,3).map(x=>esc(x.i.n)).join(', ')}`:''}${a.su?`${a.sh.length?' · ':''}${a.su} tướng giữ lại được`:''}</small></a>`).join('')}<p class="leg">Đổi trước khi roll mạnh, lúc đồ còn dùng chung được. Đổi sau khi đã tiêu hết vàng thường là quá muộn.</p></div>`:''}
 <p class="leg">Lộ trình suy ra từ lịch lên cấp và cấp roll của đội, không phải số liệu trận đấu. Máu thấp hoặc đang thua chuỗi dài thì roll sớm hơn một mốc.</p>`}
function gamePlan(m){
 const L=Math.min(9,Math.max(6,m.L)),lp=LVP[L],rows=[];let prev=[];
 /* cấp roll (m.L) khác cấp đủ ô cho đội cuối: số ô = số tướng, Baron tính 2 */
 const slots=m.us.reduce((a,u)=>a+(window.META.SLOTS[u.k]||1),0),capL=Math.min(10,Math.max(m.L,slots));
 for(let lv=4;lv<Math.min(capL,9);lv++){const b=boardAt(m,lv,prev);rows.push({lv,b,prev});prev=b}
 const nx=capL<10?nextUnit(m):null,fin=m.us,nxt=nx?fin.concat(nx):null;
 const row=(lv,b,pv,note)=>{const t=trScore(b);return `<div class="gp-row"><span class="gp-lv">Cấp ${lv}</span><div class="gp-us">${b.map(u=>gpUnit(m,u,!pv||pv.includes(u))).join('')}</div><div class="gp-st"><b>${t.on.length}</b><small>tộc hệ kích</small><span>${t.on.slice(0,5).map(x=>tico(x.k,18)).join('')}</span>${note?`<em>${note}</em>`:''}</div></div>`};
 const tabs=[['route','Từng giai đoạn','việc cần làm'],['early','Đầu trận',rows.length?(rows.length>1?`cấp ${rows[0].lv}–${rows[rows.length-1].lv}`:`cấp ${rows[0].lv}`):''],['fin',`Cấp ${capL}`,'đội cuối']].concat(nxt?[['nxt',`Cấp ${capL+1}`,'thêm '+nx.n]]:[]);
 const carry=m.car[0],gold=carry?rollCost(carry.u,carry.star,m.L):0;
 const rollTxt=carry?(gold==null?`${esc(carry.u.n)} không bán ở cửa hàng thường, phải mở khoá`:`~${gold} vàng roll ở cấp ${m.L} để có ${esc(carry.u.n)} ${carry.star}★`):'';
 const capTxt=capL>m.L?`Đội cuối ${slots} ô: roll ở cấp ${m.L}, đủ ô ở cấp ${capL}. Trước đó bỏ bớt tướng chỉ để kích tộc hệ.`:'';
 models();const cs=carousel(m),ag=m.rk?augFor(m).slice(0,3):[];
 const code=typeof compCode==='function'?compCode(m.c):'';
 return `<section class="gp" data-gp>
 <div class="gp-pos"><div class="gp-ph"><h5>Vị trí</h5><span class="gp-lvt" role="group" aria-label="Chọn cấp">Cấp<button type="button" data-lv="fin" aria-pressed="true">${capL}</button>${nxt?`<button type="button" data-lv="nxt" aria-pressed="false">${capL+1}</button>`:''}</span></div>
  <div data-hx>${hexB(m,fin)}</div>
  ${code?`<p class="gp-pl"><a href="#xep-doi/${code}">Mở trong Xếp đội →</a></p>`:''}</div>
 <div class="gp-l"><div class="gp-tabs" role="tablist">${tabs.map(([k,a,b],i)=>`<button type="button" role="tab" aria-selected="${!i}" data-t="${k}">${a}<small>${esc(b)}</small></button>`).join('')}</div>
  <div class="gp-p" data-p="route">${stagePlan(m,lp,capL)}</div>
  <div class="gp-p" data-p="early" hidden>${rows.map(r=>row(r.lv,r.b,r.prev.length?r.prev:null)).join('')||'<p class="leg">Đội này chốt sớm, xem tab đội cuối.</p>'}<p class="leg">Viền sáng là tướng mới thêm so với cấp trước. Tướng đầu trận lấy từ đội cuối và tướng rẻ cùng tộc hệ, ưu tiên kích nhiều mốc.</p></div>
  <div class="gp-p" data-p="fin" hidden>${row(capL,fin,null,[rollTxt,capTxt].filter(Boolean).join(' '))}</div>
  ${nxt?`<div class="gp-p" data-p="nxt" hidden>${row(capL+1,nxt,fin,'Thêm tướng 4–5 vàng kích thêm mốc nhiều nhất')}</div>`:''}
 </div>
 <div class="gp-r">
  <div class="gp-lvl"><h5>Lên cấp: <b>${lp[0]}</b></h5><ol>${lp[1].map(([l,r])=>`<li class="${l===m.L?'roll':''}"><b>Cấp ${l}</b><span>${r}</span></li>`).join('')}</ol><p class="leg">Ô sáng là cấp dừng lại roll.</p></div>
  ${cs.length?`<div class="gp-car"><h5>Ưu tiên băng chuyền</h5><div>${cs.map((x,i)=>`${i?'<i>›</i>':''}<span title="${esc(x.i.n)}">${iico(x.i.k,34)}<b>×${x.n}</b></span>`).join('')}</div></div>`:''}
  ${ag.length?`<div class="gp-ag"><h5>Lõi gợi ý</h5><div>${ag.map(({a})=>`<a href="#loi" title="${esc(a.n)}">${aico(a.k,38)}<small>${esc(a.n)}</small></a>`).join('')}</div></div>`:''}
 </div></section>`;
}
function wireGP(d,m){const s=d.querySelector('[data-gp]');if(!s)return;const nx=m.L<10?nextUnit(m):null;
 /* giữ tham chiếu: ngăn chi tiết có thể chuyển bàn cờ ra khỏi khối này */
 const hx=s.querySelector('[data-hx]'),lvs=[...s.querySelectorAll('[data-lv]')];
 s.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{const t=b.dataset.t;
  s.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-selected',x===b));s.querySelectorAll('[data-p]').forEach(p=>p.hidden=p.dataset.p!==t);
  hx.innerHTML=t==='nxt'&&nx?hexB(m,m.us.concat(nx),nx):hexB(m,m.us);
  lvs.forEach(x=>x.setAttribute('aria-pressed',x.dataset.lv===(t==='nxt'?'nxt':'fin')))}));
 lvs.forEach(b=>b.addEventListener('click',()=>{const t=s.querySelector(`[data-t="${b.dataset.lv}"]`);if(t)t.click()}))}

/* phần Meta trên trang chủ: icon tộc hệ và trang bị */
/* tộc hệ được nhiều đội meta kích nhất (đếm từ mô hình của từng đội) */
(()=>{const m={};A.C.forEach(c=>model(c).act.forEach(x=>{if(x.t.ty!=='unique')m[x.t.n]=(m[x.t.n]||0)+1}));
 const T=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,12);const el=$('#mT');if(el&&A.bars){const note=el.querySelector('.note');A.bars('#mT',T,'var(--mint)');if(note)el.appendChild(note)}})();
(()=>{const TN={};D.TR.forEach(x=>{TN[x.n]=x});const IN={};D.IT.forEach(i=>{if(i.g!=='radiant'&&!IN[i.n])IN[i.n]=i});
 document.querySelectorAll('#mT .bn').forEach(b=>{const x=TN[b.dataset.n];if(x)b.insertAdjacentHTML('afterbegin',`<a href="#toc-he/${x.k}" style="line-height:0">${tico(x.k,26)}</a>`)});
 document.querySelectorAll('#mI .bn').forEach(b=>{const i=IN[b.dataset.n];if(i)b.insertAdjacentHTML('afterbegin',`<a href="#trang-bi/${i.k}" style="line-height:0">${iico(i.k,32)}</a>`)})})();
