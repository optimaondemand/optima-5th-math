// 5.15.02 playthrough on tlib.js: windows, the block frames with real drags (lay 56, a frame that leaves stones over, a smaller frame that fits,
// a reload between the frames, the biggest frame), the keyboard path on J2 (lay + frames), strips, selects, writing, payback, hands, 7 of 7,
// site day 2 (walls and piers), reload, static panels with frames
const T=require('./tlib.js');
(async()=>{const t=await T.open('5-15-02'),{p}=t;
await t.window('win1');
await t.hand('j1');
t.log('F1 start',await t.fb('F1'));
t.log('F1 frame before laying',await p.evaluate(()=>document.querySelectorAll('#F1 .pcframe').length));
t.log('F1 short 50',await t.floor('F1',50));
t.log('F1 right 56',await t.floor('F1',56),'|',await t.read('F1'),'|',await t.cls('F1'),'| frames',await p.evaluate(()=>document.querySelectorAll('#F1 .pcframe').length));
await t.hand('j1 frames');
t.log('F1 frame 5',await t.frame('F1',5),'|',await t.read('F1'));
t.log('F1 frame 2',await t.frame('F1',2),'|',await t.read('F1'));
await t.reload();
t.log('F1 after reload',await p.evaluate(()=>JSON.stringify(document.getElementById('F1')._pc.st)),'|',await t.fb('F1'),'|',await t.read('F1'));
t.log('F1 drag off',await (async()=>{const q=await p.evaluate(()=>{const r=document.getElementById('F1')._pc;return r.fr(10);});await t.mv(await t.S('F1',q[0],q[1]),await t.S('F1',q[0],q[1]+30));return t.fb('F1');})());
t.log('F1 frame 4',await t.frame('F1',4),'|',await t.read('F1'),'|',await t.cls('F1'));
await t.hand('j1 step2');await t.fill('[data-id="s1"]',[56,14,25]);
t.log('payback',await p.evaluate(()=>document.getElementById('bd-predict-back').textContent.slice(0,240)),await t.prog());
await t.tab('learn');
await t.hand('j2');t.log('F2 start',await t.fb('F2'));
await t.keys('#F2 .bd-pcsvg',[...Array(8).fill('ArrowDown'),...Array(8).fill('ArrowRight'),'Enter']);t.log('F2 keys laid 88',await t.fb('F2'),'| focus',await p.evaluate(()=>document.activeElement.getAttribute('data-b')));
await p.keyboard.press('Enter');t.log('F2 key frame 2',await t.fb('F2'));
await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Enter');t.log('F2 key frame 5',await t.fb('F2'),'| focus',await p.evaluate(()=>document.activeElement.getAttribute('data-b')));
await p.keyboard.press('Shift+Tab');await p.keyboard.press('Enter');t.log('F2 key frame 4',await t.fb('F2'),'|',await t.read('F2'),'|',await t.cls('F2'));
await t.hand('j2 step2');await t.fill('[data-id="s2"]',[88,22,25]);t.log('J2',await t.prog());
await t.station(2);
await t.hand('j3');await t.sel('[data-id="s3"]',['even']);await t.hand('j3 step2');await t.fill('[data-id="s3"]',[23,25]);t.log('J3',await t.prog());
await t.hand('j4');await t.sel('[data-id="s4"]',['100']);await t.hand('j4 step2');await t.fill('[data-id="s4"]',[100,33,50]);t.log('J4',await t.prog());
await t.station(3);
await t.hand('j5');await t.fill('[data-id="s5"]',[3,5,37,50,11,50]);t.log('J5',await t.prog());
await t.hand('j6');await t.fill('[data-id="s7"]',[43,50]);await t.sel('[data-id="s7"]',['43/50']);await t.hand('j6 b');await t.write('why02','When no number bigger than 1 divides both the top and the bottom, the fraction is in simplest form.');t.log('J6',await t.prog());
await t.swyk([49,50,23,50],'100','No. 46 and 100 are both even, so a block of 2 still fits: 46/100 = 23/50.');
await t.window('win3',5);
await t.site();
await t.end(['F1','F2'],['EQ','RU','KM','EL','OP']);
})();
