add('w_scr','Unscramble','🔀','Rebuild the jumbled word',()=>{const [a,...b]=four();return q('Unscramble it',`${scramble(a.w).toUpperCase()}<br><small>${esc(a.d)}</small>`,a.w,b.map(x=>x.w),'WORD')});
