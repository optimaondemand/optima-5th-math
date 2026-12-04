// Shared helpers for the lesson playthrough tests (Dec 2026). A new lesson's test (tKe.js) only lists its own moves.
//   const T=require('./tlib.js');(async()=>{const t=await T.open('5-14-04');  ...  await t.end();})();
// Width: node tKe.js 1200 | 390. Prints the same lines the hand-written tests did; ends with "ERR [...]".
const {chromium}=require('playwright');
exports.open=async(id)=>{
  const VW=+(process.argv[2]||1200);const b=await chromium.launch();const p=await b.newPage({viewport:{width:VW,height:30000}});
  await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
  const still=()=>p.evaluate(()=>{Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
  await p.goto('file://'+process.cwd()+'/preview-'+id+'.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);await still();
  const t={p,b,VW,errs,log:(...a)=>console.log(...a)};
  // the hand: which element each open step's bouncing hand points at
  t.hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const x=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(x?(x.tagName+'.'+[...(x.classList||[])].join('.')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
  t.fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
  t.sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
  t.write=async(id,txt)=>{await p.fill('#'+id,txt);await p.locator('#'+id).dispatchEvent('input');await p.waitForTimeout(300);};
  t.prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
  t.fb=id=>p.$eval('#'+id+' .bd-fb',e=>e.textContent);
  t.read=id=>p.$eval('#'+id+' .bd-rread',e=>e.textContent);
  t.cls=id=>p.$eval('#'+id,e=>e.className);
  // a real drag, in two halves, from a to c (page pixels)
  t.mv=async(a,c)=>{await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:6});await p.mouse.move(c[0],c[1],{steps:6});await p.mouse.up();await p.waitForTimeout(80);};
  // svg (viewBox) coordinates of a model -> page pixels
  t.S=(id,x,y)=>p.evaluate(([id,x,y])=>{const s=document.getElementById(id).querySelector('svg'),r=s.getBoundingClientRect(),vb=s.getAttribute('viewBox').split(' ').map(Number);return [r.left+x/vb[2]*r.width,r.top+y/vb[3]*r.height];},[id,x,y]);
  // .bd-rate: drag the peg from where it stands to knot k; returns the message
  t.peg=async(id,k)=>{const q=await p.evaluate(id=>{const r=document.getElementById(id)._rt;return {x:r.kx(r.st.at),YT:r.YT,YB:r.YB,kx:Array.from({length:r.MX+1},(_,i)=>r.kx(i))};},id);
    await t.mv(await t.S(id,q.x,(q.YT+q.YB)/2),await t.S(id,q.kx[k],(q.YT+q.YB)/2));return t.fb(id);};
  // .bd-rate data-fix: drag the fee block from its tray so its hook lands on knot k of the top rope, or 'b' = onto the bottom rope
  t.blk=async(id,k)=>{const q=await p.evaluate(id=>{const r=document.getElementById(id)._rt;return {t:r.tray(),BW:r.BW,YT:r.YT,YB:r.YB,kx:Array.from({length:r.MX+1},(_,i)=>r.kx(i))};},id);
    const to=typeof k==='number'?[q.kx[k]-10+q.BW/2+(k===0?12:0),q.YT+24]:[q.kx[3]-10+q.BW/2,q.YB+4];await t.mv(await t.S(id,q.t[0],q.t[1]),await t.S(id,to[0],to[1]));return t.fb(id);};
  // .bd-pct (5.15.01): drag along the floor from the first tile to tile k (k tiles laid); k = 0 drags back off the floor's top-left
  t.floor=async(id,k,from)=>{const q=await p.evaluate(([id,k,f])=>{const r=document.getElementById(id)._pc;return {a:r.tile(f||0),b:k>0?r.tile(k-1):[r.GX-8,r.GY+4]};},[id,k,from]);
    await t.mv(await t.S(id,q.a[0],q.a[1]),await t.S(id,q.b[0],q.b[1]));return t.fb(id);};
  // .bd-pct data-frames (5.15.02): drag block frame b from the tray onto the middle of the floor; returns the message
  t.frame=async(id,b)=>{const q=await p.evaluate(([id,b])=>{const r=document.getElementById(id)._pc;return {a:r.fr(b),c:r.tile(44)};},[id,b]);
    await t.mv(await t.S(id,q.a[0],q.a[1]),await t.S(id,q.c[0],q.c[1]));return t.fb(id);};
  // .bd-pct data-dec (5.15.03): drag the decimal point chip into gap g of the place board (0 before the ones … 3 after the hundredths)
  t.point=async(id,g)=>{const q=await p.evaluate(([id,g])=>{const r=document.getElementById(id)._pc;return {a:r.chip(),c:r.gap(g)};},[id,g]);
    await t.mv(await t.S(id,q.a[0],q.a[1]),await t.S(id,q.c[0],q.c[1]));return t.fb(id);};
  // .bd-beam (5.15.05): drag from the left end of the beam until the bracket covers p% (p = 0 drags back off the left end)
  t.beam=async(id,p)=>{const q=await p0(id,p);await t.mv(await t.S(id,q.a[0],q.a[1]),await t.S(id,q.b[0],q.b[1]));return t.fb(id);};
  const p0=(id,pc)=>p.evaluate(([id,pc])=>{const r=document.getElementById(id)._bm,y=r.BY+r.BH/2;return {a:[r.X0+3,y],b:[pc>0?r.x(pc)-3:r.X0-6,y]};},[id,pc]);
  // keyboard path: focus a selector, press keys
  t.keys=async(sel,keys)=>{await p.focus(sel);for(const k of keys)await p.keyboard.press(k);await p.waitForTimeout(200);};
  // windows: play to the end (tap hot spots, close close-ups, pick the 2nd hook option)
  t.window=async(w,steps=10)=>{await p.evaluate(w=>document.querySelector('#'+w+' .bd-play button').click(),w);
    for(let k=0;k<steps;k++){await p.waitForTimeout(300);await p.evaluate(w=>{const W=document.getElementById(w);W.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=W.querySelector('.bd-close .x');if(x)x.click();if(W.querySelector('.bd-choice')&&!W.querySelector('.bd-choice.picked'))[...W.querySelectorAll('.bd-choice')][1].click();const n=W.querySelector('.next');if(!n.disabled)n.click();},w);}};
  t.tab=async(name)=>{await p.evaluate(n=>document.querySelector('.bd-tab[data-tab='+n+']').click(),name);await p.waitForTimeout(500);};
  t.station=async(go)=>{await p.evaluate(g=>document.querySelector('.bd-nextst[data-go="'+g+'"]').click(),String(go));await p.waitForTimeout(400);};
  t.swyk=async(vals,selLabel,proveText)=>{await t.tab('swyk');for(let i=0;i<vals.length;i++){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(vals[i]));await x.press('Enter');}
    if(selLabel)await p.locator('#j8 .bd-sel').selectOption({label:selLabel});if(proveText)await t.write('prove',proveText);console.log('SWYK',await t.prog());};
  // the build site: tap every ghost; then the finale button if the lesson has one
  t.site=async()=>{console.log('site before',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent),'ghosts',await p.evaluate(()=>document.querySelectorAll('#bd-site .gblk').length));
    for(let k=0;k<8;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .gblk[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
    await p.waitForTimeout(800);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));};
  t.reload=async()=>{await p.reload();await p.waitForTimeout(1500);await still();};
  // the end: reload state, static readouts, sideways scroll, errors
  t.end=async(models,statics)=>{await t.reload();console.log('reload',await t.prog(),await p.evaluate(m=>m.map(i=>document.getElementById(i).className).join(' / '),models||[]));
    if(statics)console.log('static',await p.evaluate(s=>s.map(i=>document.querySelector('#'+i+' .bd-rread').textContent).join(' | '),statics));
    console.log('sw',await p.evaluate(()=>document.documentElement.scrollWidth));console.log('ERR',errs);await b.close();};
  return t;};
