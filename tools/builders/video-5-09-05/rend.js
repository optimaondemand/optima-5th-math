const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  await p.goto('file://'+process.cwd()+'/harness.html');
  await p.waitForTimeout(300);
  const TL=JSON.parse(fs.readFileSync('tl.json'));const fps=20,N=Math.ceil(TL.T*fps);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-i','narr.wav','-c:v','libx264','-pix_fmt','yuv420p','-preset','medium','-crf','21','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart','g5math-09-05-learn.mp4']);
  for(let i=0;i<N;i++){ await p.evaluate(t=>render(t), i/fps); const buf=await p.screenshot({type:'jpeg',quality:88}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r));
  await p.evaluate(t=>render(t), 55.0); await p.screenshot({path:'g5math-09-05-learn-poster.jpg',type:'jpeg',quality:85});
  await b.close(); console.log('done',N,'frames');
})();
