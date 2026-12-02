// 5.12.02 playthrough: windows, every job in order (pieces via the piece API; t18a drags them), boxes, selects, writing, payback, hands, 8 of 8, site, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-12-02.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')+(t.getAttribute&&t.getAttribute('data-i')!=null?'['+t.getAttribute('data-i')+']':'')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
const api=async(f,a)=>{const r=await p.evaluate(f,a);await p.waitForTimeout(500);return r;};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
const FILL=id=>api(id=>{const L=document.getElementById(id)._level;for(let r=0;r<200&&L.st.p>0;r++){const t=L.st.v.findIndex(x=>x<L.TGT);if(t<0)break;L.move('H',t,0,1);}},id);
const MISS=id=>api(id=>{const L=document.getElementById(id)._level;for(let r=0;r<60;r++){const f=L.st.v.findIndex(x=>x>L.TGT);if(f<0)break;const t=L.st.v.findIndex(x=>x<L.TGT);L.move(f,t,L.st.v[f]-1);}},id);
const ORDER=id=>api(id=>{const L=document.getElementById(id)._level;for(let r=0;r<20;r++){const v=L.st.v;let i=v.findIndex((x,j)=>j&&x<v[j-1]);if(i<0)break;let m=i;for(let j=i;j<v.length;j++)if(v[j]<v[m])m=j;const t=v.findIndex(x=>x>v[m]);L.move(m,t,0);}},id);
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<7;k++){await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById('win1');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();if(w.querySelector('.bd-choice')&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][1].click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
await hand('j1');await FILL('L1');await fill('[data-id="s1"]',[48]);await sel('[data-id="s1"]',['the average × the number of piles']);
console.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,120)),await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2');await MISS('L2');await fill('[data-id="s2"]',[9,55,46]);await hand('j2 order');await ORDER('L2');await fill('[data-id="s2"]',[10,9,5]);console.log('J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');await MISS('L3');await fill('[data-id="s3"]',[6,39,33]);await sel('[data-id="s3"]',['too big']);
await hand('j4');await FILL('L4');await fill('[data-id="s4"]',[66]);await sel('[data-id="s4"]',['much too small']);
await hand('j5');await ORDER('L5');await fill('[data-id="s5"]',[7,8]);await sel('[data-id="s5"]',['is not the median']);console.log('J5',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j6');await MISS('L6');await fill('[data-id="s6"]',[5,54,49]);await fill('[data-id="s6"]',[8,7]);
await fill('[data-id="s7"]',[8,12,9]);await sel('[data-id="s7"]',['mode']);await p.fill('#why02','3, 4, 6, 6, 9: the median is 6 and the mode is 6? no: 2, 2, 5, 7, 9 has median 5 and mode 2.');
console.log('J7',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,99],[1,73],[2,26],[3,9],[4,12]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.fill('#prove','Made level, each of the 6 piles holds 8, so the total is 6 groups of 8, 48.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('SWYK',await prog());
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<4;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const n=document.querySelector('#win3 .next');if(!n.disabled)n.click();});}
await p.evaluate(()=>document.querySelectorAll('#bd-site .gblk').forEach(()=>{const g=document.querySelector('#bd-site .gblk');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}));
for(let k=0;k<4;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .gblk[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
await p.waitForTimeout(500);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.reload();await p.waitForTimeout(1500);console.log('reload',await prog());
console.log('ERR',errs);await b.close();})();
