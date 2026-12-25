import * as esbuild from 'esbuild';import fs from 'fs';
const r=await esbuild.build({entryPoints:[process.env.ENTRY||'src/main.js'],bundle:true,minify:!process.argv.includes('--debug'),format:'iife',write:false,target:'es2022',loader:{'.woff2':'dataurl'},legalComments:'none'});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
let css=fs.readFileSync('src/style.css','utf8').replace(/FONT\((.*?)\)/g,(_,f)=>`url(data:font/woff2;base64,${fs.readFileSync('src/fonts/'+f).toString('base64')})`);
fs.writeFileSync((process.env.OUT||'Hoshikaze.html'),fs.readFileSync('src/index.html','utf8').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js));
console.log('built',(fs.statSync(process.env.OUT||'Hoshikaze.html').size/1e6).toFixed(2),'MB');
// The same page as a web site, for Cloudflare (see wrangler.jsonc).
fs.mkdirSync('dist',{recursive:true});fs.copyFileSync(process.env.OUT||'Hoshikaze.html','dist/index.html');
