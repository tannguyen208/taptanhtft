/* ---------- TỘC HỆ CỦA ĐỘI: tổng hợp + danh sách ---------- */
function traitsOf(m){
 const cnt={};m.us.forEach(u=>u.tr.forEach(t=>{if(TR[t])cnt[t]=(cnt[t]||0)+1}));
 const all=Object.entries(cnt).map(([k,n])=>{const t=TR[k],lv=lvls(t),on=lv.filter(x=>x[0]<=n);
  const idx=on.length,max=lv.length,uq=t.ty==='unique';
  const tier=!idx?'off':uq?'uq':idx===max?(max>=3?'pr':'go'):['','br','si','go','pr'][Math.min(idx,4)];
  return{t,n,idx,max,uq,tier,lv,nx:lv.find(x=>x[0]>n),on:on[on.length-1]}});
 const act=all.filter(x=>x.idx).sort((a,b)=>a.uq-b.uq||b.idx/b.max-a.idx/a.max||b.n-a.n),off=all.filter(x=>!x.idx).sort((a,b)=>b.n-a.n);
 return{act,off,normal:act.filter(x=>!x.uq).length,uniq:act.filter(x=>x.uq).length};
}
const TIERN={br:'Đồng',si:'Bạc',go:'Vàng',pr:'Kim Cương',uq:'Độc nhất',off:'Chưa kích'};
function traitBox(m,compact){
 const T=traitsOf(m);
 const row=x=>`<a class="tz t-${x.tier}" href="#toc-he/${x.t.k}" title="${esc(x.t.n)}: ${TIERN[x.tier]}"><span class="thx">${tico(x.t.k,compact?18:20)}</span><span class="tzn"><b>${esc(x.t.n)}</b>${x.uq?'<small>Độc nhất</small>':`<small>${x.lv.map(l=>`<i class="${l[0]<=x.n?'on':''}">${l[0]}</i>`).join('')}</small>`}</span><em>${x.n}${x.nx?`/${x.nx[0]}`:''}</em></a>`;
 return `<div class="tbox"><div class="tsum" role="list"><span role="listitem" class="tq-a"><b>${T.act.length}</b>Đang kích</span><span role="listitem"><b>${T.normal}</b>Hệ thường</span><span role="listitem" class="tq-u"><b>${T.uniq}</b>Duy nhất</span><span role="listitem" class="tq-o"><b>${T.off.length}</b>Chưa kích</span></div>
 <div class="tzl">${T.act.map(row).join('')}</div>${T.off.length?`<div class="tzl off">${T.off.map(row).join('')}</div>`:''}</div>`;
}
const traitStrip=m=>{const T=traitsOf(m);return `<span class="tstrip" aria-label="${T.act.length} hệ đang kích">${T.act.map(x=>`<span class="ts t-${x.tier}" title="${esc(x.t.n)} ${x.n}"><span class="thx">${tico(x.t.k,14)}</span><b>${x.n}</b></span>`).join('')}</span>`};
