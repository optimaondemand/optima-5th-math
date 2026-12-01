// 5.11.06 playthrough (from t15m): FOUR torn corners round a point + the hands-on protractor by real mouse drags in every job, boxes, selects,
// the other-side and turn-around messages, rows tick only when done, reload, prediction payback, hand targets.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-11-06.html');await p.waitForTimeout(1200);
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
const tear=async(id,order=[0,1,2,3])=>{await p.locator('#'+id).scrollIntoViewIfNeeded();
  for(const i of order){let s=await gt(id);const q=s.p[i],b=s.A[i]/2*Math.PI/180,gp=tloc(q,s.R[i]*0.55*Math.cos(b),-s.R[i]*0.55*Math.sin(b));
    await tDrag(id,gp[0],gp[1],gp[0]+s.P[0]-q.x+6,gp[1]+s.P[1]-q.y-5);s=await gt(id);const q2=s.p[i],kp=s.kn[i],hp=tloc(q2,kp[0],kp[1]),off=Math.atan2(-kp[1],kp[0])*180/Math.PI,R=Math.hypot(kp[0],kp[1]),t=(s.F+3+off)*Math.PI/180;
    await tDrag(id,hp[0],hp[1],q2.x+R*Math.cos(t),q2.y-R*Math.sin(t));}
  const s=await gt(id);console.log(' ',id,s.done?'DONE':'NOT DONE',JSON.stringify(s.p.map(x=>x.ok)),'|',s.fb.slice(0,60));};
await p.evaluate(()=>{const k='g5bd-5-11-06';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='a';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();await hand('j1 start');
await tear('r1');await hand('j1 after');await sel('#j1',['full turn']);await fill('#j1',['360']);await fill('#j1',['147','253','360']);
console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,260));
await p.locator('#j1').screenshot({path:'shots/o-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await hand('j2');await solve('p1');await solve('p2');await solve('p3');await fill('#j2',['76','118','93','284','166','73']);await fill('#j2',['360']);await sel('#j2',['acute']);
await p.fill('#crew-w','Atlas');
await p.locator('.bd-station[data-st="1"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j3');await tear('r2',[2,0,3,1]);await fill('#j3',['173','269','360']);await sel('#j3',['right']);await sel('#j3',['360°']);
await hand('j4');await tear('r3');await fill('#j4',['252','234','117']);await sel('#j4',['across from each other']);
await p.locator('#j4').screenshot({path:'shots/o-j4.png'});
await fill('#j5',['261','195','79']);await fill('#j5',['360']);await sel('#j5',['all three known corners']);
await p.locator('.bd-station[data-st="2"] .bd-nextst').click();await p.waitForTimeout(400);
await solve('p4');await solve('p5');await fill('#j6',['41','101','319','218','94']);await fill('#j6',['242','121']);await fill('#j6',['34']);
await sel('#j7',['cannot be cut']);await p.fill('#why06','4 x 90 is already 360.');await p.fill('#onepic','360.');
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(400);
await solve('p6');await solve('p7');
for(const [i,v] of [['#j8 .bd-ans >> nth=0','54'],['#j8 .bd-ans >> nth=1','113'],['#j8 .bd-ans >> nth=2','61'],['#j8 .bd-ans >> nth=3','42'],['#j8 .bd-ans >> nth=4','138']]){await p.fill(i,v);await p.press(i,'Enter');}
await p.fill('#prove','87+98+114+69=368, more than 360.');await p.waitForTimeout(300);
console.log('progress:',await p.locator('.bd-prog .n').textContent());
console.log('boxes not ok:',await p.evaluate(()=>[...document.querySelectorAll('.bd-ans')].filter(i=>!i.classList.contains('ok')).map(i=>i.id+':'+i.dataset.a)));
await p.reload();await p.waitForTimeout(1200);
console.log('after reload: tears',await p.evaluate(()=>[...document.querySelectorAll('.bd-tear')].filter(h=>h.classList.contains('done')).length),'prots',await p.evaluate(()=>[...document.querySelectorAll('.bd-prot')].filter(h=>h.classList.contains('done')).length),'| progress',await p.locator('.bd-prog .n').textContent());
console.log('ERR',errs);await b.close();})();
