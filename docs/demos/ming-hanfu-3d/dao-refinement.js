import * as THREE from 'three';
// Original OpenHuaxia BC.3 male garment geometry. L1 artistic reconstruction.
function buildDao(){
 const pi=Math.PI,TAU=2*pi,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,parts=[];
 const rings=[[.115,.303,.182],[.27,.29,.177],[.55,.262,.163],[.78,.235,.151],[1.02,.207,.137],[1.19,.212,.139],[1.33,.235,.133],[1.40,.216,.109],[1.46,.093,.079]];
 function profile(y){let j=0;while(j<rings.length-2&&y>rings[j+1][0])j++;const a=rings[j],b=rings[j+1],t=clamp((y-a[0])/(b[0]-a[0]));return [1,2].map(k=>{const p=rings[Math.max(0,j-1)],q=rings[Math.min(rings.length-1,j+2)],m0=(b[k]-p[k])/(b[0]-p[0])*(b[0]-a[0]),m1=(q[k]-a[k])/(q[0]-a[0])*(b[0]-a[0]);return (2*t**3-3*t*t+1)*a[k]+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*m1})}
 function body(y,a,offset=0){const [rx,rz]=profile(y),lower=1-smooth(.25,1.23,y),mid=smooth(.85,1.22,y)*(1-smooth(1.24,1.45,y)),fold=lower*(.014*Math.sin(9*a+.7*Math.sin(y*3))+.008*Math.cos(5*a+y*.8)+.004*Math.sin(17*a+y*2))+mid*.004*Math.sin(7*a-y*5);return [(rx+fold+offset)*Math.sin(a)+.0035*Math.sin(y*3),y,(rz+fold*.73+offset)*Math.cos(a)]}
 function grid(name,mat,rows,cols,fn,flip=false){const p=[],uv=[],ix=[];for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){p.push(...fn(j/rows,i/cols));uv.push(i/cols,j/rows)}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,e=c+1;ix.push(...(flip?[a,c,b,b,c,e]:[a,b,c,b,e,c]))}parts.push({name,mat,p,uv,ix})}
 function angle(side,u,y){const gap=.065*(1-smooth(.55,.83,y));return side==='front'?mix(-pi/2+gap,pi/2-gap,u):mix(pi/2+gap,3*pi/2-gap,u)}
 function topY(a){return 1.46-.105*Math.pow(Math.max(0,Math.cos(a)),6)}
 for(const side of ['front','back']){
  grid('outer-robe-'+side,'cloth',82,84,(t,u)=>{const a0=angle(side,u,1.46),y=mix(.115,topY(a0),t);return body(y,angle(side,u,y))});
  grid('outer-hem-'+side,'trim',5,84,(t,u)=>{const y=mix(.116,.142,t);return body(y,angle(side,u,y),.0022)});
 }
 for(const s of [-1,1]){const label=s<0?'left':'right';
  grid('inner-flap-'+label,'lining',50,30,(t,u)=>{const y=mix(.143,.88,t),a=s*pi/2+(u-.5)*.56;return body(y,a,-.021)});
  for(const edge of [-1,1])grid('closure-edge-slit-'+label+'-'+edge,'trim',46,3,(t,u)=>{const y=mix(.125,.826,t),gap=.065*(1-smooth(.55,.83,y));return body(y,s*pi/2+edge*(gap+(u-.5)*.018),.0028)});
 }
 function front(y,x,offset){let low=-pi/2,high=pi/2;for(let i=0;i<23;i++){const a=(low+high)/2;if(body(y,a)[0]<x)low=a;else high=a}const a=(low+high)/2,q=body(y,a,offset);return [x,y,q[2]]}
 function ribbon(name,mat,points,width,off){grid(name,mat,(points.length-1)*16,8,(t,u)=>{const f=t*(points.length-1),j=Math.min(points.length-2,Math.floor(f)),A=points[j],B=points[j+1],v=f-j,dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy),w=(u-.5)*width;return front(mix(A[1],B[1],v)+w*dx/l,mix(A[0],B[0],v)-w*dy/l,off+.0015*Math.sin(pi*u))})}
 // Fill the neck opening with an independently modeled underlayer.
 grid('inner-lapel-underlayer','lining',25,42,(t,u)=>{const a=mix(-1.2,1.2,u),y=mix(1.285,1.462-.008*Math.cos(a),t);return body(y,a,-.014)});
 ribbon('inner-lapel','lining',[[-.073,1.443],[-.045,1.395],[.034,1.321],[.091,1.274]],.031,.009);
 ribbon('outer-lapel','trim',[[.077,1.447],[.047,1.397],[-.018,1.336],[-.084,1.282],[-.155,1.209],[-.201,1.127]],.042,.018);
 ribbon('outer-lapel-binding','lining',[[.065,1.447],[.035,1.397],[-.030,1.336],[-.096,1.282],[-.167,1.209],[-.211,1.127]],.006,.020);
 ribbon('closure-edge','trim',[[-.201,1.127],[-.201,1.04],[-.205,.94],[-.219,.83]],.010,.009);
 ribbon('waist-tie','trim',[[-.193,1.105],[-.158,1.087],[-.112,1.072]],.014,.023);
 grid('inner-lapel-back','trim',7,48,(t,u)=>{const a=mix(pi/2,3*pi/2,u),y=mix(1.425,1.461,t);return body(y,a,.003)});
 function sleeve(t,u,s,offset=0){const a=TAU*u,centerX=mix(.181,.401,t)+.063*Math.sin(pi*t),centerY=mix(1.347,.937,t)-.055*Math.sin(pi*t),dx=.220+.063*pi*Math.cos(pi*t),dy=-.410-.055*pi*Math.cos(pi*t),len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,w=mix(.096,.127,t)+.110*Math.sin(pi*t)**1.25,z=mix(.108,.088,t)+.028*Math.sin(pi*t),fold=(.006+.009*Math.sin(pi*t))*Math.sin(6*a+1.4*t)+.004*Math.sin(11*a-2*t);return [s*(centerX+nx*(w+fold+offset)*Math.cos(a)),centerY+ny*(w+fold+offset)*Math.cos(a),(z+.55*fold+offset)*Math.sin(a)]}
 for(const s of [-1,1]){const n='sleeve-'+(s<0?'left':'right');
  grid(n,'cloth',65,80,(t,u)=>sleeve(t,u,s),s<0);
  grid(n+'-cuff','trim',9,80,(t,u)=>sleeve(.916+.084*t,u,s,.003),s<0);
  grid(n+'-lining','lining',10,80,(t,u)=>sleeve(1-.15*t,u,s,-.009),s>0);
  grid(n+'-opening','trim',4,80,(t,u)=>sleeve(1,u,s,mix(.003,-.009,t)),s<0);
 }
 function cap(t,u,off=0){const a=u*TAU,p=.52,c=Math.cos(a),s=Math.sin(a),x=Math.sign(s)*Math.abs(s)**p,z=Math.sign(c)*Math.abs(c)**p,rx=mix(.100,.087,t)+.005*Math.sin(pi*t),rz=mix(.110,.090,t);return [(rx+off)*x,1.669+.105*t+.010*t*Math.cos(a*4),-.009+(rz+off)*z]}
 grid('square-cap','cap',22,96,(t,u)=>cap(t,u));grid('square-cap-band','capEdge',6,96,(t,u)=>cap(t*.16,u,.0025));
 grid('cap-top','cap',18,96,(t,u)=>{const q=cap(1,u),f=mix(1,.001,t);return [q[0]*f,mix(q[1],1.792,t)+.004*Math.sin(pi*t),-.009+(q[2]+.009)*f]},true);
 for(let j=0;j<4;j++)grid('square-cap-seam-'+j,'capEdge',20,3,(t,u)=>cap(t,(j/4+.125+(u-.5)*.008)%1,.002));
 return parts;
}
function applyDao(model,renderer){
 const parts=buildDao(),old=[];model.traverse(m=>{if(!m.isMesh)return;if(m.name.startsWith('sleeve-')&&m.name.endsWith('-hand-anatomical')){const s=m.name.startsWith('sleeve-left')?-1:1;m.position.x-=s*.205;m.position.y+=.025;return}if(/^(outer-robe|outer-hem|inner-flap|inner-lapel|outer-lapel|closure-edge|waist-tie|sleeve-|square-cap|cap-top)/.test(m.name))old.push(m)});for(const m of old)m.removeFromParent();
 // subtle dark floral damask is an original texture, not an identified artifact pattern
 function textile(kind){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=kind==='pattern'?'#e0e0e0':'#808080';x.fillRect(0,0,256,256);if(kind==='pattern'){x.strokeStyle='#c8c8c8';x.lineWidth=1.9;for(const [u,v] of [[64,64],[192,192],[192,64],[64,192]]){x.save();x.translate(u,v);for(let j=0;j<6;j++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,4);x.bezierCurveTo(12,-9,21,-37,4,-47);x.bezierCurveTo(-14,-27,-10,-9,0,4);x.stroke()}x.beginPath();x.arc(0,0,7,0,Math.PI*2);x.stroke();x.restore()}}else{for(let j=0;j<256;j+=4){x.fillStyle=j%8?'#909090':'#aaaaaa';x.fillRect(j,0,1,256);x.fillStyle='#666666';x.fillRect(0,j,256,1)}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='pattern'?3:28,kind==='pattern'?5:32);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(kind==='pattern')t.colorSpace=THREE.SRGBColorSpace;return t}
 const bump=textile('weave'),map=textile('pattern'),fabric=(color,rough,sheen,pattern=false)=>new THREE.MeshPhysicalMaterial({color,roughness:rough,metalness:0,side:THREE.DoubleSide,sheen,sheenColor:new THREE.Color(color).lerp(new THREE.Color(0xffffff),.32),sheenRoughness:.58,bumpMap:bump,bumpScale:.00034,...(pattern?{map}:{})});
 const mats={cloth:fabric(0x3e5964,.53,.54,true),trim:fabric(0x263f4c,.64,.30),lining:fabric(0xd1c2a2,.83,.13),cap:fabric(0x242724,.82,.15),capEdge:fabric(0x393c36,.77,.12)};
 for(const a of parts){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.uv,2));g.setIndex(a.ix);g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,mats[a.mat]);m.name=a.name;model.add(m)}
}
export {buildDao,applyDao};
