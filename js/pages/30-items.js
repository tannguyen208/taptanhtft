/* ---------- TRANG BỊ ---------- */
/* bảng ghép đối xứng (A+B = B+A): chỉ vẽ nửa trên để mỗi món hiện một lần */
let IG='core';
function pgItems(k){
 const sel=k&&IT[k]?IT[k]:null;
 if(sel&&sel.g!==IG&&!(IG==='core'&&sel.g==='comp'))IG=sel.g;
 const comps=D.IT.filter(i=>i.g==='comp');
 const pair={};D.IT.filter(i=>['core','emblem'].includes(i.g)&&i.f.length===2).forEach(i=>{pair[[...i.f].sort().join('|')]=i});
 const cell=(a,b)=>{const i=pair[[a.k,b.k].sort().join('|')];return i?`<a href="#trang-bi/${i.k}" title="${esc(i.n)}"${sel&&sel.k===i.k?' class="on"':''}>${iico(i.k,40)}</a>`:'<span></span>'};
 const groups=['core','emblem','radiant','artifact','support','comp','other'];
 return `${head('Trang bị',`Bảng ghép đồ từ 10 mảnh, chỉ số và hiệu ứng của từng món. Bấm vào một món để xem chi tiết và tướng meta đang dùng nó.`)}
 <div class="igrid">
 <div>
  <h3>Bảng ghép đồ</h3><p class="leg">Hàng và cột là hai mảnh. Ô giao nhau là món ghép ra; mỗi món chỉ hiện một lần (nửa trên bảng).</p>
  <div class="scroll"><div class="recipe" style="--n:${comps.length}"><span></span>${comps.map(c=>`<a href="#trang-bi/${c.k}" class="hd" title="${esc(c.n)}">${iico(c.k,40)}</a>`).join('')}
  ${comps.map((a,r)=>`<a href="#trang-bi/${a.k}" class="hd" title="${esc(a.n)}">${iico(a.k,40)}</a>${comps.map((b,c)=>c<r?'<span class="nil"></span>':cell(a,b)).join('')}`).join('')}</div></div>
  <div class="filters" style="margin-top:36px" role="tablist">${groups.map(g=>`<button class="chip" role="tab" data-ig="${g}" aria-pressed="${IG===g}" aria-selected="${IG===g}">${GN[g]} (${D.IT.filter(i=>i.g===g).length})</button>`).join('')}</div>
  <div class="itiles">${D.IT.filter(i=>i.g===IG).map(i=>`<a href="#trang-bi/${i.k}" class="${sel&&sel.k===i.k?'on':''}">${iico(i.k,44)}<span>${esc(i.n)}</span></a>`).join('')}</div>
 </div>
 <aside class="idet" id="idet">${sel?itemDetail(sel):`<p class="leg">Chọn một món ở bảng ghép hoặc danh sách để xem chi tiết.</p><h4 style="margin-top:20px">Mẹo ghép đồ</h4><ul class="tips"><li>Ghép hết mảnh trước 5-1. Mảnh nằm trên ghế dự bị không giúp gì cho giao tranh.</li><li>Dồn 3 món cho một carry thay vì chia đều.</li><li>Đồ ghép sớm cho tướng tạm vẫn chuyển sang carry thật được khi bán tướng tạm.</li><li>Chảo Vàng và Xẻng Vàng đều ghép ra Ấn. Dùng Ấn để lên mốc tộc hệ cao hơn.</li></ul>`}</aside>
 </div>`;
}
function itemDetail(i){
 const users=i.en?itemUsers(i.en):[];
 const into=D.IT.filter(x=>x.f.includes(i.k)&&['core','emblem'].includes(x.g));
 const rad=i.up&&IT[i.up];
 const base=D.IT.find(x=>x.up===i.k);
 return `<div class="ihd">${iico(i.k,64)}<div><h3>${esc(i.n)}</h3><small>${GN[i.g]}</small></div></div>
 ${i.st.length?`<p class="stl">${i.st.map(s=>`<span>${esc(s)}</span>`).join('')}</p>`:''}
 <p class="abl">${i.d}</p>
 ${pfxBox(i.n)}
 ${i.f.length?`<h4>Công thức</h4><p class="rc big">${i.f.map(f=>`<a href="#trang-bi/${f}" title="${esc(IT[f]?.n)}">${iico(f,36)}</a>`).join('<i>+</i>')}</p>`:''}
 ${into.length?`<h4>Ghép thành</h4><div class="irow">${into.map(x=>`<a href="#trang-bi/${x.k}" title="${esc(x.n)}">${iico(x.k,36)}<span>${esc(x.n)}</span></a>`).join('')}</div>`:''}
 ${rad?`<h4>Bản Ánh Sáng</h4><a class="emb" href="#trang-bi/${rad.k}">${iico(rad.k,30)}<span>${esc(rad.n)}</span></a>`:''}
 ${base?`<h4>Bản thường</h4><a class="emb" href="#trang-bi/${base.k}">${iico(base.k,30)}<span>${esc(base.n)}</span></a>`:''}
 ${i.tr.length?`<h4>Tộc hệ</h4><p class="trl">${i.tr.filter(t=>TR[t]).map(t=>`<a href="#toc-he/${t}">${tico(t,20)}${esc(TR[t].n)}</a>`).join('')}</p>`:''}
 ${users.length?`<h4>Tướng meta đang dùng</h4><div class="mates">${users.map(({u,c})=>`<a href="#tuong/${u.k}" title="${esc(u.n)}: ${esc(c.n)}">${uimg(u,40)}<span>${esc(u.n)}</span></a>`).join('')}</div>`:''}`;
}
