const fs=require('fs');global.window=global;for(const f of ['questions','bank','tutor'])eval(fs.readFileSync(__dirname+'/../assets/js/'+f+'.js','utf8'));
// invented students: true level differs by topic, and true question difficulty differs from our guess
let sd=12345;const rnd=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};const nrm=()=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(6.283185*rnd());
const real={};for(const id in BANK.items)real[id]=BANK.items[id].g+0.6*nrm();
const T=TUTOR.topics;let tm=Date.now();
function student(tier){const g=tier==='h'?6+1.3*nrm():3.4+0.9*nrm();const o={};T.forEach(t=>o[t]=Math.max(.8,Math.min(9.2,g+0.9*nrm())));return o}
function sit(tr,q){const p=TUTOR.chance(tr[BANK.items[q[0]].t],real[q[0]]);const day=rnd()<.45;let got=0;const u=rnd();for(let m=0;m<q[3];m++)got+=((day?u:rnd())<p)?1:0;return got}
const N=400,P=5;
for(const tier of ['f','h'])for(const mode of ['personal','ordinary paper']){
 const err=Array(P).fill(0),top=Array(P).fill(0),reach=Array(P).fill(0),cnt=Array(P).fill(0);let sizes=[];
 const lo=tier==='h'?4:1.2,hi=tier==='h'?8.2:5.6;const std=k=>{const ids=Object.keys(BANK.items).filter(i=>(BANK.items[i].tier==='b'||BANK.items[i].tier===tier)&&TUTOR.share(BANK.items[i].t,tier));const it=[];let tot=0,tt={},u={},g=0;while(tot<49&&g++<900){const want=lo+(hi-lo)*rnd();const c=ids.filter(i=>!u[i]&&(tt[BANK.items[i].t]||0)<2).sort((a,b)=>Math.abs(BANK.items[a].g-want)-Math.abs(BANK.items[b].g-want)).slice(0,3);const id=c[Math.floor(rnd()*c.length)];const q=BANK.build(id,Math.floor(rnd()*1e9));if(tot+q.marks>50)continue;u[id]=1;tt[q.topic]=(tt[q.topic]||0)+1;tot+=q.marks;it.push([id,q.seed,0,q.marks])}return{items:it,total:tot,marked:false}};
 const fixed=[];for(let k=0;k<P;k++)fixed.push(std(k));
 for(let i=0;i<N;i++){const tr=student(tier),w=T.map(t=>TUTOR.share(t,tier)),tg=T.reduce((a,t,j)=>a+w[j]*tr[t],0),d={tier,grade:Math.max(1,Math.min(9,Math.round(tg+0.9*nrm()))),papers:[]};
  const tl=T.map((t,j)=>({t,l:w[j]*240*(1-TUTOR.expect(tr[t],tier))})).sort((a,b)=>b.l-a.l).slice(0,5).map(x=>x.t);
  for(let k=0;k<P;k++){const p=mode==='personal'?TUTOR.write(d,{marks:50,calc:k%2===1},i*97+k+1):JSON.parse(JSON.stringify(fixed[k]));sizes.push(p.total);
   for(const q of p.items){const pr=TUTOR.chance(tr[BANK.items[q[0]].t],real[q[0]]);if(pr>.3&&pr<.85)reach[k]+=q[3];cnt[k]+=q[3];q[2]=sit(tr,q)}p.marked=true;d.papers.push(p);
   const s=TUTOR.read(d),o=TUTOR.overall(s,tier);err[k]+=(o.grade-tg)**2;const mine=TUTOR.losses(s,tier).sort((a,b)=>b.lost-a.lost).slice(0,5).map(x=>x.t);top[k]+=mine.filter(t=>tl.includes(t)).length/5}}
 console.log(tier,mode,'| grade error',err.map(e=>Math.sqrt(e/N).toFixed(2)).join(' '),'| right 5 weak topics',top.map(e=>(100*e/N).toFixed(0)+'%').join(' '),'| marks within reach',reach.map((e,k)=>(100*e/cnt[k]).toFixed(0)+'%').join(' '),'| size',Math.min(...sizes),Math.max(...sizes));}
console.log('ms',Date.now()-tm);
const p=TUTOR.write({tier:'f',papers:[]},{marks:50},5);console.log(p.items.map(q=>q[0]+':'+BANK.items[q[0]].g).join(' '));
const h=TUTOR.write({tier:'h',papers:[]},{marks:50},5);console.log(h.items.map(q=>q[0]+':'+BANK.items[q[0]].g).join(' '));
