// 5.11.08 playthrough: the drawing board (ruler, pencil, protractor), paper strips that do and do not close, the hands-on protractor
// and the triangle-stone ruler/set square, all by real mouse drags; boxes, selects, wrong-scale and wrong-length messages, reload, payback, hands.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-11-08.html');await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(250);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(250);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption(vals[i]);await p.waitForTimeout(250);};
const g=(id)=>p.evaluate(id=>{const h=document.getElementById(id),q=h._pp,T=q.ask();return {V:q.V,W:q.W,H:q.H,R:q.R,x:q.st.x,y:q.st.y,th:q.st.th,k:q.st.k,rays:q.rays,T:T,cls:h.className,fb:h.querySelector('.bd-fb').textContent};},id);
const toScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await g(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const dragTo=async(id,fx,fy,tx,ty)=>{const a=await toScr(id,fx,fy),c=await toScr(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
const nrm=a=>((a%360)+360)%360, dif=(a,b)=>{const d=nrm(a-b);return d>180?d-360:d;};
const tap=async(id,lt,outer)=>{const s=await g(id);const r=outer?s.R-32:s.R-58,a=(lt+s.th)*Math.PI/180,c=await toScr(id,s.x+r*Math.cos(a),s.y-r*Math.sin(a));await p.mouse.click(c[0],c[1]);await p.waitForTimeout(80);return g(id);};
const zero=(s)=>{const pr=[s.T.a,s.T.b];for(let j=0;j<2;j++){const i=pr[j],o=s.rays[pr[1-j]],tl=nrm(o-s.th);if(Math.abs(dif(s.rays[i],s.th))<.5&&tl<=180)return{outer:true,tl};if(Math.abs(dif(s.rays[i],s.th+180))<.5&&tl<=180)return{outer:false,tl};}return null;};
const solve=async(id,opts={})=>{await p.locator('#'+id).scrollIntoViewIfNeeded();let s=await g(id);
  if(!(s.x===s.V[0]&&s.y===s.V[1])){const q=s.th*Math.PI/180,gx=s.x-150*Math.sin(q),gy=s.y-150*Math.cos(q);await dragTo(id,gx,gy,gx+s.V[0]-s.x+7,gy+s.V[1]-s.y-6);s=await g(id);}
  for(let guard=0;guard<6&&!s.cls.includes('done');guard++){
    let z=zero(s);
    if(!z){if(opts.turnMsg){const t=await tap(id,60,true);console.log('  ',id,'k',s.k,'tap before turning ->',t.fb.slice(0,110));}
      const q=s.th*Math.PI/180,hr=s.R+30,hx=s.x-hr*Math.sin(q),hy=s.y-hr*Math.cos(q),t=(s.T.th0+3)*Math.PI/180;await dragTo(id,hx,hy,s.x-hr*Math.sin(t),s.y-hr*Math.cos(t));s=await g(id);z=zero(s);if(!z){console.log('!! not lined',id,s.th,s.T);break;}}
    if(opts.wrong&&s.k===opts.wrong-1){const w=await tap(id,z.tl,!z.outer);console.log('  ',id,'k',s.k,'other scale ->',w.fb.slice(0,120));}
    const k0=s.k;s=await tap(id,z.tl,z.outer);console.log('  ',id,'k',k0,'deg',s.cls.includes('done')?'(done)':'', '|',s.fb.slice(0,70));}
  console.log(' ',id,s.cls.includes('done')?'DONE':'NOT DONE');};

const gt=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._tear;return {P:q.P,W:q.W,H:q.H,A:q.A,R:q.R,p:JSON.parse(JSON.stringify(q.st.p)),F:q.st.F,G:q.st.G,done:!!q.st.done,kn:[...Array(q.n).keys()].map(i=>q.knob(i)),fb:h.querySelector('.bd-fb').textContent};},id);
const tScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await gt(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const tDrag=async(id,fx,fy,tx,ty)=>{const a=await tScr(id,fx,fy),c=await tScr(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
const tloc=(q,u,v)=>{const t=q.th*Math.PI/180;return [q.x+u*Math.cos(t)+v*Math.sin(t),q.y-u*Math.sin(t)+v*Math.cos(t)];};
const R_=Math.PI/180;
const gw=id=>p.evaluate(id=>{const q=document.getElementById(id)._draw;return {A:q.A,B:q.B,C:q.C,K:q.K,W:q.W,H:q.H,RP:q.RP,HU:q.HU,HV:q.HV,can:q.can,st:JSON.parse(JSON.stringify(q.st)),fb:document.querySelector('#'+id+' .bd-fb').textContent}},id);
const wScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const vb=await p.evaluate(id=>{const v=document.querySelector('#'+id+' svg').viewBox.baseVal;return {x:v.x,y:v.y,width:v.width,height:v.height}},id);return [bb.x+(x-vb.x)/vb.width*bb.width,bb.y+(y-vb.y)/vb.height*bb.height];};
const wDrag=async(id,pts)=>{await p.locator('#'+id).scrollIntoViewIfNeeded();let a=await wScr(id,...pts[0]);await p.mouse.move(a[0],a[1]);await p.mouse.down();for(let i=1;i<pts.length;i++){const c=await wScr(id,...pts[i]);await p.mouse.move(c[0],c[1],{steps:10});}await p.mouse.up();await p.waitForTimeout(80);};
const wRuler=async(id,v,th)=>{let s=await gw(id);await wDrag(id,[[s.st.r.x+30,s.st.r.y+18],[v[0]+30,v[1]+18]]);s=await gw(id);const Rr=Math.hypot(s.HU,s.HV),off=Math.atan2(-s.HV,s.HU),cur=s.st.r.th*R_+off,t=th*R_+off;
 await wDrag(id,[[s.st.r.x+Rr*Math.cos(cur),s.st.r.y-Rr*Math.sin(cur)],[s.st.r.x+Rr*Math.cos(t),s.st.r.y-Rr*Math.sin(t)]]);};
const wProt=async(id,v)=>{let s=await gw(id);await wDrag(id,[[s.st.q.x,s.st.q.y-40],[v[0],v[1]-40]]);};
const wMark=async(id,v,a)=>{let s=await gw(id);const tx=v[0]+Math.cos(a*R_)*s.RP,ty=v[1]-Math.sin(a*R_)*s.RP;await wDrag(id,[[s.st.p.x+40,s.st.p.y-48],[tx+40,ty-48]]);s=await gw(id);return s.fb;};
const wPen=async(id,v,th,t)=>{let s=await gw(id);const e=[v[0]+Math.cos(th*R_)*t,v[1]-Math.sin(th*R_)*t];await wDrag(id,[[s.st.p.x+40,s.st.p.y-48],[v[0]+40,v[1]-48],[e[0]+40,e[1]-48]]);s=await gw(id);return s.fb;};
const board=async(id,plan,opt={})=>{let s=await gw(id);const [b,a,c]=plan;
  await wRuler(id,s.A,0);if(opt.short){console.log('   short base ->',(await wPen(id,s.A,0,(b-0.4)*s.K)).slice(0,90));}
  console.log('   base ->',(await wPen(id,s.A,0,b*s.K)).slice(0,60));s=await gw(id);
  await wProt(id,s.A);if(opt.other)console.log('   other scale ->',(await wMark(id,s.A,180-a)).slice(0,100));
  await wMark(id,s.A,a);await wRuler(id,s.A,a);await wPen(id,s.A,a,Math.hypot(s.C[0]-s.A[0],s.C[1]-s.A[1])+40);
  await wProt(id,s.B);await wMark(id,s.B,180-c);await wRuler(id,s.B,180-c);await wPen(id,s.B,180-c,Math.hypot(s.C[0]-s.B[0],s.C[1]-s.B[1])+20);
  s=await gw(id);console.log(' ',id,s.st.done?'DONE':'NOT DONE ph '+s.st.ph,'|',s.fb.slice(0,70));};
const strips=async(id)=>{let s=await gw(id);const b=(s.B[0]-s.A[0])/s.K;let ta=0,tc=0;
  if(s.can){const tips=await p.evaluate(id=>{const d=document.getElementById(id)._draw;return d.tips()},id);const la=Math.hypot(tips[0][0]-s.A[0],tips[0][1]-s.A[1])/s.K,lc=Math.hypot(tips[1][0]-s.B[0],tips[1][1]-s.B[1])/s.K;
    ta=Math.acos((la*la+b*b-lc*lc)/(2*la*b))/R_;tc=Math.acos((lc*lc+b*b-la*la)/(2*lc*b))/R_;}
  const T=await p.evaluate(id=>document.getElementById(id)._draw.tips(),id);const LA=Math.hypot(T[0][0]-s.A[0],T[0][1]-s.A[1]),LC=Math.hypot(T[1][0]-s.B[0],T[1][1]-s.B[1]);
  await wDrag(id,[[T[0][0],T[0][1]],[s.A[0]+LA*Math.cos(ta*R_),s.A[1]-LA*Math.sin(ta*R_)]]);
  await wDrag(id,[[T[1][0],T[1][1]],[s.B[0]-LC*Math.cos(tc*R_),s.B[1]-LC*Math.sin(tc*R_)]]);
  s=await gw(id);console.log(' ',id,s.st.done?'DONE':'NOT DONE','|',s.fb.slice(0,90));};
const gtr=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._tri;return {V:q.V,W:q.W,H:q.H,K:q.K,r:q.st.r,q:q.st.q,done:!!q.st.done,fb:h.querySelector('.bd-fb').textContent};},id);
const tScr2=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await gtr(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const tDrag2=async(id,fx,fy,tx,ty)=>{await p.locator('#'+id).scrollIntoViewIfNeeded();const a=await tScr2(id,fx,fy),c=await tScr2(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
const nrm2=a=>((a%360)+360)%360,dirV=(V,i,j)=>nrm2(Math.atan2(V[i][1]-V[j][1],V[j][0]-V[i][0])*180/Math.PI);
const loc=(t,u,v)=>{const q=t.th*Math.PI/180;return [t.x+u*Math.cos(q)+v*Math.sin(q),t.y-u*Math.sin(q)+v*Math.cos(q)];};
const truler=async(id,j,o)=>{let s=await gtr(id);let gp=loc(s.r,60,18);await tDrag2(id,gp[0],gp[1],gp[0]+s.V[j][0]-s.r.x+6,gp[1]+s.V[j][1]-s.r.y-6);s=await gtr(id);
  const HU=2.2*s.K,HV=58,off=Math.atan2(-HV,HU)*180/Math.PI,d=dirV(s.V,j,o)+3,hp=loc(s.r,HU,HV),t=(d+off)*Math.PI/180,R=Math.hypot(HU,HV);await tDrag2(id,hp[0],hp[1],s.r.x+R*Math.cos(t),s.r.y-R*Math.sin(t));return gtr(id);};
const tsquare=async(id,j,th)=>{let s=await gtr(id);let gp=loc(s.q,12,-60);await tDrag2(id,gp[0],gp[1],gp[0]+s.V[j][0]-s.q.x+6,gp[1]+s.V[j][1]-s.q.y+6);s=await gtr(id);
  const SQ=3.4*s.K,hp=loc(s.q,SQ/2+26,-SQ/2-26),R=Math.hypot(SQ/2+26,SQ/2+26),t=(th+3+45)*Math.PI/180;await tDrag2(id,hp[0],hp[1],s.q.x+R*Math.cos(t),s.q.y-R*Math.sin(t));return gtr(id);};
await p.evaluate(()=>{const k='g5bd-5-11-08';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='b';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();await hand('j1 start');
await board('d1',[6.3,46,63],{short:true,other:true});await hand('j1 after');await p.locator('#j1').screenshot({path:'shots/q-j1.png'});
await fill('#j1',['134','71','180']);await sel('#j1',['acute']);
console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,260));
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await hand('j2');await board('d2',[5.7,34,62]);await fill('#j2',['146','84']);await sel('#j2',['acute']);await p.fill('#crew-w','Felix');
await p.locator('.bd-station[data-st="1"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j3');await solve('p1');await fill('#j3',['99','126','27']);await sel('#j3',['on the wrong ends']);await p.locator('#j3').screenshot({path:'shots/q-j3.png'});
await hand('j4');await strips('d3');await fill('#j4',['7.5']);await sel('#j4',['shorter than']);await hand('j4 b');await strips('d4');await fill('#j4',['8.3']);await sel('#j4',['longer than']);await p.locator('#j4').screenshot({path:'shots/q-j4.png'});
await hand('j5');{const s=await truler('t1',0,1);console.log('  t1',s.done?'DONE':'NOT DONE',s.fb.slice(0,80));}await fill('#j5',['6.9']);await sel('#j5',['too short']);await p.locator('#j5').screenshot({path:'shots/q-j5.png'});
await p.locator('.bd-station[data-st="2"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j6');await board('d5',[7.8,25,61]);await fill('#j6',['155','94']);await sel('#j6',['obtuse']);await p.locator('#j6').screenshot({path:'shots/q-j6.png'});
await hand('j7');{let s=await truler('t2',0,1);const V=s.V,a=dirV(V,1,2),c=dirV(V,1,0),l=nrm2(c-a)<180?a:c;s=await tsquare('t2',1,l);console.log('  t2',s.done?'DONE':'NOT DONE',s.fb.slice(0,80));}
await solve('p2');await fill('#j7',['5.3','49','41']);await sel('#j7',['matches the plan']);await p.fill('#why08','0 and ends.');await p.fill('#onepic','base, ends.');
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(400);
for(const [i,v] of [['#j8 .bd-ans >> nth=0','56'],['#j8 .bd-ans >> nth=1','5.2']]){await p.fill(i,v);await p.press(i,'Enter');}
const ss=p.locator('#j8 .bd-sel');await ss.nth(0).selectOption('obtuse');await ss.nth(1).selectOption('cannot close');
await p.fill('#prove','Base from 0, then 26 at A, 98 at B, sides meet.');await p.waitForTimeout(300);
console.log('progress:',await p.locator('.bd-prog .n').textContent());
console.log('boxes not ok:',await p.evaluate(()=>[...document.querySelectorAll('.bd-ans')].filter(i=>!i.classList.contains('ok')).map(i=>i.id+':'+i.dataset.a)));
console.log('sels not ok:',await p.evaluate(()=>[...document.querySelectorAll('.bd-sel')].filter(i=>!i.classList.contains('ok')).map(i=>i.dataset.a)));
console.log('steps',await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].map(g=>g.dataset.id+':'+g.classList.contains('all')+':'+[...g.querySelectorAll('.bd-step')].map(s=>s.className.replace('bd-step','')).join('|'))));
await p.reload();await p.waitForTimeout(1200);
console.log('after reload: draws',await p.evaluate(()=>[...document.querySelectorAll('.bd-draw')].filter(h=>h.classList.contains('done')).length),'tris',await p.evaluate(()=>[...document.querySelectorAll('.bd-tri')].filter(h=>h.classList.contains('done')).length),'prots',await p.evaluate(()=>[...document.querySelectorAll('.bd-prot')].filter(h=>h.classList.contains('done')).length),'| progress',await p.locator('.bd-prog .n').textContent());
console.log('ERR',errs);await b.close();})();
