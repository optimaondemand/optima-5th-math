// 5.11.01: what each mix-up's wrong answer gets told in the boxes (other scale, the offset kept, off by a little)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-11-01.html');await p.waitForTimeout(800);
const cases=[['34','146'],['34','35'],['66','114'],['41','139'],['22','158'],['149','31'],['56','124'],['69','111'],['63','73'],['27','42'],['91','109'],['127','53'],['87','93'],['14','166'],['180','90'],['121','59'],['16','164']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
