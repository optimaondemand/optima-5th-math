// entity check (1 Dec 2026): play every window to the end on each page and look for raw "&#" or "&amp;" text anywhere visible
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ids=process.argv.slice(2);
for(const id of ids){const p=await b.newPage({viewport:{width:1200,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-'+id+'.html');await p.waitForTimeout(700);
const raw=async()=>p.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement&&n.parentElement.closest('script,style,noscript,template'))continue;if(/&(#\d+|[a-z]+);/.test(n.nodeValue))out.push(n.nodeValue.trim().slice(0,60));}
 document.querySelectorAll('[aria-label],[alt],[title]').forEach(e=>['aria-label','alt','title'].forEach(a=>{const v=e.getAttribute(a);if(v&&/&(#\d+|[a-z]+);/.test(v))out.push(a+': '+v.slice(0,50));}));return out;});
let found=await raw();
// play each window through (mute audio), picking the first choice where asked
for(const w of await p.$$('.bd-win')){await p.evaluate(()=>{document.querySelectorAll('[hidden]').forEach(h=>h.hidden=false);});
 for(let k=0;k<20;k++){const r=await w.evaluate(w=>{const st=w.querySelector('.bd-wplay, .start, button.play');const nx=[...w.querySelectorAll('button')].find(b=>/Next|Close window|Step into/.test(b.textContent)&&!b.disabled);w.querySelectorAll('.hot, [data-hot]').forEach(h=>h.click());const ch=w.querySelector('.bd-choice button, .choice button');if(ch&&!ch.classList.contains('on'))ch.click();if(nx){nx.click();return nx.textContent;}return null;});if(!r)break;await p.waitForTimeout(150);}
 found=found.concat(await raw());}
// museum: reveal every find
await p.evaluate(()=>{document.querySelectorAll('.bd-mdet').forEach(d=>d.open=true);});
found=found.concat(await raw());
console.log(id,found.length?JSON.stringify([...new Set(found)].slice(0,6)):'clean',errs.length?errs:'');await p.close();}
await b.close();})();
