// dev mode: hidden without #dev, starts and restarts the dragon fight, never touches the normal save
const btn=t=>p.evaluate(t=>{const b=[...document.querySelectorAll('#title .menu button,#pause .menu button')].find(b=>b.textContent.includes(t));b?.click();return !!b},t);const menu=()=>p.evaluate(()=>[...document.querySelectorAll('#title .menu button')].map(b=>b.textContent).join('|'));
const SV=JSON.stringify({st:3,bells:[1,0,0],mills:[1,1,1],fox:[0,0,0,0,0],feathers:[3,4],cats:[1,0,0,0,0],race:0,isle:-1,hour:9,pos:[-430,60,20],fin:0});
await p.evaluate(s=>localStorage.setItem('hoshikaze1',s),SV);await p.evaluate(()=>{g.has=true;g.titleScreen()});
console.log('no hash:',await menu());await p.evaluate(()=>{location.hash='dev'});await sleep(500);console.log('#dev:',await menu());await snap('dev1');
const fight=async()=>p.evaluate(async()=>{let i=0;for(;i<100&&g.ui.el.boss.classList.contains('hide');i++)await adv(.25);return[i/4+'s',g.boss.st,g.boss.active,g.boss.hp,g.hero.hp|0,g.hero.can.glide,g.state].join(' ')});
await btn('Dev mode');console.log('fight:',await fight());await snap('dev2');
await p.evaluate(async()=>{g.boss.hp=200;await adv(1);g.pause()});console.log('restart:',await btn('Restart'),await fight());
await p.evaluate(async()=>{g.boss.hit(9999,{});for(let i=0;i<90&&g.S.st<6;i++){await adv(.5);if(g.ui.res){g.ui.adv();g.ui.adv()}}await adv(2)});console.log('won:',await p.evaluate('g.S.st+" ride "+g.hero.ride'));
await p.evaluate(()=>g.pause());console.log('restart after win:',await btn('Restart'),await fight(),await p.evaluate('g.S.st+" ride "+g.hero.ride'));
await p.evaluate(async()=>{g.hero.inv=0;g.hero.hurt(500,g.hero.p);await adv(5)});console.log('died:',await p.evaluate('[g.S.st,g.state,g.hero.hp|0].join(" ")'));
await p.evaluate(()=>g.pause());await sleep(600);await shot('dev3');await btn('Quit to title');console.log('save untouched:',await p.evaluate('localStorage.getItem("hoshikaze1")')==SV,'|',await menu());
await btn('Continue');await p.evaluate('adv(1)');console.log('continue:',await p.evaluate('JSON.stringify([g.dev,g.S.st,g.S.bells,g.S.feathers,g.hero.p.toArray().map(Math.round)])'));
