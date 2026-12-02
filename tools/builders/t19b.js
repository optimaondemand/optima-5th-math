// 5.12.03 playthrough: windows, every job in order (pieces via the piece API; t18a drags them), boxes, selects, writing, payback, hands, 8 of 8, site, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-12-03.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')+(t.getAttribute&&t.getAttribute('data-i')!=null?'['+t.getAttribute('data-i')+']':'')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
const api=async(f,a)=>{const r=await p.evaluate(f,a);await p.waitForTimeout(500);return r;};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
const FILL=id=>api(id=>{const L=document.getElementById(id)._level;for(let r=0;r<200&&L.st.p>0;r++){const t=L.st.v.findIndex(x=>x<L.TGT);if(t<0)break;L.move('H',t,0,1);}},id);
const MISS=id=>api(id=>{const L=document.getElementById(id)._level;for(let r=0;r<60;r++){const f=L.st.v.findIndex(x=>x>L.TGT);if(f<0)break;const t=L.st.v.findIndex(x=>x<L.TGT);L.move(f,t,L.st.v[f]-1);}},id);
const ORDER=id=>api(id=>{const L=document.getElementById(id)._level;for(let r=0;r<20;r++){const v=L.st.v;let i=v.findIndex((x,j)=>j&&x<v[j-1]);if(i<0)break;let m=i;for(let j=i;j<v.length;j++)if(v[j]<v[m])m=j;const t=v.findIndex(x=>x>v[m]);L.move(m,t,0);}},id);
const PLOT=id=>api(id=>{const q=document.getElementById(id)._lp;q.CARDS.forEach((c,i)=>{if(q.st.at[i]==null)q.drop(i,c.k);});},id);
const fr=async(sc,pairs)=>{for(const [a,b] of pairs){}};
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<7;k++){await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById('win1');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();if(w.querySelector('.bd-choice')&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][1].click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
await hand('j1');await PLOT('P1');await fill('[data-id="s1"]',[11,5,8]);
console.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,100)),await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2');await PLOT('P2');await fill('[data-id="s2"]',[10,3,8,7,8]);await fill('[data-id="s2"]',[46]);console.log('J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');await PLOT('P3');await fill('[data-id="s3"]',[9,5]);await sel('[data-id="s3"]',['9 pots']);
await hand('j4');await PLOT('P4');await fill('[data-id="s4"]',[2,6,9,17]);await sel('[data-id="s4"]',['too small']);console.log('J4',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j5');await PLOT('P5');await fill('[data-id="s5"]',[7,8,36]);await hand('j5 jars');
await api(()=>{const L=document.getElementById('L6')._level;for(let i=0;i<60;i++){const v=L.st.v,hi=v.indexOf(Math.max(...v)),lo=v.indexOf(Math.min(...v));if(Math.abs(v[hi]-v[lo])<1e-6)break;L.pour(hi,lo,1);}});
console.log('L6',await p.evaluate(()=>JSON.stringify(document.getElementById('L6')._level.st.v)));
await fill('[data-id="s5"]',[6,3,4]);console.log('J5',await prog());
await fill('[data-id="s7"]',[7,1,2,33]);await p.fill('#why03','No: the mean is 33 eighths shared by 7 pots, not 1/2.');console.log('J6',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,3],[1,8],[2,21],[3,3],[4,4]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.fill('#prove','Several pots can sit above one mark, so the marks undercount the pots; each X is one pot.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('SWYK',await prog());
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<4;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const n=document.querySelector('#win3 .next');if(!n.disabled)n.click();});}
for(let k=0;k<4;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .gblk[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
await p.waitForTimeout(500);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.reload();await p.waitForTimeout(1500);console.log('reload',await prog());
console.log('ERR',errs);await b.close();})();
