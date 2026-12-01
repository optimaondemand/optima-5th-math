// 5.11.02 engine check (multi-ray): the hands-on protractor (data-place). Drag onto the corner (snap), turn by the handle (snap),
// read on the right scale; wrong scale, not placed, not lined up (Piero's 10), both placements, keyboard path, reload.
const {chromium}=require('playwright');const fs=require('fs');
const A='../../assets/builders/';
fs.writeFileSync('/tmp/tprot3.html','<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+fs.readFileSync(A+'bd.css','utf8')+'</style></head><body><div class="wrap">'+
 '<div class="bd-prot" id="q1" data-place data-rays="0,39,180" data-ask="0,1;1,2" data-name="the angle on the right|the angle on the left"></div>'+
 '<div class="bd-prot" id="q2" data-place data-rays="0,64,180,244" data-ask="0,1;1,2;2,3" data-turn="10" data-name="the top right angle|the top left angle|the angle across"></div>'+
 '<div class="bd-prot" id="q3" data-place data-rays="180,103,0" data-ask="0,1" data-zero="left"></div>'+
 '<div class="bd-prot" id="p1" data-place data-deg="34" data-zero="right"></div></div>'+
 "<script>window.BD_CFG={key:'tprot3',unit:11,day:1,jobs:['s1']};window.BD_INIT=[];</script><script>"+fs.readFileSync(A+'bd.js','utf8')+'</script></body></html>');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/tprot3.html');await p.waitForTimeout(400);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(400);
const g=(id)=>p.evaluate(id=>{const h=document.getElementById(id),q=h._pp;return {V:q.V,W:q.W,H:q.H,R:q.R,x:q.st.x,y:q.st.y,th:q.st.th,rays:q.rays,k:q.st.k,deg:q.ask().deg,cls:h.className,cue:(h.querySelector('.cue')||{}).getAttribute?h.querySelector('.cue').getAttribute('class'):null,fb:h.querySelector('.bd-fb').textContent};},id);
const toScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await g(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const dragTo=async(id,fx,fy,tx,ty)=>{await p.locator('#'+id).scrollIntoViewIfNeeded();const a=await toScr(id,fx,fy),c=await toScr(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
// grab the protractor on its body (local point at radius 160 straight up) and drop its centre near the corner
const grabPt=(s)=>{const q=s.th*Math.PI/180;return [s.x-160*Math.sin(q),s.y-160*Math.cos(q)];};
const place=async(id,miss)=>{const s=await g(id);const gp=grabPt(s);await dragTo(id,gp[0],gp[1],gp[0]+(s.V[0]-s.x)+miss,gp[1]+(s.V[1]-s.y)+miss);return g(id);};
const turnTo=async(id,th)=>{const s=await g(id);const q=s.th*Math.PI/180,hr=s.R+30;const hx=s.x-hr*Math.sin(q),hy=s.y-hr*Math.cos(q);const t=th*Math.PI/180;await dragTo(id,hx,hy,s.x-hr*Math.sin(t),s.y-hr*Math.cos(t));return g(id);};
const tapRead=async(id,lt,outer)=>{const s=await g(id);const r=outer?s.R-32:s.R-58;const a=(lt+s.th)*Math.PI/180;const c=await toScr(id,s.x+r*Math.cos(a),s.y-r*Math.sin(a));await p.mouse.click(c[0],c[1]);await p.waitForTimeout(60);return (await g(id));};

let s=await g('q1');console.log('q1 start H',s.H,'V',s.V,'k',s.k,'deg',s.deg,'cue',s.cue,'|',s.fb);
s=await place('q1',8);s=await turnTo('q1',2);console.log('q1 lined',s.cls.includes('lined'),'th',s.th);
s=await tapRead('q1',39,false);console.log('q1 inner 141 for the right angle:',s.fb.slice(0,140));
s=await tapRead('q1',39,true);console.log('q1 39 ->',s.k,s.deg,'|',s.fb);
await p.reload();await p.waitForTimeout(400);s=await g('q1');console.log('q1 reload mid: k',s.k,'deg',s.deg,'placed',s.cls.includes('placed'),'lined',s.cls.includes('lined'),'cue',s.cue);
s=await tapRead('q1',39,true);console.log('q1 outer 39 for the left angle:',s.fb.slice(0,120));
s=await tapRead('q1',39,false);console.log('q1 inner 141:',s.cls.includes('done'),'|',s.fb);
s=await g('q2');console.log('q2 start H',s.H,'rays',s.rays,'deg',s.deg);
s=await place('q2',-7);s=await turnTo('q2',s.rays[0]+3);s=await tapRead('q2',64,true);console.log('q2 a:',s.k,s.deg,s.fb.slice(0,60));
s=await tapRead('q2',64,false);console.log('q2 b:',s.k,s.deg,s.fb.slice(0,60));
s=await tapRead('q2',64,true);console.log('q2 across before turning:',s.fb.slice(0,140));
s=await turnTo('q2',s.rays[2]-3);console.log('q2 turned th',s.th,'lined',s.cls.includes('lined'));
s=await tapRead('q2',64,true);console.log('q2 across:',s.cls.includes('done'),'|',s.fb);
s=await g('q3');s=await place('q3',4);s=await turnTo('q3',3);console.log('q3 th',s.th,'lined',s.cls.includes('lined'),'deg',s.deg);s=await tapRead('q3',103,false);console.log('q3 inner 77:',s.cls.includes('done'),s.fb.slice(0,30));
s=await g('p1');s=await place('p1',5);s=await turnTo('p1',2);s=await tapRead('p1',34,true);console.log('old p1 still:',s.cls.includes('done'));
await p.reload();await p.waitForTimeout(400);for(const id of ['q1','q2','q3','p1']){const q=await g(id);console.log('reload',id,q.cls.includes('done'),q.fb.slice(0,40));}
await p.screenshot({path:'/tmp/tprot3.png',fullPage:true});
console.log('ERR',errs);await b.close();})();
