// 5.11.03 engine check: the triangle stone (.bd-tri). Ruler: drag its 0 onto a corner (snap), turn it along a side (snap).
// Set square: drag its square corner onto a corner (snap), turn it along a side, inside the corner (snap); narrower / square / wider.
// Real mouse drags, wrong-way set square, tipped triangle, keyboard path, reload.
const {chromium}=require('playwright');const fs=require('fs');
const A='../../assets/builders/';
fs.writeFileSync('/tmp/ttri.html','<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+fs.readFileSync(A+'bd.css','utf8')+'</style></head><body><div class="wrap">'+
 '<div class="bd-tri" id="t1" data-sides="3.8,6.4,6.4" data-do="c2,s1,s2" data-name="the gable stone"></div>'+
 '<div class="bd-tri" id="t2" data-sides="3.6,8.5,7.7" data-do="c0,c1,c2" data-tilt="25" data-name="a tipped stone"></div>'+
 '<div class="bd-tri" id="t3" data-sides="4.6,4.6,8.1" data-do="s0,s1,s2,c0,c1,c2" data-name="a wide stone"></div></div>'+
 "<script>window.BD_CFG={key:'ttri',unit:11,day:3,jobs:['s1']};window.BD_INIT=[];</script><script>"+fs.readFileSync(A+'bd.js','utf8')+'</script></body></html>');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/ttri.html');await p.waitForTimeout(300);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(300);
const g=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._tri;return {V:q.V,W:q.W,H:q.H,K:q.K,L:q.L,ANG:q.ANG,r:q.st.r,q:q.st.q,sd:q.st.sd,cd:q.st.cd,done:!!q.st.done,cls:h.className,next:q.next(),cue:(h.querySelector('.cue')||{getAttribute:()=>null}).getAttribute('class'),fb:h.querySelector('.bd-fb').textContent};},id);
const toScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await g(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const dragTo=async(id,fx,fy,tx,ty)=>{await p.locator('#'+id).scrollIntoViewIfNeeded();const a=await toScr(id,fx,fy),c=await toScr(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
const nrm=a=>((a%360)+360)%360;
const dir=(V,i,j)=>nrm(Math.atan2(V[i][1]-V[j][1],V[j][0]-V[i][0])*180/Math.PI);
// grab points: ruler body at local (60,18); set square body at local (12,-60) (inside the frame, left leg strip)
const loc=(t,u,v)=>{const q=t.th*Math.PI/180;return [t.x+u*Math.cos(q)+v*Math.sin(q),t.y-u*Math.sin(q)+v*Math.cos(q)];};
const ruler=async(id,j,o,miss=6)=>{let s=await g(id);let gp=loc(s.r,60,18);await dragTo(id,gp[0],gp[1],gp[0]+s.V[j][0]-s.r.x+miss,gp[1]+s.V[j][1]-s.r.y-miss);s=await g(id);
  const HU=2.2*s.K,HV=58,off=Math.atan2(-HV,HU)*180/Math.PI,d=dir(s.V,j,o)+3,hp=loc(s.r,HU,HV),t=(d+off)*Math.PI/180,R=Math.hypot(HU,HV);await dragTo(id,hp[0],hp[1],s.r.x+R*Math.cos(t),s.r.y-R*Math.sin(t));return g(id);};
const square=async(id,j,th,miss=6)=>{let s=await g(id);let gp=loc(s.q,12,-60);await dragTo(id,gp[0],gp[1],gp[0]+s.V[j][0]-s.q.x+miss,gp[1]+s.V[j][1]-s.q.y+miss);s=await g(id);
  const SQ=3.4*s.K,hp=loc(s.q,SQ/2+26,-SQ/2-26),R=Math.hypot(SQ/2+26,SQ/2+26),t=(th+3+45)*Math.PI/180;await dragTo(id,hp[0],hp[1],s.q.x+R*Math.cos(t),s.q.y-R*Math.sin(t));return g(id);};
let s=await g('t1');console.log('t1 H',s.H,'ANG',s.ANG.map(a=>a.toFixed(1)),'next',s.next,'cue',s.cue,'|',s.fb);
// set square into the top corner (2): edges along side 2->0 and 2->1; lo = the ccw-first side
s=await square('t1',2,90);console.log('dbg after place',JSON.stringify(s.q),s.V[2],s.fb.slice(0,60));let V=s.V,d1=dir(V,2,0),d2=dir(V,2,1),lo=nrm(d2-d1)<180?d1:d2,hi=lo===d1?d2:d1;
s=await square('t1',2,hi);console.log('dbg lo hi',lo,hi,JSON.stringify(s.q));console.log('t1 square wrong way:',s.fb.slice(0,90),'cd',JSON.stringify(s.cd));
s=await square('t1',2,lo,0);console.log('t1 square in top corner:',JSON.stringify(s.cd),'|',s.fb.slice(0,120));
s=await ruler('t1',1,2);console.log('t1 ruler on side 1:',JSON.stringify(s.sd),'r',s.r,'|',s.fb.slice(0,100));
s=await ruler('t1',0,2);console.log('t1 ruler on side 2:',JSON.stringify(s.sd),s.done,'|',s.fb.slice(0,100));
s=await g('t2');V=s.V;console.log('t2 ANG',s.ANG.map(a=>a.toFixed(1)));
for(const j of [0,1,2]){const a=dir(V,j,(j+1)%3),c=dir(V,j,(j+2)%3),l=nrm(c-a)<180?a:c;s=await square('t2',j,l);console.log('  t2 corner',j,JSON.stringify(s.cd[j]),s.fb.slice(0,60));}
console.log('t2 done',s.done);
// t3 by keyboard only: ruler 0 onto corner 0, along side 0
s=await g('t3');await p.focus('#t3 .trbody');
for(let k=0;k<200&&!(Math.abs(s.r.x-s.V[0][0])<.5&&Math.abs(s.r.y-s.V[0][1])<.5);k++){const dx=s.V[0][0]-s.r.x,dy=s.V[0][1]-s.r.y;const key=Math.abs(dx)>Math.abs(dy)?(dx>0?'ArrowRight':'ArrowLeft'):(dy>0?'ArrowDown':'ArrowUp');await p.keyboard.press(Math.max(Math.abs(dx),Math.abs(dy))>12?key:'Shift+'+key);s=await g('t3');}
console.log('t3 keys: ruler on corner 0',Math.abs(s.r.x-s.V[0][0])<.5,'sd',JSON.stringify(s.sd),'|',s.fb.slice(0,80));
await p.screenshot({path:'/tmp/ttri.png',fullPage:true});
await p.reload();await p.waitForTimeout(300);for(const id of ['t1','t2','t3']){const q=await g(id);console.log('reload',id,q.done,JSON.stringify(q.sd),JSON.stringify(q.cd));}
console.log('ERR',errs);await b.close();})();
