// 5.11.02: what each mix-up's wrong answer gets told in the boxes (other scale, the offset kept, off by a little)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-11-03.html');await p.waitForTimeout(800);
const cases=[['6.4','6.3'],['5.7','57'],['6.6','6.4'],['3.1','31'],['7.5','7.2'],['5.9','6'],['163','17']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a&&!x._u);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));i._u=1;return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
