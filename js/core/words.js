// Word bank and question builder
const SEED="brave:showing courage|tiny:very small|rapid:very fast|ancient:very old|silent:making no sound|fragile:easily broken|harvest:gathering of crops|island:land surrounded by water|lantern:portable light with a case|glacier:slow moving mass of ice|orchard:field of fruit trees|compass:tool that shows north|whisper:speak very softly|journey:trip from one place to another|voyage:long trip by sea|drought:long period without rain|meadow:grassy open field|puzzle:problem that tests cleverness|scarlet:bright red colour|nimble:quick and light in movement|beacon:signal light for guidance|canyon:deep valley with steep sides|feast:large special meal|gloomy:dark and depressing|artisan:skilled maker by hand".split('|').map(x=>{const [w,d]=x.split(':');return{w,d}});
let words=SEED.slice();
const q=(prompt,show,right,wrong,sub,fmt=x=>x)=>{const o=shuffle([right,...wrong]);return{prompt,html:`<div class="wstage">${show}</div>`,buttons:o.map(x=>({main:fmt(x),sub})),correctIdx:o.indexOf(right)}};
const four=()=>shuffle(words.slice()).slice(0,4);
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const scramble=w=>{let r=w,n=0;while(r===w&&n++<20)r=shuffle(w.split('')).join('');return r};
const typo=w=>{const i=randInt(1,w.length-2);return pick([w.slice(0,i)+w[i]+w.slice(i),w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2),w.slice(0,i)+w.slice(i+1),w.slice(0,i)+pick('aeiou'.split(''))+w.slice(i+1)])};
const add=(id,name,icon,desc,generate)=>GAMES.push({id,name,icon,desc,generate,category:'Words'});
