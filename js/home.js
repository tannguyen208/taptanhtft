/* Trang chủ: bàn cờ minh hoạ, rank, danh sách đội hình, meta, kiến thức nền. Xuất window.APP cho các trang con. */
(()=>{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* dữ liệu: db/meta.aon (đội hình, hướng dẫn, rank, bảng minh hoạ), giải mã trong js/boot.js */
const {IT,C,G,R,S,RU,COST,CC,TC,TN,HERO}=window.META;

const it=n=>IT[n.toLowerCase()]||n;
const sl=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'');
const pic=u=>`<img src="img/c/${sl(u)}.webp" alt="" width="44" height="44" loading="lazy" style="--kc:${CC[COST[u]]||'#888'}">`;
/* icon đồ lấy từ sprite img/items.webp (đủ mọi món trong game), tra theo tên tiếng Anh */
const IK={};window.DB.IT.forEach(i=>{const k=(i.en||'').toLowerCase();if(k&&i.g!=='radiant'&&!(k in IK))IK[k]=i.k});
const ico=x=>{const m=window.DB.SP.items,i=m.i[IK[x.toLowerCase()]];return i===undefined?`<span class="ii none" style="--s:28px" title="${esc(it(x))}"></span>`:`<span class="ii" role="img" aria-label="${esc(it(x))}" title="${esc(it(x))}" style="--s:28px;--x:${i%m.c};--y:${Math.floor(i/m.c)};--c:${m.c};--r:${m.r}"></span>`};



/* mục Meta tự đếm từ danh sách đội C (tộc hệ đếm trong pages.js vì cần dữ liệu game) */
const cntBy=f=>{const m={};C.forEach(c=>f(c).forEach(x=>m[x]=(m[x]||0)+1));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,12)};
const U=cntBy(c=>[...new Set(c.u)]);
const T=[];
const I=cntBy(c=>Object.values(c.i||{}).flat().map(it));


/* board */
{
 const svg=$('#board'),gold='#c8aa6e',teal='#0ac8b9',NS='http://www.w3.org/2000/svg';let h='';
 const hexP=(cx,cy,r)=>{let p=[];for(let k=0;k<6;k++){const a=Math.PI/180*(60*k-30);p.push((cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1))}return p.join(' ')};
 h+=`<defs><linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d58c"/><stop offset=".5" stop-color="#c8aa6e"/><stop offset="1" stop-color="#6b5226"/></linearGradient>
 <radialGradient id="flr" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#16314f"/><stop offset="1" stop-color="#0a1626"/></radialGradient>
 <linearGradient id="tf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3d5f"/><stop offset="1" stop-color="#132a44"/></linearGradient>
 <linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16304d"/><stop offset="1" stop-color="#0f2238"/></linearGradient>
 <marker id="ar" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="10" markerHeight="10" orient="auto"><path d="M2 1.5L10 6 2 10.5" fill="none" stroke="${gold}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
 /* sàn đấu */
 h+=`<ellipse cx="320" cy="392" rx="250" ry="22" fill="#000" opacity=".45"/>`;
 h+=`<path d="M128 150h384l26 26v188l-26 26H128l-26-26V176z" fill="url(#flr)" stroke="url(#rim)" stroke-width="3"/>`;
 h+=`<path d="M134 158h372l20 20v180l-20 20H134l-20-20V178z" fill="none" stroke="${gold}" stroke-opacity=".35" stroke-width="1"/>`;
 const r=30,w=Math.sqrt(3)*r,ox=150,oy=190;
 const pos=(row,col)=>[ox+col*w+(row%2?w/2:0),oy+row*r*1.53];
 for(let row=0;row<4;row++)for(let col=0;col<7;col++){const[x,y]=pos(row,col);
  h+=`<polygon points="${hexP(x,y,r-2.5)}" fill="url(#${row<2?'tf':'tb'})" stroke="${row<2?'#3b6a8f':'#2a4766'}" stroke-width="1.5"/>`}
 /* tướng: ảnh lục giác, viền màu theo giá, sao vàng */
 const units=HERO.units.map(u=>[u.row,u.col,u.champ,u.star,u.label]);
 units.forEach(([row,col,n,st,lab],k)=>{const[x,y]=pos(row,col),c=CC[COST[n]]||gold,carry=n===HERO.carry;
  h+=`<clipPath id="cp${k}"><polygon points="${hexP(x,y,24)}"/></clipPath>`;
  if(carry)h+=`<polygon points="${hexP(x,y,33)}" fill="${gold}" opacity=".28"/>`;
  h+=`<polygon points="${hexP(x,y,27)}" fill="#05101d"/>`;
  h+=`<image href="img/c/${sl(n)}.webp" x="${x-25}" y="${y-25}" width="50" height="50" clip-path="url(#cp${k})" preserveAspectRatio="xMidYMid slice"/>`;
  h+=`<polygon points="${hexP(x,y,25)}" fill="none" stroke="${c}" stroke-width="3.2"/>`;
  if(carry)h+=`<polygon points="${hexP(x,y,29.5)}" fill="none" stroke="${gold}" stroke-width="1.6"/>`;
  h+=`<text x="${x}" y="${y-27}" text-anchor="middle" font-size="12" fill="#f0c94b" stroke="#3a2a08" stroke-width=".8" letter-spacing="1">${'★'.repeat(st)}</text>`;
  if(lab)h+=`<rect x="${x-30}" y="${y+22}" width="60" height="16" fill="#05101d" stroke="${c}" stroke-width="1"/><text x="${x}" y="${y+34}" text-anchor="middle" font-size="11" font-weight="700" fill="#f0e6d2">${esc(n)}</text>`;
 });
 /* số chú thích: huy hiệu lục giác vàng */
 const num=(x,y,t,open)=>`<a href="#comps" data-open="${open}" aria-label="Chú thích ${t}"><polygon class="num" points="${hexP(x,y,17)}" fill="url(#rim)" stroke="#05101d" stroke-width="2"/><text x="${x}" y="${y+6.5}" text-anchor="middle" font-size="18" font-weight="800" fill="#1a1205" style="font-family:'Noto Serif Display',serif">${t}</text></a>`;
 const note=(x,y,n,lines,link,open)=>{let s=`<g class="nt"><polygon points="${hexP(x+10,y-6,11)}" fill="url(#rim)"/><text x="${x+10}" y="${y-1.5}" text-anchor="middle" font-size="13" font-weight="800" fill="#1a1205">${n}</text>`;
  lines.forEach((l,i)=>{s+=`<text x="${i?x:x+28}" y="${y+i*22}" font-size="${i?14.5:15.5}" font-weight="${i?400:700}" fill="${i?'#a7a291':gold}">${esc(l)}</text>`});
  const ly=y+lines.length*22+8;
  s+=`<a href="#comps" data-open="${open}"><text class="lk" x="${x}" y="${ly}" font-size="13.5" font-weight="600" fill="${teal}">${esc(link)} ›</text></a></g>`;
  return s};
 h+=`<g class="ann">`;
 HERO.notes.forEach(o=>{h+=note(o.x,o.y,o.n,o.lines,o.link,HERO.comp)});
 HERO.notes.forEach(o=>{h+=`<path d="${o.arrow}" fill="none" stroke="${gold}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ar)"/>`});
 h+=`<text x="630" y="524" text-anchor="end" font-size="13" fill="#a7a291">Bấm vào số để mở đội hình</text>`;
 h+=`</g>`;
 HERO.notes.forEach(o=>{const[x,y]=pos(o.row,o.col);h+=num(x+o.dx,y+o.dy,o.n,HERO.comp)});
 /* chú thích cho điện thoại và trình đọc màn hình, cùng nguồn với bàn cờ */
 svg.setAttribute('aria-label',`Bàn cờ minh họa đội ${HERO.comp} với ${HERO.notes.length} chú thích đánh số: `+HERO.notes.map(o=>o.lines[0]).join(', '));
 document.querySelector('.calls-m').innerHTML=HERO.notes.map(o=>`<li><div><mark>${esc(o.lines[0])}.</mark> ${esc(o.lines.slice(1).join(' '))}<br><a href="#comps" data-open="${esc(HERO.comp)}">${esc(o.link)}</a></div></li>`).join('');
 svg.innerHTML=h;
 /* khung tối sau mỗi chú thích, đo khi font đã tải */
 const frame=()=>{svg.querySelectorAll('.nbg').forEach(e=>e.remove());
  for(const g of svg.querySelectorAll('.nt')){const b=g.getBBox(),p=12,rc=document.createElementNS(NS,'path');
   const x0=b.x-p,y0=b.y-p,x1=b.x+b.width+p,y1=b.y+b.height+p,c=8;
   rc.setAttribute('class','nbg');rc.setAttribute('d',`M${x0+c} ${y0}H${x1-c}L${x1} ${y0+c}V${y1-c}L${x1-c} ${y1}H${x0+c}L${x0} ${y1-c}V${y0+c}Z`);
   rc.setAttribute('fill','rgba(10,22,38,.92)');rc.setAttribute('stroke','#3a4f6a');g.prepend(rc)}};
 frame();
 document.fonts&&document.fonts.ready.then(frame);
 /* điện thoại: cắt khung chỉ còn bàn cờ, chú thích chuyển xuống danh sách */
 const mq=matchMedia('(max-width:700px)'),fit=()=>svg.setAttribute('viewBox',mq.matches?'92 108 468 300':'0 0 640 540');
 fit();mq.addEventListener('change',fit);
}

/* rank tabs */
let cur;
const rb=$('#ranks');
rb.innerHTML=R.map(r=>`<button role="tab" id="tab-${r.id}" aria-selected="false" style="--c:${r.c}"><i></i>${r.n}</button>`).join('');
function showRank(id,push){
 const r=R.find(x=>x.id===id)||R[0];cur=r;
 for(const b of rb.children)b.setAttribute('aria-selected',b.id==='tab-'+r.id);
 let picks;
 if(r.f.e&&!r.f.top)picks=C.filter(c=>c.e);
 else if(r.f.e)picks=C.filter(c=>c.e||c.t===r.f.top);
 else if(r.f.top){const T={S:0,A:1,B:2};picks=C.filter(c=>T[c.t]<=T[r.f.top]).sort((a,b)=>T[a.t]-T[b.t])}/* top = bậc thấp nhất được gợi ý: A nghĩa là S và A */
 else picks=C.filter(c=>c.tips);
 $('#rankView').innerHTML=`<div><p class="goal">${r.goal}</p><p class="who">${r.who}</p><div class="warn"><b>Lỗi hay gặp nhất</b>${r.w}</div>
 ${(()=>{const L=(window.LEARN?window.LEARN.L:[]).filter(x=>x.rank===r.id);return L.length?`<div class="rlearn"><h4>Bài nên học ở rank này</h4>${L.map(x=>`<a class="chip" href="#hoc/${x.id}">Bài ${x.no}. ${esc(x.t)}</a>`).join('')}<a class="chip" href="#hoc">Tất cả bài học →</a></div>`:''})()}
 <div class="rpick"><h4>Đội nên thử</h4><div class="rpl">${picks.slice(0,5).map(c=>`<a href="#comps" data-open="${esc(c.n)}" class="rpt" style="--tc:${TC[c.t]||'#888'}"><span class="rpi">${c.c.slice(0,2).map(pic).join('')}<b>${c.t}</b></span><span class="rpn">${esc(c.n)}</span></a>`).join('')}</div></div></div>
 <ol class="habits">${r.h.map(([a,b])=>`<li><div><b>${a}</b><span>${b}</span></div></li>`).join('')}</ol>`;
 try{localStorage.setItem('rank',r.id)}catch(e){}
 if(push)history.replaceState(null,'','#'+r.id);
}
rb.addEventListener('click',e=>{const b=e.target.closest('button');if(b)showRank(b.id.slice(4),true)});
rb.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const i=R.indexOf(cur)+(e.key==='ArrowRight'?1:-1);const n=R[(i+R.length)%R.length];showRank(n.id,true);$('#tab-'+n.id).focus()});
document.addEventListener('click',e=>{const a=e.target.closest('[data-open]');if(!a)return;e.preventDefault();openComp(a.dataset.open)});

/* comps */
const F={q:'',e:false,r:false,n:false,l:false};
const chev='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ckey=n=>window.META.alias[n]||sl(n);
/* ảnh nền rộng của carry (img/b, cắt từ splash) dùng cho thẻ đội và khối nổi bật */
/* url() trong biến CSS được hiểu theo file CSS dùng nó, nên đưa đường dẫn tuyệt đối */
const bURL=k=>new URL(`img/b/${k}.webp`,document.baseURI).href;
const bnr=c=>bURL(ckey(c.c[0]||c.u[0]));
/* mảnh đồ đang cầm: đội xếp lại theo số mảnh khớp với công thức đồ đề xuất */
const DIT={};window.DB.IT.forEach(i=>DIT[i.k]=i);
const recipe=x=>{const d=DIT[IK[x.toLowerCase()]];return d&&d.f?d.f:[]};
const HELD=new Map();
/* d = số món ghép đủ được (đồ carry xét trước), f = tổng mảnh dùng được */
const fitOf=c=>{if(!HELD.size)return{d:0,f:0};const left=new Map(HELD),take=k=>{const v=left.get(k);if(!v)return false;left.set(k,v-1);return true};
 const its=Object.entries(c.i).sort((a,b)=>c.c.includes(b[0])-c.c.includes(a[0])).flatMap(([,l])=>l).map(recipe).filter(r=>r.length===2);
 let d=0,f=0;const rest=[];
 its.forEach(r=>{const a=left.get(r[0])||0,b=left.get(r[1])||0;if(r[0]===r[1]?a>=2:a&&b){take(r[0]);take(r[1]);d++;f+=2}else rest.push(r)});
 rest.forEach(r=>r.forEach(k=>{if(take(k))f++}));return{d,f}};
function card(c,rk,fit){
 const tags=[fit&&fit.f&&`<span class="tag fit">${fit.d?`Ghép đủ ${fit.d} món · `:''}Dùng ${fit.f} mảnh</span>`,c.e&&'<span class="tag easy">Dễ chơi</span>',c.s&&`<span class="tag">${c.s}</span>`,c.n2&&'<span class="tag new">Mới</span>'].filter(Boolean).join('');
 const units=c.u.map(u=>{const k=c.c.includes(u);return `<span class="u${k?' c':''}">${pic(u)}${k&&c.i[u]?`<span class="mi">${c.i[u].map(ico).join('')}</span>`:''}${esc(u)}</span>`}).join('');
 const items=Object.entries(c.i).map(([u,l])=>`<li><b class="who-u">${pic(u)}${esc(u)}</b><span>${l.map(x=>`<span class="itm">${ico(x)}${esc(it(x))}</span>`).join('')}</span></li>`).join('');
 const li=(t,a,k='tips')=>a&&a.length?`<h4>${t}</h4><ul class="${k}">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
 const right=(c.w?`<h4>Khi nào chơi</h4><p class="when">${esc(c.w)}</p>`:'')+li('Cách chơi',c.p,'steps-l')+li('Mở khoá',c.un,'tips un')+li('Mẹo',c.tips);
 const tr=c.tr?`<div class="traits">${c.tr.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>`:'';
 return `<details class="comp" data-n="${esc(c.n)}" style="--bn:url(${bnr(c)});--i:${Math.min(rk||0,14)};--tc:${TC[c.t]}"><summary><div><div class="nm">${rk?`<i class="rk">${rk}</i>`:''}${esc(c.n)}</div><div class="tags">${tags}</div></div><div class="units">${units}</div>${chev}</summary>
 <div class="cact top"><a class="chip" href="#phan-tich/${sl(c.n)}">Phân tích</a><button type="button" class="chip" data-copy="${esc(c.n)}">Copy đội hình</button></div><div class="body"><div><h4>Trang bị đề xuất</h4><ul class="items">${items}</ul>${c.it?`<ul class="tips inote">${c.it.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${tr}</div><div class="how">${right}</div></div></details>`;
}
function renderComps(){
 const q=F.q.trim().toLowerCase();
 const list=C.filter(c=>(!F.e||c.e)&&(!F.r||(c.s||'').startsWith('Reroll'))&&(!F.n||c.n2)&&(!F.l||c.c.some(n=>COST[n]>=5))&&(!q||c.n.toLowerCase().includes(q)||c.u.some(u=>u.toLowerCase().includes(q))));
 $('#count').textContent=`Đang hiện ${list.length} trên ${C.length} đội hình`;
 let rk=0;
 if(HELD.size){const sc=list.map((c,i)=>({c,f:fitOf(c),i})).sort((a,b)=>b.f.d-a.f.d||b.f.f-a.f.f||'SAB'.indexOf(a.c.t)-'SAB'.indexOf(b.c.t)||a.i-b.i);
  $('#tiers').innerHTML=`<div class="tier"><h3><span class="tl" style="--c:var(--teal)">✓</span><span>Hợp với mảnh bạn đang cầm<small>Xếp theo số món đề xuất ghép đủ được (đồ carry trước), rồi số mảnh dùng được, rồi bậc</small></span></h3>${sc.map(x=>card(x.c,++rk,x.f)).join('')}</div>`;return}
 $('#tiers').innerHTML=list.length?['S','A','B'].map(t=>{const l=list.filter(c=>c.t===t);return l.length?`<div class="tier" id="tier-${t}"><h3><span class="tl" style="--c:${TC[t]}">${t}</span><span>Bậc ${t}<small>${TN[t]}</small></span></h3>${l.map(c=>card(c,++rk)).join('')}</div>`:''}).join(''):`<p class="empty">Không có đội nào khớp. Thử bỏ bớt bộ lọc hoặc tìm tên tướng khác.</p>`;
}
function openComp(n){
 F.q='';F.e=F.r=F.n=F.l=false;$('#q').value='';for(const id of['fEasy','fReroll','fNew','fFive'])$('#'+id).setAttribute('aria-pressed','false');
 renderComps();
 const d=[...document.querySelectorAll('details.comp')].find(x=>x.dataset.n===n);
 if(d){d.open=true;d.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});d.querySelector('summary').focus({preventScroll:true})}
}
/* khối nổi bật đầu mục Đội hình: đội nên thử, đội dễ ráp, tướng có trong nhiều đội, số đội theo bậc */
function spot(){
 const el=$('#spot');if(!el||!C.length)return;
 const top=C[0],easy=C.find(c=>c!==top&&c.e&&'SA'.includes(c.t)),rr=C.find(c=>c!==top&&c!==easy&&(c.s||'').startsWith('Reroll'));
 const tc={};C.forEach(c=>tc[c.t]=(tc[c.t]||0)+1);
 const tile=(c,lb)=>c?`<a class="sp-t" href="#comps" data-open="${esc(c.n)}" style="--bn:url(${bnr(c)})"><span class="sp-hx">${pic(c.c[0]||c.u[0])}</span><span><small>${lb}</small><b>${esc(c.n)}</b></span><em class="sp-tier" style="--c:${TC[c.t]}">${c.t}</em></a>`:'';
 const u0=U[0];
 el.innerHTML=`<a class="sp-hero" href="#comps" data-open="${esc(top.n)}" style="--bn:url(${bnr(top)})"><span class="sp-k">Đội nên thử lúc này</span><b class="sp-n">${esc(top.n)}</b>
  <span class="sp-m"><em class="sp-tier" style="--c:${TC[top.t]}">${top.t}</em>${top.s?`<span>${esc(top.s)}</span>`:''}${top.e?'<span>Dễ chơi</span>':''}</span>
  <span class="sp-u">${top.u.slice(0,8).map(pic).join('')}</span><span class="sp-go">Xem cách chơi →</span></a>
  <div class="sp-side">${tile(easy,'Dễ ráp nhất')}${tile(rr,'Reroll đáng thử')}
  ${u0?`<a class="sp-t" href="#tuong/${sl(u0[0])}" style="--bn:url(${bURL(ckey(u0[0]))})"><span class="sp-hx">${pic(u0[0])}</span><span><small>Có trong nhiều đội nhất</small><b>${esc(u0[0])}</b></span><em class="sp-cnt">${u0[1]}/${C.length}</em></a>`:''}
  <div class="sp-tc">${['S','A','B'].filter(t=>tc[t]).map(t=>`<button type="button" class="chip" data-tier="${t}"><em style="--c:${TC[t]}">${t}</em>${tc[t]} đội</button>`).join('')}</div></div>`;
 el.addEventListener('click',e=>{const b=e.target.closest('[data-tier]');if(!b)return;const t=$('#tier-'+b.dataset.tier);if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})});
}
function picker(){
 const el=$('#pick');if(!el)return;
 const used=new Set();C.forEach(c=>Object.values(c.i).flat().forEach(x=>recipe(x).forEach(k=>used.add(k))));
 const comps=window.DB.IT.filter(i=>i.g==='comp'&&used.has(i.k));
 const m=window.DB.SP.items;
 const draw=()=>{el.innerHTML=`<span class="pk-l">Đang cầm mảnh nào? <small>Bấm để thêm, bấm chuột phải hoặc giữ để bớt</small></span><div class="pk-r">${comps.map(i=>{const n=HELD.get(i.k)||0,x=m.i[i.k];return `<button type="button" class="pk${n?' on':''}" data-k="${i.k}" aria-pressed="${!!n}" title="${esc(i.n)}" aria-label="${esc(i.n)}${n?`, đang cầm ${n}`:''}"><span class="ii" style="--s:40px;--x:${x%m.c};--y:${Math.floor(x/m.c)};--c:${m.c};--r:${m.r}"></span>${n?`<b>${n}</b>`:''}</button>`}).join('')}${HELD.size?'<button type="button" class="chip pk-x">Bỏ chọn</button>':''}</div>`};
 const add=(k,d)=>{const n=Math.max(0,Math.min(3,(HELD.get(k)||0)+d));n?HELD.set(k,n):HELD.delete(k);draw();renderComps()};
 el.addEventListener('click',e=>{if(e.target.closest('.pk-x')){HELD.clear();draw();renderComps();return}const b=e.target.closest('.pk');if(b)add(b.dataset.k,1)});
 el.addEventListener('contextmenu',e=>{const b=e.target.closest('.pk');if(!b)return;e.preventDefault();add(b.dataset.k,-1)});
 let hold;el.addEventListener('pointerdown',e=>{const b=e.target.closest('.pk');if(!b||e.pointerType==='mouse')return;hold=setTimeout(()=>{hold='x';add(b.dataset.k,-2)},550)});
 el.addEventListener('pointerup',()=>{if(hold!=='x')clearTimeout(hold)});
 draw();
}
$('#q').addEventListener('input',e=>{F.q=e.target.value;renderComps()});
for(const[id,k]of[['fEasy','e'],['fReroll','r'],['fNew','n'],['fFive','l']])$('#'+id).addEventListener('click',e=>{F[k]=!F[k];e.currentTarget.setAttribute('aria-pressed',F[k]);renderComps()});

/* meta bars */
const bars=(el,data,c,ic)=>{const m=Math.max(...data.map(d=>d[1]));$(el).innerHTML=data.map(([n,v])=>`<div class="bar" style="--c:${c}"><span class="bn" data-n="${esc(n)}">${ic?ic(n):''}<b>${esc(n)}</b></span><div class="t"><i style="width:${(v/m*100).toFixed(1)}%"></i></div><em>${v}</em></div>`).join('')};
bars('#mU',U,'var(--hot)',n=>`<a href="#tuong/${sl(n)}" class="bpic">${pic(n)}</a>`);if(T.length)bars('#mT',T,'var(--mint)');bars('#mI',I,'var(--lil)');
$('#mU').insertAdjacentHTML('beforeend','<p class="note" style="margin-top:10px">Số đội cần tướng này</p>');
if(U[0]){const top=U.filter(x=>x[1]===U[0][1]).map(x=>x[0]);$('#mH').textContent=`${top.join(' và ')} có trong ${U[0][1]}/${C.length} đội mẫu`}
{const tc={};C.forEach(c=>tc[c.t]=(tc[c.t]||0)+1);$('#mN').textContent=`Đếm từ ${C.length} đội hình meta trên trang (${Object.entries(tc).sort((a,b)=>'SABCD'.indexOf(a[0])-'SABCD'.indexOf(b[0])).map(([t,n])=>`${n} bậc ${t}`).join(', ')}). Đây là mức độ các đội meta cần, không phải tỉ lệ chọn thực tế trong trận.`}
$('#mT').insertAdjacentHTML('beforeend','<p class="note" style="margin-top:10px">Số đội dùng tộc hệ</p>');
$('#mI').insertAdjacentHTML('beforeend','<p class="note" style="margin-top:10px">Số lượt xuất hiện trong đội cuối</p>');

/* basics */
$('#steps').innerHTML=S.map(([a,b,c])=>`<div style="--c:${c}"><b>${a}</b><span>${b}</span></div>`).join('');
$('#interest').innerHTML=[0,10,20,30,40,50].map((g,i)=>`<div><b>+${i}</b><i style="height:${8+i*20}%"></i>${g}</div>`).join('');
$('#rollt').innerHTML=[[1,'Cấp 4–5'],[2,'Cấp 6–7'],[3,'Cấp 7–8'],[4,'Cấp 8'],[5,'Cấp 9']].map(([k,l])=>`<div style="--kc:${CC[k]}"><b>${k} vàng</b><span>${l}</span></div>`).join('');
$('#rules').innerHTML=RU.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('');

/* init */
spot();picker();renderComps();
let start=location.hash.slice(1);
if(!R.some(r=>r.id===start)){try{start=localStorage.getItem('rank')||''}catch(e){start=''}}
showRank(start||R[0].id,false);
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(R.some(r=>r.id===h)){showRank(h,false);$('#rank').scrollIntoView()}});
window.APP={C,CC,TC,sl,G,bars};
})();
