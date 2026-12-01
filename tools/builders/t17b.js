// 5.12.01 playthrough with one-part-at-a-time on: every job in order (pieces by real drags in t17a; here the pieces use the piece API),
// boxes, selects, writing, payback, the hand's target on each step, progress 7 of 7, reload, the build site.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-12-01.html');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(300);const r=await p.evaluate(()=>[...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,34)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,34)+' -> '+(t?(t.tagName+'.'+[...(t.classList||[])].join('.')+(t.getAttribute&&t.getAttribute('data-i')!=null?'['+t.getAttribute('data-i')+']':'')):'?')}));console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(250);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption(vals[i]);await p.waitForTimeout(250);};
const api=async(f)=>{const r=await p.evaluate(f);await p.waitForTimeout(450);return r;};
const next=async()=>{const n=p.locator('button.osm-next:visible, .osm-next:visible').first();if(await n.count()){await n.click();await p.waitForTimeout(350);}};
const prog=()=>p.evaluate(()=>document.querySelector('.bd-prog .n').textContent);
// window 1: play through and predict
await p.evaluate(()=>document.querySelector('#win1 .bd-play button').click());
for(let k=0;k<6;k++){await p.waitForTimeout(300);const r=await p.evaluate(()=>{const w=document.getElementById('win1');w.querySelectorAll('.bd-hot').forEach(h=>h.click());const x=w.querySelector('.bd-close .x');if(x)x.click();const c=w.querySelector('.bd-choice');if(c&&!w.querySelector('.bd-choice.picked'))[...w.querySelectorAll('.bd-choice')][1].click();const n=w.querySelector('.next');const t=n.textContent;if(!n.disabled)n.click();return t+(n.disabled?' (disabled)':'');});}
console.log('win1',await p.evaluate(()=>document.getElementById('win1').className));
await hand('j1');
await api(()=>{const L=document.getElementById('L1')._level;const mv=[[0,1],[0,1],[0,1],[4,3],[4,3],[2,3],[5,3]];mv.forEach(([f,t])=>L.move(f,t,L.st.v[f]-1));});await hand('j1 s2');
await fill('[data-id="s1"]',[36,6]);await sel('[data-id="s1"]',['the same']);
console.log('payback',await p.evaluate(()=>{const b=document.getElementById('bd-predict-back');return b.style.display+' '+b.textContent.slice(0,140)}));
console.log('after J1',await prog());
// museum
await p.evaluate(()=>{const m=document.querySelector('.bd-mdet');m.open=true;});
// lesson tab
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(500);
await hand('j2 s1');
await api(()=>{const L=document.getElementById('L2')._level;for(let i=0;i<60;i++){const v=L.st.v,hi=v.indexOf(Math.max(...v)),lo=v.indexOf(Math.min(...v));if(Math.abs(v[hi]-v[lo])<1e-6)break;L.pour(hi,lo,0.25);}});
await fill('[data-id="s2"]',[6.5]);await hand('j2 s3');
await api(()=>{const L=document.getElementById('L2')._level;[0,1,2,3].forEach(i=>{while(L.st.v[i]>0)L.pour(i,'H',0.25);});});
await fill('[data-id="s2"]',[26]);await hand('j2 s4');
await api(()=>{const L=document.getElementById('L2')._level;for(let i=0;i<200&&L.st.b>0;i++){const v=L.st.v;L.pour('H',v.indexOf(Math.min(...v)),0.25);}});
await fill('[data-id="s2"]',[6.5]);console.log('after J2',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="2"]').click());await p.waitForTimeout(400);
await hand('j3');
await api(()=>{const L=document.getElementById('L3')._level;[0,2,3,4].forEach(f=>L.move(f,'H',0));});
await fill('[data-id="s3"]',[31,5]);await hand('j3 deal');
await api(()=>{const L=document.getElementById('L3')._level;for(let i=0;i<40&&L.st.p>0;i++){const v=L.st.v;L.move('H',v.indexOf(Math.min(...v)),0,1);}});
await fill('[data-id="s3"]',[6.2]);await sel('[data-id="s3"]',['too big']);
await hand('j4');
await api(()=>{const L=document.getElementById('L4')._level;for(let i=0;i<200;i++){const v=L.st.v,hi=v.indexOf(Math.max(...v)),lo=v.indexOf(Math.min(...v));if(Math.abs(v[hi]-v[lo])<1e-6)break;L.pour(hi,lo,0.2);}});
console.log('L4',await p.evaluate(()=>JSON.stringify(document.getElementById('L4')._level.st.v)+' '+document.querySelector('#L4 .bd-fb').textContent));
await fill('[data-id="s4"]',[33,6.6]);await sel('[data-id="s4"]',['is not the average']);console.log('after J4',await prog());
await p.evaluate(()=>document.querySelector('.bd-nextst[data-go="3"]').click());await p.waitForTimeout(400);
await hand('j5');
await api(()=>{const L=document.getElementById('L5')._level;[0,1,2,3].forEach(f=>L.move(f,'H',0));});
await fill('[data-id="s5"]',[19,4]);
await api(()=>{const L=document.getElementById('L5')._level;for(let i=0;i<40&&L.st.p>0;i++){const v=L.st.v;L.move('H',v.indexOf(Math.min(...v)),0,1);}});
console.log('L5',await p.evaluate(()=>JSON.stringify(document.getElementById('L5')._level.st)+document.querySelector('#L5 .bd-fb').textContent));
await fill('[data-id="s5"]',[4.75]);await sel('[data-id="s5"]',['yes']);
await fill('[data-id="s6"]',[20.2]);await fill('[data-id="s6"]',[5.05]);
await p.fill('#why01','No plank has to be 5.05 m: the average is the equal share of the total length.');
console.log('after J6',await prog());
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=swyk]').click());await p.waitForTimeout(500);
for(const [i,v] of [[0,138],[1,46]]){const x=p.locator('#j8 .bd-ans').nth(i);await x.fill(String(v));await x.press('Enter');}
await p.locator('#j8 .bd-sel').selectOption('no');await p.fill('#prove','Pouring only moves blue between jars, so the level is the equal share, which need not be any starting amount.');await p.locator('#prove').dispatchEvent('input');await p.waitForTimeout(400);
console.log('after SWYK',await prog());
// wrap window + site
await p.evaluate(()=>document.querySelector('#win3 .bd-play button').click());for(let k=0;k<4;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const n=document.querySelector('#win3 .next');if(!n.disabled)n.click();});}
await p.evaluate(()=>document.querySelectorAll('#bd-site .stake').forEach(s=>s.dispatchEvent(new MouseEvent('click',{bubbles:true}))));await p.waitForTimeout(2200);
console.log('site',await p.evaluate(()=>document.getElementById('bd-site-msg').textContent+' | '+document.getElementById('bd-day').textContent));
await p.reload();await p.waitForTimeout(1500);
console.log('reload',await prog(),await p.evaluate(()=>['L1','L2','L3','L4','L5'].map(i=>i+':'+(document.getElementById(i).classList.contains('done')?'done':'-')).join(' ')));
console.log('ERR',errs);await b.close();})();
