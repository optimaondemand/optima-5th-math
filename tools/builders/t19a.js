// 5.12.03 .bd-lplot: real mouse drags (wrong mark → message and back, right mark → X), keyboard path, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1150,height:30000},reducedMotion:'reduce'});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-12-03.html?steps=0');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{document.querySelectorAll('[hidden]').forEach(h=>h.hidden=false);Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const scr=(id,x,y)=>p.evaluate(([id,x,y])=>{const h=document.getElementById(id),q=h._lp,svg=h.querySelector('svg'),r=svg.getBoundingClientRect();return [r.left+x/q.W*r.width,r.top+y/q.H*r.height];},[id,x,y]);
const info=id=>p.evaluate(id=>{const q=document.getElementById(id)._lp;return {at:q.st.at.slice(),cards:q.CARDS.map(c=>c.k),cls:document.getElementById(id).className,msg:document.querySelector('#'+id+' .bd-fb').textContent.slice(0,120),pos:q.CARDS.map((c,i)=>q.cardPos(i)),tx:[...Array(q.NT+1).keys()].map(k=>q.tx(k)),LY:q.LY};},id);
const drag=async(id,a,c)=>{const A=await scr(id,...a),C=await scr(id,...c);await p.mouse.move(A[0],A[1]);await p.mouse.down();await p.mouse.move(C[0],C[1],{steps:8});await p.mouse.up();await p.waitForTimeout(60);};
let s=await info('P1');
// wrong drop first
await drag('P1',s.pos[0],[s.tx[3],s.LY-30]);console.log('wrong:',(await info('P1')).msg);
for(let i=0;i<s.cards.length;i++){s=await info('P1');if(s.at[i]!=null)continue;await drag('P1',s.pos[i],[s.tx[s.cards[i]],s.LY-30]);}
s=await info('P1');console.log('P1',s.cls,s.msg,JSON.stringify(s.at));
// keyboard on P4 (fourths)
const n=(await info('P4')).cards.length;
for(let r=0;r<n;r++){const q=await info('P4');const i=q.at.findIndex(a=>a==null);if(i<0)break;await p.focus('#P4 .lpcard[data-i="'+i+'"]');await p.keyboard.press('Enter');
  const mid=2,dk=q.cards[i]-mid;for(let j=0;j<Math.abs(dk);j++)await p.keyboard.press(dk<0?'ArrowLeft':'ArrowRight');await p.keyboard.press('Enter');}
s=await info('P4');console.log('P4 keys',s.cls,JSON.stringify(s.at));
await p.reload();await p.waitForTimeout(800);console.log('reload',await p.evaluate(()=>['P1','P2','P3','P4','P5'].map(i=>i+':'+document.getElementById(i).className).join(' ')));
console.log('ERR',errs);await b.close();})();
