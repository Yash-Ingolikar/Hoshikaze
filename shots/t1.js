await snap('a1');
await p.evaluate(async()=>{document.querySelector('#title .menu button').click();await adv(3)});await snap('a2');
await p.evaluate(async()=>{await adv(14)});console.log(await p.evaluate('info()'));await snap('a3');
await p.evaluate(async()=>{press('w','Shift');await adv(3)});console.log(await p.evaluate('info()'));await snap('a4');
await p.evaluate(async()=>{await adv(3.2);rel('w','Shift');g.hero.place(-70,484,Math.PI);await adv(1)});console.log(await p.evaluate('info()+g.act?.l'));await snap('a5');
await p.evaluate(async()=>{press('e');rel('e');await adv(1.6)});await snap('a6');
