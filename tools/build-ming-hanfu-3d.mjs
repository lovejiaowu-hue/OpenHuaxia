// Original OpenHuaxia L1 prototype geometry. MIT. No external dependencies.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
function makeModel(kind){
  const female=kind==="ao", TAU=Math.PI*2, meshes=[], materials=[];
  const linear=c=>{let v=c/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
  function mat(name,hex,rough=.66,metal=0){const n=parseInt(hex.slice(1),16);materials.push({name,pbrMetallicRoughness:{baseColorFactor:[linear(n>>16),linear((n>>8)&255),linear(n&255),1],roughnessFactor:rough,metallicFactor:metal},doubleSided:true});return materials.length-1}
  const cloth=mat("silk-main",female?"#b7c5ae":"#34566a",.52), trim=mat("silk-binding",female?"#557b71":"#243d4c",.62), inner=mat("linen-inner","#e9dec5",.83), skirt=mat("silk-skirt","#a64039",.56), lowerEdge=mat("silk-hem",female?"#77372d":"#293f50",.61), skin=mat("museum-mannequin","#cbb89d",.82), black=mat("hat-shoes","#252b2a",.8), gold=mat("fastener","#b09560",.45,.35), dark=mat("inner-shadow","#40372d",.88);
  function mesh(name,m,p,ix,uv){
    if(p.length%3||ix.length%3||uv.length!==p.length/3*2)throw Error("mesh format "+name);
    const n=new Float32Array(p.length);let deg=0;
    for(let i=0;i<ix.length;i+=3){let a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
      if(Math.max(a,b,c)>=p.length||Math.min(a,b,c)<0)throw Error("index "+name);
      let ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
      let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;if(x*x+y*y+z*z<1e-18)deg++;
      for(const j of [a,b,c]){n[j]+=x;n[j+1]+=y;n[j+2]+=z}
    }
    for(let i=0;i<n.length;i+=3){let d=Math.hypot(n[i],n[i+1],n[i+2]);if(d<1e-9){n[i+1]=1}else{n[i]/=d;n[i+1]/=d;n[i+2]/=d}}
    if(p.some(x=>!Number.isFinite(x))||deg>ix.length/3*.05)throw Error("bad geometry "+name+" "+deg);
    meshes.push({name,m,p:new Float32Array(p),n,ix:new Uint16Array(ix),uv:new Float32Array(uv)});
  }
  function grid(name,m,rows,cols,fn,flip=false){const p=[],uv=[],ix=[];for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){p.push(...fn(j/rows,i/cols));uv.push(i/cols,j/rows)}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;ix.push(...(flip?[a,c,b,b,c,d]:[a,b,c,b,d,c]))}mesh(name,m,p,ix,uv)}
  const mix=(a,b,t)=>a+(b-a)*t;
  function profile(rings,t){let y=mix(rings[0][0],rings.at(-1)[0],t),j=0;while(j<rings.length-2&&y>rings[j+1][0])j++;let a=rings[j],b=rings[j+1],u=(y-a[0])/(b[0]-a[0]);return [y,mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3]||0,b[3]||0,u)]}
  const maleR=[[.12,.30,.195,.018],[.22,.286,.18,.021],[.58,.25,.155,.012],[.94,.205,.137,.007],[1.10,.191,.126,.004],[1.30,.205,.13,.003],[1.40,.222,.111,.002],[1.47,.088,.080,0]];
  const femR=[[.77,.238,.158,.009],[.84,.222,.144,.007],[1.00,.182,.124,.006],[1.15,.165,.122,.004],[1.31,.197,.129,.003],[1.39,.192,.103,.002],[1.45,.070,.068,0]];
  const body=female?femR:maleR;
  function fold(a,y,amp,pleats=false){const side=pleats?Math.min(1,Math.max(0,(Math.abs(Math.sin(a))-.43)*3.4)):1;return amp*side*(Math.cos(a*(pleats?34:11))*.72+Math.cos(a*(pleats?17:5)+y*4)*.28)}
  function robe(name,m,rings,rows=58,cols=100,pleats=false){grid(name,m,rows,cols,(t,u)=>{let [y,rx,rz,f]=profile(rings,t),a=u*TAU,d=fold(a,y,f,pleats);return [(rx+d)*Math.sin(a),y,(rz+d*.68)*Math.cos(a)]})}
  function ellipsoid(name,m,c,s,rows=24,cols=40){grid(name,m,rows,cols,(t,u)=>{let v=mix(-Math.PI/2+.006,Math.PI/2-.006,t),a=u*TAU;return [c[0]+s[0]*Math.cos(v)*Math.sin(a),c[1]+s[1]*Math.sin(v),c[2]+s[2]*Math.cos(v)*Math.cos(a)]})}
  function band(name,m,points,width,thick=.002){grid(name,m,(points.length-1)*12,5,(t,u)=>{let x=t*(points.length-1),i=Math.min(points.length-2,Math.floor(x)),f=x-i,A=points[i],B=points[i+1],cx=mix(A[0],B[0],f),cy=mix(A[1],B[1],f),cz=mix(A[2],B[2],f),dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,d=(u-.5)*width;return [cx-d*dy/len,cy+d*dx/len,cz+thick*(1-Math.abs(u-.5)*2)]})}
  function front(y,x,extra=.008){const t=(y-body[0][0])/(body.at(-1)[0]-body[0][0]),[,rx,rz,f]=profile(body,Math.min(1,Math.max(0,t)));return rz*Math.sqrt(Math.max(.08,1-(x/rx)**2))+f+extra}
  function collarBand(name,m,pts,w,extra=.01){band(name,m,pts.map(([x,y])=>[x,y,front(y,x,extra)]),w)}
  function sleeve(side){
    const name=side<0?"sleeve-left":"sleeve-right", shoulder=female?.167:.192, end=female?.48:.61, top=female?1.35:1.36, low=female?1.04:.91;
    function shape(t,u,extra=0){const a=u*TAU,x=side*mix(shoulder,end,t),cy=mix(top,low,t)-.033*Math.sin(Math.PI*t),ry=mix(.092,female?.116:.168,t)+.052*Math.sin(Math.PI*t),rz=mix(.094,female?.079:.115,t),f=.008*Math.sin(5*a+t*5)*Math.sin(Math.PI*t);return [x,cy+(ry+f+extra)*Math.cos(a), (rz+f*.6+extra)*Math.sin(a)]}
    grid(name,cloth,42,64,(t,u)=>shape(t,u),side>0);
    grid(name+"-cuff",trim,5,64,(t,u)=>shape(.91+.09*t,u,.003),side>0);
    grid(name+"-lining",inner,7,64,(t,u)=>{const p=shape(1-.13*t,u,-.009);return p},side<0);
    grid(name+"-opening",dark,6,64,(t,u)=>{const p=shape(.88,u,-.018),a=u*TAU;return [p[0]-side*.012*t,mix(mix(top,low,.88)-.033*Math.sin(Math.PI*.88),p[1],1-t*.98),p[2]*(1-t*.98)]},side<0);
    // Neutral mannequin hands tucked into sleeve opening.
    ellipsoid(name+"-hand",skin,[side*(end+.023),low-.012,0],[.044,.039,.032],16,24);
  }
  robe("outer-robe",cloth,body);
  const hem=body[0][0];robe("outer-hem",trim,[[hem+.004,body[0][1]+.003,body[0][2]+.003,body[0][3]],[hem+.035,body[0][1]+.001,body[0][2]+.001,body[0][3]]],6,100);
  if(female){
    const sr=[[.075,.362,.244,.028],[.13,.351,.236,.031],[.39,.313,.213,.028],[.72,.249,.172,.021],[1.015,.169,.126,.004]];
    robe("mamian-skirt",skirt,sr,62,144,true);
    robe("skirt-hem",lowerEdge,[[.085,.365,.247,.028],[.135,.353,.239,.030]],8,144,true);
    for(const s of [-1,1])grid(s===1?"skirt-front-panel":"skirt-back-panel",skirt,48,24,(t,u)=>{const [y,rx,rz]=profile(sr,t),a=(u-.5)*.85;return [rx*Math.sin(a),y,s*(rz*Math.cos(a)+.005)]},s<0);
    robe("stand-collar",trim,[[1.436,.071,.069,0],[1.49,.060,.060,0]],12,64);
    robe("inner-collar",inner,[[1.482,.058,.058,0],[1.50,.055,.055,0]],5,64);
    collarBand("right-overlap",trim,[[.052,1.434],[-.10,1.29],[-.156,1.08],[-.163,.85]],.021,.013);
    for(let i=0;i<3;i++){let y=1.39-i*.046,x=-.021-i*.036;ellipsoid("fastener-"+i,gold,[x,y,front(y,x,.022)],[.009,.006,.005],10,16)}
  }else{
    collarBand("inner-lapel",inner,[[-.066,1.458],[-.025,1.395],[.084,1.305]],.043,.009);
    collarBand("outer-lapel",trim,[[.073,1.464],[.025,1.405],[-.088,1.306],[-.18,1.225],[-.19,1.07]],.048,.017);
    collarBand("closure-edge",trim,[[-.19,1.07],[-.19,.94],[-.20,.80]],.013,.012);
    // Inner flap visible at side slits, schematic only.
    for(const s of [-1,1])grid("inner-flap-"+(s<0?"left":"right"),inner,32,8,(t,u)=>{let y=mix(.125,.82,t),[,rx,rz]=profile(body,(y-body[0][0])/(body.at(-1)[0]-body[0][0])),a=s*(Math.PI/2+(u-.5)*.32);return [(rx-.012)*Math.sin(a),y,(rz-.008)*Math.cos(a)]},s<0);
    collarBand("waist-tie",trim,[[-.19,1.065],[-.142,1.04],[-.08,1.025]],.018,.022);
  }
  sleeve(-1);sleeve(1);
  ellipsoid("neck",skin,[0,1.48,0],[.049,.077,.046],20,40);
  ellipsoid("head-mannequin",skin,[0,1.60,.006],[female?.080:.087,.114,.077],34,64);
  if(female){
    ellipsoid("hair-back",black,[0,1.625,-.028],[.085,.105,.058],26,48);
    ellipsoid("hair-bun",black,[0,1.71,-.039],[.066,.050,.059],20,40);
  }else{
    // Square cap is a simplified display silhouette, not a precise artifact.
    grid("square-cap",black,14,64,(t,u)=>{let a=u*TAU,round=.5,co=Math.cos(a),si=Math.sin(a),x=Math.sign(si)*Math.pow(Math.abs(si),round),z=Math.sign(co)*Math.pow(Math.abs(co),round);return [x*mix(.092,.081,t),mix(1.672,1.754,t),z*mix(.081,.074,t)]});
    grid("cap-top",black,8,64,(t,u)=>{let a=u*TAU,d=mix(1,.001,t);return [Math.sign(Math.sin(a))*Math.sqrt(Math.abs(Math.sin(a)))*.081*d,1.754,Math.sign(Math.cos(a))*Math.sqrt(Math.abs(Math.cos(a)))*.074*d]},true);
  }
  for(const s of [-1,1])ellipsoid("shoe-"+(s<0?"left":"right"),black,[s*.083,.051,.045],[.055,.049,.115],20,40);
  // Serialize independent, named mesh parts into standards-compliant GLB 2.0.
  const buffers=[],views=[],accessors=[],gmeshes=[],nodes=[];let off=0,vertices=0,triangles=0;
  function bytes(arr,target){const raw=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength),pad=(4-raw.length%4)%4,copy=new Uint8Array(raw.length+pad);copy.set(raw);const i=views.length;views.push({buffer:0,byteOffset:off,byteLength:raw.length,target});buffers.push(copy);off+=copy.length;return i}
  function accessor(arr,type,componentType,target,dimensions,bounds=false){const ac={bufferView:bytes(arr,target),componentType,count:arr.length/dimensions,type};if(bounds){ac.min=Array(dimensions).fill(Infinity);ac.max=Array(dimensions).fill(-Infinity);for(let i=0;i<arr.length;i++){let j=i%dimensions;ac.min[j]=Math.min(ac.min[j],arr[i]);ac.max[j]=Math.max(ac.max[j],arr[i])}}accessors.push(ac);return accessors.length-1}
  for(const m of meshes){let p=accessor(m.p,"VEC3",5126,34962,3,true),n=accessor(m.n,"VEC3",5126,34962,3),uv=accessor(m.uv,"VEC2",5126,34962,2),i=accessor(m.ix,"SCALAR",5123,34963,1,true);gmeshes.push({name:m.name,primitives:[{attributes:{POSITION:p,NORMAL:n,TEXCOORD_0:uv},indices:i,material:m.m,mode:4}]});nodes.push({name:m.name,mesh:gmeshes.length-1});vertices+=m.p.length/3;triangles+=m.ix.length/3}
  const doc={asset:{version:"2.0",generator:"OpenHuaxia procedural garment study V3.0-A",extras:{representation:"L1 artistic prototype; not measured reconstruction",garment:kind}},scene:0,scenes:[{name:kind,nodes:nodes.map((_,i)=>i)}],nodes,meshes:gmeshes,materials,accessors,bufferViews:views,buffers:[{byteLength:off}]};
  let json=JSON.stringify(doc),jl=(json.length+3)&~3,bl=off,total=12+8+jl+8+bl,out=new Uint8Array(total),dv=new DataView(out.buffer);dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jl);for(let i=0;i<json.length;i++){if(json.charCodeAt(i)>127)throw Error("non ASCII JSON");out[20+i]=json.charCodeAt(i)}dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004e4942,true);let at=28+jl;for(const b of buffers){out.set(b,at);at+=b.length}if(at!==total)throw Error("GLB size");
  return {bytes:out,stats:{kind,bytes:total,parts:meshes.length,vertices,triangles,materials:materials.length}};
}
const dir=process.argv[2]||"docs/demos/ming-hanfu-3d/models"; mkdirSync(dir,{recursive:true});
for(const kind of ["dao","ao"]){const model=makeModel(kind);writeFileSync(join(dir,kind+".glb"),model.bytes);console.log(model.stats)}
