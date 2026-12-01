// 5.11.03 playthrough: the triangle stone (ruler + set square) by real mouse drags in every job, boxes, selects,
// the wrong-way set square message, rows tick only when done, reload, prediction payback, hand targets.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-11-03.html');await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(250);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+(t.getAttribute('class')||'')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(250);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption(vals[i]);await p.waitForTimeout(250);};
const g=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._tri;return {V:q.V,W:q.W,H:q.H,K:q.K,r:q.st.r,q:q.st.q,sd:q.st.sd,cd:q.st.cd,done:!!q.st.done,next:q.next(),fb:h.querySelector('.bd-fb').textContent};},id);
const toScr=async(id,x,y)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const s=await g(id);return [bb.x+x/s.W*bb.width,bb.y+y/s.H*bb.height];};
const dragTo=async(id,fx,fy,tx,ty)=>{const a=await toScr(id,fx,fy),c=await toScr(id,tx,ty);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:4});await p.mouse.up();await p.waitForTimeout(60);};
const nrm=a=>((a%360)+360)%360,dir=(V,i,j)=>nrm(Math.atan2(V[i][1]-V[j][1],V[j][0]-V[i][0])*180/Math.PI);
const loc=(t,u,v)=>{const q=t.th*Math.PI/180;return [t.x+u*Math.cos(q)+v*Math.sin(q),t.y-u*Math.sin(q)+v*Math.cos(q)];};
const SIDE=[[0,1],[1,2],[2,0]];
const solve=async(id,opts={})=>{await p.locator('#'+id).scrollIntoViewIfNeeded();let s=await g(id);
  for(let guard=0;guard<12&&!s.done;guard++){const t=s.next;
    if(t.k==='s'){const j=SIDE[t.i][0],o=SIDE[t.i][1];
      if(!(Math.abs(s.r.x-s.V[j][0])<.5&&Math.abs(s.r.y-s.V[j][1])<.5)){const gp=loc(s.r,60,18);await dragTo(id,gp[0],gp[1],gp[0]+s.V[j][0]-s.r.x+6,gp[1]+s.V[j][1]-s.r.y-6);s=await g(id);}
      if(!s.sd[t.i]){const HU=2.2*s.K,HV=58,off=Math.atan2(-HV,HU)*180/Math.PI,d=dir(s.V,j,o)+3,hp=loc(s.r,HU,HV),a=(d+off)*Math.PI/180,R=Math.hypot(HU,HV);await dragTo(id,hp[0],hp[1],s.r.x+R*Math.cos(a),s.r.y-R*Math.sin(a));}
    } else {const j=t.i,SQ=3.4*s.K;
      if(!(Math.abs(s.q.x-s.V[j][0])<.5&&Math.abs(s.q.y-s.V[j][1])<.5)){const gp=loc(s.q,12,-60);await dragTo(id,gp[0],gp[1],gp[0]+s.V[j][0]-s.q.x+6,gp[1]+s.V[j][1]-s.q.y+6);s=await g(id);}
      const d1=dir(s.V,j,(j+1)%3),d2=dir(s.V,j,(j+2)%3),lo=nrm(d2-d1)<180?d1:d2,hi=lo===d1?d2:d1;
      const turn=async th=>{const hp=loc(s.q,SQ/2+26,-SQ/2-26),R=Math.hypot(SQ/2+26,SQ/2+26),a=(th+3+45)*Math.PI/180;await dragTo(id,hp[0],hp[1],s.q.x+R*Math.cos(a),s.q.y-R*Math.sin(a));s=await g(id);};
      if(opts.wrongWay&&guard===0){await turn(hi);console.log('  ',id,'wrong way ->',s.fb.slice(0,80));}
      await turn(lo);}
    s=await g(id);}
  console.log(' ',id,s.done?'DONE':'NOT DONE',JSON.stringify(s.sd),JSON.stringify(s.cd),'|',s.fb.slice(0,60));};
await p.evaluate(()=>{const k='g5bd-5-11-03';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='b';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();await hand('j1 start');
await solve('t1');await hand('j1 after');await fill('#j1',['6.4','6.4']);await sel('#j1',['isosceles']);await sel('#j1',['acute']);
console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,300));
await p.locator('#j1').screenshot({path:'shots/l-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await sel('#j2',['lengths of the sides']);await hand('j2 tri');await solve('t2',{wrongWay:true});await fill('#j2',['5.7','5.7','5.7']);await sel('#j2',['equilateral','acute']);await sel('#j2',['yes, it has at least two equal sides']);
await p.fill('#crew-w','Felix');
await p.locator('.bd-station[data-st="1"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j3');await solve('t3');await fill('#j3',['6.6','3.1','4.3']);await sel('#j3',['obtuse','scalene']);await sel('#j3',['right','scalene']);
await solve('t4');await sel('#j4',['a square corner','right']);await sel('#j4',['obtuse']);
await solve('t5');await sel('#j5',['right']);await sel('#j5',['still a right triangle']);
await p.locator('#j5').screenshot({path:'shots/l-j5.png'});
await p.locator('.bd-station[data-st="2"] .bd-nextst').click();await p.waitForTimeout(400);
await solve('t6');await fill('#j6',['7.2','7.5','2.1']);await sel('#j6',['right','scalene']);
await solve('t7');await fill('#j6',['6.7','5.8','6.1']);await sel('#j6',['acute','scalene']);
await solve('t8');await fill('#j6',['3.4','3.4']);await sel('#j6',['obtuse','isosceles']);
await p.locator('#j6').screenshot({path:'shots/l-j6.png'});
await sel('#j7',['cannot be cut']);await p.fill('#why03','Three equal corners cannot all be square.');
await p.fill('#onepic','Two names.');
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(400);
await solve('t9');await solve('t10');
for(const [i,v] of [['#j8 .bd-ans >> nth=0','5.9'],['#j8 .bd-ans >> nth=1','6.3'],['#j8 .bd-ans >> nth=2','6.3']]){await p.fill(i,v);await p.press(i,'Enter');}
const ss=p.locator('#j8 .bd-sel');for(const [i,v] of [[0,'acute'],[1,'isosceles'],[2,'right'],[3,'scalene']])await ss.nth(i).selectOption(v);
await p.fill('#prove','Lucia: at least two equal sides.');await p.waitForTimeout(300);
console.log('progress:',await p.locator('.bd-prog .n').textContent());
console.log('boxes not ok:',await p.evaluate(()=>[...document.querySelectorAll('.bd-ans')].filter(i=>!i.classList.contains('ok')).map(i=>i.id+':'+i.dataset.a)));
await p.reload();await p.waitForTimeout(1200);
console.log('after reload: tris done',await p.evaluate(()=>[...document.querySelectorAll('.bd-tri')].filter(h=>h.classList.contains('done')).length),'of',await p.locator('.bd-tri').count(),'| progress',await p.locator('.bd-prog .n').textContent());
console.log('ERR',errs);await b.close();})();
