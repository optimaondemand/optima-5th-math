// 5.11.01 playthrough: the hands-on protractor (drag onto the vertex, turn to 0, read) in every job, boxes, selects,
// wrong-scale / not-on-0 messages, rows tick only when done, reload, prediction payback, hand targets.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-11-01.html');await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(250);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')):'?')+(h.classList.contains('drag')?' [drag]':'')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(250);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption(vals[i]);await p.waitForTimeout(250);};
const g=(id)=>p.evaluate(id=>{const h=document.getElementById(id),q=h._pp;return {V:q.V,W:q.W,H:q.H,R:q.R,x:q.st.x,y:q.st.y,th:q.st.th,rays:q.rays,cls:h.className,fb:h.querySelector('.bd-fb').textContent};},id);
const toScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await g(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const dragTo=async(id,fx,fy,tx,ty)=>{const a=await toScr(id,fx,fy),c=await toScr(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
const nrm=a=>((a%360)+360)%360;
const solve=async(id,opts={})=>{await p.locator('#'+id).scrollIntoViewIfNeeded();let s=await g(id);
  if(opts.tapFirst){const r=opts.tapFirst.outer?s.R-32:s.R-58,a=(opts.tapFirst.t+s.th)*Math.PI/180,c=await toScr(id,s.x+r*Math.cos(a),s.y-r*Math.sin(a));await p.mouse.click(c[0],c[1]);await p.waitForTimeout(60);console.log('  ',id,'tap',opts.tapFirst.t,'->',(await g(id)).fb.slice(0,140));s=await g(id);}
  if(!(s.x===s.V[0]&&s.y===s.V[1])){const q=s.th*Math.PI/180,gx=s.x-150*Math.sin(q),gy=s.y-150*Math.cos(q);await dragTo(id,gx,gy,gx+s.V[0]-s.x+7,gy+s.V[1]-s.y-6);s=await g(id);}
  // the natural placement: zero right -> first ray on outer 0; zero left -> first ray on inner 0
  const zl=await p.evaluate(id=>document.getElementById(id).getAttribute('data-zero')==='left',id);const t0=zl?s.rays[0]-180:s.rays[0];
  {const q=s.th*Math.PI/180,hr=s.R+30,hx=s.x-hr*Math.sin(q),hy=s.y-hr*Math.cos(q),t=(t0+3)*Math.PI/180;await dragTo(id,hx,hy,s.x-hr*Math.sin(t),s.y-hr*Math.cos(t));s=await g(id);}
  const other=nrm(s.rays[1]-s.th),outer=!zl;
  if(opts.wrong){const r=outer?s.R-58:s.R-32,a=(other+s.th)*Math.PI/180,c=await toScr(id,s.x+r*Math.cos(a),s.y-r*Math.sin(a));await p.mouse.click(c[0],c[1]);await p.waitForTimeout(60);console.log('  ',id,'wrong scale ->',(await g(id)).fb.slice(0,90));}
  const r=outer?s.R-32:s.R-58,a=(other+s.th)*Math.PI/180,c=await toScr(id,s.x+r*Math.cos(a),s.y-r*Math.sin(a));await p.mouse.click(c[0],c[1]);await p.waitForTimeout(150);
  s=await g(id);console.log(' ',id,s.cls.includes('done')?'DONE':'NOT DONE','|',s.fb.slice(0,60));};
const row=async()=>p.evaluate(()=>[...document.querySelectorAll('.bd-jobs li, .bd-jobrow, [data-job]')].filter(e=>e.classList.contains('done')).length);
await p.evaluate(()=>{const k='g5bd-5-11-01';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='b';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();await hand('j1 start');
await solve('p1',{tapFirst:{t:40,outer:true},wrong:true});await hand('j1 after');await fill('#j1',['34']);await sel('#j1',['acute']);
console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,260));
await p.locator('#j1').screenshot({path:'shots/j-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await hand('j2 sel');await sel('#j2',['inner scale']);await hand('j2 prot');await solve('p2');await fill('#j2',['66']);await sel('#j2',['less than 90°','acute']);
await p.fill('#crew-w','Hazel');await p.locator('#j2').screenshot({path:'shots/j-j2.png'});
await p.locator('.bd-station[data-st="1"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j3');await solve('p3',{wrong:true});await fill('#j3',['41']);await sel('#j3',['acute']);await solve('p4');await fill('#j3',['22']);await solve('p5');await fill('#j3',['149']);
await hand('j4');await solve('p6');await fill('#j4',['56']);await solve('p7');await fill('#j4',['69']);await sel('#j4',['stone B']);await sel('#j4',['acute','86°']);
await p.locator('#j4').screenshot({path:'shots/j-j4.png'});
await hand('j5');await solve('p8',{tapFirst:{t:73,outer:true}});await fill('#j5',['63']);await solve('p9',{tapFirst:{t:180-42,outer:false}});await fill('#j5',['27']);await fill('#j5',['91']);await sel('#j5',['obtuse']);
await p.locator('#j5').screenshot({path:'shots/j-j5.png'});
await p.locator('.bd-station[data-st="2"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j6');await sel('#j6',['more than 90°']);await solve('p10');await fill('#j6',['127']);await solve('p11');await fill('#j6',['87']);await sel('#j6',['acute']);await solve('p12');await fill('#j6',['14']);await fill('#j6',['180']);await sel('#j6',['straight']);
await sel('#j7',['144°','obtuse']);await p.fill('#why01','The scale has to start at the ray on 0, or you count the wrong side.');
await p.fill('#onepic','A square corner is 90.');
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(400);
await solve('p13');await solve('p14');
for(const [i,v] of [['#j8 .bd-ans >> nth=0','121'],['#j8 .bd-ans >> nth=1','16']]){await p.fill(i,v);await p.press(i,'Enter');}
await p.locator('#j8 .bd-sel').selectOption('obtuse');await p.fill('#prove','154 is on the outer scale; the inner 0 is on the ray, so the angle is 26.');await p.waitForTimeout(300);
const prog=await p.locator('.bd-prog .n').textContent();console.log('progress:',prog);
const wrongBoxes=await p.evaluate(()=>[...document.querySelectorAll('.bd-ans')].filter(i=>!i.classList.contains('ok')).map(i=>i.id+':'+i.dataset.a));console.log('boxes not ok:',wrongBoxes);
await p.reload();await p.waitForTimeout(1200);
console.log('after reload: prots done',await p.evaluate(()=>[...document.querySelectorAll('.bd-prot')].filter(h=>h.classList.contains('done')).length),'of',await p.locator('.bd-prot').count(),'| progress',await p.locator('.bd-prog .n').textContent(),'| predict shown',await (async()=>{await p.locator('.bd-tab[data-tab=warmup]').click();await p.waitForTimeout(300);return p.locator('#bd-predict-back').isVisible();})());
console.log('ERR',errs);await b.close();})();
