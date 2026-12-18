/* ---------- MÔ HÌNH ĐỘI HÌNH (dùng chung cho Phân tích và Cửa hàng) ---------- */
/* Tỉ lệ cửa hàng và số bản mỗi tướng: theo các mùa gần đây, Riot có thể chỉnh. Trong game, di chuột vào ô cấp để xem tỉ lệ đúng của mùa. */
const lvls=t=>{const l=t.lv.filter((x,i,a)=>x[0]>0&&a.findIndex(y=>y[0]===x[0])===i);return t.ty==='unique'&&!l.length?[[1,t.d||'']]:l};
const ODDS=window.RULES.ODDS; /* db/rules.aon */
const POOL={1:30,2:25,3:18,4:10,5:9};CH.forEach(u=>{if(u.pc&&u.c<=5)POOL[u.c]=u.pc});
const NPC={};CH.forEach(u=>{if(POOL[u.c]&&!u.ul)NPC[u.c]=(NPC[u.c]||0)+1});
const nIn=u=>(NPC[u.c]||1)+(u.ul?1:0);
const pct=x=>(x*100>=10||x===0?Math.round(x*100):(x*100).toFixed(1))+'%';
const SKEY=[[/Hút Máu/,'ov'],[/SMCK/,'ad'],[/SMPT/,'ap'],[/Tốc Đánh/,'as'],[/Chí Mạng/,'cc'],[/Kháng Phép/,'mr'],[/Giáp/,'arm'],[/Máu/,'hp'],[/Năng Lượng/,'mana'],[/Khuếch Đại/,'amp']];
const ISC={};
function istat(i){
 if(ISC[i.k])return ISC[i.k];
 const s={ad:0,ap:0,as:0,cc:0,mr:0,arm:0,hp:0,mana:0,ov:0,amp:0};
 i.st.forEach(x=>{const m=x.match(/\d+(?:\.\d+)?/);const e=SKEY.find(([r])=>r.test(x));if(m&&e)s[e[1]]+=+m[0]});
 const t=i.d.replace(/<[^>]+>/g,' ');
 s.pr=/Nhận\s+Chuẩn Xác/.test(t);s.sun=/Phân Tách/.test(t);s.shr=/Cào Xé/.test(t);s.wd=/Vết Thương/.test(t);
 s.heal=s.ov>0||/(hồi|Hồi)[^.]{0,30}Máu/.test(t);
 const mp=t.match(/hồi lại (\d+) Năng Lượng/);s.mpa=mp?+mp[1]:0;
 const asx=t.match(/(\d+)% Tốc Độ Đánh cộng dồn mỗi giây/);s.ramp=asx?+asx[1]:0;
 return ISC[i.k]=s;
}
function sumStats(l){const s={ad:0,ap:0,as:0,cc:0,mr:0,arm:0,hp:0,mana:0,ov:0,amp:0,mpa:0,ramp:0,pr:false,sun:false,shr:false,wd:false,heal:false};
 l.forEach(i=>{const x=istat(i);for(const k in s)s[k]=typeof s[k]==='boolean'?s[k]||x[k]:s[k]+x[k]});return s}
const TGT={ar:60,mr:60};
/* sát thương mỗi giây của 1 carry với đồ của nó, lên mục tiêu chuẩn TGT */
function dpsOf(u,star,items,bx){
 const s=star-1,x=sumStats(items);if(bx)for(const k in bx)x[k]=typeof bx[k]==='boolean'?(x[k]||bx[k]):(x[k]||0)+bx[k];
 const cc=Math.min(.25+x.cc/100,1),cd=1.4+(x.cdm||0)/100,crit=1+cc*(cd-1);
 const ar=TGT.ar*(x.sun?.7:1),mr=TGT.mr*(x.shr?.7:1);
 const red=t=>t==='ph'?100/(100+ar):t==='mg'?100/(100+mr):1;
 const amp=1+x.amp/100;
 const as=Math.min(u.as*(1+(x.as+x.ramp*7.5)/100),5);/* Cuồng Đao: lấy trung bình 15 giây đầu */
 const aa=u.ad[s]*(1+x.ad/100);
 const aaD=aa*red('ph')*crit*amp*as;
 const mpa=(+(u.rd.match(/Đòn đánh cho (\d+)/)||[])[1]||(u.m>0&&u.m<=10?1:10))+(u.m>0&&u.m<=10?0:x.mpa);
 const reg=(+(u.rd.match(/Nhận (\d+) Hồi Năng/)||[])[1]||0)+x.mana;
 const lines=u.dm.map(d=>{const raw=d.t.reduce((a,[sc,c])=>a+(sc==='ap'?c[s]*(100+x.ap)/100:sc==='ad'?c[s]*(1+x.ad/100):c[s]),0);return{l:d.l,ty:d.ty,raw,hit:raw*(x.pr?crit:1)*red(d.ty)*amp}});
 const main=lines.slice().sort((a,b)=>b.hit-a.hit)[0];
 const cps=u.m>0?(as*mpa+reg)/u.m:0;
 const abD=main?main.hit*cps*(1+(x.abm||0)/100):0,mul=1+(x.mult||0)/100;
 const ty=main&&abD>aaD?main.ty:'ph';
 return{u,star,items,x,cc,crit,as,aa,aaD,mpa,reg,cps,main,abD,tot:(aaD+abD)*mul,ty,ar,mr,amp,bx};
}
/* ---------- HIỆU ỨNG TỘC HỆ → CHỈ SỐ (đọc từ mô tả mốc trong dữ liệu game) ---------- */
/* mỗi hàm nhận (mốc đạt được i, có phải thành viên m, ngữ cảnh x) và trả về chỉ số cộng thêm */
const PK=(a,i)=>a[Math.min(i,a.length)-1];
const TFX={
 DA_Heavenscale19:(i,m)=>m?{ad:i>=2?32:16,ap:i>=2?32:16,arm:16,mr:16}:{},
 DA_Virtuosos19:(i,m)=>m?{amp:PK([10,24,40],i)}:{},
 DA_EDM19:(i,m)=>m?{amp:15}:{},
 DA_Heartsteel19:(i,m)=>m?{amp:PK([5,15,25,40],i)}:{},
 DA_GlitterBomb19:(i,m)=>m?{hp:PK([100,150,200,350],i),as:PK([10,15,20,33],i)}:{},
 DA_Illbeats19:(i,m)=>{const v=PK([10,15,25],i)*(m?1:.5);return{ad:v,ap:v}},
 DA_IonicSpark19:(i,m)=>m?{hp:PK([100,225,400,400],i),amp:PK([7,25,25,30],i)}:{},/* Riot đổi 08/12: mốc 5 từ 22% lên 25% */
 DA_Jazz19:(i,m,x)=>{const v=x.nt*(i>=3&&m?1.5:1);return{amp:PK([1,1.5,1.5],i)*v,hpp:PK([1,1.5,1.5],i)*v}},
 DA_KDA19:(i,m)=>m?{amp:PK([4,8,18,24,32,40,60],i),shp:i>=2?12:0}:{},
 DA_Pentakill19:(i,m)=>m?{ad:PK([15,35,40],i),ap:PK([15,35,40],i)}:{},/* Riot đổi 08/12: 15/30/35 → 15/35/40 */
 DA_RnB19:()=>({dr:6}),
 DA_DemonVision19:i=>({amp:PK([4,6,9,14],i)}),
 DA_TrueDamage19:(i,m)=>m?{mult:PK([18,30],i)}:{},
 DA_Choreographer19:(i,m,x)=>{const k=m?2:1;return x.front?{shield:PK([150,225,375,550],i)*k}:{amp:PK([6,9,13,18],i)*k}},
 DA_Collab19:(i,m)=>m?{ad:PK([12,22],i),ap:PK([12,22],i)}:{},
 DA_Juggernaut19:(i,m)=>m?{dr:PK([20,30,40],i)}:{},
 DA_Encore19:(i,m)=>m?{abm:PK([25,50],i)}:{},
 DA_Hitmaker19:(i,m,x)=>m?{ad:12+(x.carry?PK([20,45],i):0)}:{},
 DA_Frontman19:(i,m)=>({hp:100,hpp:m?PK([25,40,60],i):0}),
 DA_Renegade19:(i,m)=>m?{pr:true,cc:PK([15,20,25,35],i),cdm:PK([12,16,20,22],i),dr:i>=4?10:0}:{},
 DA_Prodigy19:(i,m)=>({mana:m?PK([2,3,5,6],i):1}),
 DA_Arcanist19:(i,m)=>({ap:m?PK([25,50,80],i):PK([12,18,35],i)}),
 DA_Manager19:(i,m,x)=>x.carry?{amp:6,mana:i>=2?1.6:0}:{},
 DA_Swiftstriker19:(i,m)=>({as:10+(m?PK([5,8,15,22],i)*3.5:0)}),/* trung bình ~3,5 cộng dồn trong 15 giây đầu */
 DA_Bodyguard19:(i,m)=>{const v=m?PK([22,55,105],i):15;return{arm:v,mr:v}},
 DA_Trickshot19:(i,m)=>m?{mult:PK([22,30,39],i)}:{},
 DA_Mosher19:(i,m)=>m?{as:PK([20,35,55],i)*.6}:{}
};
const TFXN={ad:'SMCK',ap:'SMPT',as:'Tốc Độ Đánh',amp:'Khuếch Đại Sát Thương',mult:'sát thương nảy/chuẩn',abm:'sát thương kỹ năng',cc:'Chí Mạng',hp:'Máu',hpp:'% Máu',arm:'Giáp',mr:'Kháng Phép',dr:'Chống Chịu',shield:'Lá Chắn',mana:'Hồi Năng Lượng'};
/* mốc tộc hệ của 1 nhóm tướng */
function tctx(us){const cnt={};us.forEach(u=>u.tr.forEach(t=>{if(TR[t])cnt[t]=(cnt[t]||0)+1}));const idx={};let nt=0;
 for(const k in cnt){const i=lvls(TR[k]).filter(x=>x[0]<=cnt[k]).length;if(i){idx[k]=i;if(TR[k].ty!=='unique')nt++}}return{cnt,idx,nt}}
function bonusFor(u,T,carry){const b={},x={nt:T.nt,front:u.r<=2,carry};
 for(const k in T.idx){const f=TFX[k];if(!f)continue;const r=f(T.idx[k],u.tr.includes(k),x);for(const s in r)b[s]=typeof r[s]==='boolean'?(b[s]||r[s]):(b[s]||0)+r[s]}return b}
function ehpB(u,star,items,b){const x=sumStats(items);b=b||{};
 const hp=(u.hp[star-1]+x.hp+(b.hp||0))*(1+(b.hpp||0)/100),res=u.ar+x.arm+u.mr+x.mr+(b.arm||0)+(b.mr||0);
 return(hp*(1+(b.shp||0)/100)+(b.shield||0))*(1+res/200)/(1-Math.min(b.dr||0,60)/100)}
function lvOf(c){if(c.L)return c.L;const s=(A.G[c.n]||{}).s||'';const m=s.match(/cấp (\d+)/);return m?+m[1]:null}
const MC={};
function model(c){
 if(MC[c.n])return MC[c.n];
 const us=c.u.map(n=>UK[ck(n)]).filter(Boolean);
 const cs=c.c.map(n=>UK[ck(n)]).filter(Boolean);
 const its={};Object.entries(c.i||{}).forEach(([n,l])=>{const u=UK[ck(n)];if(u)its[u.k]=l.map(x=>EN[x]).filter(Boolean)});
 let L=lvOf(c);const maxc=Math.max(...cs.map(u=>u.c));
 const reroll=c.s==='Reroll'||/Reroll/.test(c.n)||(L!==null&&L<=7);
 if(!L)L=reroll?({1:6,2:7,3:7}[maxc]||8):(maxc>=5?9:8);
 const cnt={};us.forEach(u=>u.tr.forEach(t=>{if(TR[t])cnt[t]=(cnt[t]||0)+1}));
 const act=Object.entries(cnt).map(([k,n])=>{const t=TR[k];const lv=lvls(t);const on=lv.filter(x=>x[0]<=n);return{t,n,on:on[on.length-1],idx:on.length,max:lv.length,nx:lv.find(x=>x[0]>n)}}).filter(x=>x.on).sort((a,b)=>b.idx/b.max-a.idx/a.max||b.n-a.n);
 const TT=tctx(us);
 const car=cs.map(u=>dpsOf(u,(reroll&&u.c<=3)?3:2,its[u.k]||[],bonusFor(u,TT,true)));
 const front=us.filter(u=>u.r<=2&&!cs.includes(u)).map(u=>{const s=sumStats(its[u.k]||[]),b=bonusFor(u,TT,false);const hp=u.hp[1]+s.hp+(b.hp||0),ar=u.ar+s.arm+(b.arm||0),mr=u.mr+s.mr+(b.mr||0);return{u,hp,ar,mr,ehp:ehpB(u,2,its[u.k]||[],b),heal:s.heal}}).sort((a,b)=>b.ehp-a.ehp);
 const allIt=Object.values(its).flat(),all=sumStats(allIt);
 const ph=car.reduce((a,d)=>a+(d.ty==='ph'?d.tot:0),0),tot=car.reduce((a,d)=>a+d.tot,0)||1;
 const fa=front.slice(0,3).reduce((a,f)=>a+f.ar,0),fm=front.slice(0,3).reduce((a,f)=>a+f.mr,0);
 const ease=car.map(d=>rollCost(d.u,d.star,L)).filter(x=>x!=null).reduce((a,b)=>Math.max(a,b),0);
 const m={c,us,cs,its,L,reroll,act,car,front,all,
  dps:car.reduce((a,d)=>a+d.tot,0),ehp:front.slice(0,3).reduce((a,f)=>a+f.ehp,0),
  phs:ph/tot,dt:ph/tot>.6?'ph':ph/tot<.4?'mg':'mix',fa,fm,
  trs:act.reduce((a,x)=>a+x.idx/x.max,0),ease,
  sin:us.some(u=>/Assassin/.test(u.rt)&&(cs.includes(u)||(its[u.k]||[]).length)),back:cs.some(u=>u.r>=4),
  heal:car.some(d=>d.x.heal)?2:front.some(f=>f.heal)?1:0,wd:all.wd,cut:all.sun||all.shr,
  nItems:car.reduce((a,d)=>a+d.items.length,0)};
 return MC[c.n]=m;
}
/* MỘT mô phỏng roll cho cả trang (Cửa hàng, Phân tích, Flex, kế hoạch):
   - ô shop hiện tại miễn phí, sau đó mỗi lần đổi 2 vàng; gặp tướng thì mua nếu đủ tiền;
   - bể: bản của tướng = số bản mỗi tướng − bản mình giữ − bản người khác giữ (biết thì nhập, không thì 0);
     tướng khác cùng giá: người khác giữ `tier` bản nếu biết, không biết thì giả định bể đã vơi dep = 15%;
   - một lần chạy đi từ số bản đang có tới khi hết vàng hoặc đủ `stop`, ghi lại số vàng đã tiêu lúc chạm từng mốc. */
function rollSim(u,L,have,G,o={}){
 const rng=o.rng||Math.random; const N=o.N||2000,stop=o.stop||9,targets=o.targets||[],odds=(ODDS[L]||ODDS[8]).map(x=>x/100),c=u.c-1;
 const fin=new Array(N).fill(have),at=targets.map(()=>new Array(N).fill(Infinity));
 if(u.c>5||!odds[c])return{fin,at,N};
 const P=u.pc||POOL[u.c],n=nIn(u),dep=o.tier!=null?0:(o.dep??.15);
 const rem0=Math.max(0,P-have-(o.others||0)),all0=rem0+Math.max(0,P*(n-1)*(1-dep)-(o.tier||0));
 for(let k=0;k<N;k++){let g=G,f=have,rem=rem0,all=all0,sp=0,first=true;
  while(f<stop){if(!first){if(g<2)break;g-=2;sp+=2}first=false;
   for(let s=0;s<5&&f<stop;s++){let r=rng(),ti=0;while(ti<4&&r>=odds[ti]){r-=odds[ti];ti++}
    if(ti!==c||rem<=0||all<=0)continue;if(rng()<rem/all){if(g<u.c)continue;g-=u.c;sp+=u.c;f++;rem--;all--;targets.forEach((t,j)=>{if(f===t)at[j][k]=sp})}}}
  fin[k]=f}
 return{fin,at,N};
}
const median=a=>{const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length/2)]};
/* vàng (gồm tiền mua) mà một nửa số lần roll đủ bản cho star sao, từ 0 bản; null nếu không roll ra được */
const RCC={};
function rollCost(u,star,L){
 if(u.c>5)return null;const need=star===3?9:3,key=u.k+star+L;if(key in RCC)return RCC[key];
 const m=median(rollSim(u,L,0,400,{N:600,stop:need,targets:[need]}).at[0]);
 return RCC[key]=m<Infinity?Math.round(m):null;
}
let MS=null;
function models(){if(!MS){MS=ALLC.map(model);const rank=(f,hi=true)=>{const v=MS.map(f).sort((a,b)=>a-b);return x=>{const i=v.indexOf(f(x));return hi?i/(v.length-1):1-i/(v.length-1)}};
 const R={dps:rank(m=>m.dps),ehp:rank(m=>m.ehp),trs:rank(m=>m.trs),ease:rank(m=>m.ease,false),items:rank(m=>m.nItems,false)};
 MS.forEach(m=>{m.rk={};for(const k in R)m.rk[k]=R[k](m)})}return MS}
const MET=[['dps','Sát thương carry'],['ehp','Độ lì tuyến trên'],['trs','Mốc tộc hệ'],['ease','Dễ ráp'],['items','Ít phụ thuộc đồ']];
const bars=m=>`<div class="mbar">${MET.map(([k,l])=>`<div><span>${l}</span><i><b style="width:${Math.round(8+m.rk[k]*92)}%"></b></i></div>`).join('')}</div>`;
const lvlTxt=r=>r>=.75?'rất cao':r>=.5?'khá':r>=.25?'trung bình':'thấp';
const strip=h=>String(h||'').replace(/<br>.*/,'').replace(/<[^>]+>/g,'').trim();
const first=h=>{const t=strip(h);const m=t.match(/^.{20,160}?[.!](\s|$)/);return m?m[0].trim():t.slice(0,160)};
const lvTxt2=x=>{const v=strip(cleanLv(x.on[1]));return v.length<40?`${first(x.t.d)} Mốc ${x.on[0]}: ${v}.`:v};
const DTN={ph:'vật lý',mg:'phép',mix:'hỗn hợp',tr:'chuẩn'};
const cslug=c=>A.sl(c.n);
const CBY={};

/* khắc chế: quy tắc dựa trên dữ liệu đội, không phải thống kê trận */
function edge(a,b){
 const r=[];let s=0;
 if(a.sin&&b.back){s+=1;r.push(`sát thủ của ${a.c.n} nhảy thẳng vào carry đứng hàng sau của ${b.c.n}`)}
 if(a.dt==='ph'&&b.fa>b.fm*1.4){s-=1;r.push(`${b.c.n} dồn Giáp ở tuyến trên, sát thương vật lý của ${a.c.n} bị chặn nhiều`)}
 if(a.dt==='mg'&&b.fm>b.fa*1.4){s-=1;r.push(`${b.c.n} dồn Kháng Phép, sát thương phép của ${a.c.n} bị chặn nhiều`)}
 if(a.dt==='ph'&&b.fm>b.fa*1.4){s+=.5;r.push(`tuyến trên của ${b.c.n} ít Giáp, hợp sát thương vật lý`)}
 if(a.dt==='mg'&&b.fa>b.fm*1.4){s+=.5;r.push(`tuyến trên của ${b.c.n} ít Kháng Phép, hợp sát thương phép`)}
 if(a.wd&&b.heal){s+=b.heal===2?1:.5;r.push(`${a.c.n} có Vết Thương Sâu, cắt hồi máu mà ${b.heal===2?'carry':'tuyến trên'} của ${b.c.n} dựa vào`)}
 if(a.cut&&b.rk.ehp>=.6){s+=.5;r.push(`${a.c.n} có Phân Tách/Cào Xé để phá tuyến trên dày của ${b.c.n}`)}
 if(a.rk.dps-b.rk.ehp>.5){s+=.5;r.push(`sát thương carry của ${a.c.n} vượt độ lì tuyến trên của ${b.c.n}`)}
 return{s,r};
}
function shared(a,b){return a.cs.filter(u=>b.us.includes(u)).concat(b.cs.filter(u=>a.us.includes(u)&&!a.cs.includes(u)))}

/* lõi hợp đội */
function augFor(m){
 /* hệ "lõi" của đội: có từ 3 tướng mang hệ, hoặc carry mang hệ đó. Hệ chỉ do 1–2 tướng phụ mang thì lõi riêng của hệ đó ít giá trị */
 const cnt={};m.act.forEach(x=>cnt[x.t.k]=x.n);const core=k=>(cnt[k]||0)>=3||m.cs.some(u=>u.tr.includes(k));const front=m.rk.ehp<.4;
 return D.AU.map(a=>{let s=0;const why=[];const t=a.d.replace(/<[^>]+>/g,' ');
  if(a.at.length){const hit=a.at.filter(k=>cnt[k]);if(!hit.length)return null;const cr=hit.filter(core);
   if(cr.length){s+=5;why.push('lõi riêng của '+cr.map(k=>`${TR[k].n} (${cnt[k]} tướng)`).join(', '))}
   else return null/* hệ chỉ do 1–2 tướng phụ mang: phải đổi thêm tướng mới hưởng đủ, không gợi ý */}
  if(m.reroll&&/(3 sao|Sao Chép|bản sao (1 sao )?(của )?(một |1 )?(tướng|bản thân))/i.test(t))/* "bản sao của trang bị" không giúp lên sao */{s+=3;why.push('giúp lên 3 sao nhanh hơn')}
  if(m.reroll&&a.tg.includes('econ')&&!a.at.length){s+=1.5;why.push('thêm vàng để roll')}
  if(!m.reroll&&a.tg.includes('econ')&&/(Kinh Nghiệm|lên cấp)/i.test(t)){s+=2;why.push('lên cấp 8–9 sớm hơn')}
  if(a.tg.includes('combat')&&m.dt!=='mg'&&/(Sức Mạnh Công Kích|Tốc Độ Đánh|Chí Mạng)/.test(t)){s+=2;why.push('tăng chỉ số carry vật lý')}
  if(a.tg.includes('combat')&&m.dt!=='ph'&&/(Sức Mạnh Phép Thuật|Năng Lượng)/.test(t)){s+=2;why.push('tăng chỉ số carry phép')}
  if(a.tg.includes('item')&&m.nItems>=3){s+=1.5;why.push(`carry cần ${m.nItems} món, thêm đồ là thêm sức mạnh`)}
  if(front&&a.tg.includes('combat')&&/(Máu|Giáp|Kháng Phép|Lá Chắn)/.test(t)){s+=1.5;why.push('vá tuyến trên mỏng')}
  return s>=2?{a,s,why}:null}).filter(Boolean).sort((x,y)=>y.s-x.s||y.a.r-x.a.r);
}
const augCard=({a,why})=>`<article class="ag" style="--kc:${RC[a.r]}"><header>${aico(a.k,44)}<div><h3>${esc(a.n)}</h3><small>${RN[a.r]} · ${why.join('; ')}</small></div></header><p>${a.d}</p></article>`;
