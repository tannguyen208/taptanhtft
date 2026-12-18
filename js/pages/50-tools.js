/* ---------- CÔNG CỤ ---------- */
const K={u:'jinx',s:2,ad:0,ap:0,as:0,cc:25,cd:140,pr:false,amp:0,ar:60,mr:60,sun:false,shr:false,dur:0,g:32,st:0,sw:1,win:true,rounds:5};
function pgTools(k){
 if(k&&UK[k])K.u=k;
 const opts=[1,2,3,4,5,7].map(c=>`<optgroup label="${c} vàng">${CH.filter(u=>u.c===c).sort((a,b)=>a.n.localeCompare(b.n)).map(u=>`<option value="${u.k}"${u.k===K.u?' selected':''}>${esc(u.n)}</option>`).join('')}</optgroup>`).join('');
 const num=(id,l,v,step=1,suf='')=>`<label class="fld"><span>${l}</span><span class="in"><input type="number" id="k-${id}" value="${v}" step="${step}" inputmode="decimal">${suf?`<i>${suf}</i>`:''}</span></label>`;
 const chk=(id,l,v)=>`<label class="ck"><input type="checkbox" id="k-${id}"${v?' checked':''}><span>${l}</span></label>`;
 return `${head('Công cụ tính',`Tính sát thương đòn đánh và kỹ năng sau khi trừ giáp, kháng phép; tính vàng nhận mỗi vòng theo lãi và chuỗi. Mọi số tính ngay khi bạn đổi ô.`)}
 <section class="tool" id="dmg"><h3>Sát thương</h3>
 <div class="tgrid2"><form class="form" id="fdmg" onsubmit="return false">
  <fieldset><legend>Tướng</legend><label class="fld wide"><span>Chọn tướng</span><select id="k-u">${opts}</select></label>
  <div class="seg" role="radiogroup" aria-label="Số sao">${[1,2,3].map(s=>`<label><input type="radio" name="ks" value="${s}"${K.s===s?' checked':''}><span>${s}★</span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Chỉ số cộng thêm từ trang bị, tộc hệ</legend>
  ${num('ad','SMCK',K.ad,5,'%')}${num('ap','SMPT',K.ap,5,'')}${num('as','Tốc đánh',K.as,5,'%')}${num('cc','Tỉ lệ chí mạng',K.cc,5,'%')}${num('cd','ST chí mạng',K.cd,5,'%')}${num('amp','Khuếch đại ST',K.amp,1,'%')}
  ${chk('pr','Kỹ năng chí mạng được (Chuẩn Xác: Vô Cực Kiếm, Găng Bảo Thạch)',K.pr)}</fieldset>
  <fieldset><legend>Mục tiêu</legend>${num('ar','Giáp',K.ar,5)}${num('mr','Kháng phép',K.mr,5)}${num('dur','Chống chịu',K.dur,1,'%')}
  ${chk('sun','Bị Phân Tách 30% (Cung Xanh)',K.sun)}${chk('shr','Bị Cào Xé 30% (Trượng Hư Vô)',K.shr)}</fieldset>
 </form>
 <div class="out" id="odmg" aria-live="polite"></div></div>
 <details class="box how2"><summary><h4>Cách tính sát thương</h4></summary>
 <ol class="steps-l">
  <li><b>Sát thương gốc.</b> Đòn đánh = sát thương đòn đánh của tướng × (100% + SMCK cộng thêm). Kỹ năng ghi trong bảng là giá trị khi SMPT = 100 và SMCK = 100%; phần tăng theo SMPT nhân với SMPT/100, phần tăng theo SMCK nhân với (100% + SMCK cộng thêm).</li>
  <li><b>Chí mạng.</b> Một đòn chí mạng gây sát thương × ST chí mạng (mặc định 140%). Trung bình mỗi đòn = gốc × (1 + tỉ lệ chí mạng × (ST chí mạng − 100%)). Kỹ năng chỉ chí mạng khi có Chuẩn Xác.</li>
  <li><b>Giáp và kháng phép.</b> Sát thương nhận vào = sát thương × 100 / (100 + giáp). 100 giáp chặn một nửa. Phân Tách và Cào Xé trừ 30% giáp hoặc kháng phép trước khi tính. Sát thương chuẩn bỏ qua bước này.</li>
  <li><b>Khuếch đại và chống chịu.</b> Cuối cùng nhân với (1 + khuếch đại) và (1 − chống chịu).</li>
 </ol></details>
 </section>
 <section class="tool" id="eco"><h3>Lãi và vàng mỗi vòng</h3>
 <div class="tgrid2"><form class="form" id="feco" onsubmit="return false"><fieldset><legend>Tình hình hiện tại</legend>
  ${num('g','Vàng đang có',K.g,1)}${num('st','Chuỗi hiện tại',K.st,1,'trận')}
  <div class="seg" role="radiogroup" aria-label="Loại chuỗi"><label><input type="radio" name="ksw" value="1"${K.sw?' checked':''}><span>Chuỗi thắng</span></label><label><input type="radio" name="ksw" value="0"${!K.sw?' checked':''}><span>Chuỗi thua</span></label></div>
  ${num('rounds','Số vòng dự tính',K.rounds,1)}
 </fieldset></form>
 <div class="out" id="oeco" aria-live="polite"></div></div>
 <p class="leg">Mỗi vòng giao tranh người chơi từ 2-2 trở đi: 5 vàng cơ bản, cộng 1 vàng cho mỗi 10 vàng đang giữ (tối đa 5), cộng thưởng chuỗi thắng hoặc thua (${window.RULES.streakTxt}), và +1 nếu thắng vòng đó. Mốc vàng chuỗi lấy theo các bảng hướng dẫn hiện có, ghi chú bản cập nhật chưa nêu rõ: kiểm lại trong game nếu thấy lệch. Lõi kinh tế không được tính ở đây.</p>
 </section>`;
}
const val=id=>{const e=$('#k-'+id);return e?+e.value||0:0};
const n0=x=>Math.round(x).toLocaleString('vi-VN');
function calcDmg(){
 const u=UK[$('#k-u').value];if(!u)return;K.u=u.k;
 const s=+(document.querySelector('input[name=ks]:checked')?.value||2)-1;K.s=s+1;
 const ad=val('ad'),ap=val('ap'),as=val('as'),cc=Math.min(val('cc'),100)/100,cd=val('cd')/100,amp=val('amp')/100;
 const pr=$('#k-pr').checked,arm=val('ar')*($('#k-sun').checked?.7:1),mrr=val('mr')*($('#k-shr').checked?.7:1),dur=Math.min(val('dur'),100)/100;
 const crit=1+cc*(cd-1);
 const red=t=>t==='ph'?100/(100+Math.max(arm,0)):t==='mg'?100/(100+Math.max(mrr,0)):1;
 const fin=(x,t)=>x*red(t)*(1+amp)*(1-dur);
 const aa=u.ad[s]*(1+ad/100);const asp=Math.min(u.as*(1+as/100),5);
 const aaHit=fin(aa,'ph'),aaAvg=aaHit*crit;
 const lines=u.dm.map(d=>{const raw=d.t.reduce((a,[sc,c])=>a+(sc==='ap'?c[s]*(100+ap)/100:sc==='ad'?c[s]*(1+ad/100):c[s]),0);const r2=pr?raw*crit:raw;return{l:d.l,ty:d.ty,raw,hit:fin(r2,d.ty)}});
 const TY={ph:'vật lý',mg:'phép',tr:'chuẩn'};
 $('#odmg').innerHTML=`<div class="ohd">${uimg(u,56)}<div><b>${esc(u.n)} ${s+1}★</b><small>SMCK ${100+ad}% · SMPT ${100+ap} · Tốc đánh ${asp.toFixed(2)}</small></div></div>
 <dl class="res"><div><dt>Đòn đánh (chưa trừ giáp)</dt><dd>${n0(aa)}</dd></div><div><dt>Đòn đánh sau giáp</dt><dd>${n0(aaHit)}<small>chí mạng ${n0(aaHit*cd)}</small></dd></div>
 <div class="hl"><dt>Sát thương đòn đánh mỗi giây</dt><dd>${n0(aaAvg*asp)}</dd></div>
 <div><dt>Giáp hiệu dụng</dt><dd>${n0(arm)}<small>chặn ${Math.round((1-red('ph'))*100)}%</small></dd></div><div><dt>Kháng phép hiệu dụng</dt><dd>${n0(mrr)}<small>chặn ${Math.round((1-red('mg'))*100)}%</small></dd></div></dl>
 <h4>Kỹ năng: ${esc(u.an)}</h4>${lines.length?`<table class="st"><thead><tr><th>Dòng sát thương</th><th>Gốc</th><th>Sau phòng thủ</th></tr></thead><tbody>${lines.map(x=>`<tr><th>${esc(x.l)} <small class="ty ${x.ty}">${TY[x.ty]}</small></th><td>${n0(x.raw)}</td><td><b>${n0(x.hit)}</b></td></tr>`).join('')}</tbody></table>
 <p class="leg">Mỗi dòng là sát thương của một lần trúng. Chiêu bắn nhiều lần hay lan nhiều mục tiêu thì nhân theo mô tả trên <a href="#tuong/${u.k}">trang ${esc(u.n)}</a>.${pr?' Đã tính chí mạng trung bình cho kỹ năng.':''}</p>`:`<p class="leg">Kỹ năng của ${esc(u.n)} phụ thuộc trạng thái trận đấu nên không tính sẵn được. Xem mô tả trên <a href="#tuong/${u.k}">trang ${esc(u.n)}</a>.</p>`}`;
}
function calcEco(){
 let g=Math.max(0,val('g')),st=Math.max(0,val('st'));const win=+(document.querySelector('input[name=ksw]:checked')?.value??1);const R=Math.min(Math.max(1,val('rounds')),15);
 K.g=g;K.st=st;K.sw=win;K.rounds=R;
 const rows=[];
 for(let i=0;i<R;i++){st++;const x=window.RULES.income(g,st,win);rows.push({i:i+1,g,...x,end:g+x.tot,st});g+=x.tot}
 const f=rows[0];const next=f.g>=50?0:10-f.g%10;
 $('#oeco').innerHTML=`<dl class="res"><div class="hl"><dt>Vòng tới nhận</dt><dd>+${f.tot}<small>vàng</small></dd></div>
 <div><dt>Cơ bản</dt><dd>+${f.base}</dd></div><div><dt>Lãi</dt><dd>+${f.it}<small>${f.g>=50?'đã tối đa':`thêm ${next} vàng nữa là +${f.it+1}`}</small></dd></div>
 <div><dt>Chuỗi ${win?'thắng':'thua'} (${f.st} trận)</dt><dd>+${f.sb}</dd></div><div><dt>Thắng vòng</dt><dd>+${f.w}</dd></div></dl>
 <h4>Nếu không tiêu vàng trong ${R} vòng</h4>
 <div class="scroll"><table class="st"><thead><tr><th>Vòng</th><th>Đầu vòng</th><th>Lãi</th><th>Chuỗi</th><th>Nhận</th><th>Cuối vòng</th></tr></thead><tbody>${rows.map(r=>`<tr><th>+${r.i}</th><td>${r.g}</td><td>+${r.it}</td><td>+${r.sb}</td><td>+${r.tot}</td><td><b>${r.end}</b></td></tr>`).join('')}</tbody></table></div>`;
}
