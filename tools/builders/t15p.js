// 5.11.07 playthrough (from t15o): draw the diagonal (ruler + pencil), two diagonals, the five-sided stone, the kite fold,
// the hands-on protractor, all by real mouse drags; boxes, selects, wrong-way messages, rows tick only when done, reload, prediction payback, hand targets.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-11-07.html');await p.waitForTimeout(1200);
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
const gd=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._diag;return {V:q.V,W:q.W,H:q.H,r:q.st.r,pp:q.st.p,HU:q.HU,HV:q.HV,dr:q.st.dr.slice(),done:!!q.st.done,want:q.want(),fb:h.querySelector('.bd-fb').textContent};},id);
const dScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await gd(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const dDrag=async(id,pts)=>{const a=await dScr(id,pts[0][0],pts[0][1]);await p.mouse.move(a[0],a[1]);await p.mouse.down();for(let i=1;i<pts.length;i++){const c=await dScr(id,pts[i][0],pts[i][1]);await p.mouse.move(c[0],c[1],{steps:8});}await p.mouse.up();await p.waitForTimeout(60);};
const dirP=(V,i,j)=>((Math.atan2(V[i][1]-V[j][1],V[j][0]-V[i][0])*180/Math.PI)+360)%360;
const diag=async(id,opts={})=>{await p.locator('#'+id).scrollIntoViewIfNeeded();
  for(let guard=0;guard<4;guard++){let s=await gd(id);if(s.done)break;const [a,o]=opts.rev?[s.want[1],s.want[0]]:s.want;
    if(opts.early&&guard===0){const v=s.V[a];await dDrag(id,[[s.pp.x+40,s.pp.y-48],[v[0]+40,v[1]-48]]);console.log('   pencil first ->',(await gd(id)).fb.slice(0,90));s=await gd(id);await dDrag(id,[[s.pp.x+40,s.pp.y-48],[560,s.H-60]]);s=await gd(id);}
    await dDrag(id,[[s.r.x+30,s.r.y+18],[s.V[a][0]+30,s.V[a][1]+18]]);s=await gd(id);
    if(opts.side&&guard===0){const R=Math.hypot(s.HU,s.HV),off=Math.atan2(-s.HV,s.HU),th=dirP(s.V,a,(a+1)%s.V.length)*Math.PI/180+off;await dDrag(id,[[s.r.x+s.HU,s.r.y+s.HV],[s.r.x+R*Math.cos(th),s.r.y-R*Math.sin(th)]]);console.log('   along a side ->',(await gd(id)).fb.slice(0,90));s=await gd(id);}
    const R=Math.hypot(s.HU,s.HV),off=Math.atan2(-s.HV,s.HU),cur=s.r.th*Math.PI/180+off,th=dirP(s.V,a,o)*Math.PI/180+off;
    const hx=s.r.x+R*Math.cos(cur),hy=s.r.y-R*Math.sin(cur);await dDrag(id,[[hx,hy],[s.r.x+R*Math.cos(th),s.r.y-R*Math.sin(th)]]);s=await gd(id);
    const A=s.V[a],O=s.V[o];await dDrag(id,[[s.pp.x+40,s.pp.y-48],[A[0]+40,A[1]-48],[(A[0]+O[0])/2+40,(A[1]+O[1])/2-48],[O[0]+40,O[1]-48]]);
    s=await gd(id);console.log('  ',id,'drawn',JSON.stringify(s.dr),'|',s.fb.slice(0,80));}
  const s=await gd(id);console.log(' ',id,s.done?'DONE':'NOT DONE');};
const kite=async(id)=>{await p.locator('#'+id).scrollIntoViewIfNeeded();
  for(let guard=0;guard<3;guard++){const k=await p.evaluate(id=>{const q=document.getElementById(id)._kite;return {T:q.T,R:q.R,L:q.L,B:q.B,cy:q.cy,W:q.W,H:q.H,f:q.cur(),done:!!q.st.done}},id);if(k.done)break;
    const bb=await p.locator('#'+id+' svg').boundingBox(),sc=(x,y)=>[bb.x+x/k.W*bb.width,bb.y+y/k.H*bb.height];
    const a=k.f==='h'?sc(k.T[0],k.T[1]+4):sc(k.R[0]-4,k.R[1]),c=k.f==='h'?sc(k.T[0],k.cy+(k.cy-k.T[1])+30):sc(k.L[0]-40,k.R[1]);
    await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(c[0],c[1],{steps:14});await p.mouse.up();await p.waitForTimeout(200);
    console.log('  ',id,'fold',k.f,'->',(await p.locator('#'+id+' .bd-fb').textContent()).slice(0,100));
    await p.locator('#'+id).screenshot({path:'shots/p-'+id+'-'+k.f+'.png'});await p.waitForTimeout(2600);}
  console.log(' ',id,await p.evaluate(id=>document.getElementById(id)._kite.st.done?'DONE':'NOT DONE',id));};
await p.evaluate(()=>{const k='g5bd-5-11-07';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='b';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();await hand('j1 start');
await diag('g1',{early:true,side:true});await hand('j1 after');await p.locator('#j1').screenshot({path:'shots/p-j1.png'});
await fill('#j1',['180','180','57']);await sel('#j1',['two triangles']);await fill('#j1',['360','195','264','360']);
console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,300));
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await hand('j2');await diag('g2',{rev:true});await p.locator('#j2').screenshot({path:'shots/p-j2.png'});await fill('#j2',['117','83']);await fill('#j2',['253','177','83']);await sel('#j2',['the same corner']);
await p.fill('#crew-w','Hazel');
await p.locator('.bd-station[data-st="1"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j3');await solve('p1');await fill('#j3',['118','139','360','206']);await sel('#j3',['short of 360']);await sel('#j3',['along a side that joins the parallel sides']);
await p.locator('#j3').screenshot({path:'shots/p-j3.png'});
await hand('j4');await kite('k1');await hand('j4 after');await sel('#j4',['the two side corners']);await fill('#j4',['129','314','46']);
await p.locator('#j4').screenshot({path:'shots/p-j4.png'});
await hand('j5');await diag('g3');await p.locator('#j5').screenshot({path:'shots/p-j5.png'});await fill('#j5',['720','360','360','360']);await sel('#j5',['wrong']);
await p.locator('.bd-station[data-st="2"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j6');await solve('p2');await fill('#j6',['79','101','131','360']);await hand('j6 kite');await kite('k2');await fill('#j6',['276','252','126']);
await p.locator('#j6').screenshot({path:'shots/p-j6.png'});
await hand('j7');await diag('g4');await p.locator('#j7').screenshot({path:'shots/p-j7.png'});await fill('#j7',['3','2']);await p.fill('#why07','One line corner to corner, two triangles.');await p.fill('#onepic','360.');
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(400);
for(const [i,v] of [['#j8 .bd-ans >> nth=0','114'],['#j8 .bd-ans >> nth=1','103'],['#j8 .bd-ans >> nth=2','90']]){await p.fill(i,v);await p.press(i,'Enter');}
await p.fill('#prove','Two triangles, 180 each.');await p.waitForTimeout(300);
console.log('progress:',await p.locator('.bd-prog .n').textContent());
console.log('boxes not ok:',await p.evaluate(()=>[...document.querySelectorAll('.bd-ans')].filter(i=>!i.classList.contains('ok')).map(i=>i.id+':'+i.dataset.a)));
console.log('sels not ok:',await p.evaluate(()=>[...document.querySelectorAll('.bd-sel')].filter(i=>!i.classList.contains('ok')).map(i=>i.dataset.a)));
await p.reload();await p.waitForTimeout(1200);
console.log('after reload: diags',await p.evaluate(()=>[...document.querySelectorAll('.bd-diag')].filter(h=>h.classList.contains('done')).length),'kites',await p.evaluate(()=>[...document.querySelectorAll('.bd-kite')].filter(h=>h.classList.contains('done')).length),'prots',await p.evaluate(()=>[...document.querySelectorAll('.bd-prot')].filter(h=>h.classList.contains('done')).length),'| progress',await p.locator('.bd-prog .n').textContent());
console.log('ERR',errs);await b.close();})();
