// 5.12.05 playthrough: windows, every job in order with real drags (pins, string, snap, read, Bianca's fix), boxes, selects, writing, payback, hands, 7 of 7, site, unveil, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:30000}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-12-05.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
await p.evaluate(()=>{Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
const S=(id,gx,gy,dx=0,dy=0)=>p.evaluate(([id,gx,gy,dx,dy])=>{const h=document.getElementById(id),q=h._co,svg=h.querySelector('svg'),r=svg.getBoundingClientRect(),s=r.width/q.W;return [r.left+(q.gx(gx)+dx)*s,r.top+(q.gy(gy)+dy)*s];},[id,gx,gy,dx,dy]);
const C=(sel)=>p.evaluate(s=>{const g=document.querySelector(s).getBoundingClientRect();return [g.x+g.width/2,g.y+g.height/2];},sel);
const mv=async(a,c)=>{await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(c[0],c[1],{steps:8});await p.mouse.up();await p.waitForTimeout(60);};
const pinTo=async(id,x,y)=>{const q=await p.evaluate(id=>document.getElementById(id)._co.pin(),id);await mv(await S(id,q[0],q[1],15,-24),await S(id,x,0,15,-24));if(y)await mv(await S(id,x,0,15,-24),await S(id,x,y,15,-24));};
const LINE=async id=>{const P=await p.evaluate(id=>document.getElementById(id)._co.PTS,id);for(const q of P)await pinTo(id,q[0],q[1]);const l=await p.evaluate(id=>document.getElementById(id)._co.lastPin(),id);
  await mv(await C('#'+id+' .coreel'),await S(id,l[0],l[1]));const m=await C('#'+id+' .cosnap');await mv(m,[m[0],m[1]-60]);
  const rx=+(await p.getAttribute('#'+id,'data-read'));if(rx){const s=await p.evaluate(id=>document.getElementById(id)._co.slope(),id);await pinTo(id,rx,s*rx);}await p.waitForTimeout(300);return p.evaluate(id=>document.getElementById(id).className,id);};
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<10;k++){await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById('win1');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();if(w.querySelector('.bd-choice')&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][1].click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
await hand('j1');console.log('C1',await LINE('C1'));await fill('[data-id="s1"]',[55]);await sel('[data-id="s1"]',['the same amount']);
console.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,140)),await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2');console.log('C2',await LINE('C2'));await fill('[data-id="s2"]',[95,19]);console.log('J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');await sel('[data-id="s3"]',['22 liters']);await fill('[data-id="s3"]',[66]);
await hand('j4');
await mv(await C('#C4 .coreel'),await S('C4',3,3));let fy=await p.evaluate(()=>document.getElementById('C4')._co.st.fix[1]);await mv(await S('C4',2,fy),await S('C4',2,2));
await mv(await C('#C4 .coreel'),await S('C4',3,3));let m=await C('#C4 .cosnap');await mv(m,[m[0],m[1]-60]);await p.waitForTimeout(300);console.log('C4',await p.evaluate(()=>document.getElementById('C4').className));
await fill('[data-id="s4"]',[76]);await sel('[data-id="s4"]',['one pin was off the line']);console.log('J4',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j5');console.log('C5',await LINE('C5'));await fill('[data-id="s5"]',[210,5,35]);console.log('J5',await prog());
await hand('j6');await fill('[data-id="s7"]',[31,124]);await p.fill('#why05','No. Every day adds the same 31 cords, so the line climbs the same amount each step: it stays straight.');await p.locator('#why05').dispatchEvent('input');await p.waitForTimeout(300);console.log('J6',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,29],[1,116]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.locator('#j8 .bd-sel').selectOption({label:'one straight line'});
await p.fill('#prove','Every day added the same 11 soldi, so each step across climbed the same amount: the rate stayed 11 and the line stayed straight.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('SWYK',await prog());
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<4;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const n=document.querySelector('#win3 .next');if(!n.disabled)n.click();});}
for(let k=0;k<4;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .gblk[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
await p.waitForTimeout(500);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.click('#unveil');await p.waitForTimeout(1300);console.log('unveil',await p.evaluate(()=>[document.getElementById('unveil-box').hidden,document.getElementById('unveil-say').hidden,document.getElementById('unveil').textContent,document.querySelectorAll('#unveil-box svg *').length]));
await p.locator('#bd-finale').screenshot({path:'/tmp/fin.png'});
await p.reload();await p.waitForTimeout(1500);console.log('reload',await prog(),await p.evaluate(()=>document.getElementById('unveil-box').hidden));
console.log('ERR',errs);await b.close();})();
