// the answer arrow (1 Dec 2026): click sends the answer like Enter; one per box / fraction pair; none in the tight grids; no sideways scroll at 390
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ids=process.argv.slice(2);
for(const id of ids){const p=await b.newPage({viewport:{width:390,height:844}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-'+id+'.html');await p.waitForTimeout(700);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(700);
const r=await p.evaluate(()=>{const boxes=document.querySelectorAll('.bd-ans').length,go=document.querySelectorAll('.bd-go').length,fr=document.querySelectorAll('.bd-fr').length,grid=document.querySelectorAll('.bd-pvin .bd-ans, .bd-ldiv .bd-ans').length;
 document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('[hidden]').forEach(h=>h.hidden=false);
 const wide=[...document.querySelectorAll('.bd-go')].filter(g=>g.getBoundingClientRect().right>392).length;return {boxes,go,fr,grid,wide,sw:document.documentElement.scrollWidth};});
// click test on the first free box
const first=await p.evaluate(()=>{const i=[...document.querySelectorAll('.bd-ans')].find(x=>!x.closest('.bd-fr,.bd-pvin,.bd-ldiv'));return i?i.id:null});
let clk='';if(first){clk=await p.evaluate(id=>{const i=document.getElementById(id),g=i.nextElementSibling;i.value='999999';g.click();const c1=i.className;i.value=i.dataset.a.split('|')[0];g.click();return c1+' -> '+i.className+' | btn '+g.className;},first);}
console.log(id,JSON.stringify(r),'click:',clk,errs.length?errs:'');await p.close();}
await b.close();})();
