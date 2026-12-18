/* ---------- TƯỚNG MỞ KHOÁ + THẺ XEM NHANH KHI RÊ CHUỘT ---------- */
/* Áp cho mọi ảnh tướng (img/c/*.webp) trên trang, kể cả nội dung vẽ sau: không cần sửa từng chỗ hiển thị. */
const LOCK_SVG='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7.2V5.3a3 3 0 0 1 6 0v1.9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/></svg>';
const champOfImg=el=>{const m=(el.getAttribute('src')||'').match(/img\/c\/([a-z0-9]+)\.webp/);if(!m)return null;return UK[m[1]]||UK[ALIAS[m[1]]]||null};
const plain=h=>String(h||'').replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const cut=(s,n)=>s.length>n?s.slice(0,s.lastIndexOf(' ',n)).replace(/[,.;:]$/,'')+'…':s;

/* huy hiệu ổ khoá trên ảnh tướng cần mở khoá */
function lockBadges(root){
 root.querySelectorAll('img[src*="img/c/"]:not([data-lk])').forEach(im=>{im.dataset.lk='';const u=champOfImg(im);if(!u||!u.ul)return;
  const p=im.parentElement;if(!p||p.closest('.gp-c'))return;/* ô lục giác bị cắt góc, chỉ dùng thẻ xem nhanh */
  if(getComputedStyle(p).position==='static')p.style.position='relative';
  im.insertAdjacentHTML('afterend',`<i class="lkb" title="Cần mở khoá: ${esc(u.ul)}">${LOCK_SVG}</i>`)});
}
let lkQ=false;
new MutationObserver(()=>{if(lkQ)return;lkQ=true;requestAnimationFrame(()=>{lkQ=false;lockBadges(document)})}).observe(document.body,{childList:true,subtree:true});
lockBadges(document);

/* thẻ xem nhanh */
const tip=document.createElement('div');tip.className='ctip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.appendChild(tip);
function tipHtml(u){
 const st=(l,a,w)=>a&&a.length&&a.some(Boolean)?`<div${w?' class="w"':''}><dt>${l}</dt><dd>${a.join(' / ')}</dd></div>`:'';
 const trs=u.tr.map(k=>TR[k]).filter(Boolean);
 return `<header>${uimg(u,52)}<div><b>${esc(u.n)}</b><span><span class="cst" style="--kc:${CC[u.c]}">${u.c}<i></i></span> ${esc(u.ro||'')}</span></div></header>
 ${trs.length?`<ul class="ct-tr">${trs.map(t=>`<li>${tico(t.k,18)}${esc(t.n)}</li>`).join('')}</ul>`:''}
 <dl class="ct-st">${st('Máu',u.hp,1)}${st('SMCK',u.ad,1)}${st('Tốc đánh',[u.as])}${st('Giáp',[u.ar])}${st('Kháng phép',[u.mr])}${st('Tầm đánh',[u.r+' ô'])}${st('Năng lượng',[`${u.m0}/${u.m}`])}</dl>
 ${u.an?`<p class="ct-ab"><b>${esc(u.an)}</b> ${esc(cut(plain(u.ab),230))}</p>`:''}
 ${u.ul?`<p class="ct-ul">${LOCK_SVG}<span><b>Cần mở khoá.</b> ${esc(u.ul)}</span></p>`:''}`;
}
let tipFor=null;
/* rê lên tướng trong thẻ đội: thêm đồ của tướng trong đội đó và vai trò */
function compTip(u,cn){const c=cn&&ALLC.find(x=>x.n===cn);if(!c)return '';let m;try{m=model(c)}catch(e){return ''}
 const its=(m.its&&m.its[u.k])||[],car=m.cs.some(x=>x.k===u.k),s3=typeof s3set==='function'&&s3set(m).has(u.k);
 if(!its.length&&!car&&!s3)return '';
 return `<div class="ct-cp"><small>Trong đội ${esc(c.n)}</small>${car||s3?`<span class="ct-rl">${car?'<em>Carry</em>':''}${s3?'<em>Mục tiêu 3★</em>':''}</span>`:''}${its.length?`<span class="ct-it">${its.map(i=>`<span>${iico(i.k,26)}${esc(i.n)}</span>`).join('')}</span>`:''}</div>`}
function showTip(im){const u=champOfImg(im);if(!u)return;
 const t=im.closest('[title]');if(t){t.dataset.title=t.title;t.removeAttribute('title')}
 const cd=im.closest('details.comp'),cn=cd&&cd.dataset.n,key=u.k+'|'+(cn||'');
 if(tipFor!==key){tip.innerHTML=tipHtml(u)+compTip(u,cn);tipFor=key}
 tip.hidden=false;
 const r=im.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,g=10;
 let x=r.right+g,y=r.top;
 if(x+w>innerWidth-8)x=r.left-w-g;
 if(x<8){x=Math.min(Math.max(8,r.left),innerWidth-w-8);y=r.bottom+g;if(y+h>innerHeight-8)y=r.top-h-g}
 tip.style.left=x+'px';tip.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
}
const hideTip=()=>{tip.hidden=true};
if(matchMedia('(hover:hover)').matches){
 document.addEventListener('mouseover',e=>{const im=e.target.closest&&e.target.closest('img[src*="img/c/"]');if(im)showTip(im);else if(!tip.hidden&&!e.target.closest('.ctip'))hideTip()});
 document.addEventListener('focusin',e=>{const im=e.target.querySelector&&e.target.querySelector('img[src*="img/c/"]');if(im)showTip(im)});
 document.addEventListener('focusout',hideTip);
 addEventListener('scroll',hideTip,{passive:true});
}
 /* điện thoại không có rê chuột: chạm ảnh tướng lần đầu để xem nhanh, chạm lần nữa mới mở link; trong nút (Xếp đội, câu hỏi) giữ nguyên hành vi bấm */
if(matchMedia('(hover: none)').matches){let last=null;addEventListener('scroll',hideTip,{passive:true});
  document.addEventListener('click',e=>{const im=e.target.closest&&e.target.closest('img[src*="img/c/"]');
   if(!im||im.closest('button,[data-add],[data-cell],.ctip')){if(!e.target.closest('.ctip')){last=null;hideTip()}return}
   if(last!==im){last=im;showTip(im);if(im.closest('a')){e.preventDefault();e.stopPropagation()}}else{last=null;hideTip()}},true)}

/* chữ bị cắt "…" (CSS chữ ngắn một dòng): rê chuột hoặc chạm thì hiện đủ qua title */
['pointerover','focusin'].forEach(ev=>document.addEventListener(ev,e=>{const el=e.target.closest&&e.target.closest('.cc b,.itiles a span,.bar .bn b,.su b,.su small,.rpn,.fld>span,.gp-u small,.gp-alt a b,.nk-it header span');
 if(el&&!el.title&&el.scrollWidth>el.clientWidth+1)el.title=el.textContent.trim()},{passive:true}));

/* ô bảng (≤ 20 ký tự) và chữ in đậm ngắn trong câu không xuống dòng; bảng vì thế rộng hơn khung thì cho cuộn ngang thay vì tràn trang */
let nwQ=0;const nwFix=()=>{nwQ=0;
 document.querySelectorAll('table th:not(.nw),table td:not(.nw)').forEach(c=>{const t=c.textContent.replace(/\s+/g,' ').trim();if(t&&t.length<=20&&!c.querySelector('input,select,button'))c.classList.add('nw')});
 /* tên tướng, đồ, số in đậm hoặc gạch giữa trong câu: không gãy giữa tên */
 document.querySelectorAll('#pg b:not(.nw),#pg strong:not(.nw),#pg s:not(.nw),#pg p a:not(.nw),main b:not(.nw),main s:not(.nw)').forEach(c=>{const t=c.textContent.trim();if(t&&t.length<=20&&!c.children.length)c.classList.add('nw')});
 document.querySelectorAll('table').forEach(t=>{const p=t.parentElement;if(!p||p.classList.contains('scroll')||getComputedStyle(p).overflowX!=='visible')return;
  if(t.scrollWidth>p.clientWidth+1){const w=document.createElement('div');w.className='scroll';p.insertBefore(w,t);w.appendChild(t)}})};
new MutationObserver(()=>{if(!nwQ)nwQ=requestAnimationFrame(nwFix)}).observe(document.body,{childList:true,subtree:true});
addEventListener('resize',()=>{if(!nwQ)nwQ=requestAnimationFrame(nwFix)},{passive:true});nwFix();

/* menu thả xuống trên đầu trang: không để bị cắt ở mép phải màn hình hẹp */
document.addEventListener('click',e=>{const dd=e.target.closest&&e.target.closest('.sh-dd');if(!dd)return;
 requestAnimationFrame(()=>{const p=dd.querySelector('.sh-p');if(!p)return;p.style.left='';const r=p.getBoundingClientRect(),cw=document.documentElement.clientWidth;
  if(r.right>cw-8)p.style.left=Math.round(Math.max(8-dd.getBoundingClientRect().left,cw-8-r.right))+'px'})});
