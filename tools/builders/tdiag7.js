// 5.10.07: what a wrong answer to a ÷ 0.1 / ÷ 0.01 box says (no .bd-share on this page, so the author hint carries the mix-up)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-10-07.html');await p.waitForTimeout(800);
const cases=[['1040','10.4'],['1040','10400'],['1040','104.0'],['1060','10.6'],['9500','950'],['740','74.0'],['740','74'],['8700','870'],['8100','81'],['14300','1430'],['11.8','1180'],['1180','11.8'],['10','1'],['820','821'],['12900','1290']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
