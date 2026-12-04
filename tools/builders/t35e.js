// 5.15.04 playthrough on tlib.js: windows, the fraction strips with real drags (a wrong strip, a reload, the right strip, shading short and
// long in whole parts, the right count), the keyboard path on J2 (strip by Enter, parts by arrows), strips, selects, writing, payback,
// hands, 7 of 7, site day 4 (the great dome), reload, statics
const T=require('./tlib.js');
(async()=>{const t=await T.open('5-15-04'),{p}=t;
await t.window('win1');
await t.hand('j1');
t.log('F1 start',await t.fb('F1'),'|',await t.read('F1'));
t.log('F1 lay before strip',await t.floor('F1',30));
t.log('F1 strip 20',await t.frame('F1',20),'|',await t.read('F1'));
await t.reload();
t.log('F1 after reload',await p.evaluate(()=>JSON.stringify(document.getElementById('F1')._pc.st)),'|',await t.fb('F1'));
t.log('F1 strip 25',await t.frame('F1',25),'|',await t.read('F1'),'|',await t.cls('F1'));
await t.hand('j1 shade');
t.log('F1 short (tile 61 -> 64)',await t.floor('F1',61));
t.log('F1 long 72',await t.floor('F1',72));
t.log('F1 right 68',await t.floor('F1',67),'|',await t.read('F1'),'|',await t.cls('F1'));
await t.hand('j1 step2');await t.fill('[data-id="s1"]',[4,68,68]);
t.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,240)),await t.prog());
await t.tab('learn');
await t.hand('j2');t.log('F2 start',await t.fb('F2'));
await p.focus('#F2 .pcframe[data-b="25"]');await p.keyboard.press('Enter');await p.waitForTimeout(200);t.log('F2 key strip 25',await t.fb('F2'),'| focus',await p.evaluate(()=>document.activeElement.className.baseVal||document.activeElement.tagName));
await t.keys('#F2 .bd-pcsvg',[...Array(7).fill('ArrowDown'),'Enter']);t.log('F2 keys 84',await t.fb('F2'));
await t.keys('#F2 .bd-pcsvg',['ArrowRight','Enter']);t.log('F2 keys right 88',await t.fb('F2'),'|',await t.read('F2'),'|',await t.cls('F2'));
await t.hand('j2 step2');await t.fill('[data-id="s2"]',[88,88]);t.log('J2',await t.prog());
await t.station(2);
await t.hand('j3');await t.sel('[data-id="s3"]',['multiply by 4']);await t.hand('j3 step2');await t.fill('[data-id="s3"]',[56,56]);t.log('J3',await t.prog());
await t.hand('j4');await t.sel('[data-id="s4"]',['4 squares']);await t.hand('j4 step2');await t.fill('[data-id="s4"]',[32,32]);t.log('J4',await t.prog());
await t.station(3);
await t.hand('j5');await t.fill('[data-id="s5"]',[22,22,74,94]);t.log('J5',await t.prog());
await t.hand('j6');await t.fill('[data-id="s7"]',[86]);await t.sel('[data-id="s7"]',['9/10']);await t.hand('j6 b');await t.write('why04','As percents both are out of 100, so I just compare 86 and 90.');t.log('J6',await t.prog());
await t.swyk([66,98],'4','No. Adding 75 changes the amount. Multiply the top and the bottom by 4: 14/25 = 56/100 = 56%.');
await t.window('win3',5);
await t.site();
await t.end(['F1','F2'],['EQ','RU','KM','EL','OP']);
})();
