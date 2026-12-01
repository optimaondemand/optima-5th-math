// 5.10.07: the slide chart in ÷ 0.1 / ÷ 0.01 mode against exact arithmetic (300 random whole numbers, plus the page's own charts)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-10-07.html');await p.waitForTimeout(800);
const cases=[];for(let i=0;i<300;i++){const n=1+Math.floor(Math.random()*(i<150?99:999));cases.push([n,i%2?'0.1':'0.01']);}
await p.evaluate(cases=>{const box=document.createElement('div');box.id='tbox';document.body.appendChild(box);cases.forEach(([n,by],k)=>{const h=document.createElement('div');h.className='bd-shift';h.id='tx'+k;h.setAttribute('data-op','div');h.setAttribute('data-num',String(n));h.setAttribute('data-by',by);h.setAttribute('data-cols','Ten-thousands,Thousands,Hundreds,Tens,Ones,Tenths'.replace('Ten-thousands,',''));box.appendChild(h);BD.Shift(h);h.querySelector('.sx').click();});},cases);
await p.waitForTimeout(1500);
const bad=await p.evaluate(cases=>cases.map(([n,by],k)=>{const want=String(by==='0.1'?n*10:n*100);const got=document.querySelector('#tx'+k+' .bd-shiftnum b').textContent.replace(/,/g,'');const fb=document.querySelector('#tx'+k+' .bd-fb').textContent;const ok=got===want&&fb.includes(by==='0.1'?'1 place to the left':'2 places to the left');return ok?null:[n,by,got,want,fb];}).filter(Boolean),cases);
console.log('random cases',cases.length,'bad',bad.length,JSON.stringify(bad.slice(0,5)));
await b.close();})();
