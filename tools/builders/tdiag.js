const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-10-05.html');await p.waitForTimeout(800);
const cases=[['2.28','22.8'],['2.28','0.228'],['2.28','228'],['1.54','15.4'],['1.206','1.26'],['1.206','1.026'],['1.53','1.11'],['0.136','1.36'],['0.136','0.0136'],['0.136','.136'],['2.104','2.14'],['0.175','1.75'],['3.204','3.24'],['2.008','2.8'],['2.008','2.08'],['1.46','14.6'],['1.21','12.1'],['0.703','0.73']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const m=i.parentNode.querySelector('.bd-afb')||i.nextElementSibling;const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
