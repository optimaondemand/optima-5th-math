// 5.12.01 .bd-level: real mouse drags (sacks one at a time, a whole stack, jar pouring by hold), goals, reload persistence
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1150,height:30000},reducedMotion:'reduce'});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-12-01.html?steps=0');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{document.querySelectorAll('[hidden]').forEach(h=>h.hidden=false);Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
async function pos(id,slot,yUnits){await p.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect();},id);return p.evaluate(([id,slot,y])=>{const h=document.getElementById(id),L=h._level,svg=h.querySelector('svg'),r=svg.getBoundingClientRect();const x=slot==='H'?L.HX:L.sx(slot);const yy=L.BASE-y*L.uh;return [r.left+x/L.W*r.width,r.top+yy/L.H*r.height];},[id,slot,yUnits]);}
async function drag(id,from,k,to,hold){const a=await pos(id,from,k+0.5);const c=await pos(id,to,6);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,a[1]-40,{steps:4});await p.mouse.move(c[0],c[1]-60,{steps:6});if(hold)await p.waitForTimeout(hold);await p.mouse.up();await p.waitForTimeout(400);}
const st=id=>p.evaluate(id=>JSON.stringify({v:document.getElementById(id)._level.st.v,p:document.getElementById(id)._level.st.p,fr:document.getElementById(id)._level.st.fr,b:document.getElementById(id)._level.st.b,cls:document.getElementById(id).className,msg:document.querySelector('#'+id+' .bd-fb').textContent.slice(0,90)}),id);

// L1: 9,3,7,2,8,7 → 6: moves A→B x3 (top), E→D x2, C→D x1, F→D x1
const mv=[[0,1],[0,1],[0,1],[4,3],[4,3],[2,3],[5,3]];
for(const [f,t] of mv){const n=await p.evaluate(([f])=>document.getElementById('L1')._level.st.v[f],[f]);await drag('L1',f,n-1,t);}
console.log('L1',await st('L1'));
// L3: pile with whole stacks (grab bottom), then deal

for(const f of [0,2,3,4]) await drag('L3',f,0,'H');
console.log('L3 piled',await st('L3'));
for(let r=0;r<60;r++){const s=JSON.parse(await st('L3'));if(s.cls.includes('done'))break;const v=s.v;let t=v.indexOf(Math.min(...v));if(s.p<5&&v.every(x=>x===v[0]))t=0;
 await pos('L3',0,0); const k=s.p-1;const col=Math.floor(k/10),row=k%10;const a=await p.evaluate(([c,rw])=>{const h=document.getElementById('L3'),L=h._level,svg=h.querySelector('svg'),r=svg.getBoundingClientRect();return [r.left+(L.HX-48+c*32)/L.W*r.width,r.top+(L.BASE-rw*23-11)/L.H*r.height];},[col,row]);
 const c=await pos('L3',t,6);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(c[0],c[1]-60,{steps:8});await p.mouse.up();await p.waitForTimeout(300);}
console.log('L3 dealt',await st('L3'));
// L2: jars pour by hold: 9,3,8,6 → 6.5

await drag('L2',0,0,1,1500); console.log('L2 after hold 1.5s',await st('L2'));
await p.evaluate(()=>{const L=document.getElementById('L2')._level;const v=L.st.v;});
// finish level by API pours, then total, then share
await p.evaluate(()=>{const L=document.getElementById('L2')._level;for(let i=0;i<60;i++){const v=L.st.v,hi=v.indexOf(Math.max(...v)),lo=v.indexOf(Math.min(...v));if(Math.abs(v[hi]-v[lo])<1e-6)break;L.pour(hi,lo,0.25);}});
await p.waitForTimeout(1200);console.log('L2 level',await st('L2'));
for(const f of [0,1,2,3]) await drag('L2',f,0,'H',2200);
console.log('L2 total',await st('L2'));
await p.waitForTimeout(1200);for(const t of [0,1,2,3]) await drag('L2','H',0,t,1000);
await p.evaluate(()=>{const L=document.getElementById('L2')._level;for(let i=0;i<80;i++){const v=L.st.v;if(L.st.b<1e-6)break;const lo=v.indexOf(Math.min(...v));L.pour('H',lo,0.25);}for(let i=0;i<60;i++){const v=L.st.v,hi=v.indexOf(Math.max(...v)),lo=v.indexOf(Math.min(...v));if(Math.abs(v[hi]-v[lo])<1e-6)break;L.pour(hi,lo,0.25);}});
console.log('L2 share',await st('L2'));
await p.reload();await p.waitForTimeout(800);
console.log('reload',await p.evaluate(()=>['L1','L2','L3','L4','L5'].map(i=>i+':'+document.getElementById(i).className).join(' | ')));
console.log('ERR',errs);await b.close();})();
