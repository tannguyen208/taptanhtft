/* Các trang con: Tướng, Tộc hệ & Ấn, Trang bị, Lõi, Công cụ. Dữ liệu: window.DB (db/game.aon), window.APP (js/home.js) */
/* dùng chung: dữ liệu, tra cứu tên, icon, hàm hiển thị. Các file js/pages/* chạy nối tiếp và dùng chung phạm vi toàn cục (xem js/boot.js). */
const D=window.DB,A=window.APP;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CC=A.CC;
const CH=D.CH,UK=Object.fromEntries(CH.map(u=>[u.k,u]));
const TR=Object.fromEntries(D.TR.map(t=>[t.k,t]));
const IT=Object.fromEntries(D.IT.map(i=>[i.k,i]));
/* tên đồ tiếng Anh, không phân biệt hoa thường (dữ liệu game viết "Hand Of Justice") */
const EN0={};D.IT.forEach(i=>{const k=(i.en||'').toLowerCase();if(k&&i.g!=='radiant'&&!EN0[k])EN0[k]=i});
const EN=new Proxy(EN0,{get:(o,k)=>typeof k==='string'?o[k.toLowerCase()]:undefined});
const EMB={};D.IT.filter(i=>i.g==='emblem').forEach(i=>i.tr.forEach(t=>EMB[t]=i));
const ALIAS={nunu:'nunuwillump',akali:'akalikda'};
const ck=n=>{const s=A.sl(n);return ALIAS[s]||s};
const hex='clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)';

const spr=(sh,cls,k,s)=>{const m=D.SP[sh],i=m.i[k];return i===undefined?`<span class="${cls} none" style="--s:${s}px" aria-hidden="true"></span>`:`<span class="${cls}" style="--s:${s}px;--x:${i%m.c};--y:${Math.floor(i/m.c)};--c:${m.c};--r:${m.r}" aria-hidden="true"></span>`};
const tico=(k,s=22)=>spr('traits','ti',k,s);
const iico=(k,s=40)=>spr('items','ii',k,s);
const aico=(k,s=52)=>spr('augs','ai',k,s);
const uimg=(u,s=56)=>`<img class="up" src="img/c/${u.k}.webp" alt="" width="${s}" height="${s}" loading="lazy" style="--kc:${CC[u.c]||'#888'}">`;
const TYN={origin:'Tộc',class:'Hệ',unique:'Độc nhất'};
const GN={core:'Đồ cơ bản',emblem:'Ấn',radiant:'Đồ Ánh Sáng',artifact:'Tạo tác',support:'Đồ hỗ trợ',comp:'Mảnh ghép',other:'Đặc biệt'};
const cleanLv=t=>t.replace(/^\s*\(\d+\)\s*/,'');
const head=(t,sub)=>`<h2>${t}</h2>${sub?`<p class="lede" style="margin-top:12px">${sub}</p>`:''}`;

/* ---------- liên kết với dữ liệu đội hình ---------- */
const usage=k=>A.C.filter(c=>c.u.some(u=>ck(u)===k)).map(c=>{const e=Object.entries(c.i||{}).find(([u])=>ck(u)===k);return{c,carry:c.c.some(u=>ck(u)===k),items:e?e[1]:null}});
const ROLE=[[/Tank/,['DA_WarmogsArmor','DA_GargoyleStoneplate','DA_DragonsClaw','DA_SunfireCape','DA_BrambleVest'],'Tướng đỡ đòn: ưu tiên Máu, Giáp và Kháng Phép.'],
 [/MagicCaster/,['DA_SpearOfShojin','DA_JeweledGauntlet','DA_RabadonsDeathcap','DA_BlueBuff','DA_ArchangelsStaff'],'Pháp sư: cần hồi năng lượng và Sức Mạnh Phép Thuật.'],
 [/AttackCaster/,['DA_SpearOfShojin','DA_InfinityEdge','DA_LastWhisper','DA_Deathblade'],'Chiêu sát thương vật lý: hồi năng lượng kèm SMCK và chí mạng.'],
 [/AttackMarksman/,['DA_GuinsoosRageblade','DA_InfinityEdge','DA_LastWhisper','DA_KrakensFury','DA_GiantSlayer'],'Xạ thủ đánh thường: Tốc Đánh, chí mạng và Phân Tách.'],
 [/MagicMarksman/,['DA_GuinsoosRageblade','DA_JeweledGauntlet','DA_NashorsTooth','DA_RabadonsDeathcap'],'Xạ thủ phép: Tốc Đánh kèm SMPT.'],
 [/AttackFighter|Specialist/,['DA_Bloodthirster','DA_SteraksGage','DA_TitansResolve','DA_HandOfJustice'],'Đấu sĩ: hút máu và chống chịu để đứng lâu.'],
 [/MagicFighter/,['DA_HextechGunblade','DA_HandOfJustice','DA_TitansResolve','DA_JeweledGauntlet'],'Đấu sĩ phép: hút máu toàn phần và SMPT.'],
 [/AttackAssassin/,['DA_InfinityEdge','DA_HandOfJustice','DA_EdgeOfNight','DA_Bloodthirster'],'Sát thủ: chí mạng và sống sót khi lao vào.'],
 [/MagicAssassin/,['DA_JeweledGauntlet','DA_HandOfJustice','DA_EdgeOfNight','DA_HextechGunblade'],'Sát thủ phép: chí mạng phép và sống sót khi lao vào.']];
const roleOf=rt=>ROLE.find(r=>r[0].test(rt))||ROLE[5];
function bestItems(u){
 const cnt={};usage(u.k).forEach(x=>(x.items||[]).forEach(n=>{const i=EN[n];if(i)cnt[i.k]=(cnt[i.k]||0)+1}));
 const meta=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,n])=>({i:IT[k],n}));
 return{meta,role:roleOf(u.rt)};
}
const itemUsers=en=>{const out=[],e=(en||'').toLowerCase();A.C.forEach(c=>Object.entries(c.i||{}).forEach(([u,l])=>{if(l.some(x=>x.toLowerCase()===e)){const k=ck(u);if(UK[k]&&!out.some(o=>o.u.k===k))out.push({u:UK[k],c})}}));return out};

/* hộp "chỉ số đã đổi" (db/rules.aon patch_fix), dùng ở trang tướng và tộc hệ */
const pfxDate=d=>d.split('-').reverse().slice(0,2).join('/');
function pfxBox(name){const l=window.RULES.PFX[(name||'').toLowerCase()];if(!l)return '';
 return `<div class="pfx"><b>Đã đổi sau bản dữ liệu trên trang</b><ul>${l.map(x=>`<li>${esc(x.what)}: <s>${esc(x.old)}</s> → <b>${esc(x.now)}</b> <small>(${pfxDate(x.date)})</small></li>`).join('')}</ul><small>Số trong mô tả bên dưới vẫn là số cũ cho tới lần đồng bộ dữ liệu tới.</small></div>`}

/* ---------- SAO CHÉP ĐỘI: mã Team Planner chuẩn của TFT, dùng chung cho mọi nút "Copy đội hình" ----------
   Mã = "02" + 10 ô × 3 ký tự hex (team_planner_code của tướng, ô trống "000") + "TFTSet<số mùa>".
   Tối đa 10 tướng, không lặp; quá 10 thì giữ 10 tướng đầu theo thứ tự đưa vào (carry đứng trước).
   Trong mã, tướng xếp theo giá rồi tên như bảng Team Planner trong game. Sang mùa mới đổi TP_SET. */
const TP_SET='TFTSet19';
function tftCode(units){
 const seen=new Set(),us=[];
 for(const u of units)if(u&&u.tp&&!seen.has(u.k)){seen.add(u.k);us.push(u)}
 const tp=us.slice(0,10).sort((a,b)=>a.c-b.c||a.n.localeCompare(b.n)).map(u=>String(u.tp).toLowerCase().padStart(3,'0'));
 while(tp.length<10)tp.push('000');
 return '02'+tp.join('')+TP_SET;
}
function toast(html){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.innerHTML=html;clearTimeout(t._h);t._h=setTimeout(()=>t.remove(),6000);return t}
async function copyTeam(units,name,plannerCode){
 const us=units.filter(u=>u&&u.tp);if(!us.length){toast('Chưa có tướng nào để sao chép.');return}
 const code=plannerCode||tftCode(us),more=!plannerCode&&new Set(us.map(u=>u.k)).size>10;
 /* chép ngay trong lượt bấm (không qua await) để khung nhúng không chặn; không được thì thử clipboard API */
 let ok=false;const ta=document.createElement('textarea');ta.value=code;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch(_){}ta.remove();
 if(!ok)try{await navigator.clipboard.writeText(code);ok=true}catch(_){}
 const t=toast(`${ok?`Đã copy mã đội <b>${esc(name)}</b>.`:'Trình duyệt chặn copy. Chọn mã bên dưới rồi nhấn Ctrl+C.'} Trong game mở Team Planner, chọn Nhập và dán mã.${more?' Team Planner chỉ nhận 10 tướng nên mã giữ 10 tướng đầu.':''}<input readonly value="${code}">`);
 const i=t.querySelector('input');i.addEventListener('focus',()=>i.select());if(!ok)i.focus();
}
