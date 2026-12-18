// TFT 19.2 snapshot builder. From project root: node tools/rebuild-19.2-full.mjs [--apply].
// Uses the pinned Vietnamese 19.2 snapshot, then applies independently verified Riot corrections.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {encode,decode} from '@aon-format/aon';
import {build} from './build.mjs';
import {gameToTables,tablesToGame,tablesToMeta,tablesToRules} from '../js/db.js';
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n');
const rawFile='tools/raw/mt-19.2-source.json';
const raw=fs.readFileSync(rawFile);
const digest=crypto.createHash('sha256').update(raw).digest('hex');
assert.equal(digest,'5858af7b703255dd4dc0fa9f3f64e0ebef1af230e2788a6544e8994b8fdd3e88','Unexpected source snapshot');
const d=JSON.parse(raw);
assert.match(d._metadata.release,/^rls-19\.2\./);
const unit=k=>{const u=d.units.find(x=>x.apiName===k);assert(u,k);return u};
const stat=(u,k)=>u.ability.attributeCalcs['TFTCalculationAttributes.'+k];
const v=(u,k)=>stat(u,k).values;
function replaceCalc(u,k,old,n){
 const c=stat(u,k);
 assert.deepEqual(c.values.slice(0,n.length),old);
 assert.equal(c.terms.length,1);
 c.values.splice(0,n.length,...n);c.terms[0].coefficient.splice(0,n.length,...n);
}
const kayle=unit('DA_Kayle19'),annie=unit('DA_Annie19'),jax=unit('DA_Jax19');
assert.deepEqual(v(kayle,'MagicDamageCalc3').slice(0,2),[45,68]);
assert.deepEqual(kayle.ability? (kayle.curveTable||kayle.curveValues).Duration.map(x=>x[1]):[],[4,4]);
(kayle.curveTable||kayle.curveValues).Duration.forEach(x=>x[1]=4.5);
replaceCalc(annie,'ShieldCalc1',[325,375,525],[300,350,475]);
replaceCalc(jax,'MagicDamageCalc1',[200,300,480],[190,285,450]);
const oldStar=d.augments.length;
d.augments=d.augments.filter(a=>a.apiName!=='DA_KDA19_StarPower');
assert.equal(oldStar-d.augments.length,1); // Disabled in Riot's 19.2 notes
const old=tablesToGame(decode(read('db/game.aon'))); const db=build(d);
assert.equal(db.CH.length,94);
assert.equal(db.CH.find(u=>u.k==='aphelios').ad[0],65);
assert.equal(db.CH.find(u=>u.k==='mordekaiser').hp[0],1250);
assert.match(db.CH.find(u=>u.k==='kayle').ab,/<em>4\.5<\/em>/);
assert.match(db.CH.find(u=>u.k==='annie').ab,/300 \/ 350 \/ 475/);
assert.deepEqual(db.CH.find(u=>u.k==='jax').dm[0].v,[190,285,450]);
assert(db.AU.some(a=>a.k==='DA_19_HundredPercentChanceOfSlay'));
assert(!db.AU.some(a=>a.k==='DA_KDA19_StarPower'));
db.ver='19.2 + Riot 18/12';
db.SP=old.SP; // Existing sprite sheets stay paired with their original indices.
const game=encode(gameToTables(db)), DB=tablesToGame(decode(game));
const stable=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(stable(DB),stable(db));
const rules=decode(read('db/rules.aon'));
function note(date,kind,name,what,old,now){
 if(!rules.patch_fix.some(x=>x.date===date&&x.kind===kind&&x.name===name&&x.what===what))rules.patch_fix.push({date,kind,name,what,old,now});
}
note('2026-12-18','champ','Annie','Lá chắn theo SMPT','325 / 375 / 525','300 / 350 / 475');
note('2026-12-18','champ','Jax','Sát thương đòn cường hóa theo SMPT','200 / 300 / 480','190 / 285 / 450');
assert([20,22].includes(rules.td_side_b.lose));assert([80,90].includes(rules.td_side_b.win_keep));
rules.td_side_b.lose=22;rules.td_side_b.win_keep=90;rules.td_side_b.win_keep_prismatic=100;
const enc=rules.encounters.find(x=>x.champ==='xayah');assert(enc?.name==='Siêu Sao');
enc.text='Sau mỗi 3 vòng giao tranh, nhận thêm 1 bản của tướng khởi đầu. Tính cả vòng không gặp người chơi.';
enc.tip='Cân nhắc chơi đội quanh tướng khởi đầu nếu đồ và cửa hàng phù hợp.';
const rulesText=encode(rules);assert.deepEqual(decode(rulesText),rules);
const oldModel=read('js/pages/60-model.js');
const oldHtml=read('index.html');
const swap=(s,a,b)=>{if(s.includes(b))return s;assert(s.includes(a),'Missing code baseline: '+a);return s.replace(a,b)};
assert.equal(d.traits.find(t=>t.apiName==='DA_Jazz19').curveTable.JazzHealthPercent.at(-1)[1],.015);
assert.equal(d.traits.find(t=>t.apiName==='DA_Jazz19').curveTable.JazzDamageAmp.at(-1)[1],.015);
const model=swap(oldModel,'amp:PK([1,1.5,1.8],i)*v,hpp:PK([1,1.5,2],i)*v','amp:PK([1,1.5,1.5],i)*v,hpp:PK([1,1.5,1.5],i)*v');
const html=swap(oldHtml,'dữ liệu nền trước bản 19.2, đã áp dụng một số thay đổi 19.2 và cập nhật trước đó; chưa đồng bộ toàn bộ 19.2','dữ liệu nền 19.2 đã đối chiếu với ghi chú Riot, kèm cập nhật cân bằng ngày 18/12/2026; mô hình chỉ ước lượng và không mô phỏng mọi cơ chế');
const mt=decode(read('db/meta.aon'));
const st=mt.unlock_tips.find(x=>x.champ==='Smeech');assert(st?.how);
st.how=swap(st.how,'Chỉ tính tộc hệ đã chạm mốc đầu và có ít nhất 2 tướng; tộc hệ độc nhất của một tướng (như Quái Vật Solo, Nhạc Sĩ) không được tính.','Tính các tộc/hệ đã kích hoạt và không phải tộc/hệ độc nhất. R&B được tính theo bản sửa ngày 18/12.');
const metaText=encode(mt);assert.deepEqual(decode(metaText),mt);
let td=read('js/pages/89-extra.js');
td=swap(td,'b=Math.floor(b*B.win_keep/100)','b=Math.floor(b*(String(L.level)===\'Kim Cương\'?(B.win_keep_prismatic??100):B.win_keep)/100)');
td=swap(td,'Hào Nhoáng và chuỗi thua về 0.</li>','Hào Nhoáng (không mất sau khi hoàn thành nhiệm vụ Kim Cương) và chuỗi thua về 0.</li>');
const files=new Map([['db/game.aon',game],['db/rules.aon',rulesText],['db/meta.aon',metaText],['js/pages/60-model.js',model],['js/pages/89-extra.js',td],['index.html',html]]);
const meta=tablesToMeta(decode(metaText),DB);
const rulesOut=tablesToRules(decode(rulesText));
assert.equal(rulesOut.TDB.lose,22);assert.equal(rulesOut.TDB.win_keep,90);assert.equal(rulesOut.TDB.win_keep_prismatic,100);
const names=new Set(DB.CH.map(u=>u.n));assert.equal(meta.C.length,27);
const oldMeta=tablesToMeta(decode(read('db/meta.aon')),old);
assert.deepEqual(meta.C.map(c=>c.n),oldMeta.C.map(c=>c.n));
const missing=cs=>[...new Set(cs.flatMap(c=>c.u).filter(x=>!names.has(x)))].sort();
const oldMissing=[...new Set(oldMeta.C.flatMap(c=>c.u).filter(x=>!old.CH.some(u=>u.n===x)))].sort();
assert.deepEqual(missing(meta.C),oldMissing);
const changed=(a,b)=>b.filter(x=>JSON.stringify(a.find(y=>y.k===x.k))!==JSON.stringify(x)).length;
console.log(JSON.stringify({version:DB.ver,counts:[DB.CH.length,DB.TR.length,DB.IT.length,DB.AU.length],changed:[changed(old.CH,DB.CH),changed(old.TR,DB.TR),changed(old.IT,DB.IT),changed(old.AU,DB.AU)],tested:{annie:DB.CH.find(x=>x.k==='annie').ab.match(/300 \/ 350 \/ 475/)?.[0],jax:DB.CH.find(x=>x.k==='jax').dm[0].v,kayle:DB.CH.find(x=>x.k==='kayle').dm[2].v,smeech:st.t||st.how.split(' | ')[1],newAugment:DB.AU.find(x=>x.k==='DA_19_HundredPercentChanceOfSlay').n}}));
if(process.argv.includes('--apply')){
 const dest='tools/raw/backup-full-19.2-'+new Date().toISOString().replace(/[:.]/g,'-');
 fs.mkdirSync(dest,{recursive:true});
 for(const p of [...files.keys(),'tools/cache/data.js'])fs.copyFileSync(p,dest+'/'+p.replaceAll('/','__'));
 fs.writeFileSync('tools/cache/data.js','window.DB='+JSON.stringify(DB)+';');
 fs.writeFileSync('tools/raw/19.2-provenance.json',JSON.stringify({source:rawFile,sha256:digest,metadata:d._metadata,officialNotes:'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-19-2/',overlays:['Kayle 4.5s','Annie shield 300/350/475','Jax 190/285/450','Star Power disabled','Superstar encounter every three combats','Smeech counts R&B','True Damage B-side values']},null,2)+'\n');
 for(const [p,s] of files)fs.writeFileSync(p,s,'utf8');
 console.log('Source updated only; Flex build and dist unchanged.');
}
