// 5.12.04 .bd-coord: real mouse drags (wrong across → back to 0 + message, wrong up → message, right → hole), origin tap, secret mode, keyboard, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1150,height:30000},reducedMotion:'reduce'});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-12-04.html?steps=0');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{document.querySelectorAll('[hidden]').forEach(h=>h.hidden=false);Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const scr=(id,gx,gy)=>p.evaluate(([id,gx,gy])=>{const h=document.getElementById(id),q=h._co,svg=h.querySelector('svg'),r=svg.getBoundingClientRect();return [r.left+q.gx(gx)/q.W*r.width,r.top+q.gy(gy)/q.H*r.height];},[id,gx,gy]);
const pinAt=async id=>{const q=await p.evaluate(id=>document.getElementById(id)._co.pin(),id);const s=await scr(id,q[0],q[1]);return [s[0]+15*1.0,s[1]-24];};// head offset in svg units (approx; scale ~1)
const info=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._co;return {n:q.st.n,ph:q.phase(),pin:q.pin(),cls:h.className,msg:(h.querySelector('.bd-fb')||{}).textContent};},id);
async function mv(id,from,to){await p.mouse.move(from[0],from[1]);await p.mouse.down();await p.mouse.move(to[0],to[1],{steps:10});await p.mouse.up();await p.waitForTimeout(80);}
async function pinTo(id,x,y){ // drag across, then drag up
  let h=await pinAt(id);const a=await scr(id,x,0);await mv(id,h,[a[0]+15,a[1]-24]);
  if(y){h=await pinAt(id);const c=await scr(id,x,y);await mv(id,h,[c[0]+15,c[1]-24]);}
}
// wrong across on C1 (target (1,1)): go to 7
let h=await pinAt('C1');let a=await scr('C1',7,0);await mv('C1',h,[a[0]+15,a[1]-24]);console.log('wrongX',JSON.stringify(await info('C1')));
await pinTo('C1',1,0);let i=await info('C1');console.log('afterX',i.ph,i.msg);
h=await pinAt('C1');a=await scr('C1',1,4);await mv('C1',h,[a[0]+15,a[1]-24]);console.log('wrongY',JSON.stringify(await info('C1')));
h=await pinAt('C1');a=await scr('C1',1,1);await mv('C1',h,[a[0]+15,a[1]-24]);console.log('hole1',JSON.stringify(await info('C1')));
await pinTo('C1',9,1);await pinTo('C1',5,7);console.log('C1',JSON.stringify(await info('C1')),await p.$$eval('#C1 .dust',d=>d.length));
// C5 with origin
for(const q of [[12,0],[12,3],[6,9],[0,3]])await pinTo('C5',...q);
console.log('C5 before origin',JSON.stringify(await info('C5')));
h=await pinAt('C5');await p.mouse.click(h[0],h[1]);console.log('C5',JSON.stringify(await info('C5')));
// secret C6: wrong first
await pinTo('C6',12,0);console.log('C6 wrong',(await info('C6')).msg);await pinTo('C6',1,7);console.log('C6',JSON.stringify(await info('C6')));
// keyboard C3 (2,7)
await p.focus('#C3 svg');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');for(let k=0;k<7;k++)await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');console.log('C3 keys',JSON.stringify(await info('C3')));
await p.reload();await p.waitForTimeout(800);console.log('reload',await p.evaluate(()=>['C1','C2','C3','C5','C6','EQ','C4'].map(i=>i+':'+document.getElementById(i).className).join(' ')));
console.log('ERR',errs);await b.close();})();
