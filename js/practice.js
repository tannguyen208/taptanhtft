// HTML bài và phiên bản dữ liệu được đóng gói khi xuất trang. Chỉ đọc DB hiện tại để báo lệch bản.
const $ = s => document.querySelector(s);
const {key, patch, cards, lesson:l} = JSON.parse($('#practice').textContent);
const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const ratings = ['Không ưu tiên','Hợp lý có điều kiện','Ưu tiên'];
const unavailable = () => $('#storage').textContent='Không truy cập được bộ nhớ. Tiến độ mới chỉ có trong trang này.';
function read(id) {
  let raw;
  try { raw=localStorage.getItem(key+id); } catch { unavailable(); }
  try { return JSON.parse(raw)||{}; } catch { return {}; }
}
function progress() {
  let done=0, both=0, resume;
  const review=[];
  for (const c of cards) {
    const data=read(c.id), status=$('#status'+c.id);
    if (data.finished?.[0]) {
      done++;
      if(data.finished[1]) both++;
      status.textContent=data.finished[1]?'✓ Đã so sánh':'✓ Đã xong · Thử biến thể';
      if(data.review){
        const times=data.skill?.tip===data.review?data.skill.repeats:0;
        const label=Number.isSafeInteger(times)&&times>1?' · Lặp lại '+times+' lượt':'';
        review.push(`<a href="${c.slug}/">${c.skill}${label} · ${esc(data.review)}</a>`);
      }
    }
    if(data.run && data.run.last==null) {
      status.textContent='Tiếp tục →';
      if(!resume||resume.time<data.time) resume={...c,time:data.time};
    }
  }
  $('#progress').innerHTML=`<div class="track"><b>${done}/${cards.length} bài hoàn thành</b><progress value="${done}" max="${cards.length}"></progress>${both} cặp đã so sánh</div>`+
    (review.length?`<details><summary>Cần luyện thêm · ${review.length} kỹ năng</summary><div class="links">${review.join('')}</div></details>`:'');
  if(resume){
    $('#start').href=resume.slug+'/';
    $('#start').textContent='Tiếp tục bài '+String(resume.id).padStart(2,'0')+' · '+resume.skill+' →';
  }
}
function play(){
  const actions=$('#actions'), board=$('#board'), original=board.innerHTML;
  const saved=read(l.id);
  const moves=alt=>alt&&l.variant.moves||l.moves;
  const valid=(alt,i)=>Number.isInteger(i)&&!!moves(alt)[i];
  const finished=[0,1].map(i=>valid(i,saved.finished?.[i]?.first)?saved.finished[i]:null);
  if (!finished[0]) finished[1]=null;
  function validRun(r) {
    if (!r||![0,1].includes(r.alt)||r.alt&&!finished[0]) return false;
    if (r.first==null) return r.scene==null && r.last==null;
    if (!valid(r.alt,r.first)) return false;
    if (r.scene==null) return r.last==null;
    return moves(r.alt)[r.first].next.includes(r.scene) && (r.last==null ||
      Number.isInteger(r.last)&&l.transitions[r.scene].options[r.last] && finished[r.alt]);
  }
  let run=validRun(saved.run)?saved.run:{alt:0};
  const skill={name:l.skill,attempts:0,repeats:0,tip:''};
  if(saved.skill?.name===l.skill && Number.isSafeInteger(saved.skill.attempts) &&
    Number.isSafeInteger(saved.skill.repeats)) Object.assign(skill,saved.skill);
  function persist() {
    const review=finished.find(r=>r?.tip)?.tip||'';
    try { localStorage.setItem(key+l.id,JSON.stringify({run,finished,review,skill,time:Date.now()})); }
    catch { unavailable(); }
  }
  const choices = opts=>opts.map((m,i)=>`<button class="choice" data-choice="${i}"><span>${'ABCD'[i]}</span>${esc(m.label)}</button>`).join('');
  const reset = alt=>`<button data-alt="${alt}" class="again">${alt?'Chơi lại biến thể':'Chơi lại lượt gốc'}</button>`;
  function feedback(o,grade,preferred) {
    return `<div class="rating g${grade}">${ratings[grade]}</div>
      <h2>${esc(o.label)}</h2><p>${esc(o.why)}</p>
      <dl>${[['Chi phí',o.cost],['Rủi ro',o.risk],['Tín hiệu đổi hướng',o.signal]].map(([name,text])=>`<div><dt>${name}</dt><dd>${esc(text)}</dd></div>`).join('')}</dl>
      ${grade===0?`<p class="immediate"><b>Nên làm ngay</b> · ${esc(preferred.label)}</p>`:''}`;
  }
  function recap(){
    const pair=finished.every(Boolean);
    return `<div class="recap"><div class="tag">${pair?'Hai lượt · Một thay đổi':'Hoàn thành · '+l.skill}</div>
      ${pair?`<h3>${esc(l.variant.change)}</h3>${finished.map((r,i)=>`<p><b>${i?'Biến thể':'Lượt gốc'}</b> · Bạn chọn ${esc(moves(i)[r.first].label)}. Ưu tiên của bài là <b>${esc(moves(i)[(i?l.variant:l).grades.indexOf(2)].label)}</b>.</p>`).join('')}<p>${esc(l.compare)}</p>`:''}
      <h3>${esc(l.takeaway)}</h3><p>${esc(l.reflect)}</p>
      ${pair?reset(1):`<button class="primary" data-alt="1">Đổi một biến · ${esc(l.variant.change)} →</button>`}
      ${reset(0)}</div>`;
  }
  function render(scroll=false) {
    const {alt,first,scene,last}=run, plan=alt?l.variant:l;
    const m=moves(alt)[first], event=l.transitions[scene];
    const step=event?'Quyết định 2/2':'Quyết định 1/2';
    $('#round').textContent=alt?'Biến thể · '+l.variant.change:'Lượt gốc';
    board.innerHTML=(event?'<div class="tag prior">Dữ kiện trước nước đầu</div>':'')+(alt?$('#alt').innerHTML:original);
    actions.innerHTML=`<div class="tag">${step}</div>`;
    if(!m) actions.innerHTML+=`<h2>${esc(l.question)}</h2>${choices(moves(alt))}<p class="muted">Chọn một nước đi để xem chi phí, rủi ro và lúc nên đổi hướng.</p>`;
    else if(!event) actions.innerHTML+=feedback(m,plan.grades[first],moves(alt)[plan.grades.indexOf(2)])+`<p class="note"><b>Đọc thế trận</b> · ${esc(plan.why)}</p>`+
      m.next.map((s,i)=>`<button class="${i?'again':'primary'}" data-next="${s}">${i?'Thử kịch bản khác · Gặp Galio sớm':'Chơi tiếp'+(m.next.length>1?' · Trượt Galio':'')} →</button>`).join('')+reset(alt);
    else {
      actions.innerHTML+=`<small>Bạn đã chọn · ${esc(m.label)}</small><p class="note"><b>Kịch bản giả định</b> · ${esc(event.text)}</p>`;
      actions.innerHTML+=last==null?`<h2>${esc(event.question)}</h2>${choices(event.options)}`:
        feedback(event.options[last],event.options[last].grade,event.options.find(o=>o.grade===2))+recap();
    }
    if(scroll){
      const target=!m?$('h1'):actions;
      actions.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    }
  }
  actions.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const {choice,next,alt}=btn.dataset;
    if(alt!=null) run={alt:+alt};
    else if(next) run.scene=next;
    else if(run.first==null) run.first=+choice;
    else {
      run.last=+choice;
      const last=l.transitions[run.scene].options[run.last];
      const first=(run.alt?l.variant:l).grades[run.first];
      const tip=last.grade===0?last.signal:first===0?moves(run.alt)[run.first].signal:'';
      skill.attempts++;
      skill.repeats=tip?(skill.tip===tip?skill.repeats+1:1):0;
      skill.tip=tip;
      finished[run.alt]={first:run.first,tip};
    }
    persist();
    render(true);
  });
  render();
}
if(cards) progress(); else play();
async function checkPatch() {
  const msg=$('#notice');
  try {
    const [{decode},res]=await Promise.all([import('../vendor/aon.js'),fetch(new URL('../db/game.aon',import.meta.url),{cache:'no-cache'})]);
    if(!res.ok) throw Error();
    if(decode(await res.text()).info.ver===patch) return;
    msg.textContent='Dữ liệu hiện tại không còn khớp. Bạn đang xem bản lưu Mùa 19 · '+patch+'. Các công cụ liên kết có thể dùng luật mới.';
  } catch { msg.textContent='Chưa đối chiếu được bản hiện tại. Đang dùng bản lưu '+patch+'.'; }
  msg.hidden=false;
}
checkPatch();
