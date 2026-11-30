// 5.10.05 playthrough: sharing chart (data-groups), written division boxes, every job, reload, prediction payback, hand targets
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-10-05.html');await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(250);const r=await p.evaluate(()=>{return [...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,34)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,34)+' -> '+(t?(t.tagName+'.'+[...t.classList].join('.')+' "'+(t.textContent||'').trim().slice(0,16)+'"'):'?')})});console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(250);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption(vals[i]);await p.waitForTimeout(250);};
const fb=async(id)=>(await p.locator('#'+id+' .bd-fb').textContent()).trim();
// follow the cue, logging the hand each click; stopAt = class on host to stop at
const share=async(id,stopCls,lab)=>{for(let k=0;k<60;k++){const h=p.locator('#'+id);const cls=await h.getAttribute('class');if((stopCls&&cls.split(' ').includes(stopCls))||(!stopCls&&cls.split(' ').includes('done')))break;await hand(lab+' '+k);const c=h.locator('.cue');if(!await c.count())break;await c.click();await p.waitForTimeout(120);}
  console.log(id,'->',stopCls||'done','|',await fb(id),'| trays',(await p.locator('#'+id+' .tray .tv').first().textContent()).trim());};
await p.evaluate(()=>{const k='g5bd-5-10-05';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='b';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();
await share('d1','sh0','j1');await share('d1','sh1','j1');
// Quintus test on d1: try sharing hundredths while tenths leftover
await p.locator('#d1 .col[data-k="2"] .shr').click();console.log('blocked msg:',await fb('d1'));
await share('d1',null,'j1');
console.log('predict before box:',await p.locator('#bd-predict-back').isVisible());
await fill('#j1',['2.28','6.84']);console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,200));
await p.locator('#j1').screenshot({path:'shots/f-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await sel('#j2',['2']);await share('d2','sh0','j2');await share('d2','sh1','j2');await share('d2',null,'j2');await fill('#j2',['2','4','2']);await fill('#j2',['2.42','7.26']);
await p.locator('#j2').screenshot({path:'shots/f-j2.png'});
await p.locator('.bd-nextst[data-go="2"]').click();await p.waitForTimeout(400);
await fill('#j3',['1','2']);await share('d3',null,'j3');await fill('#j3',['1','5','4']);await fill('#j3',['1.54']);await fill('#j3',['1.31','1.34']);
await share('d4','sh1','j4');await share('d4','sh2','j4');await share('d4',null,'j4');await fill('#j4',['1','2','0','6']);await fill('#j4',['1.206']);await fill('#j4',['3.204','2.008']);
await p.locator('#j4').screenshot({path:'shots/f-j4.png'});
await share('d5','sh0','j5');await p.locator('#d5 .col[data-k="1"] .shr').click();console.log('d5 blocked:',await fb('d5'));await share('d5','sh1','j5');await share('d5',null,'j5');await fill('#j5',['1.53','5.55']);await fill('#j5',['1.74','1.96']);
await p.locator('.bd-nextst[data-go="3"]').click();await p.waitForTimeout(400);
await sel('#j6',['1']);await share('d6',null,'j6');await fill('#j6',['1','2','1','1.21']);await share('d7',null,'j6b');await fill('#j6',['0.136']);
await p.locator('#j6').screenshot({path:'shots/f-j6.png'});
await fill('#j7',['2','1']);await fill('#j7',['2.104']);await p.locator('#why05').fill('She skipped the hundredths. 1 hundredth cannot be shared by 4 so it is 0: 2.104.');
await p.locator('.bd-nextst[data-go="swyk"]').click();await p.waitForTimeout(400);
const sw=p.locator('#j8 .bd-ans');const v=['3.29','0.175','1.46'];for(let i=0;i<3;i++){await sw.nth(i).fill(v[i]);await sw.nth(i).press('Enter');}
await p.locator('#prove').fill('He skipped the empty hundredths place. 4.836 / 4 = 1.209.');
await p.waitForTimeout(300);console.log('prog:',await p.locator('.bd-prog .n').textContent(),'tabs done',await p.locator('.bd-tab.done').count());
console.log(await p.evaluate(()=>['s1','s2','s3','s4','s5','s6','s7'].map(i=>i+':'+document.querySelector('.bd-steps[data-id="'+i+'"]').classList.contains('all')).join(' ')));
await p.reload();await p.waitForTimeout(900);console.log('after reload:',await p.locator('.bd-prog .n').textContent(),'| d7:',(await p.locator('#d7 .tray .tv').first().textContent()).trim(),(await p.locator('#d7').getAttribute('class')),'| predict shown',await p.evaluate(()=>getComputedStyle(document.querySelector('#bd-predict-back')).display));
console.log('next:',(await p.locator('#bd-next h2').textContent()).trim());
console.log('ERR',errs);await b.close();})();
