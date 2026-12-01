// 5.11.01 engine check: the hands-on protractor (data-place). Drag onto the corner (snap), turn by the handle (snap),
// read on the right scale; wrong scale, not placed, not lined up (Piero's 10), both placements, keyboard path, reload.
const {chromium}=require('playwright');const fs=require('fs');
const A='../../assets/builders/';
fs.writeFileSync('/tmp/tprot2.html','<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+fs.readFileSync(A+'bd.css','utf8')+'</style></head><body><div class="wrap">'+
 '<div class="bd-prot" id="p1" data-place data-deg="34" data-zero="right"></div>'+
 '<div class="bd-prot" id="p2" data-place data-deg="41" data-zero="left"></div>'+
 '<div class="bd-prot" id="p3" data-place data-deg="63" data-zero="right" data-off="10"></div>'+
 '<div class="bd-prot" id="p4" data-place data-deg="127" data-zero="right" data-turn="20"></div>'+
 '<div class="bd-prot" id="p5" data-place data-deg="87" data-zero="left" data-turn="-25"></div>'+
 '<div class="bd-prot" id="p0" data-deg="65" data-zero="right"></div></div>'+
 "<script>window.BD_CFG={key:'tprot2',unit:11,day:1,jobs:['s1']};window.BD_INIT=[];</script><script>"+fs.readFileSync(A+'bd.js','utf8')+'</script></body></html>');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/tprot2.html');await p.waitForTimeout(400);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(400);
const g=(id)=>p.evaluate(id=>{const h=document.getElementById(id),q=h._pp;return {V:q.V,W:q.W,H:q.H,R:q.R,x:q.st.x,y:q.st.y,th:q.st.th,rays:q.rays,cls:h.className,cue:(h.querySelector('.cue')||{}).getAttribute?h.querySelector('.cue').getAttribute('class'):null,fb:h.querySelector('.bd-fb').textContent};},id);
const toScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await g(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const dragTo=async(id,fx,fy,tx,ty)=>{await p.locator('#'+id).scrollIntoViewIfNeeded();const a=await toScr(id,fx,fy),c=await toScr(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
// grab the protractor on its body (local point at radius 160 straight up) and drop its centre near the corner
const grabPt=(s)=>{const q=s.th*Math.PI/180;return [s.x-160*Math.sin(q),s.y-160*Math.cos(q)];};
const place=async(id,miss)=>{const s=await g(id);const gp=grabPt(s);await dragTo(id,gp[0],gp[1],gp[0]+(s.V[0]-s.x)+miss,gp[1]+(s.V[1]-s.y)+miss);return g(id);};
const turnTo=async(id,th)=>{const s=await g(id);const q=s.th*Math.PI/180,hr=s.R+30;const hx=s.x-hr*Math.sin(q),hy=s.y-hr*Math.cos(q);const t=th*Math.PI/180;await dragTo(id,hx,hy,s.x-hr*Math.sin(t),s.y-hr*Math.cos(t));return g(id);};
const tapRead=async(id,lt,outer)=>{const s=await g(id);const r=outer?s.R-32:s.R-58;const a=(lt+s.th)*Math.PI/180;const c=await toScr(id,s.x+r*Math.cos(a),s.y-r*Math.sin(a));await p.mouse.click(c[0],c[1]);await p.waitForTimeout(60);return (await g(id));};
let s=await g('p1');console.log('p1 start: placed?',s.cls.includes('placed'),'th',s.th,'cue',s.cue,'|',s.fb);
s=await tapRead('p1',30,true);console.log('p1 tap before placing:',s.fb.slice(0,90));
s=await place('p1',9);console.log('p1 dropped 9,9 off -> snapped:',s.x===s.V[0]&&s.y===s.V[1],'cue',s.cue,'|',s.fb.slice(0,80));
s=await turnTo('p1',3);console.log('p1 turned near 0 -> th',s.th,'lined',s.cls.includes('lined'),'cue',s.cue);
s=await tapRead('p1',34,false);console.log('p1 inner on ray:',s.fb.slice(0,70));
s=await tapRead('p1',50,true);console.log('p1 off ray:',s.fb.slice(0,60));
s=await tapRead('p1',35,true);console.log('p1 outer on ray:',s.fb,'|',s.cls);
// p2 zero left: the natural placement puts inner 0 on the left ray
s=await place('p2',-6);s=await g('p2');console.log('p2 start th',s.th,'rays',s.rays);s=await turnTo('p2',-3);console.log('p2 th',s.th,'lined',s.cls.includes('lined'));
s=await tapRead('p2',139,true);console.log('p2 Marco outer 139:',s.fb.slice(0,80));s=await tapRead('p2',139,false);console.log('p2 inner 41:',s.fb.slice(0,30),s.cls.includes('done'));
// p3 Piero: starts on the corner with the ray on 10
s=await g('p3');console.log('p3 start placed',s.cls.includes('placed'),'lined',s.cls.includes('lined'),'cue',s.cue);
s=await tapRead('p3',73,true);console.log('p3 Piero 73:',s.fb);
s=await turnTo('p3',s.th+10.5);console.log('p3 turned th',s.th,'lined',s.cls.includes('lined'));s=await tapRead('p3',63,true);console.log('p3 63:',s.fb.slice(0,20),s.cls.includes('done'));
// p4 tilted 20, solved on the OTHER placement (inner 0 on the far ray)
s=await place('p4',0);s=await turnTo('p4',s.rays[1]-180+3);console.log('p4 alt placement th',s.th,'lined',s.cls.includes('lined'));
s=await tapRead('p4',127,false);console.log('p4 alt inner 127? (local',(s.rays[0]-s.th+360)%360,')',s.fb.slice(0,40));
s=await tapRead('p4',(s.rays[0]-s.th+360)%360,false);console.log('p4 read:',s.fb.slice(0,20),s.cls.includes('done'));
// p5 keyboard only
await p.focus('#p5 .ppbody');let s5=await g('p5');const dx=Math.round((s5.V[0]-s5.x)/8),dy=Math.round((s5.V[1]-s5.y)/8);
for(let i=0;i<Math.abs(dx);i++)await p.keyboard.press(dx>0?'ArrowRight':'ArrowLeft');for(let i=0;i<Math.abs(dy);i++)await p.keyboard.press(dy>0?'ArrowDown':'ArrowUp');
s5=await g('p5');console.log('p5 keys placed',s5.cls.includes('placed'),s5.x,s5.y,s5.V);
await p.focus('#p5 .pphdl');for(let i=0;i<14&&!(await g('p5')).cls.includes('lined');i++)await p.keyboard.press('ArrowLeft');for(let i=0;i<30&&!(await g('p5')).cls.includes('lined');i++)await p.keyboard.press('ArrowRight');
s5=await g('p5');console.log('p5 keys lined',s5.cls.includes('lined'),s5.th);
await p.focus('#p5 svg');const zr=s5.rays.findIndex(r=>Math.abs(((r-s5.th)%360+360)%360)<1||Math.abs(((r-s5.th-180)%360+360)%360)<1);const other=((s5.rays[1-zr]-s5.th)%360+360)%360;const outer=Math.abs(((s5.rays[zr]-s5.th)%360+360)%360)<1;
const want=Math.round(other);let kt=90;while(kt<want){await p.keyboard.press('ArrowLeft');kt++;}while(kt>want){await p.keyboard.press('ArrowRight');kt--;}if(!outer)await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');
s5=await g('p5');console.log('p5 keys read:',s5.fb.slice(0,20),s5.cls.includes('done'));
console.log('old mode p0 still works:',await p.evaluate(()=>!!document.querySelector('#p0 svg')&&!document.getElementById('p0')._pp));
await p.reload();await p.waitForTimeout(400);for(const id of ['p1','p2','p3','p4','p5']){const q=await g(id);console.log('reload',id,q.cls.includes('done'),q.fb.slice(0,12));}
console.log('ERR',errs);await b.close();})();
