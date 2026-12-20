/* ---------- HỌC ĐTCL: bài học theo thứ tự (db/learn.aon), câu hỏi, thuật ngữ ---------- */
const LN=window.LEARN,EC=window.RULES.ECON,STK=window.RULES.STREAK;
const HS=(()=>{try{return JSON.parse(localStorage.getItem('hoc'))||{}}catch(e){return{}}})();HS.done=HS.done||[];HS.quiz=HS.quiz||{};HS.cs=HS.cs||{};HS.cs1=HS.cs1||{};HS.rv=HS.rv||{};
const hsSave=()=>{try{localStorage.setItem('hoc',JSON.stringify(HS))}catch(e){}};
/* ngày theo giờ máy; ôn lại: sai thì hẹn 1 ngày, đúng khi ôn thì 3 rồi 7 ngày, đúng 3 lần ôn là xong */
const dayStr=(d=new Date())=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return dayStr(d)};
const RV_GAP=[1,3,7];
function csAnswer(id,ok){
 if(!(id in HS.cs1))HS.cs1[id]=ok;/* lần đầu giữ riêng, không bị lần sau ghi đè */
 HS.cs[id]=ok;const r=HS.rv[id];
 if(!ok)HS.rv[id]={n:0,due:addDays(RV_GAP[0])};
 else if(r){r.n++;if(r.n>=RV_GAP.length)delete HS.rv[id];else r.due=addDays(RV_GAP[r.n])}
 hsSave();
}
const dueCases=()=>LN.CS.filter(c=>HS.rv[c.id]&&HS.rv[c.id].due<=dayStr());
const rankOf=id=>window.META.R.find(r=>r.id===id);
const qTotal=()=>LN.L.reduce((a,l)=>a+l.quiz.length,0),qOk=()=>Object.values(HS.quiz).filter(Boolean).length;
/* xáo cố định theo id: xoay vòng các lựa chọn, đổi chiều theo băm, để vị trí đáp án đúng không đoán được */
const mix=(id,a)=>{let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;const r=a.slice(h%a.length).concat(a.slice(0,h%a.length));return (h>>3)%2?[r[0],...r.slice(1).reverse()]:r};

/* bảng tính gắn với từng bài, lấy từ db/rules.aon */
const LW={
 'van-dau':()=>{const st=[...new Set(RU2.RND.map(r=>r.id.split('-')[0]))].slice(0,5);const lab={encounter:'Sự kiện',pve:'Lính',pvp:'Đấu',carousel:'Chợ',boss:'Quái'};
  return `<h3 class="gx-h">Lịch vòng</h3><div class="hl-rd">${st.map(s=>`<div class="hl-st"><b>GĐ ${s}</b>${RU2.RND.filter(r=>r.id.split('-')[0]===s).map(r=>`<span class="hl-r k-${r.kind}${r.aug?' aug':''}" title="${r.id}">${r.id.split('-')[1]}<small>${r.aug?'Lõi':lab[r.kind]||r.kind}</small></span>`).join('')}</div>`).join('')}</div>
  <p class="leg">Ô viền vàng là vòng chọn lõi. Sát thương khi thua mỗi giai đoạn: ${Object.entries(RU2.DMG).slice(0,7).map(([s,d])=>`GĐ ${s}: ${d}`).join(' · ')} (cộng thêm theo số tướng địch còn sống).</p>`},
 'kinh-te':()=>`<h3 class="gx-h">Tính vàng vòng tới</h3>
  <div class="hl-calc"><label class="fld"><span>Vàng đang giữ</span><input type="number" id="hk-g" min="0" max="200" value="34"></label>
  <label class="fld"><span>Số trận liên tiếp cùng kết quả với vòng tới</span><input type="number" id="hk-s" min="0" max="20" value="3"></label>
  <label class="fld"><span>Vòng tới</span><select id="hk-w"><option value="1">Thắng</option><option value="0">Thua</option></select></label><p class="hl-out" id="hk-o"></p></div>
  <div class="scroll"><table class="st hl-t"><thead><tr><th>Chuỗi thắng / thua</th>${STK.map((s,i)=>`<th>${s.min}${STK[i+1]?'–'+(STK[i+1].min-1):'+'} trận</th>`).join('')}</tr></thead><tbody><tr><td>Vàng thêm mỗi vòng</td>${STK.map(s=>`<td>+${s.gold}</td>`).join('')}</tr></tbody></table></div>
  <p class="leg">Mỗi vòng: ${EC.base} vàng cơ bản, thắng trận người chơi +${EC.win}, lãi 1 vàng mỗi ${EC.int_step} vàng đang giữ (tối đa ${EC.int_max}). Mốc vàng chuỗi chưa có trong ghi chú bản cập nhật chính thức, kiểm lại trong game nếu thấy lệch.</p>`,
 'len-cap':()=>{const xp=RU2.XP;let tot=0;
  return `<h3 class="gx-h">Kinh nghiệm và vàng để lên cấp</h3><div class="scroll"><table class="st hl-t"><thead><tr><th>Lên cấp</th><th>Kinh nghiệm</th><th>Vàng nếu mua hết</th><th>Cộng dồn từ cấp 2</th></tr></thead><tbody>${Object.entries(xp).map(([lv,x])=>{const g=Math.ceil(x/EC.xp_buy)*EC.xp_gold;tot+=g;return `<tr><td>${lv-1} → ${lv}</td><td>${x}</td><td>${g}</td><td>${tot}</td></tr>`}).join('')}</tbody></table></div>
  <p class="leg">Mỗi lần mua ${EC.xp_gold} vàng được ${EC.xp_buy} kinh nghiệm; mỗi vòng tự nhận ${EC.xp_round} nên thực tế tốn ít hơn cột vàng. Đổi cửa hàng ${EC.reroll} vàng. Tỉ lệ ra tướng theo cấp ở trang Cửa hàng.</p>`},
};
function hkCalc(){const g=Math.max(0,+$('#hk-g').value||0),s=Math.max(0,+$('#hk-s').value||0),w=+$('#hk-w').value;
 const x=window.RULES.income(g,s+1,w),intr=x.it,sg=x.sb,tot=x.tot;
 $('#hk-o').innerHTML=`Vòng tới nhận <b>${tot} vàng</b>: ${EC.base} cơ bản + ${intr} lãi + ${sg} chuỗi (${s+1} trận)${w?` + ${EC.win} thắng`:''}. ${g%EC.int_step?`Tiêu tối đa <b>${g%EC.int_step}</b> vàng để giữ mốc ${g-g%EC.int_step}.`:'Đang đúng mốc lãi.'}${intr<EC.int_max?` Giữ thêm ${EC.int_step-g%EC.int_step} vàng để có thêm 1 lãi.`:''}`}

function pgLearn(arg){
 if(arg==='tinh-huong')return casesPage();
 if(arg==='on-tap')return reviewPage();
 const l=arg&&LN.L.find(x=>x.id===arg);
 if(l)return lessonPage(l);
 const done=HS.done.length,pct=Math.round(done/LN.L.length*100);
 const byRank=window.META.R.map(r=>({r,l:LN.L.filter(x=>x.rank===r.id)})).filter(x=>x.l.length);
 return `${head('Học ĐTCL từ đầu',`${LN.L.length} bài theo thứ tự, từ cách một ván diễn ra tới đọc sảnh và tự xem lại sau trận. Mỗi bài có phần vì sao, cách làm, lỗi hay gặp, bài tập cho ván tới và câu hỏi tự kiểm tra. Tiến độ lưu trên máy bạn.`)}
 ${coachBox()}
 <a class="hl-cta" href="phong-tap/"><b>Phòng tập Quyết định</b><small>12 bài từ đọc shop đến đổi carry. Chọn nước đi, chơi tiếp rồi thử lại khi một dữ kiện thay đổi.</small></a>
 <div class="hl-prog"><div><b>${done}/${LN.L.length}</b> bài đã học · <b>${qOk()}/${qTotal()}</b> câu trả lời đúng</div><i style="--w:${pct}%"></i>${done?'<button class="chip" id="hl-reset">Học lại từ đầu</button>':''}</div>
 ${byRank.map(({r,l})=>`<h3 class="gx-h hl-rk" style="--c:${r.c}"><span>${esc(r.n)}</span></h3><div class="hl-list">${l.map(x=>`<a class="hl-card${HS.done.includes(x.id)?' done':''}" href="#hoc/${x.id}"><span class="hl-no">${x.no}</span><span><b>${esc(x.t)}</b><small>${esc(x.sum)}</small></span></a>`).join('')}</div>`).join('')}
 <a class="hl-cta" href="#hoc/tinh-huong"><b>Luyện ${LN.CS.length} tình huống thật trong ván</b><small>Cho sẵn giai đoạn, cấp, vàng, máu, chuỗi và đội; bạn chọn cách xử lý rồi xem vì sao đúng sai. Đã làm ${Object.keys(HS.cs||{}).length}/${LN.CS.length}, đúng ${Object.values(HS.cs||{}).filter(Boolean).length}.</small></a>
 <h3 class="gx-h" id="thuat-ngu">Thuật ngữ</h3><input type="search" id="hl-q" class="hl-q" placeholder="Tìm thuật ngữ, ví dụ: roll, lãi, pivot" aria-label="Tìm thuật ngữ">
 <dl class="hl-gl" id="hl-gl">${glossRows('')}</dl>`;
}
function glossRows(q){q=q.trim().toLowerCase();const l=LN.G.filter(g=>!q||(g.term+' '+g.en+' '+g.text).toLowerCase().includes(q));
 return l.map(g=>`<div><dt>${g.href?`<a href="${g.href}">${esc(g.term)}</a>`:esc(g.term)}<small>${esc(g.en)}</small></dt><dd>${esc(g.text)}</dd></div>`).join('')||'<p class="leg">Không có thuật ngữ khớp.</p>'}
function lessonPage(l){
 const i=LN.L.indexOf(l),prev=LN.L[i-1],next=LN.L[i+1],r=rankOf(l.rank),isDone=HS.done.includes(l.id);
 const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
 return `<p class="leg"><a href="#hoc">← Tất cả bài học</a></p>
 <h2>Bài ${l.no}. ${esc(l.t)}</h2>${r?`<p class="hl-tag" style="--c:${r.c}">Trọng tâm ở rank ${esc(r.n)}</p>`:''}<p class="lede" style="margin-top:12px">${esc(l.sum)}</p>
 <div class="hl-body"><div>
  <section class="box"><h4>Vì sao quan trọng</h4><p>${l.why.map(esc).join(' ')}</p></section>
  <section class="box"><h4>Cách làm</h4><ol class="steps-l">${li(l.how)}</ol></section>
  ${LW[l.id]?`<section class="box">${LW[l.id]()}</section>`:''}
 </div><div>
  <section class="box hl-bad"><h4>Lỗi hay gặp</h4><ul>${li(l.bad)}</ul></section>
  <section class="box hl-drill"><h4>Bài tập cho ván tới</h4><ul>${li(l.drill)}</ul></section>
  ${l.links.length?`<section class="box"><h4>Xem thêm trên trang</h4><p class="cact" style="margin-top:6px">${l.links.map(([h,t])=>`<a class="chip" href="${h}">${esc(t)}</a>`).join('')}</p></section>`:''}
 </div></div>
 <section class="box hl-quiz"><h4>Tự kiểm tra</h4>${l.quiz.map(q=>`<div class="hq" data-q="${q.id}"><p><b>${esc(q.q)}</b></p><div class="hq-o">${mix(q.id,q.opts).map(o=>`<button type="button" class="chip" data-ok="${o.ok?1:0}">${esc(o.t)}</button>`).join('')}</div><p class="hq-why" hidden>${esc(q.why)}</p></div>`).join('')}</section>
 ${(()=>{const cs=LN.CS.filter(c=>c.lesson===l.id);return cs.length?`<section class="hl-cs-wrap"><h4 class="hl-cs-h">Tình huống luyện tập</h4>${cs.map(caseCard).join('')}</section>`:''})()}
 <div class="hl-nav">${prev?`<a class="chip" href="#hoc/${prev.id}">← Bài ${prev.no}</a>`:'<span></span>'}<button class="chip hl-done${isDone?' on':''}" id="hl-done" aria-pressed="${isDone}">${isDone?'Đã học ✓':'Đánh dấu đã học'}</button>${next?`<a class="chip" href="#hoc/${next.id}">Bài ${next.no} →</a>`:'<span></span>'}</div>`;
}
function wireLearn(arg){
 const q=$('#hl-q');if(q)q.addEventListener('input',()=>{$('#hl-gl').innerHTML=glossRows(q.value)});
 const rs=$('#hl-reset');if(rs)rs.addEventListener('click',()=>{HS.done=[];HS.quiz={};hsSave();route()});
 const dn=$('#hl-done');if(dn)dn.addEventListener('click',()=>{const k=HS.done.indexOf(arg);if(k<0)HS.done.push(arg);else HS.done.splice(k,1);hsSave();const on=k<0;dn.classList.toggle('on',on);dn.setAttribute('aria-pressed',on);dn.textContent=on?'Đã học ✓':'Đánh dấu đã học'});
 pg.querySelectorAll('.hq').forEach(box=>{const id=box.dataset.q;const show=pickBtn=>{box.querySelectorAll('[data-ok]').forEach(b=>{b.disabled=true;b.classList.toggle('ok',b.dataset.ok==='1');if(b===pickBtn&&b.dataset.ok!=='1')b.classList.add('no')});box.querySelector('.hq-why').hidden=false};
  box.querySelectorAll('[data-ok]').forEach(b=>b.addEventListener('click',()=>{HS.quiz[id]=b.dataset.ok==='1';hsSave();show(b)}))});
 wireCases();
 if($('#hk-g')){['hk-g','hk-s','hk-w'].forEach(id=>$('#'+id).addEventListener('input',hkCalc));hkCalc()}
}

/* tình huống: trạng thái ván + lựa chọn, mỗi lựa chọn có giải thích riêng */
const ckeyL=n=>window.META.alias[n]||n.toLowerCase().replace(/[^a-z0-9]/g,"");
function caseCard(c){
 const sk=c.sk>0?`Thắng ${c.sk}`:c.sk<0?`Thua ${-c.sk}`:'Không chuỗi';
 const opts=mix(c.id,c.opts);
 const lsn=LN.L.find(x=>x.id===c.lesson);
 return `<div class="box hl-cs${c.multi?' multi':''}" data-cs="${c.id}">
  <div class="hl-st8">${c.hp?`<span><small>Giai đoạn</small><b>${esc(c.st)}</b></span><span><small>Cấp</small><b>${c.lv}</b></span>${c.xp?`<span><small>Kinh nghiệm</small><b>${esc(c.xp)}</b></span>`:''}<span><small>Vàng</small><b class="g">${c.g}</b></span><span><small>Máu</small><b class="${c.hp<40?'lo':''}">${c.hp}</b></span><span><small>Chuỗi</small><b>${sk}</b></span>`:`<span><small>Thời điểm</small><b>${esc(c.st)}</b></span>`}</div>
  ${c.u.length?`<div class="hl-us">${c.u.map(n=>`<span title="${esc(n)}" style="--kc:${CC[window.META.COST[n]]||'#888'}"><img src="img/c/${ckeyL(n)}.webp" alt="" width="36" height="36" loading="lazy"><i>${esc(n.split(' ')[0])}</i></span>`).join('')}</div>`:''}
  <p>${esc(c.t)}</p><p><b>${esc(c.q)}</b>${c.multi?' <span class="xtag">Chọn nhiều</span>':''}</p>
  <div class="hq-o hl-co">${opts.map(o=>`<button type="button" class="chip" data-ok="${o.ok?1:0}" data-g="${o.g}"${c.multi?' aria-pressed="false"':''}><span>${esc(o.t)}</span><small hidden>${o.g===1?'<b>Chấp nhận được.</b> ':''}${esc(o.note)}</small></button>`).join('')}</div>
  ${c.multi?'<p class="cact"><button type="button" class="btn hl-chk" disabled>Kiểm tra</button></p>':''}
  <p class="hl-res" hidden></p>
  ${lsn?`<p class="leg hl-cs-l" hidden>Ôn lại: <a href="#hoc/${lsn.id}">Bài ${lsn.no}. ${esc(lsn.t)}</a></p>`:''}
 </div>`}
/* gắn sự kiện cho một thẻ tình huống; gate() trả false thì chưa cho chọn (chẩn đoán: chưa chọn mức tự tin).
   done(g): g = 2 tốt nhất / đúng hết, 1 chấp nhận được / đúng một phần, 0 sai */
function csWire(box,done,gate=()=>true){
 const opts=[...box.querySelectorAll('[data-ok]')],multi=box.classList.contains('multi'),res=box.querySelector('.hl-res'),chk=box.querySelector('.hl-chk');
 const reveal=(picked,g,msg)=>{opts.forEach(b=>{b.disabled=true;const gg=+b.dataset.g;b.classList.toggle('ok',gg===2);b.classList.toggle('half',gg===1);
   if(picked.includes(b)&&gg===0)b.classList.add('no');if(multi&&!picked.includes(b)&&gg===2)b.classList.add('miss');b.querySelector('small').hidden=false});
  if(chk)chk.hidden=true;res.hidden=false;res.className='hl-res g'+g;res.textContent=msg;const l=box.querySelector('.hl-cs-l');if(l)l.hidden=false;done(g)};
 if(!multi){opts.forEach(b=>b.addEventListener('click',()=>{if(!gate())return;const g=+b.dataset.g;
  reveal([b],g,g===2?'Tốt nhất.':g===1?'Chấp nhận được, nhưng có lựa chọn tốt hơn (viền xanh).':'Chưa đúng. Xem lựa chọn viền xanh và lý do bên dưới.')}));return}
 opts.forEach(b=>b.addEventListener('click',()=>{if(!gate())return;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');chk.disabled=!opts.some(x=>x.getAttribute('aria-pressed')==='true')}));
 chk.addEventListener('click',()=>{const p=opts.filter(x=>x.getAttribute('aria-pressed')==='true');const nOk=opts.filter(x=>x.dataset.ok==='1').length,hit=p.filter(x=>x.dataset.ok==='1').length,bad=p.length-hit;
  const g=hit===nOk&&!bad?2:hit>=1&&hit>bad?1:0;
  reveal(p,g,g===2?`Đúng hết ${nOk}/${nOk} việc nên làm.`:`Chọn đúng ${hit}/${nOk} việc nên làm${bad?`, thêm ${bad} lựa chọn sai`:''}. Viền đứt là việc nên làm bạn đã bỏ sót.`)});
}
function casesPage(){
 const n=Object.keys(HS.cs).length,ok=Object.values(HS.cs).filter(Boolean).length;
 return `<p class="leg"><a href="#hoc">← Tất cả bài học</a></p>
 ${head('Luyện tình huống',`${LN.CS.length} tình huống hay gặp, xếp theo thứ tự bài học. Đọc trạng thái ván, chọn cách xử lý; mỗi lựa chọn đều có giải thích vì sao đúng hay sai.`)}
 <div class="hl-prog"><div><b id="cs-n">${n}/${LN.CS.length}</b> đã làm · <b id="cs-ok">${ok}</b> đúng</div><i style="--w:${Math.round(n/LN.CS.length*100)}%"></i>${n?'<button class="chip" id="cs-reset">Làm lại từ đầu</button>':''}</div>
 <div class="hl-cs-list">${[...LN.CS].sort((a,b)=>LN.L.findIndex(x=>x.id===a.lesson)-LN.L.findIndex(x=>x.id===b.lesson)).map(caseCard).join('')}</div>`}
function wireCases(){
 const rs=$('#cs-reset');if(rs)rs.addEventListener('click',()=>{HS.cs={};hsSave();route()});/* làm lại chỉ xoá kết quả gần nhất; lần đầu (cs1) và lịch ôn giữ nguyên */
 pg.querySelectorAll('.hl-cs').forEach(box=>{const id=box.dataset.cs;
  csWire(box,g=>{csAnswer(id,g===2);
   const a=$('#cs-n'),k=$('#cs-ok');if(a){a.textContent=Object.keys(HS.cs).length+'/'+LN.CS.length;k.textContent=Object.values(HS.cs).filter(Boolean).length}})});
}

function reviewPage(){const l=dueCases();
 return `<p class="leg"><a href="#hoc">← Tất cả bài học</a></p>${head('Ôn lại hôm nay',l.length?`${l.length} tình huống bạn từng trả lời sai, đến hạn ôn. Trả lời đúng thì hẹn lại sau 3 rồi 7 ngày; sai thì gặp lại ngày mai.`:'Không có tình huống nào đến hạn. Làm thêm ở trang Luyện tình huống hoặc Chẩn đoán.')}
 <div class="hl-cs-list">${l.map(caseCard).join('')}</div>`}
/* khối "Tiếp tục" ở đầu #hoc: việc cho ván tới, số câu đến hạn ôn, lần chẩn đoán gần nhất */
function coachBox(){const due=dueCases().length,t=HS.task,sk=t&&LN.SK.find(s=>s.id===t.sk),dg=HS.diag;
 return `<div class="coach">${sk?`<div><small>Việc cho ván tới · ${esc(sk.n)}</small><b>${esc(t.text)}</b><a class="chip" href="#nhat-ky">Ghi ván vừa chơi</a></div>`:`<div><small>Chưa biết bắt đầu từ đâu?</small><b>Làm 6–12 tình huống ngắn để biết mình yếu kỹ năng nào.</b><a class="chip" href="#chan-doan">Tìm lỗi của tôi</a></div>`}
 <div><small>Ôn lại</small><b>${due?`${due} tình huống đến hạn hôm nay`:'Chưa có tình huống đến hạn'}</b>${due?'<a class="chip" href="#hoc/on-tap">Ôn ngay</a>':''}</div>
 <div><small>Chẩn đoán</small><b>${dg?`Lần gần nhất ${dg.date.split('-').reverse().join('/')}`:'Chưa làm'}</b><a class="chip" href="#chan-doan">${dg?'Làm lại':'Bắt đầu'}</a></div></div>`}
