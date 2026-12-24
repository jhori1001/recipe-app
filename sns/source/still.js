const {chromium}=require('playwright');const [,,v,...ts]=process.argv;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',v,e.message));
await p.goto('file://'+__dirname+'/'+v+'.html');await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>go(0));await p.waitForTimeout(300);
for(const t of ts){await p.evaluate(async t=>{go(t);await document.fonts.ready},+t);await p.screenshot({path:`st/${v}-${t}.jpg`,type:'jpeg',quality:80})}await b.close()})()
