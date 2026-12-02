// 5.13.01 at 390 px: no sideways scroll on any tab or station (drawers open), the ratio rows fit, and a real drag from the pile builds a row at phone size
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:false});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-13-01.html');await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1000);
const sw=async(l)=>{await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(200);const w=await p.evaluate(()=>[document.documentElement.scrollWidth,[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>392&&r.width>0&&getComputedStyle(e).position!=='fixed'&&e.offsetParent}).slice(0,4).map(e=>e.tagName+'.'+e.className.toString().slice(0,30)+':'+Math.round(e.getBoundingClientRect().right))]);console.log(l,JSON.stringify(w));};
await sw('warmup');
console.log('R1 svg',await p.evaluate(()=>{const r=document.querySelector('#R1 svg').getBoundingClientRect();return [Math.round(r.left),Math.round(r.width)];}));
await p.locator('#R1').scrollIntoViewIfNeeded();
const S=(x,y)=>p.evaluate(([x,y])=>{const h=document.getElementById('R1'),q=h._ra,r=h.querySelector('svg').getBoundingClientRect();return [r.left+x/q.W*r.width,r.top+y/q.H*r.height];},[x,y]);
const q=await p.evaluate(()=>{const r=document.getElementById('R1')._ra;return {PX:r.PX,PY:r.PY,PBH:r.PBH,PBW:r.PBW,ry:r.ry(0),AX:r.AX};});
const mv=async(a,c)=>{await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(c[0],c[1],{steps:8});await p.mouse.up();await p.waitForTimeout(80);};
await mv(await S(q.PX+q.PBW/2,q.PY+212-3*q.PBH+q.PBH/2),await S(q.AX+150,q.ry+20));
console.log('R1 at 390',await p.evaluate(()=>JSON.stringify(document.getElementById('R1')._ra.st)+' '+document.querySelector('#R1 .bd-fb').textContent));
await p.locator('#j1').screenshot({path:'shots/j390-1301-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(300);await sw('st1');
for(const s of ['2','3']){await p.evaluate(s=>{document.querySelectorAll('.bd-station').forEach(x=>x.hidden=x.dataset.st!==s)},s);await sw('st'+s);}
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(300);await sw('swyk');
console.log('ERR',errs);await b.close();})();
