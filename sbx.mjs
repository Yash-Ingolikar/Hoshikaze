// loads the built game in a sandboxed frame and plays it in real time through the real buttons
import{createRequire}from'module';const{chromium}=createRequire(import.meta.url)('playwright');import fs from'fs';import http from'http';
const S=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(q.url=='/g'?fs.readFileSync('Hoshikaze.html'):'<body style="margin:0"><iframe src="/g" sandbox="allow-scripts allow-pointer-lock" style="border:0;width:100vw;height:100vh"></iframe>')}).listen(8099);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:900,height:506}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('CE',m.text().slice(0,300)));
await p.goto('http://localhost:8099/');const f=p.frames()[1]||p.frame({url:/\/g/});await f.waitForFunction('window.ready',{timeout:100000});await p.waitForTimeout(3000);await p.screenshot({path:'shots/p1.jpg',type:'jpeg'});
console.log(await f.evaluate(()=>[...document.querySelectorAll('#title button')].map(b=>b.textContent).join('|')));
await f.evaluate(()=>document.querySelector('#title button').click());await p.waitForTimeout(12000);await p.screenshot({path:'shots/p2.jpg',type:'jpeg'});
for(let i=0;i<14;i++){await p.keyboard.press(i%2?'Enter':'Escape');await p.mouse.click(450,300);await p.waitForTimeout(1500);if(await f.evaluate(()=>g.state)=='play')break}
await p.keyboard.down('w');await p.waitForTimeout(9000);await p.keyboard.up('w');await p.screenshot({path:'shots/p3.jpg',type:'jpeg'});console.log(await f.evaluate(()=>JSON.stringify({s:g.state,p:g.hero.p.toArray(),q:g.opt,pr:g.r.getPixelRatio(),lock:!!document.pointerLockElement,no:g.noLock})));await b.close();S.close();
