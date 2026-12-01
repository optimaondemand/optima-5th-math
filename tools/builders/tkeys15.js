// 5.11.07 keyboard paths: draw the diagonal (ruler arrows, handle arrows, pencil arrows) and fold the kite with keys only
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-11-07.html');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const st=()=>p.evaluate(()=>{const q=document.getElementById('g1')._diag;return {r:q.st.r,pp:q.st.p,V:q.V,on:q.st.on,done:!!q.st.done,ok:!!q.okRuler(),th:q.dir(0,2),fb:document.querySelector('#g1 .bd-fb').textContent}});
const press=async(sel,key,n)=>{await p.focus(sel);for(let i=0;i<n;i++)await p.keyboard.press(key);};
let s=await st();
// ruler body: move right/up toward V[0]
const steps=(d)=>({big:Math.trunc(Math.abs(d)/8),small:Math.round(Math.abs(d)%8)});
let dx=s.V[0][0]-s.r.x,dy=s.V[0][1]-s.r.y;let a=steps(dx),c=steps(dy);
await press('#g1 .trbody',dx>0?'ArrowRight':'ArrowLeft',a.big);await press('#g1 .trbody',dy>0?'ArrowDown':'ArrowUp',c.big);
s=await st();console.log('ruler at corner',s.r.x===s.V[0][0]&&s.r.y===s.V[0][1],JSON.stringify(s.r));
for(let i=0;i<80&&!(await st()).ok;i++)await press('#g1 .trhdl','ArrowLeft',1);
s=await st();console.log('ruler on diagonal',s.ok,s.r.th.toFixed(1),'target',s.th.toFixed(1));
dx=s.V[0][0]-s.pp.x;dy=s.V[0][1]-s.pp.y;a=steps(dx);c=steps(dy);
await press('#g1 .dpen',dx>0?'ArrowRight':'ArrowLeft',a.big);await press('#g1 .dpen',dy>0?'ArrowDown':'ArrowUp',c.big);
s=await st();console.log('pencil on edge',!!s.on);
for(let i=0;i<60&&!(await st()).done;i++)await press('#g1 .dpen','ArrowRight',1);
s=await st();console.log('g1 done by keys',s.done,'|',s.fb.slice(0,60));
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelectorAll('.bd-station').forEach(x=>x.hidden=x.dataset.st!=='2')});
for(let f=0;f<2;f++){const cur=await p.evaluate(()=>document.getElementById('k1')._kite.cur());await press('#k1 .kflap',cur==='h'?'ArrowDown':'ArrowLeft',4);await p.waitForTimeout(2600);console.log('fold',cur,'->',(await p.locator('#k1 .bd-fb').textContent()).slice(0,50));}
console.log('k1 done by keys',await p.evaluate(()=>!!document.getElementById('k1')._kite.st.done));
console.log('ERR',errs);await b.close();})();
