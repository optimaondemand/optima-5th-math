// 5.12.04 playthrough: windows, every job in order with real pin drags, boxes, selects, writing, payback, hands, 8 of 8, site, reload
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:30000}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-12-04.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
await p.evaluate(()=>{Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(300);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption({label:vals[i]});await p.waitForTimeout(300);};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
const scr=(id,gx,gy)=>p.evaluate(([id,gx,gy])=>{const h=document.getElementById(id),q=h._co,svg=h.querySelector('svg'),r=svg.getBoundingClientRect(),s=r.width/q.W;return [r.left+q.gx(gx)*s+15*s,r.top+q.gy(gy)*s-24*s];},[id,gx,gy]);
const pinAt=async id=>{const q=await p.evaluate(id=>document.getElementById(id)._co.pin(),id);return scr(id,q[0],q[1]);};
const mv=async(a,c)=>{await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(c[0],c[1],{steps:8});await p.mouse.up();await p.waitForTimeout(60);};
const pinTo=async(id,x,y)=>{if(x||!y){await mv(await pinAt(id),await scr(id,x,0));}if(y)await mv(await pinAt(id),await scr(id,x,y));if(!x&&!y){const h=await pinAt(id);await p.mouse.click(h[0],h[1]);}};
const PIN=async id=>{const P=await p.evaluate(id=>document.getElementById(id)._co.PTS,id);for(const q of P)await pinTo(id,q[0],q[1]);await p.waitForTimeout(400);return p.evaluate(id=>document.getElementById(id).className,id);};
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<10;k++){await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById("win1");w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();if(w.querySelector('.bd-choice')&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][1].click();const n=w.querySelector('.next');if(!n.disabled)n.click();});}
await hand('j1');console.log('C1',await PIN('C1'));await fill('[data-id="s1"]',[5,7]);await sel('[data-id="s1"]',['second number']);
console.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,140)),await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2');console.log('C2',await PIN('C2'));await fill('[data-id="s2"]',[11,6,0,9]);await fill('[data-id="s2"]',[2]);console.log('J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');console.log('C3',await PIN('C3'));await fill('[data-id="s3"]',[7,2]);await sel('[data-id="s3"]',['wrong']);
await hand('j4');await fill('[data-id="s4"]',[5]);await sel('[data-id="s4"]',['too long']);console.log('J4',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j5');console.log('C5',await PIN('C5'));await fill('[data-id="s5"]',[12,3]);await sel('[data-id="s5"]',['the same length']);console.log('J5',await prog());
await hand('j6');console.log('C6',await PIN('C6'));await fill('[data-id="s7"]',[1,4,12,7]);await fill('[data-id="s7"]',[11]);await p.fill('#why04','No. (7, 12) is 7 across and 12 up, but V is 12 across and 7 up.');await p.locator('#why04').dispatchEvent('input');await p.waitForTimeout(300);console.log('J6',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,8],[1,10],[2,4],[3,12]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.locator('#j8 .bd-sel').selectOption({label:'(3, 11)'});
await p.fill('#prove','Across comes first: (2, 7) is 2 across and 7 up, but (7, 2) is 7 across and 2 up, a different hole.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('SWYK',await prog());
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<4;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const n=document.querySelector('#win3 .next');if(!n.disabled)n.click();});}
for(let k=0;k<4;k++)await p.evaluate(k=>{const g=document.querySelector('#bd-site .gblk[data-i="'+k+'"]');g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))},k);
await p.waitForTimeout(500);console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.reload();await p.waitForTimeout(1500);console.log('reload',await prog());
console.log('ERR',errs);await b.close();})();
