// 5.12.02 .bd-level new modes by real mouse drags and by keyboard: fill (spare pile → slots), missing (extras into slots), order (swap whole stacks)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1150,height:30000},reducedMotion:'reduce'});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-12-02.html?steps=0');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{document.querySelectorAll('[hidden]').forEach(h=>h.hidden=false);Element.prototype.scrollIntoView=function(){};window.scrollTo=function(){};});
const scr=(id,x,y)=>p.evaluate(([id,x,y])=>{const h=document.getElementById(id),L=h._level,svg=h.querySelector('svg'),r=svg.getBoundingClientRect();return [r.left+x/L.W*r.width,r.top+y/L.H*r.height];},[id,x,y]);
const L=id=>p.evaluate(id=>{const L=document.getElementById(id)._level;return {v:L.st.v.slice(),p:L.st.p,g:L.st.g,lab:L.st.lab.slice(),uh:L.uh,BASE:L.BASE,sx:[...Array(L.N).keys()].map(i=>L.sx(i)),HX:L.HX,cls:document.getElementById(id).className,msg:document.querySelector('#'+id+' .bd-fb').textContent.slice(0,110)};},id);
const drag=async(id,a,c)=>{const A=await scr(id,...a),C=await scr(id,...c);await p.mouse.move(A[0],A[1]);await p.mouse.down();await p.mouse.move(C[0],C[1]-30,{steps:8});await p.mouse.up();await p.waitForTimeout(120);};
// fill L1 (target 8, 6 piles) by handfuls from the heap
for(let r=0;r<40;r++){const s=await L('L1');if(s.cls.includes('done'))break;const t=s.v.findIndex(x=>x<8);const need=8-s.v[t];
  const top=s.p-1,col=Math.floor(top/10),rowTop=top%10;const take=Math.min(need,rowTop+1);const k=top-take+1;const pos=await p.evaluate(k=>document.getElementById('L1')._level.heapPos(k),k);
  await drag('L1',[pos[0],pos[1]-10],[s.sx[t],s.BASE-100]);}
console.log('L1',JSON.stringify(await L('L1')));
// over-fill attempt message
// missing L3 (16,17,? target 13): move tops of Mon and Tue into Wed
for(const f of [0,1]){let s=await L('L3');const extra=s.v[f]-13;const k=s.v[f]-extra;await drag('L3',[s.sx[f],s.BASE-(k+0.5)*s.uh],[s.sx[2],s.BASE-100]);}
console.log('L3',JSON.stringify(await L('L3')));
// order L5 (9,4,12,6,7) by swapping whole stacks (selection sort)
for(let r=0;r<8;r++){const s=await L('L5');if(s.cls.includes('done'))break;let i=s.v.findIndex((x,j)=>j&&x<s.v[j-1]);if(i<0)break;let lo=i-1;for(let j=lo;j<5;j++)if(s.v[j]<s.v[lo])lo=j;let tgt=s.v.findIndex(x=>x>s.v[lo]);
  await drag('L5',[s.sx[lo],s.BASE-0.5*s.uh],[s.sx[tgt],s.BASE-100]);}
console.log('L5',JSON.stringify(await L('L5')));
// keyboard: L2 missing then order
const key=async(id,i,k)=>{await p.focus('#'+id+' .lstack[data-i="'+i+'"]');await p.keyboard.press(k);await p.waitForTimeout(20);};
for(let r=0;r<20;r++){const s=await L('L2');if(s.g>0)break;const f=s.v.findIndex(x=>x>11);const t=s.v.findIndex(x=>x<11);await key('L2',f,'Enter');await key('L2',t,'Enter');}
console.log('L2 missing',JSON.stringify(await L('L2')));
for(let r=0;r<10;r++){const s=await L('L2');if(s.cls.includes('done'))break;let lo=-1;for(let j=0;j<5;j++){if(j&&s.v[j]<s.v[j-1]){lo=j;break;}}if(lo<0)break;let m=lo;for(let j=lo;j<5;j++)if(s.v[j]<s.v[m])m=j;let tgt=s.v.findIndex(x=>x>s.v[m]);await key('L2',m,'Enter');await key('L2',tgt,'Enter');}
console.log('L2 order',JSON.stringify(await L('L2')));
// fill L4 by keys (one plank at a time)
for(let r=0;r<80;r++){const s=await L('L4');if(s.cls.includes('done'))break;const t=s.v.findIndex(x=>x<11);await key('L4','H','Enter');await key('L4',t,'Enter');}
console.log('L4 keys',JSON.stringify(await L('L4')));
await p.reload();await p.waitForTimeout(800);console.log('reload',await p.evaluate(()=>['L1','L2','L3','L4','L5','L6'].map(i=>i+':'+document.getElementById(i).className.replace('bd-level','')).join(' |')));
console.log('ERR',errs);await b.close();})();
