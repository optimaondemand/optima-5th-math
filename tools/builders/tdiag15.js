// 5.11.07: what typical wrong answers get told (Marco's across-from, Lucia's tips, Piero's 720, one take-away short, 180 for 360)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-11-07.html');await p.waitForTimeout(800);
const cases=[['360','180'],['118','41'],['139','62'],['46','56'],['129','119'],['83','117'],['126','252'],['114','66'],['90','64'],['101','79']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a&&!x._u);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));let n=i.nextElementSibling;while(n&&!n.classList.contains('bd-afb'))n=n.nextElementSibling;const t=(n||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));i._u=1;return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
