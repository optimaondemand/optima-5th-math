// 5.10.04 playthrough: Place-the-point tool, every job, reload, prediction payback, hand targets
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
await p.goto('file://'+process.cwd()+'/preview-5-10-04.html');await p.waitForTimeout(1200);
const hand=async(lab)=>{await p.waitForTimeout(250);const r=await p.evaluate(()=>{return [...document.querySelectorAll('.bd-steps')].filter(g=>g.querySelector('.bd-step.now')&&g.offsetParent).map(g=>{const h=g.querySelector('.bd-hand');const st=g.querySelector('.bd-step.now');if(!h)return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> (no hand)';const t=h._t;return g.dataset.id+':'+st.dataset.t.slice(0,30)+' -> '+(t?(t.tagName+'.'+[...t.classList].join('.')+' "'+(t.textContent||'').trim().slice(0,14)+'"'):'?')})});console.log('HAND',lab,JSON.stringify(r));};
const fill=async(sel,vals)=>{const ins=p.locator(sel+' .bd-step.now .bd-ans');const n=await ins.count();if(n!==vals.length)console.log('!! count',sel,n,vals);for(let i=0;i<n;i++){await ins.nth(i).fill(String(vals[i]));await ins.nth(i).press('Enter');}await p.waitForTimeout(250);};
const sel=async(sc,vals)=>{const s=p.locator(sc+' .bd-step.now .bd-sel');const n=await s.count();if(n!==vals.length)console.log('!! sel',sc,n);for(let i=0;i<n;i++)await s.nth(i).selectOption(vals[i]);await p.waitForTimeout(250);};
const fb=async(id)=>(await p.locator('#'+id+' .bd-fb').textContent()).trim();
const hide=async(id)=>{await hand(id+' hide');await p.locator('#'+id+' .hide').click();await p.waitForTimeout(200);};
const count=async(id,wrongFirst)=>{await hand(id+' count');if(wrongFirst){await p.locator('#'+id+' .dg:not(.af)').first().click();console.log(id,'before-point tap:',await fb(id));}
  const n=await p.locator('#'+id+' .dg.af').count();for(let i=0;i<n;i++){await p.locator('#'+id+' .dg.af').nth(i).click();await p.waitForTimeout(80);}console.log(id,'count:',(await p.locator('#'+id+' .pt-count').textContent()).trim());};
const place=async(id,P,zeros,wrong)=>{await hand(id+' place');if(wrong!=null){await p.locator('#'+id+' .gap[data-r="'+wrong+'"]').click();console.log(id,'wrong gap',wrong,':',await fb(id));}
  for(let z=0;z<zeros;z++){await p.locator('#'+id+' .z').click();await p.waitForTimeout(80);}
  await p.locator('#'+id+' .gap[data-r="'+P+'"]').click();await p.waitForTimeout(250);console.log(id,'=>',(await p.locator('#'+id+' .bd-shiftnum').textContent()).trim(),'|',await fb(id));};
// Warm-Up prediction (window choice) then Job 1
await p.evaluate(()=>{const k='g5bd-5-10-04';const s=JSON.parse(localStorage.getItem(k)||'{}');s['w1-predict']='b';localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1000);
await p.locator('#j1').scrollIntoViewIfNeeded();await hand('j1 est');
await hide('p1');await fill('#j1',['2,546']);await fill('#j1',['28']);await count('p1',true);await place('p1',2,0,3);
console.log('predict before box:',await p.locator('#bd-predict-back').isVisible());
await fill('#j1',['25.46']);console.log('predict:',(await p.locator('#bd-predict-back').textContent()).slice(0,160));
await p.locator('#j1').screenshot({path:'shots/e-j1.png'});
await p.locator('.bd-tab[data-tab=learn]').click();await p.waitForTimeout(400);
await fill('#j2',['5.4']);await hide('p2');await fill('#j2',['5368']);await count('p2');await place('p2',3,0,2);await fill('#j2',['5.368']);await sel('#j2',['Yes']);
await p.locator('#j2').screenshot({path:'shots/e-j2.png'});
await p.locator('.bd-nextst[data-go="2"]').click();await p.waitForTimeout(400);
await hide('p3');await fill('#j3',['4187']);await count('p3');await place('p3',3,0,2);await fill('#j3',['4.187']);await fill('#j3',['7.029','4.26']);
await fill('#j4',['96']);await sel('#j4',['No']);await hide('p4');await fill('#j4',['9454']);await count('p4');await place('p4',2,0,3);await fill('#j4',['94.54']);await fill('#j4',['6.664','8.526']);
await hide('p5');await fill('#j5',['91']);await count('p5');await place('p5',3,1,2);await fill('#j5',['0.091']);await fill('#j5',['0.068','0.099']);
await p.locator('#j5').screenshot({path:'shots/e-j5.png'});
await p.locator('.bd-nextst[data-go="3"]').click();await p.waitForTimeout(400);
await fill('#j6',['80']);await hide('p6');await fill('#j6',['8085']);await count('p6');await place('p6',2,0);await fill('#j6',['80.85']);await sel('#j6',['Yes']);
await hide('p7');await fill('#j6',['64']);await count('p7');await place('p7',3,2);await fill('#j6',['0.064']);
await p.locator('#j6').screenshot({path:'shots/e-j6.png'});
await fill('#j7',['3.4']);await fill('#j7',['3.486']);await p.locator('#why04').fill('About 17 x 0.2 = 3.4, so 34.86 is ten times too big. Three places.');
await p.locator('.bd-nextst[data-go="swyk"]').click();await p.waitForTimeout(400);
const sw=p.locator('#j8 .bd-ans');const v=['2.261','0.056','10.716'];for(let i=0;i<3;i++){await sw.nth(i).fill(v[i]);await sw.nth(i).press('Enter');}
await p.locator('#prove').fill('She counted only one place. 0.6 has one and 15.8 has one, so two places: 9.48. 16 x 0.6 is about 9.6.');
await p.waitForTimeout(300);console.log('prog:',await p.locator('.bd-prog .n').textContent(),'tabs done',await p.locator('.bd-tab.done').count());
const jobsDone=await p.evaluate(()=>['s1','s2','s3','s4','s5','s6','s7'].map(i=>i+':'+document.querySelector('.bd-steps[data-id="'+i+'"]').classList.contains('all')).join(' '));console.log(jobsDone);
await p.reload();await p.waitForTimeout(900);console.log('after reload:',await p.locator('.bd-prog .n').textContent(),'| p7:',(await p.locator('#p7 .bd-shiftnum').textContent()).trim(),'| predict shown',await p.evaluate(()=>getComputedStyle(document.querySelector('#bd-predict-back')).display));
console.log('next:',(await p.locator('#bd-next h2').textContent()).trim());
console.log('ERR',errs);await b.close();})();
