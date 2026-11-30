const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-10-05.html');await p.waitForTimeout(1000);
const sw=async(l)=>{await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(200);const w=await p.evaluate(()=>[document.documentElement.scrollWidth,[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>392&&r.width>0&&getComputedStyle(e).position!=='fixed'&&e.offsetParent}).slice(0,4).map(e=>e.tagName+'.'+e.className.toString().slice(0,30)+':'+Math.round(e.getBoundingClientRect().right))]);console.log(l,JSON.stringify(w));};
await sw('warmup');
// play the sharing charts to fill trays
await p.evaluate(()=>{for(const id of ['d1','d2','d3','d4','d5','d6','d7']){const h=document.getElementById(id);for(let k=0;k<40&&!h.classList.contains('done');k++){const c=h.querySelector('.cue');if(!c)break;c.click();}}});
await sw('warmup played');await p.locator('#j1').screenshot({path:'shots/f390-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(300);await sw('st1');
for(const s of ['2','3']){await p.evaluate(s=>{document.querySelectorAll('.bd-station').forEach(x=>x.hidden=x.dataset.st!==s)},s);await sw('st'+s);}
await p.evaluate(()=>{document.querySelectorAll('.bd-station').forEach(x=>x.hidden=x.dataset.st!=='2')});await p.locator('#j4').screenshot({path:'shots/f390-j4.png'});
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(300);await sw('swyk');
await p.locator('#bd-read').click();await p.waitForTimeout(300);console.log('read-aloud open',await p.locator('#optima-read-aloud').isVisible());
console.log('footer draft?',/draft/i.test(await p.locator('.bd-foot').textContent()));
console.log('needs',await p.evaluate(()=>[...document.querySelectorAll('[data-need]')].map(s=>s.dataset.need).filter(n=>!document.querySelector(n.split('.')[0]))));
console.log('ERR',errs);await b.close();})();
