// 5.11.05 with the real manipulatives layer: local server for the repo page, optimaondemand.github.io/optima-4th-math routed to the clone.
// Checks: step count, rows tick only when the job is done, the tour's stops at 1150 and 390, the hand on the opened Job 1.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const M='/home/claude/optima-4th-math';const PAGE='http://127.0.0.1:8765/math-lesson-5-11-05-classifying-quadrilaterals.html';
(async()=>{const b=await chromium.launch();
for(const W of [1150,390]){const ctx=await b.newContext({viewport:{width:W,height:W>500?860:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/fonts\.g|raw\.githubusercontent/,r=>r.abort());
 await p.route(/optimaondemand\.github\.io\/optima-4th-math\//,r=>{const u=new URL(r.request().url());const f=path.join(M,u.pathname.replace('/optima-4th-math/',''));if(fs.existsSync(f))r.fulfill({path:f});else r.abort();});
 await p.goto(PAGE);await p.waitForTimeout(2500);
 const cnt=await p.evaluate(()=>[...document.querySelectorAll('.osm-count')].map(e=>e.textContent));console.log(W,'osm on',await p.evaluate(()=>document.documentElement.classList.contains('osm-on')),'counts',JSON.stringify(cnt));
 // tour
 await p.evaluate(()=>OSM.tour());const stops=[];
 for(let k=0;k<20;k++){await p.waitForTimeout(450);const s=await p.evaluate(()=>{const t=document.querySelector('.osm-tip');if(!t)return null;const r=document.querySelector('.osm-ring').getBoundingClientRect();const el=document.elementsFromPoint(r.left+r.width/2,r.top+r.height/2).find(e=>!e.classList.contains('osm-ring'));return t.querySelector('.t').textContent.slice(0,34)+' @'+(el?el.tagName+'.'+String(el.className).slice(0,24):'?');});if(!s)break;stops.push(s);const n=p.locator('.osm-tip .n');if(!(await n.count()))break;await n.click();}
 console.log(W,'tour stops',stops.length);stops.forEach(s=>console.log('   ',s));
 if(W===1150){
  // open Job 1, check the hand and that its row is not ticked until the job is done
  await p.locator('.bd-tab[data-tab=warmup]').click();await p.waitForTimeout(300);
  await p.evaluate(()=>{document.querySelector('#j1').scrollIntoView();});await p.waitForTimeout(500);
  console.log('hand on opened Job 1:',await p.evaluate(()=>{const h=document.querySelector('#j1 .bd-hand');return h&&h._t?h._t.tagName+'.'+h._t.getAttribute('class'):'none';}));
  const rowJ1=async()=>p.evaluate(()=>{const r=[...document.querySelectorAll('.osm-row')].find(x=>/JOB 1|Think/.test(x.textContent));return r?(r.textContent+' done='+r.classList.contains('done')):'(J1 open, no row)';});
  // press Next past Job 1 without doing it
  await p.locator('[data-panel=warmup] .osm-next').click();await p.waitForTimeout(400);console.log('J1 row after Next, job not done:',await rowJ1());
  await p.evaluate(()=>document.querySelector('#j1').scrollIntoView());await p.waitForTimeout(400);
  await p.evaluate(()=>{const h=document.getElementById('q1'),q=h._quad,V=q.V;for(const s of [0,1,2,3]){q.moveR(V[s][0],V[s][1]);q.turnR(q.dir(s,(s+1)%4));}q.moveQ(V[0][0],V[0][1]);q.turnQ(q.dir(0,1));});await p.waitForTimeout(400);
  {const i=p.locator('#j1 .bd-step.now .bd-ans');await i.nth(0).fill('3.7');await i.nth(0).press('Enter');await p.waitForTimeout(200);const ss=p.locator('#j1 .bd-step.now .bd-sel');await ss.nth(0).selectOption('a square corner');await ss.nth(1).selectOption('square');await p.waitForTimeout(300);}
  await p.evaluate(()=>document.getElementById('o1')._sort.drop(0,'S'));await p.waitForTimeout(300);
  console.log('q1 done',await p.evaluate(()=>!!document.getElementById('q1')._quad.st.done),'o1 done',await p.evaluate(()=>!!document.getElementById('o1')._sort.st.done));
  await p.locator('[data-panel=warmup] .osm-next').click();await p.waitForTimeout(400);console.log('J1 row after the job:',await rowJ1());
 }
 console.log(W,'ERR',errs);await ctx.close();}
await b.close();})();
