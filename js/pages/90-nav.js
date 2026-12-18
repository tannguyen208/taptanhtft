/* ---------- điều hướng ---------- */
const PAGES={tuong:pgChamps,'toc-he':pgTraits,'trang-bi':pgItems,loi:pgAugs,'cong-cu':pgTools,'phan-tich':pgAna,'cua-hang':pgShop,flex:pgFlex,encounter:pgEnc,'true-damage':pgTD,'xep-doi':pgTB,'mo-khoa':pgUnlock,hoc:pgLearn,'chan-doan':pgDiag,'nhat-ky':pgLog};
const home=$('#home'),pg=$('#pg');
let lastPage='';
function showHome(){home.classList.remove('off');pg.hidden=true;pg.innerHTML='';lastPage='';navOn(location.hash.slice(1).split('/')[0]);document.title='Leo rank ĐTCL'}
const GRP={comps:'comps',flex:'flex',tuong:'s19','toc-he':'s19','trang-bi':'s19',loi:'s19',meta:'s19','phan-tich':'s19',rank:'learn',basics:'learn','cua-hang':'tool','cong-cu':'tool',encounter:'s19','true-damage':'tool','xep-doi':'xep','mo-khoa':'s19',hoc:'learn','chan-doan':'learn','nhat-ky':'learn'};
function navOn(p){document.querySelectorAll('.sh [data-grp]').forEach(a=>a.classList.toggle('on',!!p&&a.dataset.grp===GRP[p]));document.querySelectorAll('.sh-p a,.sh-drawer a').forEach(a=>a.classList.toggle('on',!!p&&a.getAttribute('href')==='#'+p))}
/* menu thả xuống + menu di động */
(()=>{const dds=[...document.querySelectorAll('.sh-dd')],bg=$('.sh-burger'),dr=$('#sh-drawer');let tm;
 const set=(d,o)=>{d.classList.toggle('open',o);d.querySelector('button').setAttribute('aria-expanded',o)};
 const closeAll=x=>dds.forEach(d=>d!==x&&set(d,false));
 const hov=matchMedia('(hover:hover) and (pointer:fine)');
 dds.forEach(d=>{const b=d.querySelector('button');
  b.addEventListener('click',()=>{const o=!d.classList.contains('open');closeAll(d);set(d,o);if(o&&!hov.matches)d.querySelector('.sh-p a')?.focus()});
  d.addEventListener('mouseenter',()=>{if(!hov.matches)return;clearTimeout(tm);closeAll(d);set(d,true)});
  d.addEventListener('mouseleave',()=>{if(!hov.matches)return;tm=setTimeout(()=>set(d,false),160)});
  d.addEventListener('keydown',e=>{if(e.key==='Escape'){set(d,false);b.focus()}});
  d.addEventListener('focusout',e=>{if(!d.contains(e.relatedTarget))set(d,false)});
  d.querySelectorAll('.sh-p a').forEach(a=>a.addEventListener('click',()=>{set(d,false);a.blur()}))});
 document.addEventListener('click',e=>{if(!e.target.closest('.sh-dd'))closeAll()});
 const dset=o=>{bg.setAttribute('aria-expanded',o);dr.hidden=!o;bg.setAttribute('aria-label',o?'Đóng menu':'Mở menu')};
 bg.addEventListener('click',()=>dset(dr.hidden));
 dr.addEventListener('click',e=>{if(e.target.closest('a'))dset(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dr.hidden){dset(false);bg.focus()}});
 const sync=()=>{const p=location.hash.slice(1).split('/')[0];if(!PAGES[p])navOn(p)};addEventListener('hashchange',sync);setTimeout(sync)})();
function route(){
 const h=decodeURIComponent(location.hash.slice(1));const [p,arg]=h.split('/');
 if(!PAGES[p]){if(!home.classList.contains('off')&&!lastPage)return;showHome();const el=h&&document.getElementById(h);if(el)el.scrollIntoView();else if(!h)scrollTo(0,0);return}
 const same=lastPage===p;
 home.classList.add('off');pg.hidden=false;pg.innerHTML=`<div class="wrap">${PAGES[p](arg)}</div>`;lastPage=p;navOn(p);
 document.title=({tuong:'Tướng',['toc-he']:'Tộc hệ và Ấn',['trang-bi']:'Trang bị',loi:'Lõi',['cong-cu']:'Công cụ tính',['phan-tich']:(arg&&CBY[arg]?CBY[arg].n+' · Phân tích':'Phân tích đội hình'),['cua-hang']:'Cửa hàng và chọn đội',flex:'Flex',encounter:'Encounter Mùa 19',['mo-khoa']:'Mở khoá tướng',['chan-doan']:'Tìm lỗi của tôi',['nhat-ky']:'Nhật ký sau trận',hoc:(arg==='on-tap'?'Ôn lại · Học ĐTCL':arg==='tinh-huong'?'Luyện tình huống · Học ĐTCL':arg&&LN.L.find(x=>x.id===arg)?LN.L.find(x=>x.id===arg).t+' · Học ĐTCL':'Học ĐTCL'),['true-damage']:'Tính True Damage',['xep-doi']:'Xếp đội'}[p])+' · Leo rank ĐTCL';
 wire(p,arg);
 if(p==='toc-he'&&arg){const el=document.getElementById('t-'+arg)||document.getElementById(arg);if(el){el.scrollIntoView({block:'center'});el.classList.add('flash')}}
 else if(p==='trang-bi'&&arg&&same){if(innerWidth<900)$('#idet').scrollIntoView({block:'start'})}
 else scrollTo(0,0);
}
function wire(p,arg){
 if(p==='tuong'&&$('#cgrid')){champGrid();$('#cq').addEventListener('input',e=>{CF.q=e.target.value;champGrid()});
  pg.querySelectorAll('[data-cc]').forEach(b=>b.addEventListener('click',()=>{CF.c=+b.dataset.cc;pg.querySelectorAll('[data-cc]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.cc===CF.c));champGrid()}));
  $('#clock').addEventListener('click',e=>{CF.lock=!CF.lock;e.currentTarget.setAttribute('aria-pressed',CF.lock);champGrid()})}
 if(p==='toc-he')pg.querySelectorAll('[data-tf]').forEach(b=>b.addEventListener('click',()=>{TF=b.dataset.tf;pg.innerHTML=`<div class="wrap">${pgTraits()}</div>`;wire('toc-he')}));
 if(p==='trang-bi')pg.querySelectorAll('[data-ig]').forEach(b=>b.addEventListener('click',()=>{IG=b.dataset.ig;const y=scrollY;pg.innerHTML=`<div class="wrap">${pgItems((location.hash.split('/')[1])||'')}</div>`;wire('trang-bi');scrollTo(0,y)}));
 if(p==='loi'){augGrid();$('#aq').addEventListener('input',e=>{AF.q=e.target.value;augGrid()});
  pg.querySelectorAll('[data-ar]').forEach(b=>b.addEventListener('click',()=>{AF.r=+b.dataset.ar;pg.querySelectorAll('[data-ar]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.ar===AF.r));augGrid()}));
  pg.querySelectorAll('[data-tg]').forEach(b=>b.addEventListener('click',()=>{AF.tg=AF.tg===b.dataset.tg?'':b.dataset.tg;pg.querySelectorAll('[data-tg]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tg===AF.tg));augGrid()}))}
 if(p==='cong-cu'){calcDmg();calcEco();$('#fdmg').addEventListener('input',calcDmg);$('#fdmg').addEventListener('change',calcDmg);$('#feco').addEventListener('input',calcEco);$('#feco').addEventListener('change',calcEco)}
 if(p==='true-damage'){calcTD();const f=$('#ftd');f.addEventListener('input',calcTD);f.addEventListener('change',calcTD)}
 if(p==='xep-doi')wireTB();
 if(p==='hoc')wireLearn(arg);
 if(p==='chan-doan')wireDiag();
 if(p==='nhat-ky')wireLog();
 if(p==='cua-hang'){calcShop();$('#fsh').addEventListener('input',calcShop);$('#fsh').addEventListener('change',calcShop)}
}
/* bấm "mở đội" từ trang con: hiện lại trang chủ trước khi trang chủ mở thẻ đội */
document.addEventListener('click',e=>{const a=e.target.closest('[data-open]');if(a&&home.classList.contains('off')){showHome();history.pushState(null,'','#comps')}},true);
addEventListener('hashchange',route);
route();
/* khối "Shop đang cho gì thì chơi gì" đầu trang chủ */
(()=>{const w=document.getElementById('spkw');if(w){w.innerHTML=shopPickHTML();wirePick(w)}})();
