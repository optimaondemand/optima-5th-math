// 5.12.05 chalk line: real drags (pins with a y-step, the scale message, string to the last pin, short stretch, snap, read; Bianca's bent string, fix the pin), keyboard path, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1150,height:30000},reducedMotion:'reduce'});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-12-05.html?steps=0');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{document.querySelectorAll('[hidden]').forEach(h=>h.hidden=false);Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const S=(id,gx,gy,dx=0,dy=0)=>p.evaluate(([id,gx,gy,dx,dy])=>{const h=document.getElementById(id),q=h._co,svg=h.querySelector('svg'),r=svg.getBoundingClientRect(),s=r.width/q.W;return [r.left+(q.gx(gx)+dx)*s,r.top+(q.gy(gy)+dy)*s];},[id,gx,gy,dx,dy]);
const info=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._co;return {stage:q.stage(),st:JSON.stringify(q.st),cls:h.className,msg:(h.querySelector('.bd-fb')||{}).textContent};},id);
const mv=async(a,c)=>{await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(c[0],c[1],{steps:10});await p.mouse.up();await p.waitForTimeout(80);};
const pinTo=async(id,x,y)=>{const q=await p.evaluate(id=>document.getElementById(id)._co.pin(),id);await mv(await S(id,q[0],q[1],15,-24),await S(id,x,0,15,-24));if(y)await mv(await S(id,x,0,15,-24),await S(id,x,y,15,-24));};
// C1: wrong up: counts squares (to 3 squares... use y=33/11=3 is right; make a scale error: target (1,11)=1 square; go to 11 squares? use 2 squares)
await pinTo('C1',1,2);console.log('scale miss',(await info('C1')).msg);
for(const [x,y] of [[1,1],[2,2],[3,3],[4,4]])await pinTo('C1',x,y);let i=await info('C1');console.log('after pins',i.stage,i.msg);
// short stretch
await mv(await S('C1',0,0,16,-16),await S('C1',2,2));console.log('short',(await info('C1')).msg);
await mv(await S('C1',0,0,16,-16),await S('C1',4,4));i=await info('C1');console.log('taut',i.stage,i.msg);
// weak pull, then a real pull
let m=await p.evaluate(()=>{const g=document.querySelector('#C1 .cosnap').getBoundingClientRect();return [g.x+g.width/2,g.y+g.height/2];});await mv(m,[m[0],m[1]-8]);console.log('weak',(await info('C1')).msg);
m=await p.evaluate(()=>{const g=document.querySelector('#C1 .cosnap').getBoundingClientRect();return [g.x+g.width/2,g.y+g.height/2];});await mv(m,[m[0],m[1]-60]);i=await info('C1');console.log('snap',i.stage,i.msg,await p.$$eval('#C1 .cochalk',c=>c.length));
// read at 5: wrong across 4, then 5, then too high, then on the line
await pinTo('C1',4,0);console.log('read wrong x',(await info('C1')).msg);
await pinTo('C1',5,0);let q=await S('C1',5,0,15,-24);await mv(q,await S('C1',5,6,15,-24));console.log('too high',(await info('C1')).msg);
q=await S('C1',5,6,15,-24);await mv(q,await S('C1',5,5,15,-24));i=await info('C1');console.log('C1',i.cls,i.msg);
// C4 Bianca: stretch → bent; fix pin; stretch; snap
await mv(await S('C4',0,0,16,-16),await S('C4',3,3));i=await info('C4');console.log('C4 bent',i.msg);
const fy=await p.evaluate(()=>document.getElementById('C4')._co.st.fix[1]);await mv(await S('C4',2,fy),await S('C4',2,2.1));console.log('C4 fixed',(await info('C4')).st);
await mv(await S('C4',0,0,16,-16),await S('C4',3,3));m=await p.evaluate(()=>{const g=document.querySelector('#C4 .cosnap').getBoundingClientRect();return [g.x+g.width/2,g.y+g.height/2];});await mv(m,[m[0],m[1]-60]);i=await info('C4');console.log('C4',i.cls,i.msg);
// keyboard C2 (19s): pins, Enter stretch, Enter snap, read 5
await p.focus('#C2 svg');for(const y of [1,2,3]){for(let k=0;k<y;k++)await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');for(let k=0;k<y;k++)await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');}
await p.keyboard.press('Enter');await p.keyboard.press('Enter');for(let k=0;k<5;k++)await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');for(let k=0;k<5;k++)await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');
i=await info('C2');console.log('C2 keys',i.cls,i.msg);
await p.reload();await p.waitForTimeout(800);console.log('reload',await p.evaluate(()=>['C1','C2','C4','C5','C3','EQ'].map(i=>i+':'+document.getElementById(i).className+':'+document.getElementById(i)._co.stage()).join(' ')));
await p.locator('#C1').screenshot({path:'/tmp/c1.png'});
console.log('ERR',errs);await b.close();})();
