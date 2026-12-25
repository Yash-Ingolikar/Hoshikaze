await p.evaluate(async()=>{g.ui.show('title',false);Object.assign(g.S,{st:6,bells:[1,1,1],mills:[1,1,1],fox:[1,1,1,1,1],pos:[-75,500,8],hour:9});g.begin(false);await adv(1.5);const h=g.hero;h.place(-121,476.5,Math.PI);await adv(.6)});
console.log(await p.evaluate(async()=>{const h=g.hero,c=g.q.cats[0].g.position;return [h.p.toArray(),c.toArray(),h.st,h.ground,g.q.acts()?.l,g.act?.l].join(' ')}));await snap('j1');
await p.evaluate(async()=>{g.hero.place(-75,440,Math.PI);await adv(.4);press('g');rel('g');await adv(5);g.hero.cyaw=3.6;g.hero.cpit=.12;await adv(3)});await snap('j2');
await p.evaluate(async()=>{g.sky.hour=17.6;await adv(4)});await snap('j3');
await p.evaluate(async()=>{press(' ');rel(' ');await adv(.3);g.toggleMap()});await sleep(900);await snap('j4');await p.evaluate(async()=>{g.toggleMap();g.pause()});await sleep(900);await snap('j5');
await p.evaluate(async()=>{g.pause();g.hero.place(-70,470,2.9);g.sky.hour=21;g.hero.fox;await adv(2);g.hero.cyaw=3.6;await adv(.3)});await snap('j6');console.log(await p.evaluate('JSON.stringify(g.r.info.last)+g.r.info.memory.geometries+" prog "+g.r.info.programs.length'));
