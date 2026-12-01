// 5.11.02 playthrough: the multi-ray protractor (lines and crossings) by real mouse drags in every job, boxes, selects,
// the other-side and turn-around messages, rows tick only when done, reload, prediction payback, hand targets.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-11-02.html');await p.waitForTimeout(1200);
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
await p.evaluate(()=>{const k='g5bd-5-11-02';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='a';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();await hand('j1 start');
await solve('p1',{wrong:1});await hand('j1 after');await fill('#j1',['39','141']);await fill('#j1',['180']);await sel('#j1',['straight angle']);
console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,300));
await p.locator('#j1').screenshot({path:'shots/k-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await hand('j2 sel');await sel('#j2',['180°']);await hand('j2 prot');await solve('p2',{turnMsg:true});await fill('#j2',['64','116','64']);await fill('#j2',['116']);await sel('#j2',['equal to it']);
await p.fill('#crew-w','Felix');await p.locator('#j2').screenshot({path:'shots/k-j2.png'});
await p.locator('.bd-station[data-st="1"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j3');await solve('p3');await fill('#j3',['151']);await sel('#j3',['straight line']);await sel('#j3',['180°','straight angle']);
await hand('j4');await solve('p4');await fill('#j4',['49','131']);await sel('#j4',['not equal']);await solve('p5');await fill('#j4',['90','90']);await sel('#j4',['works']);
await p.locator('#j4').screenshot({path:'shots/k-j4.png'});
await hand('j5');await solve('p6');await fill('#j5',['62','118']);await fill('#j5',['137']);await sel('#j5',['less than 90°']);
await p.locator('#j5').screenshot({path:'shots/k-j5.png'});
await p.locator('.bd-station[data-st="2"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j6');await solve('p7');await fill('#j6',['21','76']);await fill('#j6',['159','83']);await fill('#j6',['152']);await sel('#j6',['less than 90°']);
await p.locator('#j6').screenshot({path:'shots/k-j6.png'});
await fill('#j7',['143']);await sel('#j7',['wrong']);await p.fill('#why02','Each one makes 180 with the same angle between them.');
await p.fill('#onepic','Side by side make 180, across are equal.');
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(400);
await solve('p8');
for(const [i,v] of [['#j8 .bd-ans >> nth=0','17'],['#j8 .bd-ans >> nth=1','163'],['#j8 .bd-ans >> nth=2','128']]){await p.fill(i,v);await p.press(i,'Enter');}
await p.locator('#j8 .bd-sel').selectOption('less than 90°');await p.fill('#prove','71 + 107 = 178, not 180, so they cannot fill a straight line.');await p.waitForTimeout(300);
const prog=await p.locator('.bd-prog .n').textContent();console.log('progress:',prog);
const wrongBoxes=await p.evaluate(()=>[...document.querySelectorAll('.bd-ans')].filter(i=>!i.classList.contains('ok')).map(i=>i.id+':'+i.dataset.a));console.log('boxes not ok:',wrongBoxes);
await p.reload();await p.waitForTimeout(1200);
console.log('after reload: prots done',await p.evaluate(()=>[...document.querySelectorAll('.bd-prot')].filter(h=>h.classList.contains('done')).length),'of',await p.locator('.bd-prot').count(),'| progress',await p.locator('.bd-prog .n').textContent(),'| predict shown',await (async()=>{await p.locator('.bd-tab[data-tab=warmup]').click();await p.waitForTimeout(300);return p.locator('#bd-predict-back').isVisible();})());
console.log('ERR',errs);await b.close();})();
