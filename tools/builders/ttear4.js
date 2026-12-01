// 5.11.06 engine check: FOUR torn corners round a point (360). Based on ttear.js (5.11.04).
// 5.11.04 engine check: torn corners (.bd-tear). Real mouse drags: drag each corner's tip onto the point (snap), turn it by its knob
// edge to edge (snap within 6°); a corner that overlaps gets the no-fit message; fill from either end; keyboard path; reload.
const {chromium}=require('playwright');const fs=require('fs');
const A='../../assets/builders/';
fs.writeFileSync('/tmp/ttear4.html','<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+fs.readFileSync(A+'bd.css','utf8')+'</style></head><body><div class="wrap">'+
 '<div class="bd-tear" id="r1" data-angles="83,107,64,106" data-name="Piero\'s wall stone"></div>'+
 '<div class="bd-tear" id="r2" data-angles="63,117,63,117" data-labels data-name="the leaning brick"></div></div>'+
 "<script>window.BD_CFG={key:'ttear',unit:11,day:4,jobs:['s1']};window.BD_INIT=[];</script><script>"+fs.readFileSync(A+'bd.js','utf8')+'</script></body></html>');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/ttear4.html');await p.waitForTimeout(300);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(300);
const g=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._tear;return {P:q.P,W:q.W,H:q.H,A:q.A,R:q.R,p:JSON.parse(JSON.stringify(q.st.p)),F:q.st.F,G:q.st.G,done:!!q.st.done,kn:[...Array(q.n).keys()].map(i=>q.knob(i)),cue:(h.querySelector('.cue')||{getAttribute:()=>null}).getAttribute('class'),fb:h.querySelector('.bd-fb').textContent};},id);
const toScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await g(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const dragTo=async(id,fx,fy,tx,ty)=>{await p.locator('#'+id).scrollIntoViewIfNeeded();const a=await toScr(id,fx,fy),c=await toScr(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
const loc=(q,u,v)=>{const t=q.th*Math.PI/180;return [q.x+u*Math.cos(t)+v*Math.sin(t),q.y-u*Math.sin(t)+v*Math.cos(t)];};
const place=async(id,i)=>{let s=await g(id);const q=s.p[i],b=s.A[i]/2*Math.PI/180,gp=loc(q,s.R[i]*0.55*Math.cos(b),-s.R[i]*0.55*Math.sin(b));await dragTo(id,gp[0],gp[1],gp[0]+s.P[0]-q.x+7,gp[1]+s.P[1]-q.y-5);return g(id);};
const turn=async(id,i,th)=>{let s=await g(id);const q=s.p[i],kp=s.kn[i],hp=loc(q,kp[0],kp[1]),off=Math.atan2(-kp[1],kp[0])*180/Math.PI,R=Math.hypot(kp[0],kp[1]),t=(th+3+off)*Math.PI/180;await dragTo(id,hp[0],hp[1],q.x+R*Math.cos(t),q.y-R*Math.sin(t));return g(id);};
let s=await g('r1');console.log('r1 start cue',s.cue,'|',s.fb);
s=await place('r1',2);s=await turn('r1',2,50);console.log('C turned to 50 (no fit):',s.p[2].ok,'|',s.fb.slice(0,70));
s=await turn('r1',2,0);console.log('C along start line:',s.p[2].ok,'F',s.F,'|',s.fb.slice(0,60));
s=await place('r1',0);s=await turn('r1',0,s.F);console.log('A against C:',s.p[0].ok,'F',s.F,'|',s.fb.slice(0,40));
s=await place('r1',3);s=await turn('r1',3,s.G-s.A[3]);console.log('D from below the start line:',s.p[3].ok,'G',s.G);
s=await place('r1',1);s=await turn('r1',1,s.F);console.log('B closes the ring:',s.p[1].ok,'done',s.done,'|',s.fb);
s=await g('r2');await p.focus('#r2 .tcbody >> nth=1');
for(let k=0;k<200;k++){s=await g('r2');const q=s.p[1];if(Math.abs(q.x-s.P[0])<.5&&Math.abs(q.y-s.P[1])<.5)break;const dx=s.P[0]-q.x,dy=s.P[1]-q.y,key=Math.abs(dx)>Math.abs(dy)?(dx>0?'ArrowRight':'ArrowLeft'):(dy>0?'ArrowDown':'ArrowUp');await p.keyboard.press(Math.max(Math.abs(dx),Math.abs(dy))>12?key:'Shift+'+key);}
await p.focus('#r2 .tcknob >> nth=1');for(let k=0;k<200&&!(await g('r2')).p[1].ok;k++){await p.keyboard.press('ArrowRight');}
s=await g('r2');console.log('r2 keys corner 1 ok',s.p[1].ok,'th',s.p[1].th,'F',s.F,'G',s.G);
await p.screenshot({path:'/tmp/ttear4.png',fullPage:true});
await p.reload();await p.waitForTimeout(300);for(const id of ['r1','r2']){const q=await g(id);console.log('reload',id,q.done,JSON.stringify(q.p.map(x=>x.ok)));}
console.log('ERR',errs);await b.close();})();
