// M01 sleeve/robe approximate contact fitting, not a cloth physics solver.
function fitContact(parts,sleeve){
 const R=65,C=80,Y0=.60,dy=.01,rows=86,rx=new Float64Array(rows),rz=new Float64Array(rows),cx=new Float64Array(rows),zmax=new Float64Array(rows).fill(-Infinity),zmin=new Float64Array(rows).fill(Infinity),xmin=new Float64Array(rows).fill(Infinity),xmax=new Float64Array(rows).fill(-Infinity);
 for(const part of parts.filter(p=>/^outer-robe-(front|back)$/.test(p.name)))for(let i=0;i<part.p.length;i+=3){const [x,y,z]=part.p.slice(i,i+3),j=Math.round((y-Y0)/dy);if(j<0||j>=rows)continue;xmin[j]=Math.min(xmin[j],x);xmax[j]=Math.max(xmax[j],x);zmin[j]=Math.min(zmin[j],z);zmax[j]=Math.max(zmax[j],z)}
 for(let j=0;j<rows;j++){if(!Number.isFinite(xmin[j])){let k=j;while(k>0&&!Number.isFinite(xmin[k]))k--;if(!Number.isFinite(xmin[k])){k=j;while(k<rows-1&&!Number.isFinite(xmin[k]))k++}for(const a of [xmin,xmax,zmin,zmax])a[j]=a[k]}cx[j]=(xmax[j]+xmin[j])/2;rx[j]=(xmax[j]-xmin[j])/2;rz[j]=Math.max(Math.abs(zmax[j]),Math.abs(zmin[j]));}
 const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},sample=(a,y)=>{let f=Math.max(0,Math.min(rows-1,(y-Y0)/dy)),j=Math.min(rows-2,Math.floor(f));return a[j]+(a[j+1]-a[j])*(f-j)};
 function push(q,t){const [x,y,z]=q,center=sample(cx,y),a=sample(rx,y)*.94+.007,b=sample(rz,y)*.91+.007,X=x-center,rad=Math.hypot(X/a,z/b),w=sm((t-.11)/.17);if(rad>=1||w===0)return [0,0,0];const k=(1/Math.max(rad,.00001)-1)*w;return [X*k,0,z*k]}
 const fields={};let before=0,after=0,max=0,deepBefore=0,deepAfter=0,examined=0;
 for(const s of [-1,1]){const p=[],f=new Float64Array((R+1)*C*3),n=new Float64Array(f.length);for(let j=0;j<=R;j++)for(let i=0;i<C;i++)p.push(sleeve(j/R,i/C,s));const at=(j,i)=>((j*C+(i+C)%C)*3);
 for(let j=0;j<=R;j++)for(let i=0;i<C;i++){const k=at(j,i),a=push(p[k/3],j/R);f.set(a,k)}
 for(let iter=0;iter<12;iter++){for(let j=0;j<=R;j++)for(let i=0;i<C;i++){const k=at(j,i),t=j/R,weight=sm((t-.11)/.17);const v=[0,1,2].map(a=>f[k+a]*.48+.13*(f[at(Math.max(0,j-1),i)+a]+f[at(Math.min(R,j+1),i)+a]+f[at(j,i-1)+a]+f[at(j,i+1)+a]));const q=p[k/3].map((x,a)=>x+v[a]*weight),c=push(q,t);for(let a=0;a<3;a++)n[k+a]=v[a]*weight+c[a]}f.set(n)}
 for(let j=18;j<=R;j++)for(let i=0;i<C;i++){const k=at(j,i),q=p[k/3],v=Array.from(f.slice(k,k+3)),a=Math.hypot(...push(q,j/R)),b=Math.hypot(...push(q.map((x,i)=>x+v[i]),j/R));examined++;if(a>.001)before++;if(b>.001)after++;if(a>.01)deepBefore++;if(b>.01)deepAfter++;max=Math.max(max,Math.hypot(...v))}
 fields[s]=f;
 }
 function delta(t,u,s){const f=fields[s],v=Math.max(0,Math.min(R,t*R)),j=Math.min(R-1,Math.floor(v)),x=((u%1+1)%1)*C,i=Math.floor(x)%C,du=x-Math.floor(x),dv=v-j,at=(j,i,k)=>f[(j*C+(i+C)%C)*3+k];return [0,1,2].map(k=>(1-dv)*((1-du)*at(j,i,k)+du*at(j,i+1,k))+dv*((1-du)*at(j+1,i,k)+du*at(j+1,i+1,k)))}
 return {delta,stats:{examined,before,after,deepBefore,deepAfter,maxDisplacementM:max,iterations:12,proxy:"fitted outer robe elliptical cross-sections; not triangle collision"}}
}
function contactParts(parts,sleeve){const contact=fitContact(parts,sleeve);const out=parts.map(a=>{if(!/^sleeve-(left|right)(-(cuff|lining|opening))?$/.test(a.name))return a;const s=a.name.startsWith('sleeve-left')?-1:1,p=a.p.slice();for(let i=0;i<p.length/3;i++){const u=a.uv[i*2],v=a.uv[i*2+1];let t=v;if(a.name.endsWith('-cuff'))t=.947+.053*v;else if(a.name.endsWith('-lining'))t=1-.11*v;else if(a.name.endsWith('-opening'))t=1-.005*Math.sin(Math.PI*v);const q=contact.delta(t,u,s);for(let k=0;k<3;k++)p[i*3+k]+=q[k]}return {...a,p}});return {parts:out,contact}}
export {fitContact,contactParts};
