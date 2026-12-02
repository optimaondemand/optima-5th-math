// 5.13.02 at 390 px: no sideways scroll on any tab or station (drawers open)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:false});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-13-02.html');await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1000);
const sw=async(l)=>{await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(200);const w=await p.evaluate(()=>[document.documentElement.scrollWidth,[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>392&&r.width>0&&getComputedStyle(e).position!=='fixed'&&e.offsetParent}).slice(0,4).map(e=>e.tagName+'.'+e.className.toString().slice(0,30)+':'+Math.round(e.getBoundingClientRect().right))]);console.log(l,JSON.stringify(w));};
await sw('warmup');
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(300);await sw('st1');
for(const s of ['2','3']){await p.evaluate(s=>{document.querySelectorAll('.bd-station').forEach(x=>x.hidden=x.dataset.st!==s)},s);await sw('st'+s);}
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(300);await sw('swyk');
console.log('ERR',errs);await b.close();})();

