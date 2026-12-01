// 5.10.08: what each mix-up's wrong answer gets told (scaled only one, different powers, undone x 10)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-10-08.html');await p.waitForTimeout(800);
const cases=[['465','46.5'],['465','4650'],['445','44.5'],['2550','255'],['2550','25500'],['285','28.5'],['575','57.5'],['205','25'],['1860','186'],['10200','1020'],['2260','226'],['278','27.8'],['605','65'],['2180','218'],['245','24.5'],['131','13.1'],['655','65.5'],['4','0.4']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
