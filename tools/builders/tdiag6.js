const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-10-06.html');await p.waitForTimeout(800);
const cases=[['3.45','3.4 r 2'],['3.45','34.5'],['3.45','3.4'],['1.715','1.71 R2'],['1.715','1.71'],['5.45','545'],['5.45','54.5'],['0.225','2.25'],['0.225','0.0225'],['0.225','.225'],['2.465','2.46'],['1.525','15.25'],['1.505','1.55'],['1.505','1.5'],['2.425','2.42'],['0.025','0.25'],['8.35','83.5']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const m=i.parentNode.querySelector('.bd-afb')||i.nextElementSibling;const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
