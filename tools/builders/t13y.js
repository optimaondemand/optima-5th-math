// 5.13.03 playthrough at 390 px: windows, every deal job with real drags from the tray (wrong row, part of the tray, the rest), keyboard rounds on one, boxes, selects, writing, payback, hands, 7 of 7, site, reload, static pictures
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:30000}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-13-03.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
await p.evaluate(()=>{Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
const fb=id=>p.$eval('#'+id+' .bd-fb',e=>e.textContent);
// real drag: grab tray counter pp, drop on the middle of row i
const deal=async(id,pp,i)=>{const [a,z]=await p.evaluate(([id,pp,i])=>{const h=document.getElementById(id),q=h._rd,s=h.querySelector('svg'),r=s.getBoundingClientRect(),H=+s.getAttribute('viewBox').split(' ')[3];const d=q.dot(pp);
 return [[r.left+d[0]/q.W*r.width,r.top+d[1]/H*r.height],[r.left+(q.AX+q.N[i]*q.bw/2)/q.W*r.width,r.top+(q.ry(i)+q.BH/2)/H*r.height]];},[id,pp,i]);
 await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2,{steps:6});await p.mouse.move(z[0],z[1],{steps:6});await p.mouse.up();await p.waitForTimeout(80);return fb(id);};
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<10;k++){await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById('win1');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();if(w.querySelector('.bd-choice')&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][0].click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
await hand('j1');
console.log('D1 wrong row',await deal('D1',0,1));
console.log('D1 part (grab #40 → 16)',await deal('D1',40,0));
console.log('D1 part (grab #30 → 10)',await deal('D1',30,0));
console.log('D1 rest',await deal('D1',0,0),'|',await p.$eval('#D1 .bd-rread',e=>e.textContent),'| class',await p.$eval('#D1',e=>e.className));
await hand('j1 step2');await fill('[data-id="s1"]',[8,88,144]);await sel('[data-id="s1"]',['every box in the ratio is the same size']);
console.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,170)),await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2');await p.focus('#D2 .rdrow[data-i="0"]');for(let k=0;k<7;k++)await p.keyboard.press('Enter');await p.waitForTimeout(200);console.log('D2 keys',await fb('D2'));
await fill('[data-id="s2"]',[7,77]);console.log('J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');console.log('D3 Demos row',await deal('D3',0,0));console.log('D3 right',await deal('D3',0,1));
await fill('[data-id="s3"]',[9,81]);await sel('[data-id="s3"]',['dealt the oxen into the wagon row']);console.log('J3',await prog());
await hand('j4');await sel('[data-id="s4"]',['the 8 hauler boxes']);await hand('j4 step2');await fill('[data-id="s4"]',[17,153]);console.log('J4',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j5');await sel('[data-id="s5"]',['the wall row (11 boxes)']);await fill('[data-id="s5"]',[19,57,266]);console.log('J5',await prog());
await hand('j6');await fill('[data-id="s7"]',[29,319,31,186,341]);await p.fill('#why03','The known amount fills only its own row, so I share it among that row’s boxes. The other row’s boxes are the same size, so I multiply.');await p.locator('#why03').dispatchEvent('input');await p.waitForTimeout(300);console.log('J6',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,207],[1,286],[2,494]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.locator('#j8 .bd-sel').selectOption({label:'the number of boxes in its own row'});
await p.fill('#prove','No. 185 is only the carts, which are 5 parts. 185 divided by 5 is 37, so the baskets are 9 times 37 = 333.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('SWYK',await prog());
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<5;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const w=document.getElementById('win3');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
for(let k=0;k<4;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .gblk[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
await p.waitForTimeout(600);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.reload();await p.waitForTimeout(1500);console.log('reload',await prog(),await p.evaluate(()=>['D1','D2','D3'].map(i=>document.getElementById(i).className).join(' / ')));
console.log('static',await p.evaluate(()=>['EQ','RU','DM','TH','OP'].map(i=>document.querySelector('#'+i+' .bd-rread').textContent).join(' | ')));
console.log('ERR',errs);await b.close();})();
