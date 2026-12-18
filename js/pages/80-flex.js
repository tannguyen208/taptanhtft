/* Flex: 10 mã Team Planner được chọn từ video. */
const POOLU=CH.filter(u=>u.c<=5&&!u.ul&&u.tp&&u.hp&&u.hp[1]);
const CORE=Object.values(IT).filter(i=>i.g==='core');
/* đồ: chọn tham lam từng món làm tăng nhiều nhất sát thương (carry) hoặc máu hiệu dụng (tướng đỡ đòn) */
const ITC={},TIC={};
function dmgItems(u,star){const key=u.k+star;if(ITC[key])return ITC[key];const l=[];
 for(let s=0;s<3;s++){let best=null,bv=-1;CORE.forEach(i=>{if(l.includes(i))return;const v=dpsOf(u,star,[...l,i]).tot;if(v>bv){bv=v;best=i}});l.push(best)}return ITC[key]=l}
function tankItems(u){if(TIC[u.k])return TIC[u.k];const l=[];
 for(let s=0;s<3;s++){let best=null,bv=-1;CORE.forEach(i=>{if(l.includes(i))return;const v=ehpB(u,2,[...l,i]);if(v>bv){bv=v;best=i}});l.push(best)}return TIC[u.k]=l}

const FLEX_PRESETS = [
 [
  "Mordekaiser – Biên Đạo Múa",
  "03:31",
  "0244b41943f40141d42240b439447000TFTSet19",
  "mordekaiser"
 ],
 [
  "Ahri – Yuumi",
  "09:27",
  "024054154004113e940141244142a000TFTSet19",
  "ahri,yuumi"
 ],
 [
  "Jinx – Ionic Spark",
  "12:27",
  "024094294043f341a4124333f0420000TFTSet19",
  "jinx"
 ],
 [
  "Aphelios – Exodia Quản Lý",
  "19:42",
  "024113e93ee4014123f13fb41d422000TFTSet19",
  "aphelios"
 ],
 [
  "Kayle – Tốc Kích",
  "24:30",
  "024473f440042d40d41441943f42a000TFTSet19",
  "kayle"
 ],
 [
  "Xayah – Cổ Phong",
  "28:08",
  "024113ee41243b43c3fb40644f41a000TFTSet19",
  "xayah"
 ],
 [
  "Viego – Briar 6 Đồ Tể",
  "30:20",
  "0240e3f83ef3f743943d43e401000000TFTSet19",
  "viego,briar"
 ],
 [
  "Qiyana – Evelynn Ngoại Đạo",
  "33:16",
  "024213fe4033fc4493f341140f000000TFTSet19",
  "qiyana,evelynn"
 ],
 [
  "Jax – Seraphine Vệ Sĩ",
  "36:56",
  "0240742744a43841241141340f43a000TFTSet19",
  "jax,seraphine"
 ],
 [
  "Draven – Kai'Sa Xạ Thuật Sư",
  "38:13",
  "023fa3f640a42d435437405447000000TFTSet19",
  "draven,kaisa"
 ]
];
const flexByCode = new Map(CH.filter(u=>u.tp).map(u=>[String(u.tp).toLowerCase().padStart(3,'0'),u]));
// A Team Planner code supplies the exact roster, not stars, items or hexes.
function curatedFlex([n,time,code,carryKeys]){
 if(!/^02[0-9a-f]{30}TFTSet19$/.test(code))throw new Error('Mã Flex sai định dạng: '+n);
 const slots=code.slice(2,-TP_SET.length).match(/.{3}/g).filter(s=>s!=='000');
 const us=slots.map(s=>flexByCode.get(s));
 const cs=carryKeys.split(',').map(k=>UK[k]);
 if(us.some(u=>!u)||new Set(us).size!==us.length||cs.some(u=>!us.includes(u)))throw new Error('Mã Flex không khớp dữ liệu tướng: '+n);
 const main=cs[0], L=main.c<=2?6:main.c===3?7:main.c===4?8:9, reroll=L<8;
 const T=tctx(us), i={};
 for(const u of cs)i[u.n]=dmgItems(u,reroll&&u.c<=3?3:2).map(o=>o.en);
 const tank=us.filter(u=>u.r<=2&&!cs.includes(u)).sort((a,b)=>ehpB(b,2,tankItems(b),bonusFor(b,T,false))-ehpB(a,2,tankItems(a),bonusFor(a,T,false)))[0];
 if(tank)i[tank.n]=tankItems(tank).map(o=>o.en);
 return {n,time,code,u:us.map(u=>u.n),c:cs.map(u=>u.n),L,h:reroll?3:1,g:reroll?60:50,i,flex:1,t:'F'};
}
const FLEX=FLEX_PRESETS.map(curatedFlex);
const ALLC=A.C.concat(FLEX);ALLC.forEach(c=>CBY[cslug(c)]=c);
/* sát thương kỳ vọng = tổng theo từng mốc sao × xác suất đạt mốc đó */
const EXC={};
function expDmg(c,d){
 const key=c.n+d.u.k;if(EXC[key])return EXC[key];
 const mm=model(c),L=c.L||lvOf(c)||8,G=c.g||(mm.reroll?60:50),h=c.h??(mm.reroll?3:1);
 /* một lần mô phỏng với đúng ngân sách G: đếm số bản cuối cùng (không cấp lại vàng cho bước 2★ → 3★) */
 const fin=rollSim(d.u,L,h,G,{N:2500,stop:d.u.c<=3?9:3}).fin,fr=k=>fin.filter(f=>f>=k).length/fin.length;
 const dd=[1,2,3].map(s=>dpsOf(d.u,s,d.items).tot);
 const P3=d.u.c<=3?fr(9):0,P2=fr(3)-P3,P1=fr(1)-fr(3),P0=1-fr(1);
 return EXC[key]={P0,P1,P2,P3,dd,e:P1*dd[0]+P2*dd[1]+P3*dd[2],L,G,h};
}
const expBlock=(c,d)=>{if(d.u.c>5)return `<div class="exp"><div class="ohd">${uimg(d.u,40)}<div><b>${esc(d.u.n)}</b><small>Tướng ${d.u.c} vàng chỉ có khi mở khoá, không roll ra từ cửa hàng thường nên không tính xác suất lên sao.</small></div></div></div>`;const x=expDmg(c,d);return `<div class="exp"><div class="ohd">${uimg(d.u,40)}<div><b>${esc(d.u.n)}: ~${n0(x.e)} sát thương/giây kỳ vọng</b><small>Roll ${x.G} vàng ở cấp ${x.L}, có sẵn ${x.h} bản</small></div></div>
 <table class="st"><thead><tr><th>Mốc sao</th><th>Xác suất</th><th>ST/giây</th><th>Đóng góp</th></tr></thead><tbody>${x.P0>.005?`<tr><th>Chưa có</th><td>${pct(x.P0)}</td><td>0</td><td>0</td></tr>`:''}${[[1,x.P1],[2,x.P2],[3,x.P3]].filter(([s])=>s<3||d.u.c<=3).map(([s,p])=>`<tr><th>${s}★</th><td>${pct(p)}</td><td>${n0(x.dd[s-1])}</td><td><b>${n0(p*x.dd[s-1])}</b></td></tr>`).join('')}</tbody></table></div>`};
function pgFlex(){
 const ms=models();
 return `${head('Flex: 10 đội hình từ video','10 đội theo đúng thứ tự và mốc thời gian đã chọn. Nút Copy đội hình chép nguyên mã để dán vào Team Planner trong game.')}
 <p class="leg">Mã chỉ chứa tướng. Các mốc tộc hệ hiển thị tính theo tướng trong mã, chưa tính ấn hoặc hiệu ứng ngoài mã. Vị trí, cấp sao và đồ trong Phân tích là gợi ý của trang, không phải bản chép từ video.</p>
 <div class="flist">${FLEX.map((c,i)=>{const m=ms.find(x=>x.c===c);return `<article class="fcard"><header><span class="fr">${String(i+1).padStart(2,'0')}</span><div><h3>${esc(c.n)}</h3><small>Mốc video ${esc(c.time)} · ${m.us.length} tướng</small></div></header>
 <div class="mates">${m.us.map(u=>`<a href="#tuong/${u.k}">${uimg(u,44)}<span>${esc(u.n)}</span></a>`).join('')}</div>
 ${traitBox(m,true)}
 <div class="cact"><a class="chip" href="#phan-tich/${cslug(c)}">Phân tích</a><button type="button" class="chip" data-copy="${esc(c.n)}">Copy đội hình</button></div></article>`}).join('')}</div>`;
}
/* nút Copy đội hình (data-copy = tên đội): mã Team Planner qua copyTeam trong 00-core.js */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;e.preventDefault();e.stopPropagation();
 const c=ALLC.find(x=>x.n===b.dataset.copy);if(!c)return;
 /* carry trước để khi đội quá 10 tướng thì carry vẫn còn trong mã */
 copyTeam(c.c.concat(c.u).map(n=>UK[ck(n)]),c.n,c.code)},true);
