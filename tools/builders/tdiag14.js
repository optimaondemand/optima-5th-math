// 5.11.06: what the typical wrong answers get told (180, one take-away short, forgot to halve, Lucia's equal corners)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-11-06.html');await p.waitForTimeout(800);
const cases=[['360','180'],['73','166'],['79','195'],['117','63'],['121','242'],['94','218'],['61','193'],['138','42']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a&&!x._u);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));i._u=1;return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
