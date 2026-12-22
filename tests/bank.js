const fs=require('fs');global.window=global;for(const f of ['questions','bank'])eval(fs.readFileSync(__dirname+'/../assets/js/'+f+'.js','utf8'));
let bad=0,n=0;const strip=s=>s.replace(/<[^>]+>/g,' ');
for(const id in BANK.items){n++;const seen=new Set();for(let s=1;s<=1500;s++){let q;try{q=BANK.build(id,s*7919)}catch(e){console.log(id,s,e.message);bad++;break}
 const all=q.text.join(' | ')+' | '+q.steps.map(x=>x[0]).join(' | ')+(q.fig||'');seen.add(q.text.join());
 const issues=[];if(q.steps.length!==q.marks)issues.push('marks '+q.steps.length+'/'+q.marks);if(/NaN|undefined|Infinity|null/.test(all))issues.push('nan');if(/\d\.\d{7,}/.test(strip(all)))issues.push('float');if(/\+ −|− −|\b1<i>x|\b0<i>/.test(all))issues.push('signs '+strip(all).slice(0,160));if(q.steps.some(x=>!/^[MAB]1$/.test(x[1])))issues.push('code');
 if(issues.length){console.log(id,s,issues);bad++;break}}
 if(seen.size<25&&id!=='proof')console.log('few variants',id,seen.size)}
console.log(n,'items, bad',bad);
const c={};for(const id in BANK.items){const i=BANK.items[id];(c[i.t]=c[i.t]||[]).push(id+':'+i.g+i.tier)}console.log(c);
