/* ---------- PHÂN TÍCH ---------- */
function pgAna(k){
 const ms=models();
 if(k&&CBY[k])return anaComp(model(CBY[k]));
 const cell=(a,b)=>{if(a===b)return'<td class="x"></td>';const e=edge(a,b).s-edge(b,a).s;const sh=shared(a,b).length;return`<td class="${e>=1?'w':e<=-1?'l':''}${sh?' sh':''}" title="${esc(a.c.n)} gặp ${esc(b.c.n)}">${e>=1?'▲':e<=-1?'▼':sh?'⇄':''}</td>`};
 return `${head('Phân tích đội hình',`Đội hình mạnh nhờ năm thứ: carry gây đủ sát thương, tuyến trên đứng đủ lâu, tộc hệ kích mốc cao, dễ ráp trong shop và không cần quá nhiều đồ. Trang này đo năm thứ đó cho từng đội meta bằng dữ liệu tướng, đồ và tỉ lệ cửa hàng.`)}
 <details class="box how2" open><summary><h4>Cách đọc</h4></summary><ul class="steps-l">
 <li><b>Sát thương carry</b>: sát thương mỗi giây của carry với 3 món đề xuất, lên mục tiêu 60 Giáp và 60 Kháng Phép, gồm cả đòn đánh và kỹ năng. Đã cộng chỉ số từ các tộc hệ đang kích (ví dụ Pháp Sư cộng SMPT, Tốc Kích cộng Tốc Độ Đánh), chưa tính lõi.</li>
 <li><b>Độ lì tuyến trên</b>: máu hiệu dụng của 3 tướng cận chiến lì nhất, tức Máu × (1 + (Giáp + Kháng Phép) / 200).</li>
 <li><b>Mốc tộc hệ</b>: các tộc hệ đang kích, mốc càng gần tối đa điểm càng cao.</li>
 <li><b>Dễ ráp</b>: số vàng roll trung bình để có carry 2 sao (đội reroll: 3 sao) ở cấp roll của đội.</li>
 <li>Các thanh so với ${ms.length-1} đội còn lại (gồm cả 10 đội Flex, đánh dấu F): dài nhất là tốt nhất trong meta, không phải điểm tuyệt đối.</li></ul></details>
 <div class="alist">${ms.map(m=>`<a class="acard" href="#phan-tich/${cslug(m.c)}"><header><span class="tb" style="--c:${A.TC[m.c.t]||'#0ac8b9'}">${m.c.flex?'F':m.c.t}</span><b>${esc(m.c.n)}</b><small>${m.reroll?'Reroll':'Lên cấp'} · roll cấp ${m.L} · ST ${DTN[m.dt]}</small></header>
  <div class="mates">${m.cs.map(u=>`<span>${uimg(u,40)}<span>${esc(u.n)}</span></span>`).join('')}</div>${bars(m)}</a>`).join('')}</div>
 ${rerollOverview(ms)}
 <section class="tool"><h3>Bảng khắc chế</h3><p class="leg" style="margin-top:0">Đọc theo hàng: ▲ là đội ở hàng có lợi thế khi gặp đội ở cột, ▼ là bất lợi, ⇄ là hai đội tranh cùng tướng chính. Lợi thế suy ra từ loại sát thương, Giáp/Kháng Phép tuyến trên, sát thủ, Vết Thương Sâu và Phân Tách, không phải thống kê trận đấu. Bấm vào tên đội để xem lý do.</p>
 <div class="scroll"><table class="mx"><thead><tr><th></th>${ms.map((m,i)=>`<th title="${esc(m.c.n)}"><span>${i+1}</span></th>`).join('')}</tr></thead><tbody>${ms.map((a,i)=>`<tr><th><a href="#phan-tich/${cslug(a.c)}"><span>${i+1}</span> ${esc(a.c.n)}</a></th>${ms.map(b=>cell(a,b)).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}
function anaComp(m){
 const ms=models(),c=m.c,g=A.G[c.n]||{};
 const pros=[],cons=[];
 m.car.forEach(d=>(d.tot>0)&&pros.push(`<b>${esc(d.u.n)} ${d.star}★</b> cầm ${d.items.map(i=>esc(i.n)).join(', ')||'đồ bất kỳ'} gây khoảng <b>${n0(d.tot)}</b> sát thương mỗi giây (${DTN[d.ty]}), mức ${lvlTxt(m.rk.dps)} so với meta.`));
 const top=m.act.filter(x=>x.idx>=2||x.idx===x.max).slice(0,3);
 top.forEach(x=>pros.push(`<b>${esc(x.t.n)}</b> có ${x.n} tướng, kích mốc ${x.idx}/${x.max}. ${lvTxt2(x)}`));
 if(m.rk.ehp>=.6)pros.push(`Tuyến trên lì: ${m.front.slice(0,3).map(f=>esc(f.u.n)).join(', ')} có tổng khoảng ${n0(m.ehp)} máu hiệu dụng.`);else if(m.rk.ehp<.35)cons.push(`Tuyến trên mỏng (${n0(m.ehp)} máu hiệu dụng, thuộc nhóm thấp trong meta). Đội mạnh về sát thương thường kết thúc giao tranh trước khi carry kịp ra chiêu đủ lâu.`);
 if(m.rk.ease>=.6)pros.push(`Dễ ráp: carry ở mốc giá mà cấp ${m.L} ra nhiều nhất.`);else if(m.rk.ease<.35)cons.push(`Khó ráp: cần khoảng ${m.ease} vàng roll ở cấp ${m.L} để có carry đúng số sao, dễ bị người khác tranh.`);
 if(m.rk.dps<.35)cons.push(`Sát thương carry thuộc nhóm thấp trong meta, đội thắng bằng tộc hệ và độ bền nhiều hơn.`);
 if(m.nItems>=6)cons.push(`Cần ${m.nItems} món cho carry, thiếu đồ đúng là đội hụt sức rõ.`);
 if(m.dt!=='mix')cons.push(`Sát thương gần như chỉ ${DTN[m.dt]}: đối thủ dồn ${m.dt==='ph'?'Giáp':'Kháng Phép'} sẽ chặn được nhiều.`);
 if(m.heal)cons.push((m.heal===2?'Carry dựa vào hồi máu,':'Tuyến trên dựa vào hồi máu,')+' gặp Vết Thương Sâu (Quỷ Thư Morello, Bùa Đỏ, Áo Choàng Lửa) sẽ yếu đi.');
 const vs=ms.filter(o=>o!==m).map(o=>{const a=edge(m,o),b=edge(o,m);return{o,s:a.s-b.s,r:a.s>=b.s?a.r:b.r,sh:shared(m,o)}});
 const good=vs.filter(v=>v.s>=1).sort((a,b)=>b.s-a.s).slice(0,4),bad=vs.filter(v=>v.s<=-1).sort((a,b)=>a.s-b.s).slice(0,4),con=vs.filter(v=>v.sh.length);
 const vrow=v=>`<li><a href="#phan-tich/${cslug(v.o.c)}"><b>${esc(v.o.c.n)}</b></a><span>${v.r.slice(0,2).join('; ')}.</span></li>`;
 const need={};m.car.forEach(d=>d.items.forEach(i=>i.f.forEach(f=>need[f]=(need[f]||0)+1)));
 const nd=Object.entries(need).sort((a,b)=>b[1]-a[1]);
 const augA=augFor(m),aug=augA.filter(x=>x.a.at.length).slice(0,5).concat(augA.filter(x=>!x.a.at.length).slice(0,4));
 return `<p class="crumb"><a href="#phan-tich">Phân tích đội hình</a> / ${esc(c.n)}</p>
 <div class="chero ana-h" style="--bn:url(${new URL(`img/b/${(m.cs[0]||m.us[0]).k}.webp`,document.baseURI).href})"><div><h2>${esc(c.n)}</h2><p class="lede" style="margin:8px 0 0">${c.flex?'Đội Flex':'Bậc '+c.t} · ${m.reroll?'Reroll':'Lên cấp'}, roll ở cấp ${m.L} · sát thương ${DTN[m.dt]}${g.w?`. Chơi khi: ${esc(g.w)}`:''}</p>
 <p class="cact">${c.flex?`<a class="chip" href="#flex">Xem trong Flex</a>`:`<button class="chip" data-open="${esc(c.n)}">Mở thẻ đội hình</button>`}<button type="button" class="chip" data-copy="${esc(c.n)}">Copy đội hình</button></p></div></div>
 ${c.code?'<p class="leg">Tướng lấy từ mã Team Planner. Đồ, cấp sao, vị trí và lối chơi là gợi ý của trang; tộc hệ chưa tính ấn hay hiệu ứng không có trong mã.</p>':''}
 ${posBox(m)}
 <div class="cgrid2" style="margin-top:20px"><section class="box"><h4>So với meta</h4>${bars(m)}</section>
 <section class="box"><h4>Tộc hệ</h4>${traitBox(m)}<ul class="trk" style="margin-top:12px">${m.act.map(x=>`<li><a href="#toc-he/${x.t.k}">${tico(x.t.k,20)}<b>${esc(x.t.n)}</b></a><span>${x.n}${x.nx?` / ${x.nx[0]}`:''}</span><small>${lvTxt2(x)}</small></li>`).join('')}</ul></section></div>
 ${starSection(m)}
 <section class="box"><h4>Vì sao đội này mạnh</h4><ul class="pc pro">${pros.map(x=>`<li>${x}</li>`).join('')}</ul>
 ${cons.length?`<h4>Điểm yếu</h4><ul class="pc con">${cons.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}</section>
 <section class="box"><h4>Sát thương carry tính thế nào (ước lượng)</h4>${(()=>{const miss=m.act.filter(a=>!TFX[a.t.k]).map(a=>esc(a.t.n));return miss.length?`<p class="leg">Tộc hệ đang kích nhưng chưa có trong mô hình (không cộng vào số dưới đây): ${miss.join(', ')}. Kiểm lại bằng giao tranh thật trước khi kết luận.</p>`:''})()}${m.car.map(dmgSteps).join('')}<h4>Sát thương kỳ vọng theo xác suất lên sao</h4>${m.car.map(d=>expBlock(c,d)).join('')}<p class="leg">Mô phỏng 2.500 lần roll theo tỉ lệ shop: mỗi mốc sao nhân với xác suất đạt được rồi cộng lại.</p>
 <p class="leg">Muốn thử chỉ số khác, mở <a href="#cong-cu/${m.cs[0]?.k||''}">công cụ tính sát thương</a>.</p></section>
 <div class="cgrid2"><section class="box"><h4>Khắc chế được</h4>${good.length?`<ul class="vs w">${good.map(vrow).join('')}</ul>`:'<p class="leg">Không có lợi thế rõ trước đội meta nào.</p>'}
 <h4>Bị khắc chế bởi</h4>${bad.length?`<ul class="vs l">${bad.map(vrow).join('')}</ul>`:'<p class="leg">Không đội meta nào có lợi thế rõ.</p>'}
 ${con.length?`<h4>Tranh tướng với</h4><p class="leg" style="margin-top:0">${con.map(v=>`<a href="#phan-tich/${cslug(v.o.c)}">${esc(v.o.c.n)}</a> (${v.sh.map(u=>esc(u.n)).join(', ')})`).join(', ')}. Thấy người khác giữ những tướng này thì cân nhắc đổi hướng.</p>`:''}</section>
 <section class="box"><h4>Đồ cho đội</h4>${Object.entries(m.its).map(([k,l])=>`<div class="ibuild"><a href="#tuong/${k}">${uimg(UK[k],40)}</a><div class="irow">${l.map(i=>`<a href="#trang-bi/${i.k}" title="${esc(i.n)}">${iico(i.k,36)}<span>${esc(i.n)}</span></a>`).join('')}</div></div>`).join('')}
 <h4>Mảnh đồ carry cần</h4><div class="irow">${nd.map(([k,n])=>`<a href="#trang-bi/${k}" title="${esc(IT[k]?.n)}">${iico(k,32)}<span>×${n}</span></a>`).join('')}</div>
 <p class="leg">Ưu tiên giữ ${nd.slice(0,2).map(([k])=>esc(IT[k]?.n)).join(' và ')} từ vòng đi chợ đầu. Thiếu đồ đúng, dùng đồ cùng loại chỉ số: carry ${DTN[m.dt]} cần ${m.dt==='mg'?'SMPT và hồi năng lượng':'SMCK, Tốc Đánh, chí mạng'}.</p></section></div>
 <section class="box"><h4>Cửa hàng ảnh hưởng thế nào</h4>${m.car.map(d=>shopNote(d.u,d.star,m.L)).join('')}
 <p class="leg">Tính thêm với số bản đã bị người khác giữ trong <a href="#cua-hang">trang Cửa hàng</a>.</p></section>
 <section><h3 class="sh3">Lõi hợp với đội</h3><p class="leg" style="margin-top:0">Xếp theo: lõi riêng của tộc hệ đội đang kích, sau đó là lõi chung hợp lối chơi (${m.reroll?'reroll cần vàng và bản sao':'lên cấp cần kinh nghiệm'}), rồi lõi tăng đúng loại chỉ số carry dùng.</p>
 <div class="agrid">${aug.map(augCard).join('')||'<p class="empty">Chưa tìm được lõi hợp rõ.</p>'}</div></section>`;
}
function dmgSteps(d){
 const u=d.u,s=d.star-1,x=d.x;
 return `<div class="dsteps"><div class="ohd">${uimg(u,44)}<div><b>${esc(u.n)} ${d.star}★</b><small>${d.items.map(i=>esc(i.n)).join(' · ')||'chưa có đồ'}</small></div></div><ol class="steps-l">
 <li><b>Chỉ số từ đồ:</b> +${x.ad}% SMCK, +${x.ap} SMPT, +${x.as}% Tốc Đánh${x.ramp?` (+${x.ramp}% mỗi giây từ Cuồng Đao, lấy trung bình 15 giây đầu)`:''}, +${x.cc}% chí mạng${x.amp?`, +${x.amp}% khuếch đại`:''}${x.pr?', có Chuẩn Xác':''}${x.sun?', gây Phân Tách':''}${x.shr?', gây Cào Xé':''}.</li>
 <li><b>Đòn đánh:</b> ${u.ad[s]} × ${(1+x.ad/100).toFixed(2)} = ${n0(d.aa)}; sau ${n0(d.ar)} Giáp còn ×${(100/(100+d.ar)).toFixed(2)}; chí mạng trung bình ×${d.crit.toFixed(2)} (${Math.round(d.cc*100)}% × 140%); tốc đánh ${d.as.toFixed(2)} → <b>${n0(d.aaD)}</b>/giây.</li>
 ${d.main?`<li><b>Kỹ năng (${esc(u.an)}):</b> dòng "${esc(d.main.l)}" gốc ${n0(d.main.raw)} → sau phòng thủ ${n0(d.main.hit)} mỗi lần. Năng lượng ${u.m}, mỗi đòn đánh hồi ${d.mpa}${d.reg?` và ${d.reg}/giây`:''} → ra chiêu ${d.cps.toFixed(2)} lần/giây → <b>${n0(d.abD)}</b>/giây.</li>`:`<li><b>Kỹ năng:</b> phụ thuộc diễn biến trận nên chỉ tính đòn đánh.</li>`}
 <li><b>Tổng:</b> khoảng <b>${n0(d.tot)}</b> sát thương mỗi giây lên một mục tiêu đứng yên (ước lượng). Đã cộng chỉ số từ tộc hệ có trong mô hình; chưa tính lõi, thời gian di chuyển và ra chiêu, chiêu trúng nhiều mục tiêu hay đổi trạng thái (chỉ lấy dòng sát thương lớn nhất của kỹ năng).</li></ol></div>`;
}
function shopNote(u,star,L){
 if(u.c>5)return `<div class="snote"><div class="ohd">${uimg(u,40)}<div><b>${esc(u.n)}</b><small>${u.c} vàng · không có trong bảng tỉ lệ cửa hàng</small></div></div><p class="leg">Tướng 7 vàng chỉ vào cửa hàng của bạn sau khi đạt điều kiện mở khoá, nên trang không tính vàng roll. Xem <a href="#mo-khoa">cách mở khoá</a>.</p></div>`;
 const need=star===3?9:3,n=nIn(u);
 const row=[L-1,L,L+1].filter(l=>ODDS[l]).map(l=>{const o=ODDS[l][u.c-1]/100,p=o/n;return{l,o,p,g:p?rollCost(u,star,l):null}});
 return `<div class="snote"><div class="ohd">${uimg(u,40)}<div><b>${esc(u.n)}</b><small>${u.c} vàng · ${POOL[u.c]||'?'} bản mỗi tướng · ${n} tướng cùng giá trong bể</small></div></div>
 <table class="st"><thead><tr><th>Cấp</th><th>Ô shop ra tướng ${u.c} vàng</th><th>Ô shop ra ${esc(u.n)}</th><th>Vàng roll để có ${star}★ (từ 0 bản)</th></tr></thead><tbody>${row.map(r=>`<tr${r.l===L?' class="on"':''}><th>${r.l}${r.l===L?' (đội roll ở đây)':''}</th><td>${pct(r.o)}</td><td>${pct(r.p)}</td><td>${r.g?`~${r.g}`:'không ra'}</td></tr>`).join('')}</tbody></table></div>`;
}
