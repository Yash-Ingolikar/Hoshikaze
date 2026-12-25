// The island: heights, colours and region masks, all generated from code.
import{clamp,lerp,ss,noise,fbm,ridged,segDist,hex,mix3,smoothPath}from'./util.js';
export const WORLD=1536,HALF=768,N=1024,TX=WORLD/N;
export const TREE=[0,-30];
export const BELLS=[{id:'west',x:-430,z:40},{id:'east',x:440,z:30},{id:'north',x:-20,z:-430}];
export const VILLAGE=[-70,490];
export const RIVER=smoothPath([[60,40],[110,140],[128,215],[95,330],[40,450],[70,560],[110,700]]);
export const PATHS=[
 [[-70,560],[-70,470],[-60,380],[-20,250],[0,150],[0,110]],
 [[0,44],[0,-5]],
 [[-20,250],[-90,215],[-170,185],[-290,110],[-425,55]],
 [[-20,250],[60,226],[110,216]],[[148,212],[210,195],[300,120],[370,80],[435,40]],
 [[-170,185],[-195,40],[-175,-130],[-110,-245],[-60,-285]],
].map(p=>smoothPath(p));
export const FLATS=[{x:-70,z:490,r:72,b:60,h:5.5},{x:-430,z:40,r:26,b:30,h:19},{x:440,z:30,r:24,b:26,h:26},{x:-20,z:-430,r:17,b:26,h:176},{x:-60,z:-285,r:10,b:20,h:24},
 {x:170,z:455,r:16,b:40,h:27},{x:-330,z:150,r:12,b:22,h:13},{x:-505,z:-40,r:12,b:22,h:20},{x:-370,z:-60,r:12,b:22,h:17}];
const blob=(x,z,cx,cz,r0,r1)=>ss(r1,r0,Math.hypot(x-cx,z-cz)+fbm(x*.008+9,z*.008,2)*70);
export const regions=(x,z)=>[blob(x,z,-440,30,190,280),blob(x,z,450,20,190,280),blob(x,z,-20,-450,190,290)];
function rawH(x,z){
 const a=Math.atan2(z,x),d=Math.hypot(x,z);
 let R=625+110*fbm(Math.cos(a)*1.6+5,Math.sin(a)*1.6+2,4)+22*noise(x*.02,z*.02);
 const south=Math.exp(-(((a-1.7)/.28)**2));R=lerp(R,583,south);
 const inl=ss(R,R-110,d);
 let h=lerp(-16,3.2,ss(R+90,R-25,d))+5.5*inl;
 h+=(fbm(x*.0042,z*.0042,5)*34+4)*ss(R-50,R-230,d)*(1-south*.8)+fbm(x*.02,z*.02,3)*3*inl;
 const[w,e,n]=regions(x,z);
 if(w>0){const t=16+fbm(x*.006,z*.006,3)*20,st=2.6,k=t/st,f=k-Math.floor(k);h=lerp(h,(Math.floor(k)+ss(.72,1,f))*st,w*ss(R-20,R-120,d))}
 if(e>0)h+=e*(8+ridged(x*.006,z*.006,3)*20)*ss(R-20,R-140,d);
 const dm=Math.hypot(x+20,z+440);
 const m=clamp(1-dm/330);if(m>0)h+=Math.pow(m,1.75)*205*(.62+.75*ridged(x*.0075+3,z*.0075,5))*ss(R+20,R-90,d);
 // cherry blossom island in a ring lake
 const dc=Math.hypot(x-TREE[0],z-TREE[1])+noise(x*.03,z*.03)*5;
 if(dc<190){const inner=2.2+8*ss(66,20,dc);const o=ss(128,170,dc);let l=dc<98?lerp(inner,-6,ss(66,84,dc)):lerp(-6,Math.max(h*.6,4.5),ss(118,140,dc));h=lerp(l,h,o)}
 const dr=segDist(x,z,RIVER)+noise(x*.04,z*.04)*3;
 if(dr<46){const bed=-2.8;h=dr<9?Math.min(h,bed):lerp(Math.min(h,bed),h,ss(9,46,dr)**.8)}
 for(const f of FLATS){const q=Math.hypot(x-f.x,z-f.z);if(q<f.r+f.b)h=lerp(f.h,h,ss(f.r,f.r+f.b,q)*1)}
 return h}
export const H=new Float32Array(N*N),NRM=new Uint8Array(N*N*4),COL=new Uint8Array(N*N*4),RN=512,REG=new Uint8Array(RN*RN*4),PATHD=new Float32Array(N*N);
export function genMap(){
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=rawH((i+.5)*TX-HALF,(j+.5)*TX-HALF);
 // paths: flatten along
 PATHD.fill(99);
 for(const p of PATHS)for(let s=0;s<p.length-1;s++){const[ax,az]=p[s],[bx,bz]=p[s+1];const x0=Math.min(ax,bx)-12,x1=Math.max(ax,bx)+12,z0=Math.min(az,bz)-12,z1=Math.max(az,bz)+12;
  for(let j=Math.floor((z0+HALF)/TX);j<=(z1+HALF)/TX;j++)for(let i=Math.floor((x0+HALF)/TX);i<=(x1+HALF)/TX;i++){const d=segDist((i+.5)*TX-HALF,(j+.5)*TX-HALF,[p[s],p[s+1]]);const k=j*N+i;if(d<PATHD[k])PATHD[k]=d}}
 const T=H.slice();
 for(let j=4;j<N-4;j++)for(let i=4;i<N-4;i++){const k=j*N+i;if(PATHD[k]<9){let s=0,c=0;for(let b=-4;b<=4;b+=2)for(let a=-4;a<=4;a+=2){s+=T[k+b*N+a];c++}H[k]=lerp(s/c,T[k],ss(2.5,9,PATHD[k]))}}
 const G=[hex(0x79bd3c),hex(0x4fa63f),hex(0xa3cc48),hex(0x3b9150)],SAND=hex(0xf3dfb0),WET=hex(0xcbb083),DIRT=hex(0xd9b98a),SNOW=hex(0xf2f6ff),GOLD=hex(0xf0bb3a),GOLD2=hex(0xdf9a2c),OLV=hex(0xa79a3e),RED=hex(0xd0562f),BED=hex(0x8fae9a),PINK=hex(0xf2b3c6),HIGH=hex(0x8fae78);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*TX-HALF,z=(j+.5)*TX-HALF,h=H[k];
  const hx=H[j*N+Math.min(i+1,N-1)]-H[j*N+Math.max(i-1,0)],hz=H[Math.min(j+1,N-1)*N+i]-H[Math.max(j-1,0)*N+i];
  const l=1/Math.hypot(hx,hz,2*TX),ny=2*TX*l;NRM[k*4]=(-hx*l*.5+.5)*255;NRM[k*4+1]=(ny*.5+.5)*255;NRM[k*4+2]=(-hz*l*.5+.5)*255;NRM[k*4+3]=255;
  const n1=fbm(x*.012,z*.012,3),n2=noise(x*.05+40,z*.05),[w,e,n]=regions(x,z);
  let c=mix3(G[1],G[0],ss(-.3,.25,n1+n2*.15));c=mix3(c,G[2],ss(.12,.5,n1+n2*.25)*.8);c=mix3(c,G[3],ss(.1,.5,-n1+n2*.2)*.7);
  let den=1,tall=.35+.25*ss(-.2,.5,n2);
  if(w>0){const rice=ss(.35,.6,w)*ss(.52,.45,Math.abs(noise(x*.013+7,z*.013))*1.6);c=mix3(c,mix3(GOLD,GOLD2,ss(-.3,.4,n2)),clamp(w*.55+rice*.6));tall=lerp(tall,.95,rice)}
  if(e>0){c=mix3(c,OLV,e*.75);c=mix3(c,RED,e*ss(-.05,.35,n2+n1*.5)*.75);den=lerp(den,.6,e);tall=lerp(tall,.28,e)}
  c=mix3(c,HIGH,ss(28,60,h));tall=lerp(tall,.22,ss(28,60,h));
  const dt=Math.hypot(x-TREE[0],z-TREE[1]);c=mix3(c,PINK,ss(62,25,dt)*(.45+.35*ss(-.2,.3,n2)));if(dt<64)tall=lerp(tall,.18,ss(62,40,dt));
  const sn=ss(72,98,h+n1*26);c=mix3(c,SNOW,sn);den*=1-sn;
  const pd=PATHD[k]+n2*1.1;const pa=ss(3.3,2.1,pd);c=mix3(c,DIRT,pa*.92);den*=ss(2.6,4.4,pd);
  const vd=Math.hypot(x+70,z-490);const vil=ss(42,30,vd+n2*7);c=mix3(c,DIRT,vil*.8);den*=1-vil;
  const be=ss(3.1,2.0,h+n2*.5);c=mix3(c,SAND,be);c=mix3(c,WET,ss(.55,.1,h));c=mix3(c,BED,ss(-.4,-5,h));den*=1-be;
  den*=ss(.74,.86,ny);
  for(const f of FLATS){if(f.r<20&&f.h>30||f.r<13)continue;}
  COL[k*4]=c[0]*255;COL[k*4+1]=c[1]*255;COL[k*4+2]=c[2]*255;COL[k*4+3]=den*255;
  if(!(i&1)&&!(j&1)){const q=((j>>1)*RN+(i>>1))*4;REG[q]=w*255;REG[q+1]=e*255;REG[q+2]=n*255;REG[q+3]=tall*255}}
}
export function heightAt(x,z){const u=clamp((x+HALF)/TX-.5,0,N-1.001),v=clamp((z+HALF)/TX-.5,0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;return lerp(lerp(H[k],H[k+1],a),lerp(H[k+N],H[k+N+1],a),b)}
export function normalAt(x,z,o={}){const e=1.2,a=heightAt(x+e,z)-heightAt(x-e,z),b=heightAt(x,z+e)-heightAt(x,z-e),l=1/Math.hypot(a,b,2*e);o.x=-a*l;o.y=2*e*l;o.z=-b*l;return o}
export function sampCol(x,z){const i=clamp((x+HALF)/TX|0,0,N-1),j=clamp((z+HALF)/TX|0,0,N-1),k=(j*N+i)*4;return[COL[k]/255,COL[k+1]/255,COL[k+2]/255,COL[k+3]/255]}
export const pathDist=(x,z)=>PATHD[clamp((z+HALF)/TX|0,0,N-1)*N+clamp((x+HALF)/TX|0,0,N-1)];
