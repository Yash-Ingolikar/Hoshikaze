await p.evaluate(()=>{g.manual=true;g.ui.fade=async()=>{};window.T0=setTimeout;
window.press=(...k)=>{for(const x of k)dispatchEvent(new KeyboardEvent('keydown',{key:x}));};window.rel=(...k)=>{for(const x of k)dispatchEvent(new KeyboardEvent('keyup',{key:x}))};
window.adv=async(s,f)=>{for(let i=0;i<s*60;i++){g.step(1/60);for(let q=0;q<6;q++)await null;if(f)f(i)}};
window.talk=async(max=60)=>{for(let i=0;i<max&&!(g.state=='play'&&!g.ui.res);i++){await adv(.3);if(g.ui.res&&!g.ui.asking){g.ui.adv();g.ui.adv()}if(g.ui.asking)g.ui.pick(0)}};
window.info=()=>JSON.stringify({st:g.state,S:g.S,p:g.hero.p.toArray().map(v=>+v.toFixed(1)),hp:g.hero.hp|0,hs:g.hero.st,gr:g.hero.ground,foes:g.foes.l.length,boss:g.boss.st+(g.boss.hp|0)})});
const snap=async n=>{await p.evaluate(()=>g.draw());await shot(n)};
