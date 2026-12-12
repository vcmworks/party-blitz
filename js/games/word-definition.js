add('w_def','Definition Hunt','📖','Find the word for the meaning',()=>{const [a,...b]=four();return q('Which word means this?',esc(a.d),a.w,b.map(x=>x.w),'WORD')});
