// 5.12.01 keyboard path for .bd-level: Enter picks up, focus the target, Enter puts down / pours one step; Escape puts back
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1150,height:900}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-12-01.html?steps=0');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{document.querySelectorAll('[hidden]').forEach(h=>h.hidden=false);});
const key=async(id,i,k)=>{await p.focus('#'+id+' .lstack[data-i="'+i+'"]');await p.keyboard.press(k);await p.waitForTimeout(30);};
const st=id=>p.evaluate(id=>JSON.stringify(document.getElementById(id)._level.st)+' '+document.getElementById(id).className+' | '+document.querySelector('#'+id+' .bd-fb').textContent.slice(0,80),id);
// L1 by keys
const mv=[[0,1],[0,1],[0,1],[4,3],[4,3],[2,3],[5,3]];for(const [f,t] of mv){await key('L1',f,'Enter');await key('L1',t,'Enter');}
console.log('L1',await st('L1'));
// Escape
await key('L4',3,'Enter');await p.keyboard.press('Escape');console.log('esc',await st('L4'));
// L2 jars by keys: pour 2.5 from jar1 to jar2 (10 presses), 0.5 from jar3 to jar4... 9,3,8,6 -> 6.5: 1->2 x10 (2.5), 3->4 x2 (0.5), 3->2 x4 (1.0)
await key('L2',0,'Enter');for(let i=0;i<10;i++)await key('L2',1,'Enter');await key('L2',1,'Escape');
await key('L2',2,'Enter');for(let i=0;i<2;i++)await key('L2',3,'Enter');for(let i=0;i<4;i++)await key('L2',1,'Enter');await p.keyboard.press('Escape');
console.log('L2 level',await st('L2'));
for(const j of [0,1,2,3]){await key('L2',j,'Enter');for(let i=0;i<27;i++){const has=await p.evaluate(j=>document.getElementById('L2')._level.st.v[j]>0,j);if(!has)break;await key('L2','H','Enter');}await p.keyboard.press('Escape');}
console.log('L2 total',await st('L2'));
for(let r=0;r<140;r++){const s=JSON.parse((await st('L2')).split('} ')[0]+'}');if(s.b<=0)break;const lo=s.v.indexOf(Math.min(...s.v));await key('L2','H','Enter');await key('L2',lo,'Enter');await p.keyboard.press('Escape');}
console.log('L2 share',await st('L2'));
// L5 pile + deal by keys
for(const f of [0,1,2,3]){await key('L5',f,'Enter');await key('L5','H','Enter');}
console.log('L5 pile',await st('L5'));
for(let r=0;r<30;r++){const s=JSON.parse((await st('L5')).split('} ')[0]+'}');if(s.p<=0)break;const tot=s.v.map((x,i)=>x+s.fr[i]/4);const lo=tot.indexOf(Math.min(...tot));await key('L5','H','Enter');await key('L5',lo,'Enter');}
console.log('L5 deal',await st('L5'));
console.log('ERR',errs);await b.close();})();
