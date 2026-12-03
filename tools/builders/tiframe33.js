// 5.15.02 inside a 9,000 px cross-origin iframe (Canvas stand-in): tabs / Next station / Continue bring the parent to the lesson top; the helper stays on screen
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const M='/home/claude/optima-4th-math';
require('fs').writeFileSync('/tmp/par/index.html','<!DOCTYPE html><html><body style="margin:0"><div style="height:600px;background:#ddd">Canvas header stand-in</div><iframe src="http://127.0.0.1:8765/math-lesson-5-15-02-expressing-percentages-as-fractions.html" style="width:100%;height:9000px;border:0"></iframe></body></html>');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1150,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.g|raw\.githubusercontent/,r=>r.abort());
await p.route(/optimaondemand\.github\.io\/optima-4th-math\//,r=>{const u=new URL(r.request().url());const f=path.join(M,u.pathname.replace('/optima-4th-math/',''));if(fs.existsSync(f))r.fulfill({path:f});else r.abort();});
await p.goto('http://127.0.0.1:8770/index.html');await p.waitForTimeout(3000);
const fr=p.frame({url:/math-lesson-5-15-02/});
const top=async()=>p.evaluate(()=>Math.round(scrollY));
const helper=async()=>{const r=await fr.evaluate(()=>{const h=document.querySelector('.bd-helper');if(!h)return null;const r=h.getBoundingClientRect();return [r.top,r.bottom,getComputedStyle(h).display,getComputedStyle(h).visibility,h.className];});if(!r)return 'no helper';const sy=await top();const ft=600-sy;return 'helper parent-y '+Math.round(ft+r[0])+'..'+Math.round(ft+r[1])+' of viewport 0..860 '+r[2]+' '+r[3]+' '+r[4];};
await p.evaluate(()=>scrollTo(0,3000));await p.waitForTimeout(500);console.log('parent before tab click',await top());
await fr.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(900);console.log('after Lesson tab click',await top());
await p.evaluate(()=>scrollTo(0,2600));await p.waitForTimeout(400);
for(let k=0;k<6;k++){const nx=fr.locator('[data-panel=learn] .osm-next:visible');if(await nx.count())await nx.first().click();await p.waitForTimeout(250);}
const ns=fr.locator('.bd-nextst[data-go="2"]');if(await ns.isVisible()){await p.evaluate(()=>scrollTo(0,4200));await ns.click();await p.waitForTimeout(900);console.log('after Next station',await top());}else console.log('next station not visible yet');
await p.evaluate(()=>scrollTo(0,1800));await p.waitForTimeout(1600);console.log('scrolled 1800:',await helper());
await p.evaluate(()=>scrollTo(0,2400));await p.waitForTimeout(1600);console.log('scrolled 2400:',await helper());
await fr.locator('.bd-tab[data-tab=warmup]').click();await p.waitForTimeout(600);
const ct=fr.locator('.bd-cont');await p.evaluate(()=>scrollTo(0,3000));
for(let k=0;k<6&&!(await ct.isVisible());k++){const nx=fr.locator('[data-panel=warmup] .osm-next:visible');if(await nx.count())await nx.first().click();await p.waitForTimeout(250);}
if(await ct.isVisible()){await p.evaluate(()=>scrollTo(0,3500));await ct.click();await p.waitForTimeout(900);console.log('after Continue',await top());}else console.log('Continue not visible');
console.log('ERR',errs);await b.close();})();
