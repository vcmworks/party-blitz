(() => {
'use strict';
const parseCsv=t=>t.split(/\r?\n/).map(l=>{const i=l.indexOf(',');return{w:l.slice(0,i).trim().toLowerCase(),d:l.slice(i+1).trim()}}).filter(x=>/^[a-z]{3,12}$/.test(x.w)&&x.d);
const status=document.getElementById('word-status');
function use(list,label){const m=new Map(list.map(x=>[x.w,x]));if(m.size<8){status.textContent='List too small, kept current words';return}words=[...m.values()];status.textContent=`${words.length} words (${label})`}
async function loadLocal(){try{const r=await fetch('data/words.csv');if(r.ok)use(parseCsv(await r.text()),'repo list')}catch(e){}}
async function loadOnline(){status.textContent='Loading words…';try{
const letters=shuffle('abcdefghilmnoprstw'.split('')).slice(0,5);
const res=await Promise.all(letters.map(c=>fetch(`https://api.datamuse.com/words?sp=${c}*&md=df&max=1000`,{signal:AbortSignal.timeout(8000)}).then(r=>r.json())));
const list=res.flat().filter(x=>/^[a-z]{4,9}$/.test(x.word)&&x.defs&&parseFloat((x.tags||[]).find(t=>t.startsWith('f:'))?.slice(2))>5).map(x=>({w:x.word,d:x.defs[0].split('\t')[1]})).filter(x=>x.d.length<=60&&!x.d.toLowerCase().includes(x.w));
use([...words,...shuffle(list).slice(0,400)],'online')}catch(e){status.textContent=`Offline: ${words.length} built-in words`}}
document.getElementById('btn-words').onclick=loadOnline;
document.getElementById('word-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const t=await f.text();use(parseCsv(t),'your file')};
loadLocal().then(loadOnline);
})();
