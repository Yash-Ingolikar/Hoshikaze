// People: lofted, skinned bodies with canvas-painted anime faces, sculpted hair and cloth ropes.
import*as T from'three';import{toon,G,LIB}from'./gl.js';import{hex,mix3,clamp,lerp,ss,rng,damp}from'./util.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),C=c=>typeof c=='number'?hex(c):c;
export const BN=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR','skF','skB','skL','skR'];
const BP={hips:[0,.86,0],spine:[0,.98,0],chest:[0,1.12,0],neck:[0,1.30,0],head:[0,1.355,0],armL:[.125,1.245,0],foreL:[.355,1.245,0],handL:[.555,1.245,0],armR:[-.125,1.245,0],foreR:[-.355,1.245,0],handR:[-.555,1.245,0],thighL:[.078,.84,0],shinL:[.084,.45,0],footL:[.084,.08,0],thighR:[-.078,.84,0],shinR:[-.084,.45,0],footR:[-.084,.08,0],skF:[0,.93,.06],skB:[0,.93,-.06],skL:[.08,.93,0],skR:[-.08,.93,0]};
const PA={spine:'hips',chest:'spine',neck:'chest',head:'neck',armL:'chest',foreL:'armL',handL:'foreL',armR:'chest',foreR:'armR',handR:'foreR',thighL:'hips',shinL:'thighL',footL:'shinL',thighR:'hips',shinR:'thighR',footR:'shinR',skF:'hips',skB:'hips',skL:'hips',skR:'hips'};
const B=Object.fromEntries(BN.map((n,i)=>[n,i]));
export class Body{
 constructor(){this.p=[];this.c=[];this.u=[];this.si=[];this.sw=[];this.i=[]}
 loft(rs,o={}){const seg=o.seg||16,a0=o.a0??0,a1=o.a1??Math.PI*2,up=V(...(o.up||[0,0,1])),b0=this.p.length/3;const N=rs.length;
  for(let r=0;r<N;r++){const R=rs[r],q=rs[Math.max(0,r-1)].p,s=rs[Math.min(N-1,r+1)].p;let t=R.t?V(...R.t):V(s[0]-q[0],s[1]-q[1],s[2]-q[2]);if(t.lengthSq()<1e-9)t=V(0,1,0);t.normalize();const S=up.clone().cross(t).normalize(),U=t.clone().cross(S);
   for(let k=0;k<=seg;k++){const A=lerp(R.a0??a0,R.a1??a1,k/seg);let c=Math.cos(A),n=Math.sin(A);if(R.e){c=Math.sign(c)*Math.abs(c)**R.e;n=Math.sign(n)*Math.abs(n)**R.e}const f=R.f?R.f(A):1;this.p.push(R.p[0]+(S.x*c*R.a+U.x*n*R.b)*f,R.p[1]+(S.y*c*R.a+U.y*n*R.b)*f,R.p[2]+(S.z*c*R.a+U.z*n*R.b)*f);
    const col=C(typeof R.c=='function'?R.c(A):R.c??o.c??0xffffff);this.c.push(...col,R.k??o.k??0);this.u.push(k/seg,r/(N-1));
    const w=(typeof R.w=='function'?R.w(A):R.w||o.w||[[0,1]]).slice(0,4);let sum=0;for(const x of w)sum+=x[1];for(let j=0;j<4;j++){this.si.push(w[j]?w[j][0]:0);this.sw.push(w[j]?w[j][1]/sum:0)}}}
  for(let r=0;r<N-1;r++)for(let k=0;k<seg;k++){const a=b0+r*(seg+1)+k,c=a+seg+1;this.i.push(a,a+1,c,a+1,c+1,c)}return this}
 // tapered curved lock of hair / horn / ribbon
 lock(p0,p1,p2,w,th,c0,c1,o={}){const n=o.n||7,rs=[];const pr=o.pr||(t=>Math.pow(Math.sin(Math.min(1,.28+t*.9)*Math.PI*.5+ (t>.55?(t-.55)*2.6:0)),1)*(1-Math.pow(t,3)*.55));for(let i=0;i<=n;i++){const t=i/n,q=[0,1,2].map(j=>(1-t)*(1-t)*p0[j]+2*t*(1-t)*p1[j]+t*t*p2[j]);const s=i==n?.02:Math.max(.05,pr(t));rs.push({p:q,a:w*s,b:th*s,c:mix3(C(c0),C(c1),t*t),w:o.w})}return this.loft(rs,{seg:o.seg||6,up:o.up||[0,0,1],w:o.w,k:o.k??0})}
 ball(p,r,c,w,o={}){const n=o.n||8,rs=[],s=typeof r=='number'?[r,r,r]:r;for(let i=0;i<=n;i++){const a=i/n*Math.PI,q=Math.max(.02,Math.sin(a));rs.push({p:[p[0],p[1]-Math.cos(a)*s[1],p[2]],a:s[0]*q,b:s[2]*q,t:[0,1,0]})}return this.loft(rs,{seg:o.seg||12,c,w,k:o.k})}
 geo(o={}){const n=this.p.length/3,N=new Float32Array(n*3),m=new Map;const key=i=>Math.round(this.p[i*3]*5e3)+'_'+Math.round(this.p[i*3+1]*5e3)+'_'+Math.round(this.p[i*3+2]*5e3);const K=[...Array(n).keys()].map(key);
  const a=V(),b=V(),c=V();for(let t=0;t<this.i.length;t+=3){const[i,j,k]=[this.i[t],this.i[t+1],this.i[t+2]];a.fromArray(this.p,i*3);b.fromArray(this.p,j*3).sub(a);c.fromArray(this.p,k*3).sub(a);b.cross(c);for(const q of[i,j,k]){let e=m.get(K[q]);if(!e)m.set(K[q],e=V());e.add(b)}}
  for(let i=0;i<n;i++){const e=m.get(K[i])||V(0,1,0);const l=e.length()||1;N[i*3]=e.x/l;N[i*3+1]=e.y/l;N[i*3+2]=e.z/l}
  const g=new T.BufferGeometry,F=(k,a,s)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s));F('position',this.p,3);F('normal',N,3);F('uv',this.u,2);F('aCol',this.c,4);if(!o.rigid){g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.si,4));F('skinWeight',this.sw,4)}g.setIndex(this.i);g.computeBoundingSphere();return g}
}
export const outline=(w=.0032,col=[.16,.09,.16])=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...G,oW:{value:w},uDis:{value:0}},side:T.BackSide,vertexShader:`
#include <common>
#include <skinning_pars_vertex>
${LIB}
attribute vec4 aCol;varying vec3 vW;varying vec3 vC;uniform float oW;void main(){vec3 objectNormal=normal;vec3 transformed=position;
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
#endif
vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);float d=distance(w.xyz,cameraPosition);w.xyz+=n*oW*clamp(d*.28,.6,5.);vW=w.xyz;vC=aCol.rgb;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
${LIB}varying vec3 vW;varying vec3 vC;uniform float uDis;void main(){if(uDis>.02)discard;vec3 c=mix(vec3(${col.join()}),vC*vC*.30,.55);o0=vec4(fogged(c,vW),1.);o1=vec4(0.);}`});
// ---------- faces
const css=(c,k=1)=>{c=C(c);return`rgb(${c.map(v=>clamp(v*k)*255|0).join()})`};
export function faceTex(o,mood){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const skin=C(o.skin??0xffe3cf);x.fillStyle=css(skin);x.fillRect(0,0,S,S);x.lineCap='round';x.lineJoin='round';
 const L=o.lash??0x2a1a2c,ey=o.eyeY??318,ex=o.eyeX??102,sc=o.eyeS??1.12;
 // cheeks
 for(const s of[-1,1]){const g=x.createRadialGradient(256+s*132,392,4,256+s*132,392,52);g.addColorStop(0,`rgba(255,120,110,${o.blush??.42})`);g.addColorStop(1,'rgba(255,130,120,0)');x.fillStyle=g;x.fillRect(0,300,S,170);if(mood=='happy'||o.fem){x.strokeStyle='rgba(235,95,95,.5)';x.lineWidth=3;for(let i=-1;i<2;i++){x.beginPath();x.moveTo(256+s*130+i*13+4,384);x.lineTo(256+s*130+i*13-4,396);x.stroke()}}}
 for(const s of[-1,1]){x.save();x.translate(256+s*ex,ey);x.scale(s*sc,sc);// +x is outwards
  const closed=mood=='blink'||mood=='happy'||o.old;const w=50,h=o.male?46:56;
  if(closed){x.strokeStyle=css(L);x.lineWidth=o.old?8:11;x.beginPath();if(mood=='happy'||o.old){x.moveTo(-44,14);x.quadraticCurveTo(0,-34,46,14)}else{x.moveTo(-44,12);x.quadraticCurveTo(0,38,48,10)}x.stroke();if(o.fem){x.lineWidth=7;x.beginPath();x.moveTo(46,12);x.lineTo(60,2);x.stroke()}}
  else{const eye=()=>{x.beginPath();x.moveTo(-w+4,6);x.bezierCurveTo(-w+8,-h*.72,-16,-h*1.02,8,-h);x.bezierCurveTo(34,-h*.95,w+2,-h*.45,w,2);x.bezierCurveTo(w-4,h*.62,24,h*.86,2,h*.84);x.bezierCurveTo(-26,h*.80,-w+8,h*.45,-w+4,6);x.closePath()};
   x.save();eye();x.fillStyle='#fffdfb';x.fill();x.clip();
   const ix=-3,iy=0,rx=34,ry=o.male?42:48;const g=x.createLinearGradient(0,iy-ry,0,iy+ry);const e0=C(o.eye??0xf2a13c),e1=C(o.eye2??mix3(e0,[1,1,.85],.45));g.addColorStop(0,css(e0,.28));g.addColorStop(.42,css(e0,.8));g.addColorStop(1,css(e1));x.fillStyle=g;x.beginPath();x.ellipse(ix,iy,rx,ry,0,0,7);x.fill();x.strokeStyle=css(e0,.32);x.lineWidth=5;x.stroke();
   // iris rays + pupil
   x.fillStyle=css(e1,1.12);x.beginPath();x.ellipse(ix,iy+ry*.58,rx*.62,ry*.24,0,0,7);x.globalAlpha=.75;x.fill();x.globalAlpha=1;x.fillStyle=css(e0,.16);x.beginPath();x.ellipse(ix,iy-1,13,20,0,0,7);x.fill();
   x.fillStyle='rgba(40,20,60,.26)';x.beginPath();x.ellipse(0,-h-4,w+10,30,0,0,7);x.fill();
   x.fillStyle='#fff';x.beginPath();x.ellipse(ix-13*s,iy-20,11,14,0,0,7);x.fill();x.beginPath();x.ellipse(ix+14*s,iy+20,5.5,7,0,0,7);x.fill();x.restore();
   // lashes
   x.fillStyle=css(L);x.beginPath();x.moveTo(-w,10);x.bezierCurveTo(-w+4,-h*.8,-18,-h*1.16,8,-h*1.14);x.bezierCurveTo(38,-h*1.08,w+4,-h*.6,w+(o.fem?17:8),-h*.18);x.bezierCurveTo(w+6,-h*.2,w+6,-h*.02,w+3,8);x.bezierCurveTo(w-2,-h*.42,32,-h*.82,8,-h*.86);x.bezierCurveTo(-16,-h*.88,-w+12,-h*.6,-w,10);x.fill();
   if(o.fem){x.beginPath();x.moveTo(w-4,-h*.5);x.lineTo(w+20,-h*.62);x.lineTo(w+4,-h*.2);x.fill()}
   x.strokeStyle=css(L);x.globalAlpha=.75;x.lineWidth=4;x.beginPath();x.moveTo(-6,h*.93);x.quadraticCurveTo(22,h*.95,34,h*.66);x.stroke();x.globalAlpha=.45;x.strokeStyle=css(mix3(skin,C(0x8a3a3a),.6));x.lineWidth=4;x.beginPath();x.moveTo(-26,-h*1.22);x.quadraticCurveTo(10,-h*1.46,44,-h*1.02);x.stroke();x.globalAlpha=1}
  // brows
  if(!o.old){x.strokeStyle=css(o.brow??o.hair??L,.9);x.lineWidth=o.male?14:9;x.beginPath();const by=-h*1.62;if(mood=='angry'){x.moveTo(-40,by+26);x.quadraticCurveTo(6,by-2,48,by-6)}else if(mood=='sad'){x.moveTo(-38,by-8);x.quadraticCurveTo(4,by-6,48,by+14)}else{x.moveTo(-36,by+6);x.quadraticCurveTo(8,by-14,50,by+8)}x.stroke()}
  x.restore()}
 // nose, mouth
 x.fillStyle=css(mix3(skin,C(0xd8705c),.42));x.beginPath();x.moveTo(254,384);x.lineTo(263,391);x.lineTo(251,393);x.fill();
 const my=432,ln=css(mix3(skin,C(0x7a2430),.8));x.strokeStyle=ln;x.lineWidth=5;x.beginPath();
 if(mood=='talk'){x.fillStyle='#a63a48';x.ellipse(256,my+2,17,15,0,0,7);x.fill();x.stroke();x.fillStyle='#ff9a94';x.beginPath();x.ellipse(256,my+10,10,6,0,0,7);x.fill()}
 else if(mood=='happy'){x.fillStyle='#a63a48';x.moveTo(226,my-8);x.quadraticCurveTo(256,my-2,286,my-8);x.quadraticCurveTo(280,my+24,256,my+24);x.quadraticCurveTo(232,my+24,226,my-8);x.fill();x.stroke();x.fillStyle='#fff';x.fillRect(236,my-3,40,6)}
 else if(mood=='angry'){x.moveTo(236,my+5);x.quadraticCurveTo(256,my-7,276,my+5);x.stroke()}
 else{x.moveTo(234,my-1);x.quadraticCurveTo(245,my+8,256,my+3);x.quadraticCurveTo(267,my+8,278,my-1);x.stroke()}
 if(o.marks){x.strokeStyle=css(o.marks);x.lineWidth=9;for(const s of[-1,1]){x.beginPath();x.moveTo(256+s*150,404);x.lineTo(256+s*122,412);x.stroke()}x.fillStyle=css(o.marks);x.beginPath();x.moveTo(256,196);x.lineTo(270,220);x.lineTo(256,250);x.lineTo(242,220);x.fill()}
 const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t}
const HR=[[0,.010,.012,.080],[.010,.030,.034,.068],[.030,.055,.060,.050],[.055,.079,.086,.028],[.085,.099,.108,.013],[.12,.1105,.121,.005],[.16,.1150,.127,.0],[.20,.109,.121,-.002],[.235,.090,.100,-.004],[.262,.056,.062,-.005],[.274,.004,.004,-.005]];
function headGeo(o){const b=new Body;b.loft(HR.map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0]})),{seg:40,c:0xffffff});
 for(let i=0;i<b.p.length;i+=3){const x=b.p[i],y=b.p[i+1],z=b.p[i+2];if(z>.05){const d=Math.hypot(x*1.7,(y-.078)*1.1);b.p[i+2]+=.013*ss(.026,.0,d);const e=Math.hypot(Math.abs(x)-.047,(y-.108)*.8);b.p[i+2]-=.006*ss(.05,.01,e)}b.u[i/3*2]=x/.236+.5;b.u[i/3*2+1]=y/.272}
 const g=b.geo({rigid:1}),N=g.attributes.normal,P=g.attributes.position;const v=V(),q=V();// soft spherical normals: clean cel shadows on the face
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(N,i);q.set(P.getX(i),(P.getY(i)-.12)*.55,P.getZ(i)+.02).normalize();v.lerp(q,.82).normalize();N.setXYZ(i,v.x,v.y,v.z)}return g}
let HG;
const earGeo=c=>{const b=new Body;for(const s of[-1,1]){b.ball([s*.116,.098,-.004],[.013,.030,.020],c,[[0,1]]);b.ball([s*.123,.099,.002],[.007,.018,.010],mix3(C(c),C(0xe8806a),.45),[[0,1]])}return b.geo({rigid:1})};
function hairGeo(o){const b=new Body,h=C(o.hair),t=C(o.tip??o.hair),R=rng(o.seed||3),st=o.style||'pony';const dk=mix3(h,[.05,.02,.1],.18);
 if(st=='bald'){for(const s of[-1,1])for(let i=0;i<4;i++)b.lock([s*.108,.15-i*.012,-.02-i*.022],[s*.145,.14-i*.02,-.03-i*.025],[s*.150,.075-i*.012,-.045-i*.028],.024,.014,h,t);for(const s of[-1,1])b.lock([s*.03,.147,.118],[s*.065,.172,.125],[s*.105,.13,.105],.016,.012,h,t);
  for(let i=-2;i<3;i++)b.lock([i*.020,.022,.105-Math.abs(i)*.012],[i*.024,-.05,.128-Math.abs(i)*.01],[i*.010,-.16+Math.abs(i)*.028,.10],.024,.018,h,t);for(const s of[-1,1])b.lock([s*.006,.050,.128],[s*.04,.050,.14],[s*.075,.012,.112],.012,.010,h,t);return b.geo({rigid:1})}
 // cap
 b.loft([[.13,.121,.130,-.008],[.175,.1255,.1375,-.006],[.215,.119,.131,-.007],[.25,.098,.108,-.008],[.276,.062,.068,-.008],[.290,.004,.004,-.008]].map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0],...(r[0]<.2?{a0:Math.PI*(r[0]<.15?.86:.80),a1:Math.PI*(r[0]<.15?2.14:2.20)}:{a0:Math.PI*.5,a1:Math.PI*2.5})})),{seg:30,c:h});
 b.loft([[-.005,.070,.075,-.030],[.03,.098,.098,-.024],[.08,.115,.118,-.014],[.135,.122,.131,-.008]].map(r=>({p:[0,r[0],r[3]],a:r[1],b:r[2],t:[0,1,0]})),{seg:24,a0:Math.PI*.93,a1:Math.PI*2.07,c:dk});
 // fringe
 const fr=o.fringe??1;const F=[[-4,.105,.030],[-3,.112,.032],[-2,.128,.032],[-1,.112,.034],[0,.122,.030],[1,.134,.030],[2,.118,.034],[3,.114,.032],[4,.105,.030]];
 for(const[i,y,w]of F){const x=i*.0275,sw=(o.sweep??.012);const z=.140-Math.abs(i)**2*.0034;b.lock([x*.55+.004,.272,.028],[x*1.04+sw*.4,.262-Math.abs(i)*.004,z+.022],[x*1.02+sw+(R()-.5)*.012,y+(R()-.5)*.012+(1-fr)*.04,z-.002],w,.0135,h,mix3(h,t,.35),{n:8})}
 // face-framing locks
 const sl=o.side??-.035;for(const s of[-1,1]){b.lock([s*.075,.262,.02],[s*.150,.20,.082],[s*.112,sl,.082],.027,.017,h,t,{n:9,up:[s*.8,0,.6]});b.lock([s*.088,.24,-.005],[s*.158,.17,.045],[s*.122,sl+.045,.050],.030,.018,h,t,{n:8,up:[s,0,.2]});b.lock([s*.09,.23,-.02],[s*.155,.14,.0],[s*.118,.035,.004],.030,.016,h,t,{n:7,up:[s,0,0]})}
 // crown tufts
 for(let i=0;i<9;i++){const a=i/9*6.283;b.lock([Math.cos(a)*.012,.282,-.02+Math.sin(a)*.012],[Math.cos(a)*.085,.300,-.02+Math.sin(a)*.085],[Math.cos(a)*.135,.205,-.012+Math.sin(a)*.135*(Math.sin(a)>0?.9:1)],.036,.012,h,h,{n:7})}
 b.lock([0,.283,-.02],[.025,.345,.0],[.085,.318,.05],.0065,.005,h,t,{n:6});
 // nape / back
 const len=o.back??-.045;for(let k=0;k<2;k++)for(let i=0;i<11;i++){const a=Math.PI*(1.02+.96*i/10),c=Math.cos(a),q=Math.sin(a);const l=len-(k?0:-.03)+(R()-.5)*.02;b.lock([c*.112,.15-k*.03,q*.12-.01],[c*(.150+(-len)*.05),.07,q*.155-.012],[c*(.105+.02*k-len*.10),l,q*(.120-len*.12)-.02],.032,.016,h,t,{n:7,up:[c,0,q]})}
 if(st=='bun'||st=='pony'){b.ball([0,.255,-.125],st=='bun'?[.062,.055,.055]:[.026,.026,.028],st=='bun'?h:C(o.tie??0xd8362f),[[0,1]])}
 if(st=='twin')for(const s of[-1,1]){b.ball([s*.125,.215,-.05],[.026,.026,.026],C(o.tie??0xe2452d),[[0,1]]);b.lock([s*.125,.215,-.055],[s*.235,.22,-.07],[s*.20,-.02,-.06],.042,.034,h,t,{n:9})}
 if(o.pin){b.lock([-.10,.265,-.12],[0,.275,-.135],[.12,.29,-.125],.007,.007,0xe8b23c,0xe8b23c);b.ball([.125,.292,-.125],.016,0xe2452d,[[0,1]])}
 if(o.flower)for(let i=0;i<5;i++){const a=i/5*6.283;b.ball([.112+.004,.195+Math.cos(a)*.020,.055+Math.sin(a)*.020],[.008,.014,.014],0xffa8c4,[[0,1]],{n:5,seg:7})}
 return b.geo({rigid:1})}
const hairMat=()=>toon({vc:true,noHush:true,fPost:'c+=base*.09;',rim:.75,soft:.03,edge:.8,side:T.DoubleSide,twoSided:true,fBase:`vec3 vd=normalize(cameraPosition-vW);float hy=dot(N,normalize(vec3(0.,1.,0.)+vd*.55));float zz=sin(atan(vL.x,vL.z)*17.)*.030+sin(atan(vL.x,vL.z)*41.)*.014;float ang=smoothstep(.055,.035,abs(hy-.735+zz));base=mix(base,base*1.45+.13,ang*.85);base*=mix(.86,1.,smoothstep(-.02,.13,vL.y));`});
const skinMat=(tex,skin)=>toon({map:tex,noHush:true,rim:.30,soft:.02,edge:.35,color:0xffffff,uniforms:{uSkin:{value:new T.Vector3(...C(skin))}},fHead:'uniform vec3 uSkin;',fBase:`if(vL.z<.01)base=uSkin;`,fShade:`N=normalize(N+vec3(0.,.12,0.));c=toon(base,N,vW,mix(sh,1.,.25),rim,0.,uSoft);c=mix(c,c*vec3(1.05,.97,.95),.5);`});
const clothMat=()=>toon({vc:true,noHush:true,fPost:'c+=base*.09;',rim:.5,soft:.025,edge:.8,side:T.DoubleSide,twoSided:true,fBase:`if(vC.a>1.5){float s=pow(max(dot(N,normalize(normalize(cameraPosition-vW)+uSunDir)),0.),30.);base+=smoothstep(.4,.5,s)*.35;}else if(vC.a>.5){vec2 q=vec2(vUv.x*22.,vUv.y*9.);vec2 g=fract(q+vec2(step(1.,mod(q.y,2.))*.5,0.))-vec2(.5,0.);float r=length(g*vec2(1.,1.));float wv=smoothstep(.06,.02,abs(fract(r*3.)-.5)-.2)*step(r,.52);base=mix(base,base*1.0+vec3(.10,.13,.17),wv*.55);}else if(vC.a>.3){float s=abs(fract(vUv.x*14.)-.5);base*=1.-.18*smoothstep(.12,.04,s);}`});
export const POSE={hy:0,hx:0,hz:0,hr:0,sx:0,sy:0,sz:0,cx:0,cy:0,cz:0,nx:0,ny:0,nz:0,
 Lf:.05,Lo:.22,Lt:0,Lb:.25,Rf:.05,Ro:.22,Rt:0,Rb:.25,Lhx:0,Lhy:0,Lhz:0,Rhx:0,Rhy:0,Rhz:0,lf:0,lo:.05,lk:.04,la:0,rf:0,ro:.05,rk:.04,ra:0,ht:0};
const PK=Object.keys(POSE);
export class Human{
 constructor(scene,o={}){this.o=o;const g=this.g=new T.Group;g.rotation.order='YXZ';scene.add(g);this.pose={...POSE};this.tg={...POSE};this.k=14;this.mood='open';this.blink=2;this.phase=0;
  const bs=this.b={};const list=BN.map(n=>{const b=new T.Bone;b.name=n;bs[n]=b;return b});for(const n of BN){const p=BP[n],q=PA[n]?BP[PA[n]]:[0,0,0];bs[n].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);bs[n].rest=bs[n].position.clone();if(PA[n])bs[PA[n]].add(bs[n])}
  const m=new T.SkinnedMesh(this.body(o).geo(),this.mat=clothMat());m.add(bs.hips);g.add(m);g.updateMatrixWorld(true);m.bind(new T.Skeleton(list));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.customDepthMaterial=this.mat.userData.dep();this.m=m;
  this.om=outline(o.line??.0032);const ol=new T.SkinnedMesh(m.geometry,this.om);ol.bind(m.skeleton,m.bindMatrix);ol.frustumCulled=false;g.add(ol);this.outs=[ol];
  const hg=this.hg=new T.Group;hg.scale.setScalar(o.head??1.1);bs.head.add(hg);this.tex={};for(const k of['open','blink','happy','talk','angry','sad'])this.tex[k]=null;this.face=skinMat(this.getTex('open'),o.skin??0xffe3cf);HG||=headGeo();
  const add=(geo,mat,out=1)=>{const q=new T.Mesh(geo,mat);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;hg.add(q);if(out){const l=new T.Mesh(geo,this.om);l.frustumCulled=false;hg.add(l);this.outs.push(l)}return q};
  this.hm=hairMat();add(HG,this.face);add(earGeo(o.skin??0xffe3cf),this.mat);add(hairGeo({hair:0x2a2a48,...o}),this.hm);if(o.hat)add(hatGeo(o),this.mat);g.scale.setScalar(o.scale??1);
  this.ropes=[];const an=(p,b)=>{const a=new T.Object3D;a.position.set(...p);b.add(a);return a};
  if((o.style||'pony')=='pony'&&!o.lite)this.ropes.push(new Rope(scene,{a:an([0,.255,-.150],hg),n:9,len:o.ponyLen??.50,w:.050,th:.040,pr:t=>(.35+1.1*Math.sin(Math.min(1,t*1.5+.15)*1.57))*(1-t*t*.93),c0:o.hair??0x2a2a48,c1:o.tip??o.hair,mat:this.hm,grav:3.2,wind:.75,back:.5,own:this}));
  if(o.scarf)for(const s of[-1,1])this.ropes.push(new Rope(scene,{a:an([s*.035,1.315-1.12,-.075],bs.chest),n:12,len:.78+s*.08,w:.055,th:.007,pr:t=>.75+.55*t,c0:o.scarf,c1:o.scarf,tip:o.scarfTip??0xffe9c8,mat:this.mat,grav:1.7,wind:1.5,back:1.1,own:this,ph:s*2}));}
 getTex(k){const c=this.o;return this.tex[k]||=faceTex(c,k)}
 setMood(m){if(this._m==m)return;this._m=m;this.face.uniforms.map.value=this.getTex(m)}
 body(o){const b=new Body,sk=C(o.skin??0xffe3cf),co=C(o.coat??0x28407c),co2=C(o.coatHem??0xf4ecdc),inn=C(o.inner??0xfaf3e6),ob=C(o.obi??0xd8362f),pa=C(o.pants??0x39405e),bo=C(o.boots??0x6a3f30),tr=C(o.trim??0xe8b23c),kim=o.kimono;const f=(o.fat??1);
  const W=y=>y<.9?[[B.hips,1]]:y<1.02?[[B.hips,1-ss(.88,1.02,y)],[B.spine,ss(.88,1.02,y)]]:y<1.16?[[B.spine,1-ss(1.02,1.16,y)],[B.chest,ss(1.02,1.16,y)]]:y<1.27?[[B.chest,1]]:[[B.chest,1-ss(1.27,1.33,y)],[B.neck,ss(1.27,1.33,y)]];
  const fr=A=>Math.cos(A-Math.PI/2);// 1 at front
  // torso in the inner robe with a crossed collar
  const TR=[[.80,.118,.092],[.88,.126,.100],[.95,.108,.090],[1.0,.099,.083],[1.08,.110,.092],[1.155,.121,.100],[1.21,.119,.088],[1.245,.100,.072],[1.268,.072,.058]];b.loft(TR.map(r=>({p:[0,r[0],0],a:r[1]*f,b:r[2]*f*(r[0]<1.1?(o.belly??1):1),w:W(r[0]),t:[0,1,0]})),{seg:28,c:kim?co:inn,k:kim?1:0});
  b.loft([[1.25,.050,.046],[1.29,.0405,.041],[1.33,.040,.041],[1.40,.041,.042]].map(r=>({p:[0,r[0],(r[0]-1.25)*.06],a:r[1],b:r[2],w:W(r[0]),t:[0,1,0]})),{seg:14,c:sk});
  // V of skin + collar bands
  for(const s of[1,-1])for(const[d,c,w]of[[0,inn,.017],[.017,kim?C(o.trim??0xf4ecdc):co2,.012]]){const P=[[s*(.052+d),1.292,-.012],[s*(.056+d*1.3),1.262,.052],[s*(.026+d),1.18,.100],[-s*.018+s*d,1.095,.099]];b.loft(P.map((p,i)=>({p:[p[0]*f,p[1],p[2]*f*(i>2?(o.belly??1):1)+(s>0?.003:0)],a:w,b:.008,w:W(p[1])})),{seg:8,up:[0,.35,1],c})}
  // sash
  const S=o.sash??1;if(S){b.loft([[.925,.121,.101],[.93,.128,.108],[1.0,.112,.096],[1.045,.114,.100],[1.05,.106,.091]].map(r=>({p:[0,r[0],0],a:r[1]*f,b:r[2]*f*(o.belly??1),w:W(r[0]),t:[0,1,0]})),{seg:26,c:ob,k:.4});b.loft([[.975,.118,.100],[.978,.122,.105],[.996,.120,.103],[.999,.114,.097]].map(r=>({p:[0,r[0],0],a:r[1]*f,b:r[2]*f*(o.belly??1),w:W(r[0]),t:[0,1,0]})),{seg:26,c:tr})}
  if(o.bow){for(const s of[-1,1]){b.lock([0,1.0,-.105],[s*.12,1.10,-.17],[s*.17,.97,-.12],.05,.022,ob,ob,{w:[[B.spine,1]],up:[0,0,1],pr:t=>.5+.7*Math.sin(t*2.6)});b.lock([s*.01,.99,-.11],[s*.05,.92,-.16],[s*.07,.74,-.15],.034,.008,ob,mix3(ob,[1,1,1],.2),{w:[[B.skB,1]],pr:t=>.8+.4*t})}b.ball([0,1.0,-.115],.03,tr,[[B.spine,1]])}
  // legs
  for(const s of[1,-1]){const x=s*.082,th=s>0?B.thighL:B.thighR,sh=s>0?B.shinL:B.shinR,ft=s>0?B.footL:B.footR;const w=y=>y>.52?[[th,1]]:y>.38?[[th,ss(.38,.52,y)],[sh,1-ss(.38,.52,y)]]:[[sh,1]];
   if(!kim){const wide=o.wide??1;b.loft([[.885,.070,.088],[.80,.088,.100],[.68,.094,.100],[.55,.100,.103],[.44,.108,.110],[.385,.112,.114],[.375,.106,.108],[.38,.06,.062]].map(r=>({p:[x*(r[0]<.7?1.06:1),r[0],.002],a:r[1]*lerp(.72,1,wide)*f,b:r[2]*lerp(.72,1,wide)*f,w:r[0]>.86?[[B.hips,.6],[th,.4]]:w(r[0]),t:[0,-1,0]})),{seg:20,c:pa,k:.4});b.loft([[.40,.1165,.1185],[.402,.1165,.1185],[.422,.1145,.1165]].map(r=>({p:[x*1.06,r[0],.002],a:r[1]*lerp(.72,1,wide)*f,b:r[2]*lerp(.72,1,wide)*f,w:w(r[0]),t:[0,1,0]})),{seg:20,c:tr})}
   const top=kim?.30:.42;b.loft([[top,.052,.056],[.30,.054,.060],[.20,.045,.049],[.11,.040,.045],[.075,.043,.048]].map(r=>({p:[s*.084,r[0],-.004],a:r[1],b:r[2],w:r[0]<.1?[[sh,.5],[ft,.5]]:[[sh,1]],t:[0,-1,0]})),{seg:14,c:kim?inn:bo});
   if(!kim){b.loft([[.325,.057,.063],[.33,.063,.069],[.36,.064,.070],[.365,.056,.062]].map(r=>({p:[s*.084,r[0],-.004],a:r[1],b:r[2],w:[[sh,1]],t:[0,1,0]})),{seg:14,c:co2});for(const y of[.15,.22,.285])b.loft([[y,.050+(y-.15)*.06,.055+(y-.15)*.06],[y+.004,.053+(y-.15)*.06,.058+(y-.15)*.06],[y+.016,.053+(y-.15)*.06,.058+(y-.15)*.06],[y+.02,.050+(y-.15)*.06,.055+(y-.15)*.06]].map(r=>({p:[s*.084,r[0],-.004],a:r[1],b:r[2],w:[[sh,1]],t:[0,1,0]})),{seg:12,c:tr})}
   b.loft([[-.058,.012,.012,.045],[-.05,.034,.036,.045],[-.01,.043,.052,.048],[.045,.045,.040,.038],[.095,.047,.031,.030],[.135,.036,.024,.026],[.152,.008,.008,.022]].map(r=>({p:[s*.084+s*(r[0]>0?r[0]*.10:0),r[3],r[0]],a:r[1],b:r[2],w:[[ft,1]],t:[0,0,1]})),{seg:14,up:[0,1,0],c:kim?0x5a3a34:bo});b.loft([[-.060,.03,.010],[-.045,.040,.012],[.05,.052,.012],[.11,.052,.012],[.150,.030,.010]].map(r=>({p:[s*.084+s*(r[0]>0?r[0]*.10:0),.011,r[0]],a:r[1],b:r[2],w:[[ft,1]],t:[0,0,1]})),{seg:10,up:[0,1,0],c:0x3a2630})}
  if(kim){const w=y=>A=>{const l=.5+.5*Math.tanh(-Math.cos(A)*3),k=ss(.55,.35,y),h=ss(.72,.88,y);return[[B.hips,h],[B.thighL,l*(1-k)*(1-h)],[B.thighR,(1-l)*(1-k)*(1-h)]].concat(k>0?[]:[]).concat([[l>.5?B.shinL:B.shinR,k*(1-h)*.9]])};const q=o.long??.10;b.loft([[.93,.118,.098],[.84,.142,.116],[.66,.150,.124],[.46,.156,.132],[.28,.172,.146],[q+.07,.186,.158],[q+.0699,.187,.159],[q,.192,.164]].map((r,i)=>({p:[0,r[0],0],a:r[1]*f,b:r[2]*f*(r[0]>.7?(o.belly??1):1),w:w(r[0]),t:[0,-1,0],c:i>5?co2:co,k:i>5?0:1})),{seg:30})}
  // open coat over the robe
  if(!kim&&o.coat!==null){const ga=y=>.36+.10*ss(1.2,.6,y);const cw=y=>A=>{if(y>.95)return W(y);const k=ss(.95,.80,y);const c=Math.cos(A),n=Math.sin(A);return[[B.hips,(1-k)],[n>0?B.skF:B.skB,k*n*n],[c<0?B.skL:B.skR,k*c*c]]};const Z=o.coatLen??.50;
   const rows=[[1.266,.074,.064],[1.238,.104,.080],[1.17,.124,.107],[1.08,.119,.101],[1.0,.114,.099],[.93,.130,.112],[.85,.158,.144],[.72,.200,.182],[Z+.065,.236,.216],[Z+.0649,.236,.216],[Z,.250,.230]];b.loft(rows.map((r,i)=>({p:[0,r[0],-.002],a:r[1]*f,b:r[2]*f,a0:Math.PI/2+ga(r[0]),a1:Math.PI*2.5-ga(r[0]),w:cw(r[0]),t:[0,-1,0],c:i>8?co2:co,k:i>8?0:1})),{seg:34});
   for(const s of[-1,1])b.loft(rows.map((r,i)=>{const A=Math.PI/2+s*ga(r[0]);return{p:[-Math.cos(A)*r[1]*f,r[0],Math.sin(A)*r[2]*f+.001],a:.014,b:.007,w:cw(r[0])(A),t:[0,-1,0]}}),{seg:6,c:co2});
   // crest on the back
   b.ball([0,1.13,-.111*f],[.030,.030,.004],co2,[[B.chest,1]]);b.ball([0,1.13,-.115*f],[.018,.018,.003],ob,[[B.chest,1]])}
  // arms
  for(const s of[1,-1]){const ar=s>0?B.armL:B.armR,fo=s>0?B.foreL:B.foreR,ha=s>0?B.handL:B.handR,Y=1.245;const w=x=>x<.13?[[B.chest,1-ss(.07,.14,x)],[ar,ss(.07,.14,x)]]:x<.29?[[ar,1]]:x<.42?[[ar,1-ss(.29,.42,x)],[fo,ss(.29,.42,x)]]:[[fo,1]];
   const tube=(rows,c,k=0,se=16)=>b.loft(rows.map((r,i)=>({p:[s*r[0],Y+(r[3]||0),0],a:r[1],b:r[2],w:w(r[0]),t:[s,0,0],c:r[4]??c,k:r[4]?0:k})),{seg:se});
   tube([[.30,.033,.033],[.36,.031,.031],[.46,.027,.027],[.545,.022,.020],[.565,.021,.019]],sk,0,12);const bare=o.bare;const sl=o.sleeve??1;const cc=kim?co:(o.coat===null?inn:co);
   if(bare)tube([[.075,.040,.048,.004],[.12,.052,.052],[.18,.052,.050],[.24,.050,.048],[.242,.040,.04]],cc,1);
   else tube([[.070,.036,.045,.006],[.105,.047,.055,-.004],[.15,.052,.055,-.002],[.24,.056+.004*sl,.054],[.34,.062+.018*sl,.056,-.012*sl],[.43,.070+.042*sl,.056,-.034*sl],[.462,.073+.050*sl,.056,-.041*sl,co2],[.4621,.073+.050*sl,.056,-.041*sl,co2],[.495,.075+.056*sl,.056,-.046*sl,co2],[.494,.070+.054*sl,.050,-.046*sl,mix3(cc,[0,0,0],.4)],[.40,.030,.030,0,mix3(cc,[0,0,0],.5)]],cc,1,18);
   if(o.guard)tube([[.45,.030,.030],[.452,.034,.034],[.535,.030,.029],[.537,.026,.025]],C(o.guard),0,12);
   // hand
   const hw=[[ha,1]];b.loft([[.548,.020,.016],[.572,.031,.0165],[.60,.034,.0165],[.622,.032,.0145],[.65,.028,.013],[.675,.020,.010],[.685,.004,.004]].map(r=>({p:[s*r[0],Y-.004*(r[0]>.62),r[0]>.6?.004:0],a:r[1]*.72,b:r[2]*1.55,w:hw,t:[s,0,0]})),{seg:12,c:sk});b.lock([s*.57,Y,.020],[s*.60,Y+.004,.045],[s*.632,Y+.002,.044],.0105,.0105,sk,sk,{w:hw,n:5,pr:t=>1-.3*t})}
  if(o.scarf){const c=C(o.scarf);b.loft([...Array(23)].map((_,i)=>{const A=i/22*Math.PI*2-Math.PI/2;return{p:[Math.cos(A)*.066,1.300-.018*Math.sin(A)+.008*Math.sin(A*3),Math.sin(A)*.062+.002],a:.030,b:.026,c:c,w:[[B.chest,.6],[B.neck,.4]]}}),{seg:9,up:[0,1,0]});b.loft([...Array(17)].map((_,i)=>{const A=i/16*Math.PI*2-Math.PI/2;return{p:[Math.cos(A)*.060,1.330-.022*Math.sin(A)-.006*Math.cos(A*2),Math.sin(A)*.058+.004],a:.022,b:.022,c:mix3(c,[1,.6,.5],.12),w:[[B.chest,.4],[B.neck,.6]]}}),{seg:8,up:[0,1,0]});b.ball([0,1.30,-.082],[.035,.03,.028],c,[[B.chest,1]])}
  return b}
 snap(){Object.assign(this.pose,this.tg)}
 // apply smoothed pose to bones
 update(dt,speed=0){const P=this.pose,Q=this.tg,k=1-Math.exp(-this.k*dt);for(const n of PK)P[n]+=(Q[n]-P[n])*k;const b=this.b;
  b.hips.position.y=b.hips.rest.y+P.hy;b.hips.rotation.set(P.hx,P.hr,P.hz);b.spine.rotation.set(P.sx,P.sy,P.sz);b.chest.rotation.set(P.cx,P.cy,P.cz);b.neck.rotation.set(P.nx*.4,P.ny*.4,P.nz*.4);b.head.rotation.set(P.nx*.6,P.ny*.6,P.nz*.6+P.ht);
  const H=Math.PI/2;b.armL.rotation.set(-P.Lf,P.Lt,-(H-P.Lo));b.foreL.rotation.set(0,-P.Lb,0);b.handL.rotation.set(P.Lhx,P.Lhy,P.Lhz);b.armR.rotation.set(-P.Rf,P.Rt,H-P.Ro);b.foreR.rotation.set(0,P.Rb,0);b.handR.rotation.set(P.Rhx,P.Rhy,P.Rhz);
  b.thighL.rotation.set(-P.lf,0,P.lo);b.shinL.rotation.set(P.lk,0,0);b.footL.rotation.set(P.la,0,0);b.thighR.rotation.set(-P.rf,0,-P.ro);b.shinR.rotation.set(P.rk,0,0);b.footR.rotation.set(P.ra,0,0);
  // coat panels follow the legs and the air
  const w=Math.sin(G.uTime.value*3.1)*.03+Math.min(speed*.055,.75);const S=this.sk||={f:0,b:0,l:0,r:0};S.f=damp(S.f,-Math.max(0,P.lf,P.rf)*.8-.02+w*.25,12,dt);S.b=damp(S.b,Math.max(0,-P.lf,-P.rf)*.75+.05+w,9,dt);S.l=damp(S.l,.05+Math.max(0,P.lo)*.5+w*.22,9,dt);S.r=damp(S.r,-.05-Math.max(0,P.ro)*.5-w*.22,9,dt);
  b.skF.rotation.x=S.f;b.skB.rotation.x=S.b;b.skL.rotation.set(S.b*.6+S.f*.3,0,S.l);b.skR.rotation.set(S.b*.6+S.f*.3,0,S.r);
  this.blink-=dt;let m=this.mood;if(this.talking){m=Math.sin(G.uTime.value*17)+Math.sin(G.uTime.value*11.3)>.2?'talk':(this.mood=='open'?'open':this.mood)}if(this.blink<.12&&(m=='open'||m=='talk'))m='blink';if(this.blink<0)this.blink=1.5+Math.random()*4;this.setMood(m);
  this.g.updateMatrixWorld(true);for(const r of this.ropes)r.update(dt)}
 set(o){Object.assign(this.tg,POSE,o)}
 show(v){this.g.visible=v;for(const r of this.ropes)r.m.visible=v}
 flash(v){for(const m of[this.mat,this.face,this.hm])m.uniforms.uFlash.value=v}
 idle(t,o={}){const s=Math.sin(t*1.7);const kn=this.o.kimono;this.set({hy:-.006+s*.004,sx:.02+s*.012,cx:-.02+s*.012,Lo:.17+s*.015,Ro:.17+s*.015,Lf:.02,Rf:.02,Lb:.28,Rb:.28,lo:kn?-.03:.07,ro:kn?-.03:.07,lf:.03,rf:-.03,ny:Math.sin(t*.37)*.25*(o.look??1),nx:Math.sin(t*.53)*.05,...o})}
}
function hatGeo(o){const b=new Body;const w=[[0,1]];if(o.hat=='straw'){b.loft([[.185,.235,.235],[.19,.236,.236],[.235,.15,.15],[.30,.055,.055],[.325,.004,.004]].map(r=>({p:[0,r[0],-.01],a:r[1],b:r[2],t:[0,1,0]})),{seg:22,c:0xe8c878,k:.4,w});b.loft([[.186,.232,.232],[.21,.12,.13]].map(r=>({p:[0,r[0],-.01],a:r[1],b:r[2],t:[0,1,0]})),{seg:22,c:0xb08a4c,w})}
 if(o.hat=='band')b.loft([[.150,.121,.133],[.152,.128,.140],[.180,.129,.141],[.183,.121,.133]].map(r=>({p:[0,r[0],-.004],a:r[1],b:r[2],t:[0,1,0]})),{seg:26,c:C(o.hatC??0xf4efe4),w});return b.geo({rigid:1})}
// verlet rope drawn as a flattened tube (scarf, ponytail, whiskers)
export class Rope{
 constructor(scene,o){this.o=o;const n=this.n=o.n,sg=this.sg=8;this.q=[...Array(n)].map((_,i)=>V(0,-i*o.len/(n-1),0));this.l=this.q.map(v=>v.clone());this.init=false;const g=this.geo=new T.BufferGeometry;const N=n*(sg+1);this.P=new Float32Array(N*3);this.N=new Float32Array(N*3);const c=[],u=[],ix=[];
  for(let i=0;i<n;i++){const t=i/(n-1);let col=mix3(C(o.c0),C(o.c1),t);if(o.tip!=null&&(i==n-1||i==n-3))col=C(o.tip);for(let k=0;k<=sg;k++){c.push(...col,0);u.push(k/sg,t)}}for(let i=0;i<n-1;i++)for(let k=0;k<sg;k++){const a=i*(sg+1)+k,d=a+sg+1;ix.push(a,a+1,d,a+1,d+1,d)}
  g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('normal',new T.BufferAttribute(this.N,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('aCol',new T.Float32BufferAttribute(c,4));g.setIndex(ix);this.m=new T.Mesh(g,o.mat);this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;scene.add(this.m);this.side=V(1,0,0)}
 update(dt){const o=this.o,q=this.q,l=this.l,n=this.n,sc=o.own?.g.scale.x??1,seg=o.len/(n-1)*sc;dt=Math.min(dt,.04);const a=(this.A||=V());o.a.getWorldPosition(a);if(!this.init||a.distanceToSquared(q[0])>9){const d=(this.D||=V()).set(0,-1,0);q.forEach((v,i)=>{v.copy(a).addScaledVector(d,i*seg);l[i].copy(v)});this.init=true}
  const t=G.uTime.value,W=G.uWind.value,wd=(o.wind||1)*W.z;const yaw=o.own?.g.rotation.y??0,bx=-Math.sin(yaw)*o.back,bz=-Math.cos(yaw)*o.back;const h=(this.H||=V());
  const st=Math.max(1,Math.round(dt/.012)),s=dt/st;if(s>0)for(let e=0;e<st;e++){const dd=s*s;q[0].copy(a);for(let i=1;i<n;i++){const v=q[i],p=l[i];const w=Math.sin(t*4.1+i*.8+(o.ph||0))*1.6+Math.sin(t*7.3+i*1.3)*.8;h.copy(v).sub(p).multiplyScalar(.965);p.copy(v);v.add(h);v.x+=(W.x*wd*2.2+bx+W.y*w*wd)*dd;v.z+=(W.y*wd*2.2+bz-W.x*w*wd)*dd;v.y+=(-o.grav+w*.55*wd)*dd}
   for(let it=0;it<3;it++){for(let i=1;i<n;i++){h.copy(q[i]).sub(q[i-1]);const L=h.length()||1e-5;h.multiplyScalar((L-seg)/L);if(i==1)q[i].sub(h);else{q[i].addScaledVector(h,-.5);q[i-1].addScaledVector(h,.5)}}q[0].copy(a)}
   if(o.own){const p=o.own.g.position,r=.155*sc;for(let i=2;i<n;i++){const v=q[i],dx=v.x-p.x,dz=v.z-p.z,d=Math.hypot(dx,dz);if(v.y>p.y+.1&&v.y<p.y+1.32*sc&&d<r){const k=r/(d||1e-4);v.x=p.x+dx*k;v.z=p.z+dz*k}if(v.y<p.y+.04)v.y=p.y+.04}}}
  const T_=(this.T1||=V()),S=(this.S1||=V()),U=(this.U1||=V()),sg=this.sg;const R=this.side.set(Math.cos(yaw),0,-Math.sin(yaw));
  for(let i=0;i<n;i++){T_.copy(q[Math.min(n-1,i+1)]).sub(q[Math.max(0,i-1)]).normalize();S.copy(R).addScaledVector(T_,-R.dot(T_)).normalize();const tw=o.th<.02?Math.sin(t*2.3+i*.55+(o.ph||0))*.55*i/n:0;U.copy(T_).cross(S);if(tw){S.multiplyScalar(Math.cos(tw)).addScaledVector(U,Math.sin(tw));U.copy(T_).cross(S)}const pr=o.pr(i/(n-1))*sc,w=o.w*pr,th=o.th*pr;for(let k=0;k<=sg;k++){const A=k/sg*6.2832,c=Math.cos(A),z=Math.sin(A),j=(i*(sg+1)+k)*3;for(const[e,f]of[[0,'x'],[1,'y'],[2,'z']]){this.P[j+e]=q[i][f]+S[f]*c*w+U[f]*z*th;this.N[j+e]=S[f]*c*th/w+U[f]*z}const L=Math.hypot(this.N[j],this.N[j+1],this.N[j+2])||1;this.N[j]/=L;this.N[j+1]/=L;this.N[j+2]/=L}}
  this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=true}
}
export const SUZU={fem:1,skin:0xffe2cf,hair:0x2c2f5c,tip:0x3fb0b8,eye:0xf0982c,eye2:0xffe08a,coat:0x27468c,coatHem:0xf6eee0,inner:0xfbf5ea,obi:0xd8362f,pants:0x3c3a5c,boots:0x7a4632,trim:0xe8b23c,scarf:0xe23a34,guard:0x3a3550,style:'pony',tie:0xe23a34,ponyLen:.56};
