import{Human,SUZU}from'./char.js';import*as T from'three';import{Beast,makeFoe,Dragon,katana,umbrella,sheath}from'./beasts.js';import{heightAt}from'./map.js';
export function test(scene){const L=[SUZU,{fem:1,style:'bun',pin:1,kimono:1,hair:0x4a2a2a,coat:0xe88aa0,obi:0x7a3f8a,bow:1,eye:0x7a4ab0}];
 const H=L.map(o=>new Human(scene,o));const w=H[0].b.handR;const mt=H[0].mat;const k=new T.Mesh(katana().geo({rigid:1}),mt);w.add(k);k.position.set(-.05,-.012,.02);
 const at=(o,x,z)=>o.g.position.set(x,heightAt(x,z)+0,z);const fo=new Beast(scene,{s:1.15});at(fo,-73,470);fo.update(.1,0);const ca=new Beast(scene,{cat:1,c:0xf2a860,pat:0xb8622c});at(ca,-74,470);ca.sit=1;ca.update(.1,0);
 ['blot','wisp','brute'].forEach((n,i)=>{const f=makeFoe(scene,n);at(f,-78-i*3,470);f.g.updateMatrixWorld(true);f.tail&&[...Array(50)].forEach(()=>f.tail.update(.02))});
 const u=umbrella();scene.add(u);u.position.set(-68.5,heightAt(-68.5,470)+1.2,470);u.rotation.x=.5;
 const d=window.D=new Dragon(scene);const p=(t)=>new T.Vector3(-70+Math.sin(t)*17,22+Math.sin(t*2)*5,430+Math.cos(t)*17);d.reset(p(0),new T.Vector3(1,0,0));for(let i=0;i<300;i++)d.move(p(i*.013),.02);d.open=.8;d.layout(.02);return H}
