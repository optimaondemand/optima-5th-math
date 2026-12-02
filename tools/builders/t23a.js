// 5.13.01 keyboard path for the ratio rows: + / - on a row, the loop knob with arrows and Enter; plus the static pictures
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:3000}});await p.route(/fonts|githubusercontent|github\.io/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/preview-5-13-01.html');await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1000);
const fb=id=>p.$eval('#'+id+' .bd-fb',e=>e.textContent);
await p.focus('#R1 .rarow[data-i="0"]');for(let k=0;k<9;k++)await p.keyboard.press('+');console.log('front +9',await fb('R1'));
await p.keyboard.press('-');await p.keyboard.press('+');console.log('front -1 +1',await fb('R1'));
await p.focus('#R1 .rarow[data-i="1"]');for(let k=0;k<17;k++)await p.keyboard.press('Enter');console.log('side',await fb('R1'),await p.$eval('#R1',e=>e.className));
await p.evaluate(()=>document.querySelector('.bd-tab[data-tab=learn]').click());await p.waitForTimeout(300);
await p.focus('#R2 .raknob');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');console.log('R2 k2',await fb('R2'));
await p.focus('#R2 .raknob');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');console.log('R2 k3',await fb('R2'),await p.$eval('#R2',e=>e.className));
console.log('static',await p.evaluate(()=>['EQ','SI','OP'].map(i=>i+': '+document.querySelector('#'+i+' .bd-rread').textContent+' ropes '+document.querySelectorAll('#'+i+' .rarope').length).join(' | ')));
console.log('ERR',errs);await b.close();})();
