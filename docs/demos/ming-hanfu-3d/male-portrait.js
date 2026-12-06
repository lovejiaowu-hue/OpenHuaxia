import * as THREE from 'three';
import {subdivide} from './portrait-detail.js';
// OpenHuaxia BC.5-M male portrait enhancement; CC0 anatomical mesh derivatives, original artistic detail.
function connectNeck(head){
 const edges=new Map(),p=head.p.slice(),ix=head.ix.slice();for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){const a=ix[i+j],b=ix[i+(j+1)%3],k=Math.min(a,b)+':'+Math.max(a,b);if(edges.has(k))edges.get(k).n++;else edges.set(k,{a,b,n:1})}
 const loop=[...edges.values()].filter(e=>e.n===1),next=new Map(loop.map(e=>[e.a,e.b]));if(next.size!==loop.length)throw Error('neck boundary');const ids=[loop[0].a];for(let j=1;j<loop.length;j++){const i=next.get(ids.at(-1));if(i===undefined||ids.includes(i))throw Error('neck loop');ids.push(i)}if(next.get(ids.at(-1))!==ids[0])throw Error('neck not closed');
 const center=ids.reduce((s,i)=>s+p[i*3+2],0)/ids.length,rows=12;let prev=ids;
 for(let j=1;j<=rows;j++){const t=j/rows,w=t*t*(3-2*t),ring=[];for(const id of ids){const x=head.p[id*3],y=head.p[id*3+1],z=head.p[id*3+2],a=Math.atan2(x,(z-center)*.8),tx=.053*Math.sin(a),tz=-.018+.054*Math.cos(a);ring.push(p.length/3);p.push(x+(tx-x)*w,y+(1.398-y)*t,z+(tz-z)*w)}for(let k=0;k<ids.length;k++){const l=(k+1)%ids.length;ix.push(prev[l],prev[k],ring[k],prev[l],ring[k],ring[l])}prev=ring}
 return {p,ix,boundary:ids.length,neckTriangles:rows*ids.length*2}
}
function poseHand(h){
 const s=h.side==='left'?-1:1,old=[s*.555,.938,0],newW=[s*.400,.960,0],axis=[s*.69,-.72],l=Math.hypot(...axis);axis[0]/=l;axis[1]/=l;
 const newAxis=[s*.058,-.998316583],q=subdivide(h),p=q.p.slice();
 for(let i=0;i<p.length;i+=3){const x=p[i]-old[0],y=p[i+1]-old[1],along=x*axis[0]+y*axis[1],across=-x*axis[1]+y*axis[0];p[i]=newW[0]+.86*(along*newAxis[0]-across*newAxis[1]);p[i+1]=newW[1]+.86*(along*newAxis[1]+across*newAxis[0]);p[i+2]*=.86}return {side:h.side,p,ix:q.ix,wrist:newW}
}
function frontSampler(head){
 const p=head.p,ix=head.ix,cell=.006,bins=new Map(),key=(x,y)=>x+':'+y;for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,x0=Math.floor(Math.min(p[a],p[b],p[c])/cell),x1=Math.floor(Math.max(p[a],p[b],p[c])/cell),y0=Math.floor(Math.min(p[a+1],p[b+1],p[c+1])/cell),y1=Math.floor(Math.max(p[a+1],p[b+1],p[c+1])/cell);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=key(x,y);if(!bins.has(k))bins.set(k,[]);bins.get(k).push([a,b,c])}}
 return (x,y)=>{let z=-Infinity;for(const [a,b,c] of bins.get(key(Math.floor(x/cell),Math.floor(y/cell)))||[]){const den=(p[b+1]-p[c+1])*(p[a]-p[c])+(p[c]-p[b])*(p[a+1]-p[c+1]);if(Math.abs(den)<1e-14)continue;const u=((p[b+1]-p[c+1])*(x-p[c])+(p[c]-p[b])*(y-p[c+1]))/den,v=((p[c+1]-p[a+1])*(x-p[c])+(p[a]-p[c])*(y-p[c+1]))/den;if(u>=-1e-8&&v>=-1e-8&&u+v<=1+1e-8)z=Math.max(z,u*p[a+2]+v*p[b+2]+(1-u-v)*p[c+2])}return z}
}
function makeBrows(head,eyes){
 const depth=frontSampler(head),parts=[];let seed=3381;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(const s of [-1,1]){const p=[],ix=[],colors=[],eyeY=eyes[0][1];for(let k=0;k<78;k++){const t=(k+.5)/78,x=.012+.040*t,y=eyeY+.017+.006*Math.sin(Math.PI*t)-.004*t+(rand()-.5)*.005*(1-.65*t),length=.0036+.0032*(1-t)*rand(),width=.00016+.00012*rand(),dx=.0014+.0027*t,dy=length*(.92-.75*t),start=p.length/3,shade=.55+.35*rand();for(let j=0;j<=5;j++){const u=j/5,cx=s*(x+dx*u),cy=y+dy*u-.0012*u*u,w=width*(1-.84*u);for(const o of [-1,1]){const X=cx+o*w,Y=cy,Z=depth(X,Y);if(!Number.isFinite(Z))throw Error('brow projection');p.push(X,Y,Z+.00048);colors.push(shade,shade*.85,shade*.69)}}for(let j=0;j<5;j++){const a=start+j*2,b=a+1,c=a+2,d=a+3;ix.push(a,b,c,b,d,c)}}parts.push({side:s<0?'left':'right',p,ix,colors})}return parts
}
function skinTint(x,y,z,eyeY){
 const g=(x,w)=>Math.exp(-x*x/(w*w)),smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},front=smooth(.015,.085,z),ax=Math.abs(x),cheek=front*g(ax-.048,.024)*g(y-eyeY+.024,.019),nose=front*g(x,.016)*g(y-eyeY+.026,.016),lip=front*g(x,.022)*g(y-eyeY+.053,.0044),orbital=front*g(ax-.029,.020)*g(y-eyeY+.008,.009),jaw=front*g(y-eyeY+.079,.019)*g(ax-.026,.035),temple=g(ax-.072,.017)*g(y-eyeY-.006,.048),asym=.012*Math.sin(113*x+37*y)*Math.cos(67*z);
 return [1-.13*lip-.075*orbital-.045*jaw-.05*temple+asym,1-.18*cheek-.17*nose-.32*lip-.12*orbital-.075*jaw-.045*temple+asym,1-.20*cheek-.19*nose-.30*lip-.10*orbital-.045*jaw-.02*temple+asym].map(v=>Math.max(.42,Math.min(1,v)))
}
function skinMicroData(size=256){let seed=81727;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},n=size*size,h=new Float32Array(n),rough=new Uint8Array(n*4),normal=new Uint8Array(n*4),clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,grain=rand(),wave=Math.sin(x*.61+y*.19)*Math.sin(y*.55-x*.21),pore=grain>.93?-.8:0;h[i]=.20*wave+.23*(grain-.5)+pore;const q=clamp(164+wave*12+grain*14+pore*19);rough.set([q,q,q,255],i*4)}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,dx=(h[y*size+(x+1)%size]-h[y*size+(x+size-1)%size])*.13,dy=(h[((y+1)%size)*size+x]-h[((y+size-1)%size)*size+x])*.13,l=Math.hypot(dx,dy,1);normal.set([clamp(127.5*(1-dx/l)),clamp(127.5*(1+dy/l)),clamp(127.5*(1+1/l)),255],i)}return {size,rough,normal}
}
function applyMalePortrait(head,model,renderer,eyes,skin){
 const p=head.geometry.attributes.position,colors=[];for(let i=0;i<p.count;i++)colors.push(...skinTint(p.getX(i),p.getY(i),p.getZ(i),eyes[0][1]));head.geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 const maps=skinMicroData(256),texture=(data)=>{const t=new THREE.DataTexture(data,maps.size,maps.size,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,4);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
 skin.bumpMap=null;skin.normalMap=texture(maps.normal);skin.normalScale.set(.24,.24);skin.roughnessMap=texture(maps.rough);skin.roughness=.88;skin.sheen=.03;skin.clearcoat=.04;skin.clearcoatRoughness=.72;skin.needsUpdate=true;
 const brows=makeBrows({p:Array.from(p.array),ix:Array.from(head.geometry.index.array)},eyes);
 for(const b of brows){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3));g.setIndex(b.ix);g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x3f3026,vertexColors:true,roughness:.93,side:THREE.DoubleSide}));m.name='head-brow-'+b.side;model.add(m)}
}
function colorMaleHand(mesh,material){const p=mesh.geometry.attributes.position,uv=[],colors=[],g=(v,w)=>Math.exp(-v*v/(w*w));for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),tip=Math.max(0,Math.min(1,(.95-y)/.14)),knuckle=g(y-.897,.018),warm=.04+.10*tip+.035*knuckle;colors.push(.99,1-warm,1-warm*.85);uv.push(.5+Math.atan2(x-Math.sign(x)*.40,z)/(2*Math.PI),(.96-y)/.17)}mesh.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));mesh.geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));mesh.material=material.clone();mesh.material.vertexColors=true;mesh.material.roughness=.91;mesh.material.normalScale.set(.17,.17);mesh.material.needsUpdate=true}
export {connectNeck,poseHand,makeBrows,skinTint,skinMicroData,applyMalePortrait,colorMaleHand};
