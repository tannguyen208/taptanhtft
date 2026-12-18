/* ---------- TƯỚNG ---------- */
const CF={q:'',c:0,lock:false,t:''};
function pgChamps(k){
 if(k&&UK[k])return champ(UK[k]);
 const costs=[1,2,3,4,5,7];
 return `${head('Tướng Mùa 19',`${CH.length} tướng, kỹ năng và chỉ số theo từng mốc sao. Bấm vào tướng để xem đồ hợp, đội meta dùng tướng đó và điều kiện mở khoá.`)}
 <div class="filters"><label for="cq" class="vh">Tìm tướng</label><input id="cq" type="search" placeholder="Tìm tướng hoặc tộc hệ…" value="${esc(CF.q)}" autocomplete="off">
 <button class="chip" data-cc="0" aria-pressed="${!CF.c}">Tất cả</button>${costs.map(c=>`<button class="chip cost" data-cc="${c}" style="--kc:${CC[c]}" aria-pressed="${CF.c===c}">${c} vàng</button>`).join('')}
 <button class="chip" id="clock" aria-pressed="${CF.lock}">Cần mở khoá</button></div>
 <p class="count" id="ccount" aria-live="polite"></p><div class="cgrid" id="cgrid"></div>`;
}
function champGrid(){
 const q=CF.q.trim().toLowerCase();
 const l=CH.filter(u=>(!CF.c||u.c===CF.c)&&(!CF.lock||u.ul)&&(!q||u.n.toLowerCase().includes(q)||u.tr.some(t=>TR[t]&&TR[t].n.toLowerCase().includes(q))))
  .sort((a,b)=>a.c-b.c||a.n.localeCompare(b.n));
 $('#ccount').textContent=`Đang hiện ${l.length} trên ${CH.length} tướng`;
 $('#cgrid').innerHTML=l.map(u=>`<a class="cc" href="#tuong/${u.k}" style="--kc:${CC[u.c]}">${uimg(u,64)}<b>${esc(u.n)}</b><span class="cst">${u.c}<i></i></span><span class="trs">${u.tr.filter(t=>TR[t]).map(t=>`<span title="${esc(TR[t].n)}">${tico(t,16)}${esc(TR[t].n)}</span>`).join('')}</span></a>`).join('')||'<p class="empty">Không có tướng nào khớp.</p>';
}
function champ(u){
 const star=['1★','2★','3★'];
 const rows=[['Máu',u.hp],['Sát thương đòn đánh',u.ad],['Tốc đánh',[u.as,u.as,u.as]],['Giáp',[u.ar,u.ar,u.ar]],['Kháng phép',[u.mr,u.mr,u.mr]],['Năng lượng',[`${u.m0}/${u.m}`,`${u.m0}/${u.m}`,`${u.m0}/${u.m}`]],['Tầm đánh',[u.r,u.r,u.r].map(r=>r+' ô')]];
 const us=usage(u.k);
 const {meta,role}=bestItems(u);
 const tips=itemTip(u);
 const mates=[...new Set(u.tr.flatMap(t=>TR[t]?TR[t].u:[]))].filter(k=>k!==u.k&&UK[k]).map(k=>UK[k]).sort((a,b)=>a.c-b.c);
 return `<p><a class="back" href="#tuong">← Tất cả tướng</a></p>
 <div class="chero" style="--kc:${CC[u.c]}">${uimg(u,128)}<div><h2>${esc(u.n)}</h2>
  <p class="cmeta"><span class="cst big">${u.c} vàng<i></i></span><span>${esc(u.ro)}</span><span>Tầm đánh ${u.r} ô</span></p>
  <p class="trl">${u.tr.filter(t=>TR[t]).map(t=>`<a href="#toc-he/${t}">${tico(t,20)}${esc(TR[t].n)}</a>`).join('')}</p></div></div>
 <div class="cgrid2">
  <div>
   ${pfxBox(u.n)}<section class="box"><h3>${esc(u.an||'Kỹ năng')}</h3><p class="abl">${u.ab}</p><p class="leg">Số dạng <em>a / b / c</em> là giá trị ở 1★ / 2★ / 3★. Chữ nhỏ <small>SMPT</small>, <small>SMCK</small> cho biết chỉ số mà con số đó tăng theo.</p>
   ${u.rd?`<p class="leg">${esc(u.ro)}: ${u.rd}</p>`:''}</section>
   ${u.ul?`<section class="box lockb"><h3>Điều kiện mở khoá</h3><p>${esc(u.ul)}</p><p class="leg">Tướng này không xuất hiện trong cửa hàng cho tới khi bạn đạt điều kiện trên. <a href="#mo-khoa">Xem cách mở từng bước →</a></p></section>`:''}
   <section class="box"><h3>Chỉ số theo sao</h3><div class="scroll"><table class="st"><thead><tr><th></th>${star.map(s=>`<th>${s}</th>`).join('')}</tr></thead><tbody>${rows.map(([n,v])=>`<tr><th>${n}</th>${v.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}<tr><th>Chí mạng</th><td colspan="3">25% tỉ lệ, 140% sát thương</td></tr></tbody></table></div>
   <p class="leg">${(()=>{const g=a=>a&&a[0]?a.map(v=>'×'+(v/a[0]).toFixed(2).replace(/\.?0+$/,'')).slice(1).join(' / '):'';const h=g(u.hp),d=g(u.ad);return h||d?`So với 1★, ở 2★ / 3★: máu ${h||'chưa có số'}, sát thương đòn đánh ${d||'chưa có số'}.`:''})()} <a href="#cong-cu/${u.k}">Tính sát thương của ${esc(u.n)} →</a></p></section>
  </div>
  <div>
   <section class="box"><h3>Trang bị hợp</h3>
   ${meta.length?`<h4>Đội meta đang lên cho ${esc(u.n)}</h4><ul class="ilist">${meta.slice(0,6).map(({i,n})=>`<li><a href="#trang-bi/${i.k}">${iico(i.k,34)}<span><b>${esc(i.n)}</b><small>${i.st.join(' · ')}</small></span></a><em>${n} đội</em></li>`).join('')}</ul>`:''}
   <h4>${meta.length?'Theo vai trò':'Gợi ý theo vai trò'}</h4><p class="leg" style="margin-top:0">${role[2]}</p>
   <div class="irow">${role[1].filter(k=>IT[k]).map(k=>`<a href="#trang-bi/${k}" title="${esc(IT[k].n)}">${iico(k,40)}<span>${esc(IT[k].n)}</span></a>`).join('')}</div>
   ${tips?`<p class="leg">${tips}</p>`:''}</section>
   <section class="box"><h3>Trong meta</h3>${us.length?`<p class="leg" style="margin-top:0">Có mặt trong <b>${us.length}/${A.C.length}</b> đội hình meta${us.some(x=>x.carry)?`, làm carry chính ở ${us.filter(x=>x.carry).length} đội`:''}.</p>
   <ul class="mlist">${us.map(x=>`<li><span class="tl sm" style="--c:${A.TC[x.c.t]}">${x.c.t}</span><a href="#comps" data-open="${esc(x.c.n)}">${esc(x.c.n)}</a><span class="tag${x.carry?' new':''}">${x.carry?'Carry':x.items?'Cầm đồ':'Đủ hệ'}</span></li>`).join('')}</ul>`:`<p class="leg" style="margin-top:0">Chưa có đội meta nào dùng ${esc(u.n)} làm tướng chính. Tướng này thường dùng để kích tộc hệ hoặc đỡ đòn đầu ván.</p>`}</section>
   ${mates.length?`<section class="box"><h3>Cùng tộc hệ</h3><div class="mates">${mates.map(m=>`<a href="#tuong/${m.k}" title="${esc(m.n)}">${uimg(m,44)}<span>${esc(m.n)}</span></a>`).join('')}</div></section>`:''}
  </div>
 </div>`;
}
function itemTip(u){
 const t=u.rt;
 if(/Manaless/.test(t))return 'Tướng không dùng năng lượng, nên đồ hồi năng lượng không có tác dụng.';
 if(u.m&&u.m<=30)return `Năng lượng tối đa chỉ ${u.m}, tung chiêu rất thường xuyên: đồ tăng sức mạnh mỗi lần tung chiêu có giá trị cao.`;
 if(u.m>=100)return `Năng lượng tối đa ${u.m} khá cao: một món hồi năng lượng như Ngọn Giáo Shojin hoặc Bùa Xanh giúp tung chiêu sớm hơn nhiều.`;
 return '';
}
