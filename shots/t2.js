await snap('b1');
await p.evaluate(async()=>{g.ui.show('title',false);g.S.pos=[-75,481,8];g.begin(false);await adv(.5);g.hero.place(-75,479.3,Math.PI);await adv(.6)});console.log(await p.evaluate('info()+g.act?.l'));
await p.evaluate(async()=>{press('e');rel('e');await adv(1.8)});await snap('b2');
await p.evaluate(async()=>{for(let i=0;i<2;i++){g.ui.adv();g.ui.adv();await adv(1.4)}});await snap('b3');
await p.evaluate(async()=>{await talk();await adv(1.2)});console.log(await p.evaluate('info()'));await snap('b4');
await p.evaluate(async()=>{let n=0;await adv(1.6,i=>{if(i%16==0){press('j');rel('j')}});});await snap('b5');
await p.evaluate(async()=>{await adv(.2)});await snap('b6');
console.log(await p.evaluate(async()=>{await adv(14,i=>{if(i%14==0){press('j');rel('j')}});return info()}));
console.log(await p.evaluate(async()=>{await new Promise(r=>T0(r,1300));await adv(1);await talk();return info()}));
