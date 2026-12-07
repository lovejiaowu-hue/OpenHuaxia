import * as THREE from 'three';
import {referenceParts,referenceSleeve} from './dao-reference-fit.js?v=3.0-BC.6-M.4';
import {contactParts} from './dao-sleeve-contact.js?v=3.0-BC.6-M.5';
import {bakedDelta} from './dao-baked-drape.js?v=3.0-BC.6-M.2';
import {makeDrape,sleeveDrape,textileData,metricUV} from './dao-textile.js';
function makeFabric(renderer){
 const build=(a,srgb=false)=>{const t=new THREE.DataTexture(a,512,512,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
 const maps=(pattern)=>{const d=textileData(512,pattern);return {map:build(d.albedo,true),roughnessMap:build(d.rough),normalMap:build(d.normal)}};
 const woven=maps(true),plain=maps(false),fabric=(name,color,rough,sheen,pattern=false,scale=.55)=>new THREE.MeshPhysicalMaterial({name,color,roughness:rough,metalness:0,side:THREE.DoubleSide,sheen,sheenColor:new THREE.Color(color).lerp(new THREE.Color(0xffffff),.29),sheenRoughness:.53,normalScale:new THREE.Vector2(scale,scale),... (pattern?woven:plain)});
 return {cloth:fabric('dao-silk-damask',0x28384f,.96,.46,true,.39),trim:fabric('dao-silk-border',0x1e2d43,1,.23),lining:fabric('dao-plain-lining',0xd8d0bd,1,.10,false,.36),guard:fabric('dao-white-gauze-guard',0xece8da,.98,.12,false,.27),cap:fabric('dao-cap',0x242724,1,.12,false,.36),capEdge:fabric('dao-cap-edge',0x393c36,1,.10,false,.36)};
}
// Original OpenHuaxia BC.4-M male garment geometry. L1 artistic reconstruction.
function buildDao({baked=true, hangingSleeves=true}={}){
 const pi=Math.PI,TAU=2*pi,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,parts=[];
 const drape=makeDrape();
 const rings=[[.115,.303,.182],[.27,.29,.177],[.55,.262,.163],[.78,.235,.151],[1.02,.207,.137],[1.19,.212,.139],[1.33,.235,.133],[1.40,.216,.109],[1.46,.093,.079]];
 function profile(y){let j=0;while(j<rings.length-2&&y>rings[j+1][0])j++;const a=rings[j],b=rings[j+1],t=clamp((y-a[0])/(b[0]-a[0]));return [1,2].map(k=>{const p=rings[Math.max(0,j-1)],q=rings[Math.min(rings.length-1,j+2)],m0=(b[k]-p[k])/(b[0]-p[0])*(b[0]-a[0]),m1=(q[k]-a[k])/(q[0]-a[0])*(b[0]-a[0]);return (2*t**3-3*t*t+1)*a[k]+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*m1})}
 function body(y,a,offset=0){
   const [rx,rz]=profile(y),fold=drape.sample(y,a),q=[(rx+fold+offset)*Math.sin(a)+.0035*Math.sin(y*3),y,(rz+fold*.73+offset)*Math.cos(a)];
   if(!baked)return q;
   const a0=((a+pi/2)%TAU+TAU)%TAU-pi/2,front=a0<=pi/2,local=front?a0+pi/2:a0-pi/2;
   const gap=.065*(1-smooth(.55,.83,y)),u=clamp((local-gap)/(pi-2*gap)),t=clamp((y-.115)/(topY(a)-.115));
   const d=bakedDelta(front?'front':'back',t,u), blend=1-smooth(1.16,1.33,y);
   for(let i=0;i<3;i++)q[i]+=d[i]*blend;
   return q;
 }
 function grid(name,mat,rows,cols,fn,flip=false){const p=[],uv=[],ix=[];for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){p.push(...fn(j/rows,i/cols));uv.push(i/cols,j/rows)}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,e=c+1;ix.push(...(flip?[a,c,b,b,c,e]:[a,b,c,b,e,c]))}parts.push({name,mat,p,uv,ix})}
 function angle(side,u,y){const gap=.065*(1-smooth(.55,.83,y));return side==='front'?mix(-pi/2+gap,pi/2-gap,u):mix(pi/2+gap,3*pi/2-gap,u)}
 function topY(a){return 1.46-.105*Math.pow(Math.max(0,Math.cos(a)),6)}
 for(const side of ['front','back']){
  grid('outer-robe-'+side,'cloth',82,84,(t,u)=>{const a0=angle(side,u,1.46),y=mix(.115,topY(a0),t);return body(y,angle(side,u,y))});
  grid('outer-hem-'+side,'trim',8,84,(t,u)=>{const y=mix(.115,.137,t);return body(y,angle(side,u,y),.0018*Math.sin(pi*t)+.0009*(1-t))});
   grid('outer-hem-return-'+side,'cloth',5,84,(t,u)=>{const y=.115+.0035*t*t;return body(y,angle(side,u,y),mix(.0009,-.0027,t))},true);
   grid('outer-hem-facing-'+side,'cloth',6,84,(t,u)=>{const y=mix(.1185,.133,t);return body(y,angle(side,u,y),-.0027)},true);
 }
 for(const s of [-1,1]){const label=s<0?'left':'right';
  grid('inner-flap-'+label,'lining',50,30,(t,u)=>{const y=mix(.143,.88,t),a=s*pi/2+(u-.5)*.56;return body(y,a,-.021)});
  for(const edge of [-1,1])grid('closure-edge-slit-'+label+'-'+edge,'trim',46,3,(t,u)=>{const y=mix(.125,.826,t),gap=.065*(1-smooth(.55,.83,y));return body(y,s*pi/2+edge*(gap+(u-.5)*.018),.0028)});
 }
 function front(y,x,offset){let low=-pi/2,high=pi/2;for(let i=0;i<23;i++){const a=(low+high)/2;if(body(y,a)[0]<x)low=a;else high=a}const a=(low+high)/2,q=body(y,a,offset);return [x,q[1],q[2]]}
 function ribbon(name,mat,points,width,off){
   const center=t=>{
     const f=clamp(t)*(points.length-1),j=Math.min(points.length-2,Math.floor(f)),v=f-j;
     const A=points[j],B=points[j+1],P=points[Math.max(0,j-1)],Q=points[Math.min(points.length-1,j+2)];
     return [0,1].map(k=>.5*(2*A[k]+(-P[k]+B[k])*v+(2*P[k]-5*A[k]+4*B[k]-Q[k])*v*v+(-P[k]+3*A[k]-3*B[k]+Q[k])*v*v*v));
   };
   grid(name,mat,(points.length-1)*20,10,(t,u)=>{
     const [x,y]=center(t), a=center(t-.002), b=center(t+.002), dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),w=(u-.5)*width;
     return front(y+w*dx/l,x-w*dy/l,off+.0015*Math.sin(pi*u));
   });
 }
 // Fill the neck opening with an independently modeled underlayer.
 grid('inner-lapel-underlayer','lining',25,42,(t,u)=>{const a=mix(-1.2,1.2,u),y=mix(1.285,1.462-.008*Math.cos(a),t);return body(y,a,-.014)});
 ribbon('inner-lapel','guard',[[-.073,1.443],[-.045,1.395],[.034,1.321],[.091,1.274]],.031,.009);
 ribbon('outer-lapel','trim',[[.077,1.447],[.047,1.397],[-.018,1.336],[-.084,1.282],[-.155,1.209],[-.201,1.127]],.042,.018);
 ribbon('outer-lapel-binding','guard',[[.065,1.447],[.035,1.397],[-.030,1.336],[-.096,1.282],[-.167,1.209],[-.211,1.127]],.010,.021);
 ribbon('closure-edge','trim',[[-.201,1.127],[-.201,1.04],[-.205,.94],[-.219,.83]],.010,.009);
 ribbon('waist-tie','trim',[[-.193,1.105],[-.158,1.087],[-.112,1.072]],.014,.023);
 grid('inner-lapel-back','trim',7,48,(t,u)=>{const a=mix(pi/2,3*pi/2,u),y=mix(1.425,1.461,t);return body(y,a,.003)});
 function sleeve(t,u,s,offset=0){
   const a=TAU*u, ca=Math.cos(a), sa=Math.sin(a), st=Math.sin(pi*t);
   const cx=mix(.181,.401,t)+.063*st, cy=mix(1.347,.937,t)-.055*st;
   const dx=.220+.063*pi*Math.cos(pi*t),dy=-.410-.055*pi*Math.cos(pi*t);
   const len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
   const w=mix(.096,.127,t)+.110*st**1.25,z=mix(.108,.088,t)+.028*st;
   const fold=sleeveDrape(t,a)*(1-.58*(1-smooth(.04,.43,t)));
   const rest=[cx+nx*(w+fold+offset)*ca,cy+ny*(w+fold+offset)*ca,(z+.55*fold+offset)*sa];
   // A broad sleeve with its cloth hanging under the arm rather than filling a tube.
   // Preserve the root and every point in the cuff/lining/hand contact band.
   const amount=hangingSleeves?smooth(.04,.27,t)*(1-smooth(.64,.916,t)):0;
   const upper=smooth(-.25,.75,ca), lower=1-upper;
   const radial=w*(.90-.52*upper)+.009*Math.cos(3*a+2.3*t)*lower+fold*.72+offset;
   const hanging=[cx-.033*st+nx*radial*ca,cy-.035*st*lower+ny*radial*ca,(z*(.75+.15*lower)+.42*fold+offset)*sa];
   return [s*mix(rest[0],hanging[0],amount),mix(rest[1],hanging[1],amount),mix(rest[2],hanging[2],amount)];
 }
 for(const s of [-1,1]){const n='sleeve-'+(s<0?'left':'right');
  grid(n,'cloth',65,80,(t,u)=>sleeve(t,u,s),s<0);
  grid(n+'-cuff','trim',9,80,(t,u)=>sleeve(.916+.084*t,u,s,.003),s<0);
  grid(n+'-lining','lining',10,80,(t,u)=>sleeve(1-.15*t,u,s,-.009),s>0);
  grid(n+'-opening','trim',8,80,(t,u)=>sleeve(1-.010*Math.sin(pi*t),u,s,mix(.003,-.009,t)),s<0);
 }
 function cap(t,u,off=0){const a=u*TAU,p=.52,c=Math.cos(a),s=Math.sin(a),x=Math.sign(s)*Math.abs(s)**p,z=Math.sign(c)*Math.abs(c)**p,rx=mix(.100,.087,t)+.005*Math.sin(pi*t),rz=mix(.110,.090,t);return [(rx+off)*x,1.669+.105*t+.010*t*Math.cos(a*4),-.009+(rz+off)*z]}
 grid('square-cap','cap',22,96,(t,u)=>cap(t,u));grid('square-cap-band','capEdge',6,96,(t,u)=>cap(t*.16,u,.0025));
 grid('cap-top','cap',18,96,(t,u)=>{const q=cap(1,u),f=mix(1,.001,t);return [q[0]*f,mix(q[1],1.792,t)+.004*Math.sin(pi*t),-.009+(q[2]+.009)*f]},true);
 for(let j=0;j<4;j++)grid('square-cap-seam-'+j,'capEdge',20,3,(t,u)=>cap(t,(j/4+.125+(u-.5)*.008)%1,.002));
 return parts;
}
function applyDao(model,renderer){
 const {parts,contact}=contactParts(referenceParts(buildDao()),referenceSleeve),old=[];model.userData.sleeveContact=contact.stats;model.traverse(m=>{if(!m.isMesh)return;if(m.name.startsWith('sleeve-')&&m.name.endsWith('-hand-anatomical')){return}if(/^(outer-robe|outer-hem|inner-flap|inner-lapel|outer-lapel|closure-edge|waist-tie|sleeve-|square-cap|cap-top)/.test(m.name))old.push(m)});for(const m of old)m.removeFromParent();
 const mats=makeFabric(renderer);
 for(const a of parts){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(metricUV(a),2));g.setIndex(a.ix);g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,mats[a.mat]);m.name=a.name;model.add(m)}
}
export {buildDao,applyDao};
