// 5.13.02 playthrough: windows, every job with real pulls on the copy tab (too far, back up, exact), keyboard on one tab, boxes, selects, writing, payback, hands, 7 of 7, site, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:30000}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-13-02.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
await p.evaluate(()=>{Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
const fb=id=>p.$eval('#'+id+' .bd-fb',e=>e.textContent);
const pull=async(id,k)=>{const a=await p.evaluate(id=>{const c=document.querySelector('#'+id+' .rctab rect:nth-child(2)').getBoundingClientRect();return [c.x+c.width/2,c.y+c.height/2];},id);
 const y=await p.evaluate(([id,k])=>{const h=document.getElementById(id),q=h._rc,r=h.querySelector('svg').getBoundingClientRect();return r.top+(q.TOP+(k)*q.LH)/q.H*r.height;},[id,k]);
 await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(a[0],(a[1]+y)/2,{steps:5});await p.mouse.move(a[0],y,{steps:5});await p.mouse.up();await p.waitForTimeout(80);return fb(id);};
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<10;k++){await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById('win1');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();if(w.querySelector('.bd-choice')&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][2].click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
await hand('j1');console.log('Q1 too far',await pull('Q1',10));console.log('Q1 8',await pull('Q1',8),await p.$eval('#Q1 .bd-rread',e=>e.textContent));
await fill('[data-id="s1"]',[72,8]);await sel('[data-id="s1"]',['the same comparison']);
console.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,150)),await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2');console.log('Q2',await pull('Q2',11));await fill('[data-id="s2"]',[11,99]);console.log('J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');console.log('Q3 5',await pull('Q3',5));
await p.focus('#Q3 .rctab');for(let k=0;k<7;k++)await p.keyboard.press('ArrowDown');await p.waitForTimeout(200);console.log('Q3 keys',await fb('Q3'));
await fill('[data-id="s3"]',[96]);await sel('[data-id="s3"]',['added the same number to both terms']);console.log('J3',await prog());
await hand('j4');console.log('Q4',await pull('Q4',7));await fill('[data-id="s4"]',[70,70]);console.log('J4',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j5');console.log('Q5',await pull('Q5',17));await fill('[data-id="s5"]',[17,170]);await sel('[data-id="s5"]',['no']);console.log('J5',await prog());
await hand('j6');await fill('[data-id="s7"]',[104,57]);await p.fill('#why02','No. 3 : 8 times 1 is 3 : 8, and no number multiplies 3 to 4 and 8 to 9 at the same time. Adding 1 changes the comparison.');await p.locator('#why02').dispatchEvent('input');await p.waitForTimeout(300);console.log('J6',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,133],[1,153]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.locator('#j8 .bd-sel').selectOption({label:'multiply both terms by the same number'});
await p.fill('#prove','No. 4 : 9 is in simplest form and so is 6 : 11, and they do not match. Adding 2 to both changed the comparison.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('SWYK',await prog());
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<4;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const n=document.querySelector('#win3 .next');if(!n.disabled)n.click();});}
for(let k=0;k<4;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .gblk[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
await p.waitForTimeout(600);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.reload();await p.waitForTimeout(1500);console.log('reload',await prog(),await p.evaluate(()=>['Q1','Q2','Q3','Q4','Q5'].map(i=>document.getElementById(i).className).join(' / ')));
console.log('static',await p.evaluate(()=>['EQ','SI','OP'].map(i=>document.querySelector('#'+i+' .bd-rread').textContent).join(' | ')));
console.log('ERR',errs);await b.close();})();
