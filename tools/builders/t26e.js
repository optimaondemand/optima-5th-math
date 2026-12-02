// 5.13.04 playthrough: windows, the cloth (wrong row, off, right row) with real drags, copy pulls on three rows (too far, exact, keyboard), building three rows from the pile, deal on three rows, boxes, selects, writing, payback, hands, 7 of 7, site, reload, static pictures
const {chromium}=require('playwright');
const VW=+(process.argv[2]||1200);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:VW,height:30000}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-13-04.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
await p.evaluate(()=>{Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
const fb=id=>p.$eval('#'+id+' .bd-fb',e=>e.textContent);
const mv=async(a,c)=>{await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:6});await p.mouse.move(c[0],c[1],{steps:6});await p.mouse.up();await p.waitForTimeout(80);};
const S=(id,hook,x,y)=>p.evaluate(([id,hook,x,y])=>{const h=document.getElementById(id),q=h[hook],s=h.querySelector('svg'),r=s.getBoundingClientRect(),vb=s.getAttribute('viewBox').split(' ').map(Number);return [r.left+x/vb[2]*r.width,r.top+y/vb[3]*r.height];},[id,hook,x,y]);
// cloth: from its home (or from the covered row) to row i (or -1 = off to the right bottom)
const cloth=async(id,from,to)=>{const q=await p.evaluate(id=>{const c=document.getElementById(id)._cv;return {home:c.home,ry:[0,1,2].map(c.ry),AX:c.AX,bw:c.bw,BH:c.BH,W:c.W,H:c.H,N:c.N};},id);
 const at=i=>i<0?[q.W-8,q.H-6]:[q.AX+q.N[i]*q.bw/2,q.ry[i]+q.BH/2];
 await mv(await S(id,'_cv',...(from<0?q.home:at(from))),await S(id,'_cv',...at(to)));return fb(id);};
const pull=async(id,k)=>{const a=await p.evaluate(id=>{const c=document.querySelector('#'+id+' .rctab rect:nth-child(2)').getBoundingClientRect();return [c.x+c.width/2,c.y+c.height/2];},id);
 const y=await p.evaluate(([id,k])=>{const h=document.getElementById(id),q=h._rc,r=h.querySelector('svg').getBoundingClientRect();return r.top+(q.TOP+(k)*q.LH)/q.H*r.height;},[id,k]);
 await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(a[0],(a[1]+y)/2,{steps:5});await p.mouse.move(a[0],y,{steps:5});await p.mouse.up();await p.waitForTimeout(80);return fb(id);};
const build=async(id,n,i)=>{const q=await p.evaluate(id=>{const r=document.getElementById(id)._ra;return {PX:r.PX,PY:r.PY,PBH:r.PBH,PBW:r.PBW,ry:r.ry(i=0),AX:r.AX,ryf:[0,1,2].map(r.ry)};},id);
 await mv(await S(id,'_ra',q.PX+q.PBW/2,q.PY+212-(10-n+1)*q.PBH+q.PBH/2),await S(id,'_ra',q.AX+120,q.ryf[i]+20));return fb(id);};
const deal=async(id,pp,i)=>{const [a,z]=await p.evaluate(([id,pp,i])=>{const h=document.getElementById(id),q=h._rd,s=h.querySelector('svg'),r=s.getBoundingClientRect(),vb=s.getAttribute('viewBox').split(' ').map(Number);const d=q.dot(pp);
 return [[r.left+d[0]/vb[2]*r.width,r.top+d[1]/vb[3]*r.height],[r.left+(q.AX+q.N[i]*q.bw/2)/vb[2]*r.width,r.top+(q.ry(i)+q.BH/2)/vb[3]*r.height]];},[id,pp,i]);
 await mv(a,z);return fb(id);};
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<10;k++){await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById('win1');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();if(w.querySelector('.bd-choice')&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][1].click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
await hand('j1');
console.log('C1 ochre',await cloth('C1',-1,2),'|',await p.$eval('#C1 .bd-rread',e=>e.textContent));
console.log('C1 off',await cloth('C1',2,-1));
console.log('C1 red',await cloth('C1',-1,1),'|',await p.$eval('#C1 .bd-rread',e=>e.textContent),'|',await p.$eval('#C1',e=>e.className));
await hand('j1 step2');await fill('[data-id="s1"]',[11,9]);await sel('[data-id="s1"]',['does not change blue or ochre']);
console.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,170)),await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2');console.log('Q2',await pull('Q2',7),'|',await p.$eval('#Q2 .bd-rread',e=>e.textContent));await fill('[data-id="s2"]',[63,77]);console.log('J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');console.log('Q3 too far',await pull('Q3',8));await p.focus('#Q3 .rctab');for(let k=0;k<2;k++)await p.keyboard.press('ArrowUp');await p.waitForTimeout(200);console.log('Q3 keys',await fb('Q3'));
await fill('[data-id="s3"]',[66]);await sel('[data-id="s3"]',['scaled only two of the three rows']);console.log('J3',await prog());
await hand('j4');console.log('B4 blue 7',await build('B4',7,0));console.log('B4 red too many',await build('B4',3,1));console.log('B4 red 2',await build('B4',2,1));console.log('B4 ochre 9',await build('B4',9,2));
await hand('j4 step2');await fill('[data-id="s4"]',[7,2]);await sel('[data-id="s4"]',['wrote the numbers in the order he heard them']);console.log('J4',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j5');console.log('D5 wrong row',await deal('D5',0,2));console.log('D5 part',await deal('D5',40,1));console.log('D5 rest',await deal('D5',0,1),'|',await p.$eval('#D5 .bd-rread',e=>e.textContent));
await fill('[data-id="s5"]',[9,81]);console.log('J5',await prog());
await hand('j6');await fill('[data-id="s7"]',[44,154,242,23,161,230]);await p.fill('#why04','Every batch has all three colors, so each color must be multiplied by the same number or the paint changes color.');await p.locator('#why04').dispatchEvent('input');await p.waitForTimeout(300);console.log('J6',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,95],[1,133],[2,171],[3,17],[4,85],[5,119],[6,306]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.locator('#j8 .bd-sel').selectOption({label:'red'});
await p.fill('#prove','No. He multiplied blue and red by 6 but not the ochre. 7 : 9 : 11 times 6 is 42 : 54 : 66.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('SWYK',await prog());
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<5;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const n=document.querySelector('#win3 .next');if(!n.disabled)n.click();});}
for(let k=0;k<4;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .gblk[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
await p.waitForTimeout(600);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.reload();await p.waitForTimeout(1500);console.log('reload',await prog(),await p.evaluate(()=>['C1','Q2','Q3','B4','D5'].map(i=>document.getElementById(i).className).join(' / ')));
console.log('static',await p.evaluate(()=>['EQ','RU','LY','DM','OP'].map(i=>document.querySelector('#'+i+' .bd-rread').textContent).join(' | ')));
console.log('sw',await p.evaluate(()=>document.documentElement.scrollWidth));
console.log('ERR',errs);await b.close();})();
