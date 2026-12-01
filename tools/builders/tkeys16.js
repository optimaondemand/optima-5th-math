// 5.11.08 keyboard path: the drawing board (ruler, protractor, pencil) and the paper strips with keys only
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-11-08.html');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const st=()=>p.evaluate(()=>{const q=document.getElementById('d1')._draw;return {A:q.A,B:q.B,C:q.C,K:q.K,st:JSON.parse(JSON.stringify(q.st)),fb:document.querySelector('#d1 .bd-fb').textContent}});
const go=async(sel,get,tx,ty)=>{for(let i=0;i<300;i++){const t=await get();const dx=tx-t.x,dy=ty-t.y;if(Math.abs(dx)<.5&&Math.abs(dy)<.5)return true;const k=Math.abs(dx)>=Math.abs(dy)?(dx>0?'ArrowRight':'ArrowLeft'):(dy>0?'ArrowDown':'ArrowUp');await p.focus(sel);await p.keyboard.press(Math.max(Math.abs(dx),Math.abs(dy))>9?k:'Shift+'+k);}return false;};
const turn=async(sel,get,th)=>{for(let i=0;i<200;i++){const t=await get();const d=((th-t+540)%360)-180;if(Math.abs(d)<.3)return true;await p.focus(sel);await p.keyboard.press(d>0?'ArrowLeft':'ArrowRight');}return false;};
const R=()=>st().then(s=>s.st.r),Q=()=>st().then(s=>s.st.q),Pp=()=>st().then(s=>s.st.p);
let s=await st();
const rulerAt=async(v,th)=>{await go('#d1 .trbody',R,v[0],v[1]);await turn('#d1 .trhdl',()=>R().then(r=>r.th),th);};
const penOn=async(v)=>{await go('#d1 .dpen',Pp,v[0],v[1]);};
await rulerAt(s.A,0);await penOn(s.A);s=await st();console.log('pen on edge',!!s.st.on);
for(let i=0;i<63;i++){await p.focus('#d1 .dpen');await p.keyboard.press('ArrowRight');}await p.keyboard.press('Enter');s=await st();console.log('base by keys ph',s.st.ph,'|',s.fb.slice(0,50));
const markAt=async(v,a)=>{await go('#d1 .tqbody',Q,v[0],v[1]);await turn('#d1 .tqhdl',()=>Q().then(q=>q.th),0);s=await st();const RP=2.7*s.K;await go('#d1 .dpen',Pp,Math.round(v[0]+Math.cos(a*Math.PI/180)*RP),Math.round(v[1]-Math.sin(a*Math.PI/180)*RP));await p.focus('#d1 .dpen');await p.keyboard.press('Enter');s=await st();console.log(' mark ph',s.st.ph,'|',s.fb.slice(0,60));};
const side=async(v,th,n)=>{await rulerAt(v,th);await penOn(v);for(let i=0;i<n&&!(await st()).st.done;i++){const ph=(await st()).st.ph;await p.focus('#d1 .dpen');await p.keyboard.press('ArrowRight');if((await st()).st.ph!==ph)break;}s=await st();console.log(' side ph',s.st.ph,'|',s.fb.slice(0,60));};
await markAt(s.A,46);await side(s.A,46,40);await markAt(s.B,117);await side(s.B,117,40);
console.log('d1 done by keys',(await st()).st.done);
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(300);await p.evaluate(()=>{document.querySelectorAll('.bd-station').forEach(x=>x.hidden=x.dataset.st!=='2')});
for(let i=0;i<40;i++){await p.focus('#d3 .dstrip >> nth=0');await p.keyboard.press('ArrowDown');}for(let i=0;i<40;i++){await p.focus('#d3 .dstrip >> nth=1');await p.keyboard.press('ArrowDown');}
console.log('d3 by keys',await p.evaluate(()=>!!document.getElementById('d3')._draw.st.done));
console.log('ERR',errs);await b.close();})();
