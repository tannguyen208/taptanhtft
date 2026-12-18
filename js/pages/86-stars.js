/* ---------- CẤP SAO MỤC TIÊU + ĐỒ TỪNG TƯỚNG ---------- */
const SL={3:['b3','Bắt buộc 3★'],2:['n3','Nên 3★'],1:['d3','3★ nếu dư'],0:['s2','2★ là đủ'],'-1':['s1','1–2★']};
const ehpOf=(u,s,items)=>{const x=sumStats(items);return Math.round((u.hp[s-1]+x.hp)*(1+(u.ar+x.arm+u.mr+x.mr)/200))};
function starPlan(m){
 const minC=Math.min(...m.cs.map(u=>u.c));
 return m.us.map(u=>{
  const car=m.cs.includes(u),items=m.its[u.k]||[],tank=u.r<=2&&!car;
  let lv=0,why='';
  if(u.c>=5){lv=-1;why='Tướng 5 vàng trở lên: 1 sao đã đủ mạnh để ra sân, 2 sao là phần thưởng cuối ván.'}
  else if(m.reroll&&u.c<=3){
   if(car){lv=3;const a=dpsOf(u,2,items).tot,b=dpsOf(u,3,items).tot;
    why=`Carry chính. Với đồ đề xuất, sát thương mỗi giây tăng từ ${n0(a)} (2★) lên ${n0(b)} (3★), gấp ${(b/Math.max(a,1)).toFixed(1)} lần. Đội roll ở cấp ${m.L} chính là để có 3★ này; chưa có thì tiếp tục roll, đừng lên cấp.`}
   else if(items.length){lv=2;const a=ehpOf(u,2,items),b=ehpOf(u,3,items);
    why=tank?`Tướng đỡ đòn cầm đồ. Máu hiệu dụng từ ${n0(a)} lên ${n0(b)} khi 3★, giữ carry sống lâu hơn hẳn.`:`Carry phụ cầm đồ. 3★ tăng gần gấp đôi chỉ số gốc, đội gánh được khi carry chính bị nhắm.`}
   else if(u.c<=minC){lv=1;why=`Cùng mốc giá ${u.c} vàng với carry nên sẽ gặp nhiều khi roll. Lên 3★ được thì tốt, không cần đuổi theo.`}
   else why=u.c>minC?`Đắt hơn carry, roll ở cấp ${m.L} ít gặp. 2★ là đủ.`:'Chỉ cần kích tộc hệ, 2★ là đủ.';
  }else{why=car?(u.c===4?`Carry 4 vàng: 2★ đủ thắng giữa ván, 3★ cần lên cấp 9 và roll nhiều.`:`Carry chính, 2★ là mức chuẩn cho lối chơi lên cấp.`):'2★ là đủ.';if(car&&u.c===4)lv=0}
  const sug=items.length?null:(tank?ROLE[0][1]:roleOf(u.rt)[1]).filter(k=>IT[k]).slice(0,2).map(k=>IT[k]);
  return{u,lv,why,items,sug,car};
 }).sort((a,b)=>b.lv-a.lv||b.car-a.car||a.u.c-b.u.c);
}
function starTable(m,compact){
 const rows=starPlan(m);
 return `<div class="stp">${rows.map(r=>{const[cl,lb]=SL[r.lv];return `<div class="sr"><a href="#tuong/${r.u.k}" class="su">${r.lv>=2?`<span class="pw">${uimg(r.u,compact?36:44)}${ST3}</span>`:uimg(r.u,compact?36:44)}<span><b>${esc(r.u.n)}${r.car?' ★':''}</b><small>${r.u.c} vàng · ${esc(r.u.ro)}</small></span></a>
 <span class="sb ${cl}">${lb}</span>
 <div class="si">${r.items.length?r.items.map(i=>`<a href="#trang-bi/${i.k}" title="${esc(i.n)}">${iico(i.k,30)}</a>`).join(''):r.sug.length?`<span class="muted">Nếu dư:</span>${r.sug.map(i=>`<a href="#trang-bi/${i.k}" title="${esc(i.n)}">${iico(i.k,26)}</a>`).join('')}`:''}</div>
 ${compact?'':`<p>${r.why}</p>`}</div>`}).join('')}</div>`;
}
const isReroll3=m=>m.reroll&&m.cs.some(u=>u.c<=3);
const S3C={};const s3set=m=>S3C[m.c.n]||(S3C[m.c.n]=new Set(isReroll3(m)?starPlan(m).filter(r=>r.lv>=2).map(r=>r.u.k):[]));
const ST3='<i class="st3" aria-hidden="true">★★★</i>';
const pw=(m,u,s)=>s3set(m).has(u.k)?`<span class="pw">${uimg(u,s)}${ST3}</span><span class="vh">mục tiêu 3 sao</span>`:uimg(u,s);
/* mã bàn dùng chung cho thẻ đội, nút nạp ở Xếp đội và link: vị trí lấy từ comp_pos, sao theo cấp sao mục tiêu ở trên */
function compStar(m,u){return s3set(m).has(u.k)?3:2}
function compCode(c){const m=model(c);if(!c.pos)return '';
 return c.pos.map(([n,r,k])=>{const u=UK[ck(n)];return u?`${(r-1)*7+k-1}-${u.k}-${compStar(m,u)}`:''}).filter(Boolean).join('.')}
function decoComps(){document.querySelectorAll('details.comp').forEach(d=>{if(d.dataset.s3)return;d.dataset.s3=1;const c=ALLC.find(x=>x.n===d.dataset.n);if(!c)return;const m=model(c),set=s3set(m);
 const tg=d.querySelector('summary .tags');if(tg)tg.insertAdjacentHTML('afterend',traitStrip(m));
 const col=d.querySelector('.body>div:not(.cact)');if(col){const old=col.querySelector('.traits');const w=document.createElement('div');w.className='ctraits';w.innerHTML='<h4>Tộc hệ</h4>'+traitBox(m,true);if(old)old.replaceWith(w);else col.insertBefore(w,col.querySelector('.cact'))}
 d.querySelectorAll('summary .u').forEach(el=>{const im=el.querySelector('img');const k=im&&(im.getAttribute('src')||'').match(/img\/c\/([^.]+)\./);if(k&&set.has(k[1])&&!el.querySelector('.st3'))el.insertAdjacentHTML('afterbegin',ST3)})})}
new MutationObserver(decoComps).observe(document.body,{childList:true,subtree:true});decoComps();
function starSection(m){
 if(!isReroll3(m))return `<section class="box"><h4>Cấp sao và đồ từng tướng</h4><p class="leg" style="margin-top:0">Đội ${m.reroll?'reroll tướng đắt':'lên cấp'}: mọi tướng 2★ là đủ, tướng 5 vàng 1★ đã ra sân được.</p>${starTable(m,true)}</section>`;
 const must=starPlan(m).filter(r=>r.lv===3);
 return `<section class="box"><h4>Cấp sao và đồ từng tướng</h4><p class="leg" style="margin-top:0">Đội reroll: ${must.map(r=>`<b>${esc(r.u.n)}</b>`).join(', ')} phải lên 3★ thì đội mới đủ mạnh. Tổng cần ${must.length*9} bản (9 bản mỗi tướng); giữ bản sao từ giai đoạn 2 và roll ở cấp ${m.L}.</p>${starTable(m)}</section>`;
}
/* thẻ đội trên trang chủ: chèn bảng khi mở thẻ */
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('details.comp')||!d.open||d.querySelector('.stp'))return;
 const c=ALLC.find(x=>x.n===d.dataset.n);if(!c)return;const m=model(c),col=d.querySelector('.body>div:not(.cact)');if(!col)return;
 const w=document.createElement('div');w.className='cstars';
 w.innerHTML=`<h4>Cấp sao mục tiêu</h4>${isReroll3(m)?`<p class="leg" style="margin-top:0">Bắt buộc 3★: ${starPlan(m).filter(r=>r.lv===3).map(r=>`<b>${esc(r.u.n)}</b>`).join(', ')}. Roll ở cấp ${m.L}.</p>`:''}${starTable(m,true)}<p class="leg"><a href="#phan-tich/${cslug(c)}">Xem lý do từng tướng trong Phân tích</a></p>`;
 const act=col.querySelector('.cact');col.insertBefore(w,act||null);
 if(!d.querySelector('[data-gp]')){(d.querySelector(':scope>.cact.top')||d.querySelector('summary')).insertAdjacentHTML('afterend',gamePlan(m));wireGP(d,m)}},true);
function rerollOverview(ms){
 const rr=ms.filter(isReroll3);
 return `<section class="tool"><h3>Đội reroll 1–3 vàng: tướng nào cần 3★</h3><p class="leg" style="margin-top:0">Đội reroll chỉ mạnh khi carry rẻ lên 3★. Bảng dưới liệt kê tướng bắt buộc và nên 3★ của từng đội, kèm cấp nên roll.</p>
 <div class="rlist">${rr.map(m=>{const p=starPlan(m),b=p.filter(r=>r.lv===3),n=p.filter(r=>r.lv===2);return `<a class="rcard" href="#phan-tich/${cslug(m.c)}"><header><b>${esc(m.c.n)}</b><small>${m.c.flex?'Flex · ':''}roll cấp ${m.L}</small></header>
 <div class="rs">${b.map(r=>`<span><span class="pw">${uimg(r.u,40)}${ST3}</span><small>${esc(r.u.n)}<br><b class="must">bắt buộc</b></small></span>`).join('')}${n.map(r=>`<span><span class="pw">${uimg(r.u,40)}${ST3}</span><small>${esc(r.u.n)}<br>nên có</small></span>`).join('')}</div></a>`}).join('')}</div>
 <p class="leg"><span class="st3 inl">★★★</span> trên ảnh là tướng cần lên 3 sao: bắt buộc (carry) hoặc nên có (tướng cầm đồ). Các tướng còn lại 2★ là đủ.</p></section>`;
}
