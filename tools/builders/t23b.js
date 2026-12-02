// 5.13.01 playthrough: windows, every job in order with real drags (pile → rows, carry many, overfill, take back, rope loops incl. wrong sizes), boxes, selects, writing, payback, hands, 7 of 7, site, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:30000}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-13-01.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
await p.evaluate(()=>{Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
const S=(id,x,y)=>p.evaluate(([id,x,y])=>{const h=document.getElementById(id),q=h._ra,svg=h.querySelector('svg'),r=svg.getBoundingClientRect();return [r.left+x/q.W*r.width,r.top+y/q.H*r.height];},[id,x,y]);
const mv=async(a,c)=>{await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(c[0],c[1],{steps:6});await p.mouse.up();await p.waitForTimeout(60);};
const fb=id=>p.$eval('#'+id+' .bd-fb',e=>e.textContent);
const Q=id=>p.evaluate(id=>{const r=document.getElementById(id)._ra;return {PX:r.PX,PY:r.PY,PBH:r.PBH,PBW:r.PBW,ry:[r.ry(0),r.ry(1)],bw:r.bw,AX:r.AX};},id);
const fromPile=async(id,k,row)=>{const q=await Q(id);await mv(await S(id,q.PX+q.PBW/2,q.PY+212-(k+1)*q.PBH+q.PBH/2),await S(id,q.AX+200,q.ry[row]+20));};
const knob=async(id,k)=>{const q=await Q(id);const kn=await p.evaluate(id=>{const c=document.querySelector('#'+id+' .raknob circle:nth-child(2)').getBoundingClientRect();return [c.x+c.width/2,c.y+c.height/2];},id);await mv(kn,await S(id,q.AX+k*q.bw+1,q.ry[0]+20));return fb(id);};
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<10;k++){await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById('win1');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();if(w.querySelector('.bd-choice')&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][2].click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
await hand('j1');
await fromPile('R1',0,0);console.log('over',await fb('R1'));
await fromPile('R1',0,1);console.log('10 side',await fb('R1'));
// take 3 back off the side row: grab block 7 (8th) and drop below the rows
let q=await Q('R1');await mv(await S('R1',q.AX+7*q.bw+q.bw/2,q.ry[1]+20),await S('R1',400,q.PY+150));console.log('back',await fb('R1'));
await fromPile('R1',2,0);await fromPile('R1',0,1);console.log('R1',await fb('R1'),await p.$eval('#R1 .bd-rread',e=>e.textContent),await p.$eval('#R1',e=>e.className));
await fill('[data-id="s1"]',[8,17,17,8]);
console.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,160)),await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2');console.log('k2',await knob('R2',2));console.log('k3',await knob('R2',3));await fill('[data-id="s2"]',[6,33,3,2,11]);console.log('J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');console.log('k1',await knob('R3',1));console.log('k7',await knob('R3',7));await fill('[data-id="s3"]',[8,1]);await sel('[data-id="s3"]',['wrote the wagons first']);console.log('J3',await prog());
await hand('j4');console.log('k2',await knob('R4',2));console.log('k4',await knob('R4',4));await fill('[data-id="s4"]',[4,11,2]);console.log('J4',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j5');console.log('k5',await knob('R5',5));console.log('k11',await knob('R5',11));
{const ins=p.locator('[data-id="s5"] .bd-step.now .bd-ans');for(const [i,v] of [[0,1],[1,6]]){await ins.nth(i).fill(String(v));await ins.nth(i).press('Enter');}await sel('[data-id="s5"]',['part-to-whole']);await fill('[data-id="s5"]',[1,6,55,5,1]);}
console.log('J5',await prog());
await hand('j6');await fill('[data-id="s7"]',[7,7,5,7]);await p.fill('#why01','No. 5 : 7 means 5 sculptors for every 7 painters. 7 : 5 would mean 7 sculptors for every 5 painters.');await p.locator('#why01').dispatchEvent('input');await p.waitForTimeout(300);console.log('J6',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,7],[1,1],[2,17],[3,5]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.locator('#j8 .bd-sel').selectOption({label:'part-to-whole'});
await p.fill('#prove','Ictinus is right. Front to side means the front comes first, and the front has 8 columns, so it is 8 : 17.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('SWYK',await prog());
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<4;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const n=document.querySelector('#win3 .next');if(!n.disabled)n.click();});}
for(let k=0;k<4;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .stake[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
await p.waitForTimeout(2000);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.reload();await p.waitForTimeout(1500);console.log('reload',await prog(),await p.evaluate(()=>['R1','R2','R3','R4','R5'].map(i=>document.getElementById(i).className).join(' / ')));
console.log('ERR',errs);await b.close();})();
