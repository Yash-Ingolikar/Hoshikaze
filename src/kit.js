// Prop kit: merges primitives into one vertex-coloured mesh. Also world collision.
import*as T from'three';import{toon}from'./gl.js';import{heightAt}from'./map.js';import{hex}from'./util.js';
const _m=new T.Matrix4,_n=new T.Matrix3,_v=new T.Vector3;
export class Kit{
 constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.st=[new T.Matrix4]}
 push(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),typeof s=='number'?new T.Vector3(s,s,s):new T.Vector3(...s));this.st.push(this.st.at(-1).clone().multiply(m));return this}
 pop(){this.st.pop();return this}
 at(...a){const f=a.pop();this.push(...a);f(this);return this.pop()}
 geo(g,col,flag=0,em=0,uvS=null){const c=typeof col=='number'?hex(col):col;const h=g.index?g.toNonIndexed():g;_m.copy(this.st.at(-1));_n.getNormalMatrix(_m);const P=h.attributes.position,N=h.attributes.normal,U=h.attributes.uv;for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);_v.fromBufferAttribute(N,i).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);this.u.push(uvS?U.getX(i)*uvS[0]:U?U.getX(i):0,flag+(U?Math.min(.99,U.getY(i)):0));this.c.push(...c,em)}return this}
 box(x,y,z,w,h,d,col,o={}){return this.at(x,y,z,o.ry||0,o.rx||0,o.rz||0,k=>k.geo(new T.BoxGeometry(w,h,d),col,o.f||0,o.em||0,o.uv))}
 cyl(x,y,z,r0,r1,h,col,o={}){return this.at(x,y,z,o.ry||0,o.rx||0,o.rz||0,k=>k.geo(new T.CylinderGeometry(r1,r0,h,o.seg||10,1,!!o.open),col,o.f||0,o.em||0,o.uv))}
 sph(x,y,z,r,col,o={}){return this.at(x,y,z,o.ry||0,o.rx||0,o.rz||0,o.s||1,k=>k.geo(new T.SphereGeometry(r,o.seg||12,o.seg2||8),col,o.f||0,o.em||0))}
 lathe(x,y,z,pts,col,o={}){return this.at(x,y,z,o.ry||0,o.rx||0,o.rz||0,k=>k.geo(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),o.seg||14),col,o.f||0,o.em||0,o.uv))}
 // parametric sheet f(u,v)->[x,y,z], u,v in -1..1
 sheet(f,nu,nv,col,flag=0,us=1){const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv*2-1;p.push(...f(u,v));uv.push(u*us,v*.49+.5)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return this.geo(g,col,flag)}
 // sweeping Japanese roof: hip-and-gable silhouette with upturned corners
 roof(x,y,z,w,d,h,col,o={}){const fl=o.flare??.45,rl=o.ridge??.72;return this.at(x,y,z,o.ry||0,k=>{for(const s of[1,-1]){k.sheet((u,v)=>{const t=(v+1)/2;const ww=w/2*(rl+(1-rl)*t);return[u*ww*(s),h*Math.pow(1-t,1.45)+fl*Math.pow(Math.abs(u),4)*t*t,s*d/2*t]},14,7,col,1,w*2.2);
   k.sheet((u,v)=>{const t=(v+1)/2;const e=(rl+(1-rl)*t)*w/2;return[s*(e-.02+(w/2*(1-rl))*.02),h*Math.pow(1-t,1.45)+fl*Math.pow(1,4)*t*t-(.0),-s*u*d/2*t]},6,7,o.gable??0xf2e6d0,0);
   k.sheet((u,v)=>{const t=(v+1)/2;const ww=w/2*(rl+(1-rl)*t);return[-u*ww*s,h*Math.pow(1-t,1.45)+fl*Math.pow(Math.abs(u),4)*t*t-.16,s*d/2*t]},14,4,0x6b4636,0)}
   k.cyl(0,h+.05,0,.15,.15,w*rl+.5,o.rc??0x3a4a66,{rz:Math.PI/2,seg:8});for(const s of[1,-1])k.sph(s*(w*rl/2+.25),h+.13,0,.24,o.rc??0x3a4a66,{seg:8,seg2:6})})}
 lantern(x,y,z,s=1,col=0xff5a3c){return this.at(x,y,z,0,0,0,s,k=>{k.lathe(0,0,0,[[.09,-.26],[.2,-.2],[.27,-.06],[.27,.08],[.2,.2],[.09,.26]],col,{em:.95,seg:10});k.cyl(0,.29,0,.1,.1,.06,0x2b2230,{seg:8}).cyl(0,-.29,0,.1,.1,.06,0x2b2230,{seg:8})})}
 torii(x,y,z,s,ry=0,col=0xe2452d){return this.at(x,y,z,ry,0,0,s,k=>{for(const q of[-1,1]){k.cyl(q*2,2.2,0,.24,.2,5,col,{rz:q*.035});k.cyl(q*2.03,.1,0,.36,.34,.7,0x2f2a38)}k.box(0,3.55,0,4.9,.3,.24,col);k.box(0,4.1,0,.34,.8,.2,0x2f2a38);k.sheet((u,v)=>{const X=u*3.05,Y=4.72+.42*u*u*u*u+.1*u*u;return[X,Y+(v>0?.2:-.16),0+.2*Math.sign(v)]},12,3,col);
  k.sheet((u,v)=>[u*3.05,4.72+.42*u**4+.1*u*u+.24*v,.24],12,1,col);k.sheet((u,v)=>[-u*3.05,4.72+.42*u**4+.1*u*u+.24*v,-.24],12,1,col);k.sheet((u,v)=>[u*3.2,5.02+.46*u**4+.1*u*u,-v*.36],12,1,0x2f2a38);k.sheet((u,v)=>[u*3.2,4.93+.46*u**4+.1*u*u,v*.36],12,1,0x2f2a38);k.sheet((u,v)=>[u*3.2,4.975+.46*u**4+.1*u*u+.05*v,.36],12,1,0x3b3547);k.sheet((u,v)=>[-u*3.2,4.975+.46*u**4+.1*u*u+.05*v,-.36],12,1,0x3b3547)})}
 stoneLamp(x,y,z,s=1){return this.at(x,y,z,0,0,0,s,k=>{const c=0xa9a4ae;k.cyl(0,.1,0,.42,.36,.3,c,{seg:6}).cyl(0,.6,0,.16,.14,.9,c,{seg:8}).cyl(0,1.1,0,.2,.36,.16,c,{seg:6}).cyl(0,1.35,0,.24,.24,.36,0xffc36b,{seg:6,em:.9}).cyl(0,1.68,0,.52,.1,.3,c,{seg:6}).sph(0,1.9,0,.1,c,{seg:6,seg2:5});for(let i=0;i<6;i++){const a=i/6*6.283+.52;k.cyl(Math.cos(a)*.25,1.35,Math.sin(a)*.25,.045,.045,.36,c,{seg:4})}})}
 build(o={}){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('aCol',new T.Float32BufferAttribute(this.c,4));g.computeBoundingSphere();return g}
 mesh(mat=propMat()){const m=new T.Mesh(this.build(),mat);m.castShadow=m.receiveShadow=true;return m}
}
let PM;export const propMat=()=>PM||=toon({vc:true,rim:.35,soft:.02,edge:1,side:T.DoubleSide,twoSided:true,fBase:`float fl=floor(vUv.y);float nb=texture(uNoise,vec2(vW.x+vW.z,vW.y*1.7)*.09).r;base*=.94+.11*smoothstep(.44,.5,nb);
 if(fl==1.){float s=abs(fract(vUv.x)-.5)*2.;base*=mix(.72,1.12,smoothstep(.15,.75,s));float rw=fract(vUv.y*7.);base*=1.-.22*smoothstep(.12,.0,rw);}
 else if(fl==2.){float s=fract(vUv.x);base*=1.-.35*smoothstep(.06,.0,min(s,1.-s));base*=.92+.16*hash1(vec2(floor(vUv.x),3.));}
 else if(fl==3.){vec2 g=fract(vec2(vUv.x,fract(vUv.y)*4.));float l=min(min(g.x,1.-g.x),min(g.y,1.-g.y));base=mix(vec3(.36,.24,.2),base,smoothstep(.05,.08,l));emit=step(.08,l)*.9*smoothstep(.2,.7,uNight);}
 if(vC.a>0.)emit=vC.a*mix(.22,1.,uNight);`,fPost:`if(emit>0.)c+=base*emit*uNight*.75;`});
// cloth that waves in the wind (flags, streamers, noren); uv.x = distance from pole
export const clothMat=()=>toon({vc:true,rim:.1,edge:.6,soft:.05,side:T.DoubleSide,twoSided:true,vWorld:`float g3;float al=1.-.9*hushAt(worldPosition.xz,g3);float wx=uv.x;worldPosition.xyz+=vec3(uWind.y,0.,-uWind.x)*sin(wx*3.-uTime*5.+worldPosition.x*.4)*wx*.16*al;worldPosition.y+=sin(wx*2.2-uTime*4.+worldPosition.z)*wx*.08*al-wx*wx*.10*(1.-al);`});
export class Phys{
 constructor(){this.g=new Map;this.C=8}
 _add(o,r){const C=this.C;for(let a=Math.floor((o.x-r)/C);a<=Math.floor((o.x+r)/C);a++)for(let b=Math.floor((o.z-r)/C);b<=Math.floor((o.z+r)/C);b++){const k=a*4096+b;let l=this.g.get(k);if(!l)this.g.set(k,l=[]);l.push(o)}return o}
 cyl(x,z,r,y1,y0=-99){return this._add({t:0,x,z,r,y0,y1},r+.5)}
 box(x,z,hx,hz,yaw,y0,y1){return this._add({t:1,x,z,hx,hz,c:Math.cos(yaw),s:Math.sin(yaw),y0,y1},Math.hypot(hx,hz)+.5)}
 near(x,z){return this.g.get(Math.floor(x/this.C)*4096+Math.floor(z/this.C))||[]}
 ground(x,z,y,step=.65){let h=heightAt(x,z);for(const o of this.near(x,z)){if(o.off||o.y1<=h||o.y1>y+step)continue;const dx=x-o.x,dz=z-o.z;if(o.t==0?dx*dx+dz*dz<o.r*o.r:Math.abs(dx*o.c-dz*o.s)<o.hx&&Math.abs(dx*o.s+dz*o.c)<o.hz)h=o.y1}return h}
 resolve(p,r,ht=1.5,step=.65){for(const o of this.near(p.x,p.z)){if(o.off||p.y+step>=o.y1||p.y+ht<=o.y0)continue;const dx=p.x-o.x,dz=p.z-o.z;if(o.t==0){const d=Math.hypot(dx,dz),q=o.r+r;if(d<q&&d>1e-4){p.x=o.x+dx/d*q;p.z=o.z+dz/d*q}}else{const lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c,ax=o.hx+r-Math.abs(lx),az=o.hz+r-Math.abs(lz);if(ax>0&&az>0){let ex=0,ez=0;if(ax<az)ex=ax*Math.sign(lx);else ez=az*Math.sign(lz);p.x+=ex*o.c+ez*o.s;p.z+=-ex*o.s+ez*o.c}}}}
 // camera occlusion: march from a to b
 march(a,b){const n=14;for(let i=2;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(y<heightAt(x,z)+.25)return(i-1)/n;for(const o of this.near(x,z)){if(o.off||o.t==0&&o.r<1.5||y>o.y1+.1||y<o.y0)continue;const dx=x-o.x,dz=z-o.z;if(o.t==0?Math.hypot(dx,dz)<o.r+.2:Math.abs(dx*o.c-dz*o.s)<o.hx+.2&&Math.abs(dx*o.s+dz*o.c)<o.hz+.2)return(i-1)/n}}return 1}
}
