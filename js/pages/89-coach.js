/* ---------- CHẨN ĐOÁN (#chan-doan) và NHẬT KÝ SAU TRẬN (#nhat-ky) ----------
   Mọi thứ lưu trên máy người dùng (localStorage 'hoc' và 'nhatky'), không gửi đi đâu. */
const CONF=[['chac','Chắc chắn'],['kha','Khá chắc'],['doan','Đoán']];
let DG=null;
function dgStart(){
 /* mỗi kỹ năng một tình huống, ưu tiên câu chưa từng làm; sai hoặc đúng nhờ đoán thì hỏi thêm một câu cùng kỹ năng */
 const pick=(sk,skip)=>{const l=sk.cs.filter(id=>!skip.includes(id));return l.find(id=>!(id in HS.cs1))||l[0]};
 DG={q:LN.SK.map(sk=>({sk:sk.id,id:pick(sk,[])})),i:0,ans:[],extra:{}};DG.pick=pick;
}
function pgDiag(){
 return `${head('Tìm lỗi của tôi',`${LN.SK.length} kỹ năng, mỗi kỹ năng 1–2 tình huống ngắn. Chọn mức tự tin trước rồi mới chọn đáp án: trả lời sai mà rất chắc là dấu hiệu cần sửa nhất. Kết quả chỉ dựa trên các câu này, không phải lịch sử trận của bạn; rank không quyết định bạn phải học gì.`)}
 <div id="dg"></div>`}
function wireDiag(){if(!DG||DG.done)dgStart();dgDraw()}
function dgDraw(){
 const el=$('#dg');if(!el)return;
 if(DG.i>=DG.q.length)return dgResult(el);
 const q=DG.q[DG.i],c=LN.CS.find(x=>x.id===q.id),sk=LN.SK.find(s=>s.id===q.sk);
 el.innerHTML=`<div class="hl-prog"><div>Câu <b>${DG.i+1}</b>/${DG.q.length} · kỹ năng <b>${esc(sk.n)}</b></div><i style="--w:${Math.round(DG.i/DG.q.length*100)}%"></i></div>
 <div class="dg-conf" role="radiogroup" aria-label="Mức tự tin"><span>Bạn tự tin đến đâu?</span>${CONF.map(([k,l])=>`<button type="button" class="chip" data-conf="${k}" aria-pressed="false">${l}</button>`).join('')}</div>
 ${caseCard(c)}<div class="hl-nav"><span></span><button type="button" class="chip" id="dg-next" hidden>Câu tiếp →</button></div>`;
 let conf=null;const box=el.querySelector('.hl-cs');
 el.querySelectorAll('[data-conf]').forEach(b=>b.addEventListener('click',()=>{if(box.querySelector('.hl-res:not([hidden])'))return;conf=b.dataset.conf;el.querySelectorAll('[data-conf]').forEach(x=>x.setAttribute('aria-pressed',x===b));box.classList.remove('locked')}));
 box.classList.add('locked');
 csWire(box,g=>{const ok=g===2;csAnswer(c.id,ok);
  DG.ans.push({sk:q.sk,id:c.id,ok,g,conf});
  if((!ok||conf==='doan')&&!DG.extra[q.sk]){const sk2=LN.SK.find(s=>s.id===q.sk),id2=DG.pick(sk2,DG.q.map(x=>x.id));if(id2){DG.extra[q.sk]=1;DG.q.push({sk:q.sk,id:id2})}}
  const n=$('#dg-next');n.hidden=false;n.textContent=DG.i+1>=DG.q.length?'Xem kết quả →':'Câu tiếp →';n.focus()},()=>{if(!conf){const h=el.querySelector('.dg-conf span');h.classList.add('need');return false}return true});
 $('#dg-next').addEventListener('click',()=>{DG.i++;dgDraw();scrollTo(0,0)});
}
/* điểm yếu: sai mà chắc = 3, sai = 2, chấp nhận được hoặc đúng nhờ đoán = 1 */
const dgWeak=a=>a.reduce((s,x)=>s+(!x.ok?(x.g===1?1:x.conf==='chac'?3:2):x.conf==='doan'?1:0),0);/* chấp nhận được = 1, như đúng nhờ đoán */
function dgResult(el){
 DG.done=true;
 const res=LN.SK.map(sk=>{const a=DG.ans.filter(x=>x.sk===sk.id);return{sk,a,w:dgWeak(a),ok:a.filter(x=>x.ok).length}}).sort((x,y)=>y.w-x.w||x.sk.no-y.sk.no);
 HS.diag={date:dayStr(),res:Object.fromEntries(res.map(r=>[r.sk.id,{w:r.w,ok:r.ok,n:r.a.length}]))};hsSave();
 const lab=r=>r.w>=3?['Yếu','lo']:r.w>=1?['Cần ôn','mid']:['Vững','hi'];
 const top=res.filter(r=>r.w>0),main=top[0];
 const lsn=sk=>sk.ls.map(id=>LN.L.find(l=>l.id===id)).filter(Boolean);
 el.innerHTML=`<h3 class="gx-h" style="margin-top:20px">Kết quả</h3>
 ${main?`<div class="box dg-main"><small>Nên sửa trước</small><h3>${esc(main.sk.n)}</h3>
  <p>${(()=>{const a=main.a,w=a.filter(x=>!x.ok&&x.g!==1).length,h=a.filter(x=>x.g===1).length;return w||h?[w?`Bạn trả lời sai ${w}/${a.length} câu${a.some(x=>!x.ok&&x.g!==1&&x.conf==='chac')?', có câu sai dù rất chắc':''}`:'',h?`${h} câu chọn được phương án chấp nhận được nhưng chưa tốt nhất`:''].filter(Boolean).join('; ')+'.':'Bạn trả lời đúng nhưng nhờ đoán.'})()} Đọc lại bài, rồi mang đúng một việc vào ván tới.</p>
  <p class="cact">${lsn(main.sk).map(l=>`<a class="chip" href="#hoc/${l.id}">Bài ${l.no}. ${esc(l.t)}</a>`).join('')}</p>
  <div class="dg-task"><small>Việc cho ván tới</small><b>${esc(main.sk.task)}</b><button type="button" class="chip" id="dg-take">Chọn việc này</button></div></div>`
 :`<div class="box dg-main"><h3>Chưa thấy lỗi rõ</h3><p>Bạn trả lời đúng và tự tin ở cả ${res.length} kỹ năng. Kết quả này chỉ dựa trên vài câu: thử Luyện tình huống, hoặc ghi vài ván vào Nhật ký để thấy lỗi lặp lại trong trận thật.</p><p class="cact"><a class="chip" href="#hoc/tinh-huong">Luyện tình huống</a><a class="chip" href="#nhat-ky">Mở nhật ký</a></p></div>`}
 <div class="scroll"><table class="st dg-t"><thead><tr><th>Kỹ năng</th><th>Đúng</th><th>Tự tin</th><th>Đánh giá</th><th></th></tr></thead><tbody>
 ${res.map(r=>{const[l,c]=lab(r);return `<tr><th>${esc(r.sk.n)}</th><td>${r.ok}/${r.a.length}</td><td>${r.a.map(x=>CONF.find(k=>k[0]===x.conf)[1]).join(', ')}</td><td><span class="dg-l ${c}">${l}</span></td><td>${lsn(r.sk).map(l=>`<a href="#hoc/${l.id}">Bài ${l.no}</a>`).join(' · ')}</td></tr>`}).join('')}
 </tbody></table></div>
 <p class="leg">Câu sai đã được hẹn ôn lại ngày mai ở trang Học. Làm lại chẩn đoán sẽ ưu tiên các tình huống bạn chưa gặp.</p>
 <p class="cact"><button type="button" class="chip" id="dg-again">Làm lại chẩn đoán</button><a class="chip" href="#hoc">Về trang Học</a></p>`;
 const tk=$('#dg-take');if(tk)tk.addEventListener('click',()=>{HS.task={sk:main.sk.id,text:main.sk.task,date:dayStr()};hsSave();tk.textContent='Đã chọn ✓';tk.disabled=true});
 $('#dg-again').addEventListener('click',()=>{dgStart();dgDraw();scrollTo(0,0)});
}

/* ---------- NHẬT KÝ ---------- */
const NK=(()=>{try{return JSON.parse(localStorage.getItem('nhatky'))||[]}catch(e){return[]}})();
const nkSave=()=>{try{localStorage.setItem('nhatky',JSON.stringify(NK))}catch(e){}};
const NK_STAGE=['2-1','2-5','3-2','3-5','4-1','4-2','4-5','5-1','Cuối trận'];
let NKE=null;/* id đang sửa */
function pgLog(){
 const t=HS.task,sk=t&&LN.SK.find(s=>s.id===t.sk);
 return `${head('Nhật ký sau trận',`Ghi mỗi ván trong khoảng một phút: hạng, một quyết định quan trọng, bạn đã làm gì và lần sau muốn thử gì. Sau vài ván, trang đếm lỗi lặp lại và gợi ý kỹ năng nên luyện. Dữ liệu chỉ nằm trên máy bạn.`)}
 <form class="box nk-f" id="nk-f" novalidate>
  <h3 id="nk-h">Ghi ván mới</h3>
  ${sk?`<fieldset class="nk-task"><legend>Việc đã chọn cho ván này · ${esc(sk.n)}</legend><p>${esc(t.text)}</p>${[['co','Làm được'],['khong','Không làm được'],['quen','Quên mất']].map(([v,l])=>`<label class="ck"><input type="radio" name="nk-td" value="${v}"> ${l}</label>`).join('')}</fieldset>`:''}
  <div class="nk-g">
   <label class="fld"><span>Hạng *</span><select id="nk-p" required><option value="">Chọn</option>${[1,2,3,4,5,6,7,8].map(n=>`<option>${n}</option>`).join('')}</select></label>
   <label class="fld"><span>Mốc quyết định *</span><select id="nk-st" required><option value="">Chọn</option>${NK_STAGE.map(s=>`<option>${s}</option>`).join('')}</select></label>
   <label class="fld"><span>Đội chơi</span><select id="nk-c"><option value="">Không nhớ / khác</option>${window.META.C.map(c=>`<option>${esc(c.n)}</option>`).join('')}</select></label>
   <label class="fld"><span>Máu lúc đó</span><span class="in"><input id="nk-hp" type="number" min="0" max="100" inputmode="numeric" placeholder="không nhớ"></span></label>
   <label class="fld"><span>Vàng</span><span class="in"><input id="nk-g" type="number" min="0" max="300" inputmode="numeric" placeholder="không nhớ"></span></label>
   <label class="fld"><span>Cấp</span><span class="in"><input id="nk-lv" type="number" min="1" max="10" inputmode="numeric" placeholder="không nhớ"></span></label>
  </div>
  <label class="fld nk-w"><span>Bạn đã làm gì ở mốc đó? *</span><textarea id="nk-do" rows="2" required placeholder="Ví dụ: lên cấp 8 rồi chỉ tìm carry, bỏ qua cặp tướng đỡ đòn"></textarea></label>
  <label class="fld nk-w"><span>Lần sau muốn thử gì? *</span><textarea id="nk-try" rows="2" required placeholder="Ví dụ: trước mỗi lần roll, kiểm cặp tướng đỡ đòn trước"></textarea></label>
  <fieldset class="nk-sk"><legend>Kỹ năng liên quan (nếu biết)</legend>${LN.SK.map(s=>`<label class="ck"><input type="checkbox" value="${s.id}"> ${esc(s.n)}</label>`).join('')}</fieldset>
  <label class="fld nk-w"><span>Ghi chú thêm</span><textarea id="nk-note" rows="2" placeholder="Đối thủ mạnh nhất, lõi đã chọn, phút trong video…"></textarea></label>
  <p class="nk-err" id="nk-err" role="alert" hidden></p>
  <p class="cact"><button class="btn" type="submit" id="nk-save">Lưu ván</button><button class="chip" type="button" id="nk-cancel" hidden>Huỷ sửa</button></p>
 </form>
 <div id="nk-stats"></div><div id="nk-list"></div>
 <p class="cact" style="margin-top:20px"><button class="chip" type="button" id="nk-exp">Tải nhật ký về máy (JSON)</button><button class="chip" type="button" id="nk-clr">Xoá toàn bộ nhật ký</button></p>`}
function nkDraw(){
 const n=NK.length,st=$('#nk-stats'),li=$('#nk-list');if(!st)return;
 if(!n){st.innerHTML='<p class="leg">Chưa có ván nào. Ghi ván đầu tiên ở trên.</p>';li.innerHTML='';return}
 const P=NK.map(x=>x.p),avg=P.reduce((a,b)=>a+b,0)/n,t4=P.filter(p=>p<=4).length,b2=P.filter(p=>p>=7).length,w=P.filter(p=>p===1).length;
 const last=NK.slice(-10),tagged=last.filter(x=>x.sk&&x.sk.length),cnt={};tagged.forEach(x=>x.sk.forEach(k=>cnt[k]=(cnt[k]||0)+1));
 const rank=Object.entries(cnt).sort((a,b)=>b[1]-a[1]),topSk=rank[0]&&LN.SK.find(s=>s.id===rank[0][0]);
 const td=NK.filter(x=>x.td),tdOk=td.filter(x=>x.td==='co').length;
 st.innerHTML=`<h3 class="gx-h">Tổng kết ${n} ván</h3>
 <dl class="res nk-res"><div><dt>Hạng trung bình</dt><dd>${avg.toFixed(2)}</dd></div><div><dt>Top 4</dt><dd>${t4}/${n}<small>${Math.round(t4/n*100)}%</small></dd></div><div><dt>Hạng 7–8</dt><dd>${b2}/${n}</dd></div><div><dt>Về nhất</dt><dd>${w}${t4?`<small>trong ${t4} ván top 4</small>`:''}</dd></div>${td.length?`<div><dt>Làm được việc đã chọn</dt><dd>${tdOk}/${td.length}</dd></div>`:''}</dl>
 ${rank.length?`<p>Trong ${last.length} ván gần nhất, ${tagged.length} ván có ghi kỹ năng. Lặp lại nhiều nhất: ${rank.slice(0,3).map(([k,v])=>`<b>${esc(LN.SK.find(s=>s.id===k).n)}</b> (${v}/${tagged.length})`).join(', ')}.</p>
  ${topSk?`<p class="cact">${topSk.ls.map(id=>LN.L.find(l=>l.id===id)).filter(Boolean).map(l=>`<a class="chip" href="#hoc/${l.id}">Bài ${l.no}. ${esc(l.t)}</a>`).join('')}${topSk.cs[0]?`<a class="chip" href="#hoc/tinh-huong">Luyện tình huống</a>`:''}<button class="chip" type="button" id="nk-take" data-sk="${topSk.id}">Chọn "${esc(topSk.n)}" làm việc cho ván tới</button></p>`:''}`
 :'<p class="leg">Gắn kỹ năng liên quan khi ghi ván để trang đếm được lỗi lặp lại.</p>'}
 <p class="leg">Số ít ván chưa nói được gì chắc chắn: một ván top 1 vẫn có thể có quyết định tệ, và hạng còn phụ thuộc sảnh. Hãy so nhóm 10 ván với nhóm 10 ván.</p>`;
 li.innerHTML=`<h3 class="gx-h">Các ván đã ghi</h3><div class="nk-list">${NK.slice().reverse().map(x=>`<article class="box nk-it"><header><b class="nk-p p${x.p<=4?'t':'b'}">Hạng ${x.p}</b><span>${esc(x.st)}${x.c?' · '+esc(x.c):''} · ${x.d.split('-').reverse().join('/')}</span><span class="nk-act"><button class="chip" type="button" data-ed="${x.id}">Sửa</button><button class="chip" type="button" data-del="${x.id}">Xoá</button></span></header>
  <p><small>Đã làm:</small> ${esc(x.do)}</p><p><small>Lần sau:</small> ${esc(x.try)}</p>${[x.hp!=null?`máu ${x.hp}`:'',x.g!=null?`${x.g} vàng`:'',x.lv?`cấp ${x.lv}`:''].filter(Boolean).join(' · ')?`<p class="leg">${[x.hp!=null?`máu ${x.hp}`:'',x.g!=null?`${x.g} vàng`:'',x.lv?`cấp ${x.lv}`:''].filter(Boolean).join(' · ')}</p>`:''}
  ${x.sk&&x.sk.length?`<p class="leg">Kỹ năng: ${x.sk.map(k=>esc((LN.SK.find(s=>s.id===k)||{}).n||k)).join(', ')}</p>`:''}${x.note?`<p class="leg">${esc(x.note)}</p>`:''}</article>`).join('')}</div>`;
 const tk=$('#nk-take');if(tk)tk.addEventListener('click',()=>{const s=LN.SK.find(x=>x.id===tk.dataset.sk);HS.task={sk:s.id,text:s.task,date:dayStr()};hsSave();route()});
 li.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{if(!confirm('Xoá ván này khỏi nhật ký? Không lấy lại được.'))return;const i=NK.findIndex(x=>x.id===b.dataset.del);if(i>=0)NK.splice(i,1);nkSave();nkDraw()}));
 li.querySelectorAll('[data-ed]').forEach(b=>b.addEventListener('click',()=>nkEdit(b.dataset.ed)));
}
function nkEdit(id){const x=NK.find(e=>e.id===id);if(!x)return;NKE=id;
 $('#nk-p').value=x.p;$('#nk-st').value=x.st;$('#nk-c').value=x.c||'';$('#nk-hp').value=x.hp??'';$('#nk-g').value=x.g??'';$('#nk-lv').value=x.lv??'';
 $('#nk-do').value=x.do;$('#nk-try').value=x.try;$('#nk-note').value=x.note||'';
 pg.querySelectorAll('.nk-sk input').forEach(i=>i.checked=(x.sk||[]).includes(i.value));
 pg.querySelectorAll('[name=nk-td]').forEach(i=>i.checked=i.value===x.td);
 $('#nk-h').textContent='Sửa ván ngày '+x.d.split('-').reverse().join('/');$('#nk-save').textContent='Lưu thay đổi';$('#nk-cancel').hidden=false;$('#nk-f').scrollIntoView({block:'start'})}
function wireLog(){
 const f=$('#nk-f');
 const num=id=>{const v=$(id).value;return v===''?null:Math.max(0,+v)};
 f.addEventListener('submit',e=>{e.preventDefault();
  const p=+$('#nk-p').value,st=$('#nk-st').value,dd=$('#nk-do').value.trim(),tr=$('#nk-try').value.trim(),er=$('#nk-err');
  const miss=[!p&&'hạng',!st&&'mốc quyết định',!dd&&'việc đã làm',!tr&&'điều muốn thử'].filter(Boolean);
  if(miss.length){er.hidden=false;er.textContent='Còn thiếu: '+miss.join(', ')+'.';return}er.hidden=true;
  const td=(pg.querySelector('[name=nk-td]:checked')||{}).value||null;
  const x={p,st,c:$('#nk-c').value||null,hp:num('#nk-hp'),g:num('#nk-g'),lv:num('#nk-lv'),do:dd,try:tr,note:$('#nk-note').value.trim()||null,
   sk:[...pg.querySelectorAll('.nk-sk input:checked')].map(i=>i.value),td:td,task:td&&HS.task?HS.task.sk:null};
  if(NKE){const o=NK.find(e=>e.id===NKE);Object.assign(o,x)}else NK.push({id:Date.now().toString(36),d:dayStr(),...x});
  nkSave();NKE=null;route()});
 $('#nk-cancel').addEventListener('click',()=>{NKE=null;route()});
 $('#nk-exp').addEventListener('click',()=>{const b=new Blob([JSON.stringify({nhatky:NK,hoc:HS},null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='nhat-ky-dtcl-'+dayStr()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)});
 $('#nk-clr').addEventListener('click',()=>{if(!NK.length)return;if(!confirm(`Xoá toàn bộ ${NK.length} ván trong nhật ký? Không lấy lại được. Nên tải về máy trước.`))return;NK.length=0;nkSave();nkDraw()});
 nkDraw();
}
/* trang chủ: người quay lại thấy "Tiếp tục luyện" với đúng một việc */
(()=>{const cta=document.querySelector('.hero .cta, #home .cta');if(!cta)return;
 const t=HS.task,sk=t&&LN.SK.find(s=>s.id===t.sk),due=dueCases().length;
 cta.insertAdjacentHTML('afterend',sk||due?`<p class="coach-h"><b>Tiếp tục luyện:</b> ${sk?esc(sk.n)+' · ':''}${due?`${due} tình huống cần ôn · `:''}<a href="#hoc">Mở trang Học →</a></p>`:`<p class="coach-h">Mới chơi hoặc không biết mình yếu gì? <a href="#chan-doan">Tìm lỗi của tôi →</a></p>`)})();
