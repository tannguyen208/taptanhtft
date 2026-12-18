/* ---------- CỬA HÀNG ---------- */
const SH={u:'',L:8,h:0,o:0,t:0,g:50,s:2,pick:{},comp:{}};
function pgShop(){
 const costs=[1,2,3,4,5];
 if(!SH.u){const m=models()[0];SH.u=m.cs[0].k}
 const opts=costs.map(c=>`<optgroup label="${c} vàng">${CH.filter(u=>u.c===c).sort((a,b)=>a.n.localeCompare(b.n)).map(u=>`<option value="${u.k}"${u.k===SH.u?' selected':''}>${esc(u.n)}</option>`).join('')}</optgroup>`).join('');
 const num=(id,l,v,step=1,suf='')=>`<label class="fld"><span>${l}</span><span class="in"><input type="number" id="s-${id}" value="${v}" step="${step}" min="0" inputmode="numeric">${suf?`<i>${suf}</i>`:''}</span></label>`;
 const comps=[...new Set(D.IT.filter(i=>i.g==='core').flatMap(i=>i.f))].filter(k=>IT[k]);
 return `${head('Cửa hàng và chọn đội',`Shop ra tướng theo cấp của bạn: cấp càng cao càng nhiều tướng đắt. Biết tỉ lệ này để chọn lúc roll, đọc shop đang cho gì và chọn đội hợp với tướng, đồ đang có.`)}
 <section class="box"><h4>Tỉ lệ ra tướng theo cấp</h4>${oddsTable()}
 <ul class="steps-l" style="margin-top:14px">
 <li><b>Mỗi ô shop</b> chọn mốc giá theo bảng trên, rồi chọn một tướng trong mốc đó theo số bản còn trong bể chung của 8 người. Người khác giữ càng nhiều bản, bạn càng khó gặp.</li>
 <li><b>Đội reroll tướng 1–2 vàng</b> roll ở cấp 5–6, lúc tỉ lệ ra tướng rẻ còn cao. <b>Tướng 3 vàng</b> đẹp nhất ở cấp 7 (${ODDS[7][2]}%). <b>Tướng 4 vàng</b> roll ở cấp 8 (${ODDS[8][3]}%) và lên cấp 9 nếu cần 3 sao. <b>Tướng 5 vàng</b> chỉ đáng roll từ cấp 9.</li>
 <li><b>Đọc shop:</b> nếu 2–3 shop liền ra cùng một tướng rẻ, ít người chơi tướng đó, hãy giữ lại và cân nhắc đội reroll quanh nó. Nếu shop toàn tướng của một tộc hệ, đội dùng tộc hệ đó đang mở cho bạn.</li></ul>
 <p class="leg">Số bản mỗi tướng và số tướng trong bể đếm từ dữ liệu game Mùa 19 (không tính tướng cần mở khoá). Riot có thể chỉnh tỉ lệ giữa các bản cập nhật.</p></section>
 <section class="tool"><h3>Xác suất roll trúng</h3><div class="tgrid2"><form class="form" id="fsh" onsubmit="return false">
  <fieldset><legend>Tướng cần tìm</legend><label class="fld wide"><span>Tướng</span><select id="s-u">${opts}</select></label>
  <div class="seg" style="grid-column:1/-1" role="radiogroup" aria-label="Mục tiêu">${[2,3].map(s=>`<label><input type="radio" name="ss" value="${s}"${SH.s===s?' checked':''}><span>Lên ${s}★</span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Tình hình</legend>${num('L','Cấp',SH.L)}${num('g','Vàng để roll',SH.g)}${num('h','Bạn đã có',SH.h,1,'bản')}${num('o','Người khác giữ',SH.o,1,'bản')}${num('t','Tướng cùng giá đã bị lấy',SH.t,1,'bản')}</fieldset></form>
  <div class="out" id="osh" aria-live="polite"></div></div></section>
 <section class="box"><h4>Shop đang cho gì thì chơi gì</h4><p class="leg" style="margin-top:0">Công cụ chọn đội theo tướng và mảnh đồ đang có nằm ở <a href="#shop-pick">đầu trang chủ</a>.</p></section>`;
}
/* "Shop đang cho gì thì chơi gì": khối đầu trang chủ (#shop-pick), vẽ một lần lúc tải trang (90-nav.js) */
function shopPickHTML(){
 const costs=[1,2,3,4,5],comps=[...new Set(D.IT.filter(i=>i.g==='core').flatMap(i=>i.f))].filter(k=>IT[k]);
 return `<h2>Shop đang cho gì thì chơi gì</h2>
 <p class="lede" style="margin-top:12px">Bấm vào tướng bạn đang có trên bàn, hàng chờ hoặc thấy nhiều trong shop. Bấm lần nữa để tăng số bản, đến 3 thì về 0. Thêm mảnh đồ bạn đang có để xếp đội hợp đồ nhất.</p>
 <section class="tool spk"><div class="tgrid2"><div>
 <div class="seg spk-lv" role="radiogroup" aria-label="Cấp hiện tại"><b>Cấp của bạn</b>${[4,5,6,7,8,9,10].map(l=>`<label><input type="radio" name="spkL" value="${l}"${SH.L===l?' checked':''}><span>${l}</span></label>`).join('')}</div>
 <div class="pick">${costs.map(c=>`<div class="prow"><b style="color:${CC[c]}">${c}</b><div>${CH.filter(u=>u.c===c).sort((a,b)=>!!a.ul-!!b.ul||a.n.localeCompare(b.n)).map(u=>`<button class="pu${u.ul?' ul':''}" data-pu="${u.k}" title="${esc(u.n)}${u.ul?' (cần mở khoá)':''}" style="--kc:${CC[c]}">${uimg(u,40)}<em></em></button>`).join('')}</div></div>`).join('')}</div>
 <h4>Mảnh đồ đang có</h4><div class="pick pcomp">${comps.map(k=>`<button class="pi" data-pi="${k}" title="${esc(IT[k].n)}">${iico(k,36)}<em></em></button>`).join('')}</div>
 <p style="margin-top:10px"><button class="chip" id="sclr">Xoá hết</button></p></div>
 <div class="out" id="opk" aria-live="polite"></div></div></section>`;
}
function wirePick(root){
 root.querySelectorAll('[data-pu]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.pu;SH.pick[k]=((SH.pick[k]||0)+1)%4;calcPick()}));
 root.querySelectorAll('[data-pi]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.pi;SH.comp[k]=((SH.comp[k]||0)+1)%4;calcPick()}));
 root.querySelectorAll('input[name=spkL]').forEach(r=>r.addEventListener('change',()=>{SH.L=+r.value;calcPick()}));
 root.querySelector('#sclr').addEventListener('click',()=>{SH.pick={};SH.comp={};calcPick()});
 calcPick();
}
/* số vàng đã tiêu lúc đủ bản (Infinity nếu không đủ), dùng rollSim chung; người khác giữ o bản tướng này, t bản tướng khác cùng giá */
function simRoll(u,L,need,G,o,t,N=6000){return rollSim(u,L,SH.h,G,{N,others:o,tier:t,stop:SH.h+need,targets:[SH.h+need]}).at[0]}
function calcShop(){
 const u=UK[$('#s-u').value];if(!u)return;SH.u=u.k;
 SH.s=+(document.querySelector('input[name=ss]:checked')?.value||2);
 const v=id=>Math.max(0,+$('#s-'+id).value||0);SH.L=Math.min(Math.max(v('L')||1,1),10);SH.g=v('g');SH.h=v('h');SH.o=v('o');SH.t=v('t');
 const need=Math.max(0,(SH.s===3?9:3)-SH.h),o=ODDS[SH.L][u.c-1];
 const left=POOL[u.c]-SH.h-SH.o;
 if(!need){$('#osh').innerHTML=`<p>Bạn đã đủ bản để lên ${SH.s}★.</p>`;return}
 if(!o||left<need){$('#osh').innerHTML=`<div class="ohd">${uimg(u,56)}<div><b>${esc(u.n)}</b><small>${u.c} vàng</small></div></div><p class="leg">${!o?`Ở cấp ${SH.L} shop không ra tướng ${u.c} vàng. Lên cấp trước khi roll.`:`Chỉ còn ${Math.max(left,0)} bản trong bể, không đủ ${need} bản. Đổi hướng.`}</p>`;return}
 /* so cấp hiện tại với lên 1 cấp: lên cấp trừ tiền kinh nghiệm (giả định chưa có kinh nghiệm nào ở cấp này) */
 const E=window.RULES.ECON,xpG=l=>Math.ceil((window.RULES.XP[l]||0)/E.xp_buy)*E.xp_gold;
 const cmp=[SH.L,SH.L+1].filter(l=>ODDS[l]&&ODDS[l][u.c-1]).map(l=>{const pay=l>SH.L?xpG(l):0,g=Math.max(0,SH.g-pay),h=simRoll(u,l,need,g,SH.o,SH.t,3000);return{l,pay,g,p:h.filter(x=>x<Infinity).length/h.length}});
 const h=simRoll(u,SH.L,need,Math.max(SH.g,200),SH.o,SH.t);
 const P=g=>h.filter(x=>x<=g).length/h.length;
 const pG=P(SH.g),med=h.slice().sort((a,b)=>a-b)[Math.floor(h.length/2)];
 const steps=[10,20,30,40,50,60,80,100,150].filter(g=>g<=Math.max(SH.g*2,60));
 const slot=o/100*(left)/(POOL[u.c]*nIn(u)-SH.t-SH.o-SH.h);
 $('#osh').innerHTML=`<div class="ohd">${uimg(u,56)}<div><b>Tìm ${need} bản ${esc(u.n)} để lên ${SH.s}★</b><small>Cấp ${SH.L}: ${o}% mỗi ô ra tướng ${u.c} vàng · còn ${left}/${POOL[u.c]} bản</small></div></div>
 <dl class="res"><div class="hl"><dt>Khả năng đủ bản với ${SH.g} vàng</dt><dd>${pct(pG)}</dd></div>
 <div><dt>Mỗi ô shop ra ${esc(u.n)}</dt><dd>${pct(slot)}</dd></div><div><dt>Vàng cần (một nửa số lần)</dt><dd>${med<Infinity?'~'+med:'> 200'}<small>gồm tiền mua</small></dd></div></dl>
 <h4>Khả năng theo số vàng</h4><div class="pbars">${steps.map(g=>`<div><span>${g}</span><i><b style="width:${(P(g)*100).toFixed(1)}%"></b></i><em>${pct(P(g))}</em></div>`).join('')}</div>
 <h4>Roll ngay hay lên cấp rồi roll (cùng ${SH.g} vàng)</h4><p class="leg" style="margin-top:0">${cmp.map(r=>r.pay?`Lên cấp ${r.l} (tốn ${r.pay} vàng kinh nghiệm nếu chưa có kinh nghiệm nào), còn ${r.g} vàng roll: <b>${pct(r.p)}</b>`:`Roll ở cấp ${r.l}: <b>${pct(r.p)}</b>`).join(' · ')}. Đã có sẵn kinh nghiệm thì lên cấp rẻ hơn số trên.</p>
 <p class="leg">Mô phỏng ${h.length.toLocaleString('vi-VN')} lần roll, mỗi lần 2 vàng, mua ngay khi gặp. Chưa tính người khác mua mất trong lúc bạn roll.</p>${u.ul?`<p class="pfx"><b>${esc(u.n)} là tướng mở khoá.</b> Số trên giả định bạn đã mở và tướng ra như tướng thường cùng giá. Thực tế: chưa mở thì không bao giờ ra (điều kiện: ${esc(u.ul)}); lần roll ngay sau khi mở, tướng chắc chắn nằm ở ô phải cùng; nếu đã mở mà không giữ bản nào thì tỉ lệ ra giảm dần, thấp nhất còn khoảng 1/5. Trang chưa mô phỏng các điều này.</p>`:''}`;
}
const SPK=()=>document.getElementById('spkw')||document;
function calcPick(){
 const pk=SH.pick,ic=SH.comp;
 SPK().querySelectorAll('[data-pu]').forEach(b=>{const n=pk[b.dataset.pu]||0;b.classList.toggle('on',n>0);b.querySelector('em').textContent=n||''});
 SPK().querySelectorAll('[data-pi]').forEach(b=>{const n=ic[b.dataset.pi]||0;b.classList.toggle('on',n>0);b.querySelector('em').textContent=n||''});
 const units=Object.keys(pk).filter(k=>pk[k]),cmp=Object.keys(ic).filter(k=>ic[k]);
 if(!units.length&&!cmp.length){$('#opk').innerHTML=`<p class="leg" style="margin:0">Chọn vài tướng hoặc mảnh đồ để xem đội nào hợp.</p>`;return}
 const tr={};units.forEach(k=>UK[k].tr.forEach(t=>tr[t]=(tr[t]||0)+1));
 const res=models().map(m=>{let s=0;const have=[],why=[];
  m.us.forEach(u=>{const n=pk[u.k]||0;if(!n)return;const w=(m.cs.includes(u)?3:1)*(1+(n-1)*.5)*(m.reroll&&m.cs.includes(u)?1.5:1);s+=w;have.push(u)});
  m.act.forEach(x=>{if(tr[x.t.k])s+=.25*tr[x.t.k]});
  const pool={...ic};let built=[];
  m.car.forEach(d=>d.items.forEach(i=>{if(i.f.length===2){const[a,b]=i.f;if(a===b?pool[a]>=2:pool[a]>0&&pool[b]>0){pool[a]--;pool[b]--;built.push(i)}}}));
  const part=m.car.flatMap(d=>d.items.flatMap(i=>i.f)).filter(f=>pool[f]>0&&pool[f]--).length;
  s+=built.length*1.5+part*.4;
  const cc=m.cs.map(u=>pk[u.k]||0);
  if(m.reroll&&cc.some(n=>n>=2))why.push('Đã có '+m.cs.filter(u=>(pk[u.k]||0)>=2).map(u=>esc(u.n)).join(', ')+' từ 2 bản, hợp reroll');
  if(built.length)why.push('Ghép được '+built.map(i=>esc(i.n)).join(', ')+' cho carry');
  return{m,s,have,built,why}}).filter(r=>r.s>0).sort((a,b)=>b.s-a.s).slice(0,5);
 const L=SH.L,od=ODDS[L],best=od.indexOf(Math.max(...od))+1;
 const tips=res.length?'':`<p class="leg">Chưa đội meta nào khớp, thử chọn thêm tướng.</p>`;
 $('#opk').innerHTML=`<p class="leg" style="margin-top:0">Ở cấp ${L}, shop ra nhiều nhất tướng <b style="color:${CC[best]}">${best} vàng</b> (${od[best-1]}%). Đội có carry ${best} vàng là đội dễ ráp nhất lúc này.</p>
 ${res.map((r,i)=>{const miss=r.m.us.filter(u=>!r.have.includes(u));return`<div class="pres"><header><b>${i+1}. <a href="#phan-tich/${cslug(r.m.c)}">${esc(r.m.c.n)}</a></b><small>${r.have.length}/${r.m.us.length} tướng · carry ${r.m.cs.map(u=>`${esc(u.n)} ${u.c}v`).join(', ')} · roll cấp ${r.m.L}</small></header>
 <div class="mates sm">${r.m.us.map(u=>`<span class="${r.have.includes(u)?'':'miss'}">${uimg(u,32)}</span>`).join('')}</div>
 ${r.why.length?`<p class="leg">${r.why.join('. ')}.</p>`:''}${miss.length&&r.have.length?`<p class="leg">Còn thiếu: ${miss.map(u=>esc(u.n)).join(', ')}.</p>`:''}</div>`}).join('')}${tips}`;
}
