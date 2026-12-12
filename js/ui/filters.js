(() => {
'use strict';
const CATS=['Words','Numbers','Memory','Reflex','Puzzle'];
const grid=document.getElementById('games-grid');
let cat='All';
const filter=()=>grid.querySelectorAll('.game-card').forEach(c=>c.hidden=cat!=='All'&&GAMES[c.dataset.gidx].category!==cat);
const row=document.getElementById('cat-row');
['All',...CATS].forEach(n=>{const b=document.createElement('button');b.type='button';b.className='cat'+(n===cat?' active':'');b.textContent=n;b.onclick=()=>{cat=n;row.querySelectorAll('.cat').forEach(x=>x.classList.toggle('active',x===b));filter()};row.appendChild(b)});
new MutationObserver(filter).observe(grid,{childList:true});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('view-play').classList.contains('hidden'))document.getElementById('btn-back-hub').click()});
filter();
})();
