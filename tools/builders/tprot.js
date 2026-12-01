// Unit 11 engine check (1 Dec 2026): the protractor piece (both zero sides, right scale, wrong scale, off-ray, reload)
// and the tower site (stages 0-9). Builds a scratch page from the served assets/builders/bd.js + bd.css.
const {chromium}=require('playwright');const fs=require('fs');
const A='../../assets/builders/';
fs.writeFileSync('/tmp/tprot.html','<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+fs.readFileSync(A+'bd.css','utf8')+'</style></head><body><div class="wrap">'+
 '<div class="bd-prot" id="p1" data-deg="65" data-zero="right"></div><div class="bd-prot" id="p2" data-deg="128" data-zero="left"></div><div id="sites"></div></div>'+
 "<script>window.BD_CFG={key:'tprot',unit:11,day:1,jobs:['s1']};window.BD_INIT=[];</script><script>"+fs.readFileSync(A+'bd.js','utf8')+'</script></body></html>');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/tprot.html');await p.waitForTimeout(600);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const tap=async(id,t,r)=>{const bb=await p.locator('#'+id+' svg').boundingBox();const a=t*Math.PI/180;const x=260+r*Math.cos(a),y=262-r*Math.sin(a);await p.mouse.click(bb.x+x/520*bb.width,bb.y+y/300*bb.height);await p.waitForTimeout(100);return (await p.locator('#'+id+' .bd-fb').textContent());};
console.log('p1 inner on ray :',await tap('p1',65,174));
console.log('p1 outer off ray:',await tap('p1',50,200));
console.log('p1 outer on ray :',await tap('p1',66,200),'|',await p.locator('#p1').getAttribute('class'));
console.log('p2 outer on ray :',await tap('p2',52,200));
console.log('p2 inner on ray :',await tap('p2',52,174));
await p.evaluate(()=>{const box=document.getElementById('sites');for(let k=0;k<=9;k++){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.style.width='300px';box.appendChild(s);BD.drawSite(s,k,{id:'s'+k,static:true,drawCords:true});}});
console.log('site stages drawn:',await p.locator('#sites svg').count(),'guide:',await p.evaluate(()=>BD.guide().name+' / '+BD.site().name));
await p.reload();await p.waitForTimeout(500);console.log('after reload p1:',await p.locator('#p1').getAttribute('class'),'p2:',await p.locator('#p2').getAttribute('class'));
console.log('ERR',errs);await b.close();})();
