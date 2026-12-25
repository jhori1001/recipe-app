const {chromium}=require('playwright');const {spawn}=require('child_process');const [,,v]=process.argv,W=2,DUR=+(process.env.DUR||30),N=DUR*30;
(async()=>{const b=await chromium.launch();const buf={};let next=0;
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',v+'.wav','-t',''+DUR,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','30','-tune','animation','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','128k','-af','loudnorm=I=-15:TP=-2.5','-ar','48000','-movflags','+faststart','out/'+v+'.mp4'],{stdio:['pipe','inherit','inherit']});
let wr=0;const flush=async()=>{while(buf[wr]){const x=buf[wr];delete buf[wr];wr++;if(!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r))}};let lock=Promise.resolve();
await Promise.all([...Array(W)].map(async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/'+v+'.html');
 for(const t of [0,.1,.2,.3,.4,.5,.6,.7,.8,.9].map(k=>k*DUR))await p.evaluate(async t=>{go(t);document.body.offsetHeight;await document.fonts.ready},t);
 while(next<N){const i=next++;await p.evaluate(t=>go(t),i/30);buf[i]=await p.screenshot({type:'jpeg',quality:94});lock=lock.then(flush);}}));
await lock;await flush();ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log(v,'done',wr)})()
