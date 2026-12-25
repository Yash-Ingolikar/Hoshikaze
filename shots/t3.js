await p.evaluate(async()=>{g.ui.show('title',false);Object.assign(g.S,{st:3,pos:[-420,75,40],hour:15});g.begin(false);await adv(1)});await snap('d1');
await p.evaluate(async()=>{const m=g.props.mills[0];g.hero.place(m.x+3,m.z+13,Math.PI);await adv(.5);g.hero.yaw=Math.PI;press('q');rel('q');await adv(.38)});await snap('d2');
console.log(await p.evaluate(async()=>{await adv(1.7);return info()}));await snap('d3');
await p.evaluate(async()=>{g.foes.clear();g.S.mills=[1,1,1];g.q.apply();g.hero.place(-430,46,Math.PI);await adv(.3);press('e');rel('e');await adv(4.6)});await snap('d4');
await p.evaluate(async()=>{await adv(4)});await snap('d5');console.log(await p.evaluate(async()=>{await adv(4);return info()}));
await p.evaluate(async()=>{g.hero.place(300,100,2);g.hero.cyaw=2;await adv(3.5)});await snap('d6');console.log(await p.evaluate('info()'));
