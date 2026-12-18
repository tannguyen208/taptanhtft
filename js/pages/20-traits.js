/* ---------- TỘC HỆ & ẤN ---------- */
let TF='origin';
function pgTraits(k){
 if(k&&TR[k])TF=TR[k].ty;
 const n={origin:0,class:0,unique:0};D.TR.forEach(t=>n[t.ty]=(n[t.ty]||0)+1);
 const emb=D.IT.filter(i=>i.g==='emblem');
 return `${head('Tộc hệ và Ấn',`Mỗi tướng có 1 đến 3 tộc hệ. Đặt đủ số tướng khác nhau cùng tộc hệ để kích mốc. Ấn là trang bị cho thêm một tộc hệ, giúp lên mốc cao hơn mà không cần thêm ô.`)}
 <div class="filters" role="tablist">${['origin','class','unique'].map(t=>`<button class="chip" role="tab" data-tf="${t}" aria-selected="${TF===t}" aria-pressed="${TF===t}">${TYN[t]} (${n[t]})</button>`).join('')}<a class="chip" href="#toc-he/an">Ấn (${emb.length})</a></div>
 <div class="tgrid">${D.TR.filter(t=>t.ty===TF).map(traitCard).join('')}</div>
 <h3 id="an" style="margin-top:56px">Ấn: công thức và hiệu ứng</h3>
 <p class="leg">Ấn ghép từ Xẻng Vàng hoặc Chảo Vàng với một mảnh khác. Ấn cho thêm tộc hệ nên không đeo được cho tướng đã có tộc hệ đó.</p>
 <div class="egrid">${emb.map(i=>`<a class="eg" href="#trang-bi/${i.k}">${iico(i.k,48)}<span><b>${esc(i.n)}</b><span class="rc">${i.f.map(f=>iico(f,22)).join('<i>+</i>')}</span><small>${i.st.join(' · ')}</small></span></a>`).join('')}</div>`;
}
function traitCard(t){
 const us=t.u.map(k=>UK[k]).filter(Boolean).sort((a,b)=>a.c-b.c);
 const e=EMB[t.k];
 const lv=t.lv.filter(([,x])=>x&&!/Placeholder/i.test(x));
 return `<article class="tc" id="t-${t.k}"><header>${`<span class="th" style="${hex}">${tico(t.k,28)}</span>`}<div><h3>${esc(t.n)}</h3><small>${TYN[t.ty]} · ${us.length} tướng</small></div></header>${pfxBox(t.n)}
 <p>${t.d}</p>
 ${lv.length?`<ol class="lv">${lv.map(([m,x])=>`<li><b>${m}</b><span>${cleanLv(x)}</span></li>`).join('')}</ol>`:''}
 <div class="mates">${us.map(u=>`<a href="#tuong/${u.k}" title="${esc(u.n)} (${u.c} vàng)">${uimg(u,40)}<span>${esc(u.n)}</span></a>`).join('')}</div>
 ${e?`<a class="emb" href="#trang-bi/${e.k}">${iico(e.k,30)}<span>${esc(e.n)}: ${e.f.map(f=>esc(IT[f]?.n||'')).join(' + ')}</span></a>`:''}</article>`;
}
