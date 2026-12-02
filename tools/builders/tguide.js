// the guide in Canvas (Porter, 2 Dec 2026): inside a 9,000 px cross-origin frame at Canvas widths, the standing guide sits in a lane
// right of the page (no overlap), inside the part of the lesson on screen, at the top (book), the middle and the bottom; Start here starts closed
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const M='/home/claude/optima-4th-math';
const PAGE=process.argv[2]||'math-lesson-5-13-01-finding-the-ratio.html';
fs.writeFileSync('/tmp/par/index.html','<!DOCTYPE html><html><body style="margin:0"><div style="height:600px;background:#ddd">Canvas header stand-in</div><iframe src="http://127.0.0.1:8765/'+PAGE+'" style="width:100%;height:9000px;border:0"></iframe></body></html>');
(async()=>{const b=await chromium.launch();
for(const W of [900,1050,1200,1440]){const p=await b.newPage({viewport:{width:W,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.g|raw\.githubusercontent/,r=>r.abort());
await p.route(/optimaondemand\.github\.io\/optima-4th-math\//,r=>{const u=new URL(r.request().url());const f=path.join(M,u.pathname.replace('/optima-4th-math/',''));if(fs.existsSync(f))r.fulfill({path:f});else r.abort();});
/* /tmp/par/index.html: 600 px Canvas header + a 9,000 px iframe of PAGE on port 8765 */
await p.goto('http://127.0.0.1:8770/index.html');await p.waitForTimeout(3000);
let fr=null;for(let k=0;k<20&&!fr;k++){fr=p.frames().find(f=>f.url().includes(PAGE));if(!fr)await p.waitForTimeout(500);}if(!fr){console.log('frames',p.frames().map(f=>f.url()));process.exit(1);}
const out=[];
for(const y of [0,700,2200,4000,6500]){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(1300);
 const r=await fr.evaluate(()=>{const h=document.querySelector('.bd-helper'),w=document.querySelector('.wrap').getBoundingClientRect(),r=h.getBoundingClientRect();return {lane:h.classList.contains('lane'),gut:document.documentElement.classList.contains('bd-gutter'),op:getComputedStyle(h).opacity,top:r.top,bot:r.bottom,left:r.left,right:r.right,wr:w.right,wl:w.left};});
 const sy=await p.evaluate(()=>scrollY), ft=600-sy, top=ft+r.top, bot=ft+r.bot;
 out.push(`y${y}: ${r.lane?'lane':'face'}${r.gut?'+gutter':''} op${r.op} parent-y ${Math.round(top)}..${Math.round(bot)} ${top>=0&&bot<=860?'ON SCREEN':'OFF'} x ${Math.round(r.left)}..${Math.round(r.right)} page ${Math.round(r.wl)}..${Math.round(r.wr)}${r.left<r.wr&&r.lane?' OVERLAP':''}`);}
const st=await fr.evaluate(()=>document.querySelector('.bd-start').open);
console.log(W,'start open:',st);out.forEach(s=>console.log('  ',s));console.log('  ERR',errs);await p.close();}
await b.close();})();
