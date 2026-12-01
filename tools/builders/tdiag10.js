// 5.11.02: what each mix-up's wrong answer gets told in the boxes (other scale, the offset kept, off by a little)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-11-02.html');await p.waitForTimeout(800);
const cases=[['39','141'],['141','39'],['180','90'],['116','64'],['64','116'],['151','61'],['131','49'],['90','180'],['62','118'],['118','62'],['137','43'],['76','21'],['159','104'],['83','97'],['152','28'],['143','37'],['17','163'],['163','73']];
const r=await p.evaluate((cases)=>cases.map(([a,w])=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>x.dataset.a===a&&!x._u);if(!i)return a+' NOBOX';i.value=w;i.dispatchEvent(new Event('change'));const t=(i.nextElementSibling||{}).textContent;i.value='';i.dispatchEvent(new Event('change'));i._u=1;return a+' <- '+w+' : '+t;}),cases);
console.log(r.join('\n'));await b.close();})();
