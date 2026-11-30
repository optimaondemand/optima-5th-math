// box sweep on every builders preview: each box accepts each data-a alternative (+ trailing-zero form for decimals), has a hint; selects accept data-a
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ids=process.argv.slice(2);
for(const id of ids){const p=await b.newPage();await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-'+id+'.html');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const bad=[];let n=0,s=0;
 document.querySelectorAll('.bd-ans').forEach(i=>{n++;if(!i.dataset.hint)bad.push('nohint '+i.id+' '+i.dataset.a);
  for(const a of i.dataset.a.split('|')){const forms=[a];if(/\./.test(a))forms.push(a+'0');for(const f of forms){i.value=f;i.dispatchEvent(new Event('change'));if(!i.classList.contains('ok'))bad.push('reject '+i.id+' '+f);}}
  i.value='';i.dispatchEvent(new Event('change'));});
 document.querySelectorAll('select.bd-sel').forEach(x=>{s++;x.value=x.dataset.a;x.dispatchEvent(new Event('change'));if(!x.classList.contains('ok'))bad.push('sel '+x.dataset.a);if(!x.dataset.hint)bad.push('sel nohint');x.value='';x.dispatchEvent(new Event('change'));});
 return {n,s,bad};});
console.log(id,r.n,'boxes',r.s,'selects',r.bad.length?JSON.stringify(r.bad.slice(0,8)):'OK',errs.length?errs:'');
await p.evaluate(()=>localStorage.clear());await p.close();}
await b.close();})();
