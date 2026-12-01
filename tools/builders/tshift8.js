// 5.10.08: slide chart in x 10 / x 100 mode against exact arithmetic (300 random tenths/hundredths/whole numbers, plus the page's own 11 charts)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/preview-5-10-08.html');await p.waitForTimeout(800);
const ex=(s,k)=>{let [i,f='']=s.split('.');f=f.padEnd(k,'0');let w=(i+f.slice(0,k)).replace(/^0+(?=\d)/,'');let r=f.slice(k).replace(/0+$/,'');return r?w+'.'+r:w;};
const cases=[];for(let i=0;i<300;i++){const kind=i%3;let n=kind===0?String(1+Math.floor(Math.random()*999)):kind===1?(Math.floor(Math.random()*99)+'.'+(1+Math.floor(Math.random()*9))):('0.0'+(1+Math.floor(Math.random()*9)));const by=(kind===2||i%5===0)?'100':'10';cases.push([n,by,ex(n,by==='10'?1:2)]);}
await p.evaluate(cases=>{const box=document.createElement('div');document.body.appendChild(box);cases.forEach(([n,by],k)=>{const h=document.createElement('div');h.className='bd-shift';h.id='tx'+k;h.setAttribute('data-op','mul');h.setAttribute('data-num',n);h.setAttribute('data-by',by);h.setAttribute('data-cols','Thousands,Hundreds,Tens,Ones,Tenths,Hundredths');box.appendChild(h);BD.Shift(h);h.querySelector('.sx').click();});},cases);
await p.waitForTimeout(1500);
const bad=await p.evaluate(cases=>cases.map(([n,by,want],k)=>{const got=document.querySelector('#tx'+k+' .bd-shiftnum b').textContent.replace(/,/g,'');const fb=document.querySelector('#tx'+k+' .bd-fb').textContent;const ok=got===want&&fb.includes(by==='10'?'1 place to the left':'2 places to the left');return ok?null:[n,by,got,want,fb];}).filter(Boolean),cases);
console.log('random',cases.length,'bad',bad.length,JSON.stringify(bad.slice(0,5)));
// page charts
const pg=await p.evaluate(()=>[...document.querySelectorAll('.bd-shift[id^=m]')].map(h=>[h.id,h.dataset.num,h.dataset.by]));
for(const [id,n,by] of pg){await p.evaluate(id=>{document.querySelector('#'+id).closest('.bd-panel').hidden=false;const st=document.querySelector('#'+id).closest('.bd-station');if(st)st.hidden=false;document.querySelector('#'+id+' .sx').click()},id);}
await p.waitForTimeout(1000);
for(const [id,n,by] of pg){const got=(await p.locator('#'+id+' .bd-shiftnum b').textContent()).replace(/,/g,'');const cells=await p.evaluate(i=>[...document.querySelectorAll('#'+i+' .cell')].map(c=>c.textContent||'_').join(''),id);console.log(id,n,'x',by,'=',got,got===ex(n,by==='10'?1:2)?'OK':'BAD','cells',cells);}
await b.close();})();
