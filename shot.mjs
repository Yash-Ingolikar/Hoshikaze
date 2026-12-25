import{createRequire}from'module';const{chromium}=createRequire(import.meta.url)('playwright');// node shot.mjs script.js  -> runs steps in the page, saves shots/*.png
import fs from'fs';
const b=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const W=+(process.env.W||1120),Hh=+(process.env.H||630);const p=await b.newPage({viewport:{width:W,height:Hh}});let n=0;const seen=new Set;p.on('console',m=>{const t=m.text();if((m.type()=='error'||m.type()=='warning'||t.startsWith('>'))&&n++<14&&!seen.has(t.slice(0,80))){seen.add(t.slice(0,80));console.log(t.slice(0,1800))}});p.on('pageerror',e=>{if(n++<14)console.log('ERR',e.stack.slice(0,900))});
await p.goto('file://'+process.cwd()+'/'+(process.env.OUT||'Hoshikaze.html')+(process.env.Q||''));
const to=setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},+(process.env.TO||400)*1000);
await p.waitForFunction('window.ready',{timeout:200000}).catch(e=>console.log('notready'));console.log('ready',await p.evaluate('window.ready'));
const shot=async(name,q=82)=>{await p.screenshot({path:`shots/${name}.jpg`,type:'jpeg',quality:q,timeout:120000})};
await new Function('p','shot','W','H','sleep','return(async()=>{'+fs.readFileSync(process.argv[2],'utf8')+'})()')(p,shot,W,Hh,ms=>new Promise(r=>setTimeout(r,ms))).catch(e=>console.log('STEP',e.message.slice(0,900)));
clearTimeout(to);await b.close();
