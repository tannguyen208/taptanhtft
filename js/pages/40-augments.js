/* ---------- LÕI ---------- */
const AF={q:'',r:0,tg:''};
const RN={1:'Bạc',2:'Vàng',3:'Kim Cương'},RC={1:'#b9c3cf',2:'#f0b429',3:'#c07bff'};
const TGN={econ:'Kinh tế',combat:'Giao tranh',item:'Trang bị',unit:'Tướng',trait:'Tộc hệ',misc:'Khác'};
function pgAugs(){
 return `${head('Lõi nâng cấp',`${D.AU.length} lõi chia theo bậc Bạc, Vàng, Kim Cương. Lõi kinh tế hợp khi bạn định lên cấp nhanh; lõi giao tranh hợp khi đang giữ chuỗi thắng.`)}
 <div class="filters"><label for="aq" class="vh">Tìm lõi</label><input id="aq" type="search" placeholder="Tìm tên hoặc hiệu ứng, ví dụ: vàng, Ấn…" value="${esc(AF.q)}" autocomplete="off">
 ${[0,1,2,3].map(r=>`<button class="chip" data-ar="${r}" aria-pressed="${AF.r===r}"${r?` style="--kc:${RC[r]}"`:''}>${r?RN[r]:'Mọi bậc'}</button>`).join('')}</div>
 <div class="filters" style="margin-top:0">${Object.entries(TGN).map(([k,v])=>`<button class="chip" data-tg="${k}" aria-pressed="${AF.tg===k}">${v}</button>`).join('')}</div>
 <p class="count" id="acount" aria-live="polite"></p><div class="agrid" id="agrid"></div>`;
}
function augGrid(){
 const q=AF.q.trim().toLowerCase();
 const l=D.AU.filter(a=>(!AF.r||a.r===AF.r)&&(!AF.tg||a.tg.includes(AF.tg))&&(!q||a.n.toLowerCase().includes(q)||a.d.toLowerCase().includes(q)));
 $('#acount').textContent=`Đang hiện ${l.length} trên ${D.AU.length} lõi`;
 $('#agrid').innerHTML=l.map(a=>`<article class="ag" style="--kc:${RC[a.r]}"><header>${aico(a.k)}<div><h3>${esc(a.n)}</h3><small>${RN[a.r]}${a.tg.length?' · '+a.tg.map(t=>TGN[t]).filter(Boolean).join(', '):''}</small></div></header><p>${a.d}</p></article>`).join('')||'<p class="empty">Không có lõi nào khớp.</p>';
}
