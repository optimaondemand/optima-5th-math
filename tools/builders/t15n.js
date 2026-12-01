// 5.11.05 playthrough: the four-sided stone (ruler, set square, set square sliding along the ruler) and the family sort,
// all by real mouse drags; boxes, selects, wrong-box messages, rows tick only when done, reload, prediction payback, hand targets.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-11-05.html');await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(250);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+(t.getAttribute('class')||'')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(250);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption(vals[i]);await p.waitForTimeout(250);};
const g=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._quad;return {V:q.V,W:q.W,H:q.H,K:q.K,r:q.st.r,q:q.st.q,sd:q.st.sd,cd:q.st.cd,pd:q.st.pd,rail:q.st.rail,done:!!q.st.done,next:q.next(),fb:h.querySelector('.bd-fb').textContent,rg:[0,1].map(k=>q.railGeo(k))};},id);
const toScr=async(id,x,y,W,H)=>{const bb=await p.locator('#'+id+' svg').boundingBox();return [bb.x+x/W*bb.width,bb.y+y/H*bb.height];};
const dragTo=async(id,fx,fy,tx,ty,W,H)=>{const a=await toScr(id,fx,fy,W,H),c=await toScr(id,tx,ty,W,H);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:6});await p.mouse.move(c[0],c[1],{steps:6});await p.mouse.up();await p.waitForTimeout(60);};
const nrm=a=>((a%360)+360)%360,dir=(V,i,j)=>nrm(Math.atan2(V[i][1]-V[j][1],V[j][0]-V[i][0])*180/Math.PI);
const loc=(t,u,v)=>{const q=t.th*Math.PI/180;return [t.x+u*Math.cos(q)+v*Math.sin(q),t.y-u*Math.sin(q)+v*Math.cos(q)];};
const SIDE=[[0,1],[1,2],[2,3],[3,0]];
const solve=async(id,opts={})=>{await p.locator('#'+id).scrollIntoViewIfNeeded();let s=await g(id);const D=(a,b,c,d)=>dragTo(id,a,b,c,d,s.W,s.H);
  const sqTo=async j=>{if(!(Math.abs(s.q.x-s.V[j][0])<.5&&Math.abs(s.q.y-s.V[j][1])<.5)){const gp=loc(s.q,12,-60);await D(gp[0],gp[1],gp[0]+s.V[j][0]-s.q.x+6,gp[1]+s.V[j][1]-s.q.y+6);s=await g(id);}};
  const turnQ=async th=>{const SQ=3.4*s.K,hp=loc(s.q,SQ/2+26,-SQ/2-26),R=Math.hypot(SQ/2+26,SQ/2+26),a=(th+3+45)*Math.PI/180;await D(hp[0],hp[1],s.q.x+R*Math.cos(a),s.q.y-R*Math.sin(a));s=await g(id);};
  for(let guard=0;guard<20&&!s.done;guard++){const t=s.next;
    if(t.k==='s'){const j=SIDE[t.i][0],o=SIDE[t.i][1];
      if(!(Math.abs(s.r.x-s.V[j][0])<.5&&Math.abs(s.r.y-s.V[j][1])<.5)){const gp=loc(s.r,60,18);await D(gp[0],gp[1],gp[0]+s.V[j][0]-s.r.x+6,gp[1]+s.V[j][1]-s.r.y-6);s=await g(id);}
      if(!s.sd[t.i]){const HU=2.2*s.K,HV=58,off=Math.atan2(-HV,HU)*180/Math.PI,d=dir(s.V,j,o)+3,hp=loc(s.r,HU,HV),a=(d+off)*Math.PI/180,R=Math.hypot(HU,HV);await D(hp[0],hp[1],s.r.x+R*Math.cos(a),s.r.y-R*Math.sin(a));}
    } else if(t.k==='c'){const j=t.i;await sqTo(j);
      const d1=dir(s.V,j,(j+1)%4),d2=dir(s.V,j,(j+3)%4),lo=nrm(d2-d1)<180?d1:d2,hi=lo===d1?d2:d1;
      if(opts.wrongWay&&guard===0){await turnQ(hi);console.log('  ',id,'wrong way ->',s.fb.slice(0,80));}
      await turnQ(lo);
    } else {const k=t.i;
      if(s.rail!==k){await sqTo(k);if(!(Math.abs(nrm(s.q.th-dir(s.V,k,k+1)))<.5||Math.abs(nrm(s.q.th-dir(s.V,k,k+1))-360)<.5))await turnQ(dir(s.V,k,k+1));
        const rg=s.rg[k],gp=loc(s.r,RLm=250,18),tx=rg.C[0]+rg.n[0]*70-Math.cos(rg.d*Math.PI/180)*40,ty=rg.C[1]+rg.n[1]*70+Math.sin(rg.d*Math.PI/180)*40;
        await D(gp[0],gp[1],tx,ty);s=await g(id);if(opts.say)console.log('   rail',k,s.rail,'|',s.fb.slice(0,70));}
      const rg=s.rg[k],gp=loc(s.q,12,-60);await D(gp[0],gp[1],gp[0]+rg.n[0]*(rg.far+20),gp[1]+rg.n[1]*(rg.far+20));s=await g(id);
      if(opts.say)console.log('   slide',k,s.pd[k],'|',s.fb.slice(0,90));}
    s=await g(id);}
  console.log(' ',id,s.done?'DONE':'NOT DONE',JSON.stringify(s.sd),JSON.stringify(s.cd),JSON.stringify(s.pd),'|',s.fb.slice(0,60));};
const so=id=>p.evaluate(id=>{const h=document.getElementById(id),q=h._sort;return {W:q.W,H:q.H,at:q.st.at,done:!!q.st.done,cards:q.cards,fb:h.querySelector('.bd-fb').textContent,home:q.cards.map((c,i)=>q.home(i)),C:{Q:q.center('Q'),T:q.center('T'),P:q.center('P'),R:q.center('R'),H:q.center('H'),S:q.center('S')}};},id);
const HOME={q:'Q',tr:'T',pg:'P',re:'R',rh:'H',sq:'S'};
const sort=async(id,wrong={})=>{await p.locator('#'+id).scrollIntoViewIfNeeded();let s=await so(id);
  for(let i=0;i<s.cards.length;i++){const h=s.home[i];
    if(wrong[i]){for(const w of wrong[i]){await dragTo(id,h[0],h[1],s.C[w][0],s.C[w][1],s.W,s.H);s=await so(id);console.log('   ',id,s.cards[i].n,'->',w,':',s.fb.slice(0,120));}}
    const k=HOME[s.cards[i].t];await dragTo(id,h[0],h[1],s.C[k][0],s.C[k][1],s.W,s.H);s=await so(id);}
  console.log(' ',id,s.done?'DONE':'NOT DONE',JSON.stringify(s.at),'|',s.fb.slice(0,100));};
await p.evaluate(()=>{const k='g5bd-5-11-05';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='b';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();await hand('j1 start');
await solve('q1');await hand('j1 after');await fill('#j1',['3.7']);await sel('#j1',['a square corner','square']);
await hand('j1 sort');await sort('o1',{0:['R','H']});await p.waitForTimeout(400);
console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,260));
await p.locator('#j1').screenshot({path:'shots/m-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await hand('j2');await solve('q2',{say:true});await hand('j2 after');await fill('#j2',['5.8','2.6']);await sel('#j2',['1 pair','trapezoid']);await sort('o2',{0:['P']});
await p.locator('#j2').screenshot({path:'shots/m-j2.png'});
await p.fill('#crew-w','Felix');
await p.locator('.bd-station[data-st="1"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j3');await solve('q3',{wrongWay:true});await fill('#j3',['3.3']);await sel('#j3',['4 square corners','is a rectangle']);await sort('o3');
await solve('q4',{say:true});await fill('#j4',['2']);await sel('#j4',['is a trapezoid']);await sort('o4',{0:['T']});
await solve('q5');await fill('#j5',['3.4']);await sel('#j5',['narrower than square','is a rhombus']);await sort('o5',{0:['S']});
await p.locator('#j5').screenshot({path:'shots/m-j5.png'});
await p.locator('.bd-station[data-st="2"] .bd-nextst').click();await p.waitForTimeout(400);
await hand('j6');await sort('o6',{2:['P'],1:['P']});await sel('#j6',['quadrilateral','window pane']);
await p.locator('#j6').screenshot({path:'shots/m-j6.png'});
await sel('#j7',['always','sometimes','sometimes','never']);await p.fill('#why05','Four equal sides.');
await p.fill('#onepic','Many names.');
await p.locator('.bd-tab[data-tab=swyk]').click();await p.waitForTimeout(400);
await solve('q6');await sort('o7');
for(const [i,v] of [['#j8 .bd-ans >> nth=0','5.1'],['#j8 .bd-ans >> nth=1','2.7']]){await p.fill(i,v);await p.press(i,'Enter');}
await p.locator('#j8 .bd-sel').first().selectOption('rectangle');
await p.fill('#prove','Yes it is a square.');await p.waitForTimeout(300);
console.log('progress:',await p.locator('.bd-prog .n').textContent());
console.log('boxes not ok:',await p.evaluate(()=>[...document.querySelectorAll('.bd-ans')].filter(i=>!i.classList.contains('ok')).map(i=>i.id+':'+i.dataset.a)));
await p.reload();await p.waitForTimeout(1200);
console.log('after reload: quads done',await p.evaluate(()=>[...document.querySelectorAll('.bd-quad')].filter(h=>h.classList.contains('done')).length),'of',await p.locator('.bd-quad').count(),'sorts done',await p.evaluate(()=>[...document.querySelectorAll('.bd-sort')].filter(h=>h.classList.contains('done')).length),'of',await p.locator('.bd-sort').count(),'| progress',await p.locator('.bd-prog .n').textContent());
console.log('ERR',errs);await b.close();})();
