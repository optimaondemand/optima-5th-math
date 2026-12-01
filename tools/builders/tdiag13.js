// 5.11.05: what the wrong readings get told (mm misread, 10x)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-11-05.html');await p.waitForTimeout(800);
const cases=[['3.7','37'],['5.8','5.2'],['2.6','26'],['3.3','3.03'],['2','1'],['3.4','34'],['5.1','5.01'],['2.7','2.2']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a&&!x._u);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));i._u=1;return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
