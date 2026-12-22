const fs=require('fs');global.window=global;for(const f of ['questions','bank'])eval(fs.readFileSync(__dirname+'/../assets/js/'+f+'.js','utf8'));
const plain=s=>s.replace(/<span class="dt">(.)<\/span>/g,'$1\u0307').replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'[($1)/($2)]').replace(/<sup>(.*?)<\/sup>/g,'^($1)').replace(/<span class="rt">(.*?)<\/span>/g,'($1)').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/−/g,'-').replace(/\s+/g,' ').trim();
const o=[];for(const id in BANK.items)for(let s=1;s<=120;s++){const q=BANK.build(id,s*104729);o.push({id,t:q.text.map(plain).join(' | '),f:plain(q.fig||''),s:q.steps.map(x=>plain(x[0]))})}
fs.writeFileSync('/tmp/dump.json',JSON.stringify(o));
