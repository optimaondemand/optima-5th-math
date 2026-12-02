// 5.12.05 at 390 px: no sideways scroll on any tab or station (drawers open), the grid fits, and a real pin drag pricks a hole at phone size
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:false});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-12-05.html');await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1000);
const sw=async(l)=>{await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(200);const w=await p.evaluate(()=>[document.documentElement.scrollWidth,[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>392&&r.width>0&&getComputedStyle(e).position!=='fixed'&&e.offsetParent}).slice(0,4).map(e=>e.tagName+'.'+e.className.toString().slice(0,30)+':'+Math.round(e.getBoundingClientRect().right))]);console.log(l,JSON.stringify(w));};
await sw('warmup');
const g=await p.evaluate(()=>{const r=document.querySelector('#C1 svg').getBoundingClientRect();return [Math.round(r.left),Math.round(r.width)];});console.log('C1 grid',g);
// drag at phone size
await p.locator('#C1').scrollIntoViewIfNeeded();
const scr=(gx,gy)=>p.evaluate(([gx,gy])=>{const h=document.getElementById('C1'),q=h._co,svg=h.querySelector('svg'),r=svg.getBoundingClientRect(),s=r.width/q.W;return [r.left+q.gx(gx)*s+15*s,r.top+q.gy(gy)*s-24*s];},[gx,gy]);
const mv=async(a,c)=>{await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(c[0],c[1],{steps:8});await p.mouse.up();await p.waitForTimeout(80);};
await mv(await scr(0,0),await scr(1,0));await mv(await scr(1,0),await scr(1,1));
console.log('C1 at 390',await p.evaluate(()=>JSON.stringify(document.getElementById('C1')._co.st)+' '+document.querySelector('#C1 .bd-fb').textContent));
await p.locator('#j1').screenshot({path:'shots/j390-1205-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(300);await sw('st1');
for(const s of ['2','3']){await p.evaluate(s=>{document.querySelectorAll('.bd-station').forEach(x=>x.hidden=x.dataset.st!==s)},s);await sw('st'+s);}
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(300);await sw('swyk');
console.log('ERR',errs);await b.close();})();
