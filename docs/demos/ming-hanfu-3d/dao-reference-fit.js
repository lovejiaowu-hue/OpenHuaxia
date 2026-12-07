// M01 approved reference fitting: artistic sleeves, not a new cloth simulation.
function referenceSleeve(t,u,s,offset=0){
 const pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,sm=x=>{x=clamp(x);return x*x*(3-2*x)},a=2*pi*u;
 const P=[[.156,1.354,-.016],[.285,1.19,-.005],[.28,1.049,.147],[s<0?.059:.092,s<0?1.074:1.025,s<0?.211:.178]];
 const v=1-t,C=[0,1,2].map(k=>v**3*P[0][k]+3*v*v*t*P[1][k]+3*v*t*t*P[2][k]+t**3*P[3][k]),D=[0,1,2].map(k=>3*v*v*(P[1][k]-P[0][k])+6*v*t*(P[2][k]-P[1][k])+3*t*t*(P[3][k]-P[2][k]));
 const norm=x=>{const m=Math.hypot(...x);return x.map(y=>y/m)},T=norm(D),N=norm([-T[2],0,T[0]]),U=[N[1]*T[2]-N[2]*T[1],N[2]*T[0]-N[0]*T[2],N[0]*T[1]-N[1]*T[0]];
 const ca=Math.cos(a),sa=Math.sin(a),lower=sm((-ca+.14)/.9),drop=mix(.092,s<0?.385:.344,sm((t-.08)/.75)),top=mix(.089,.035,sm(t/.72)),side=mix(.100,.057,sm(t/.9))+.015*Math.sin(pi*t);
 const fold=(.002+.009*Math.sin(pi*t)+.004*t)*Math.sin(5*a+1.1*t+.55*Math.sin(pi*t))+.003*Math.sin(9*a-1.7*t);
 const R=mix(top,drop,lower)+fold+offset,W=side+fold*.52+offset,q=C.map((x,k)=>x+U[k]*R*ca+N[k]*W*sa);
 return [s*q[0],q[1],q[2]];
}
function referenceParts(parts){
 const clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,pi=Math.PI,out=[];
 for(const src of parts){const a={...src,p:src.p.slice(),uv:src.uv.slice(),ix:src.ix.slice()};
 if(/^sleeve-(left|right)(-(cuff|lining|opening))?$/.test(a.name)){const s=a.name.startsWith('sleeve-left')?-1:1;for(let i=0;i<a.p.length/3;i++){const u=a.uv[i*2],v=a.uv[i*2+1];let t=v,off=0;if(a.name.endsWith('-cuff')){t=.947+.053*v;off=.0018}else if(a.name.endsWith('-lining')){t=1-.11*v;off=-.0045}else if(a.name.endsWith('-opening')){t=1-.005*Math.sin(pi*v);off=mix(.0018,-.0045,v)}const q=referenceSleeve(t,u,s,off);a.p[i*3]=q[0];a.p[i*3+1]=q[1];a.p[i*3+2]=q[2]}out.push(a);continue}
 if(/^(outer-robe|outer-hem|inner-flap|closure-edge|outer-lapel|inner-lapel|waist-tie)/.test(a.name)){for(let i=0;i<a.p.length;i+=3){const y=a.p[i+1],hem=1-sm((y-.14)/.65),torso=sm((y-.80)/.30)*(1-sm((y-1.27)/.18));a.p[i]*=1+.09*hem-.045*torso;a.p[i+2]*=1-.06*torso+.025*hem;}}
 if(a.name.startsWith('inner-flap'))a.mat='guard';out.push(a)}
 for(const s of [-1,1]){const p=[],uv=[],ix=[],rows=22,cols=5;for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const t=j/rows,u=i/cols,w=.037*(1-.12*t);p.push(s*(.048+.022*t)+(u-.5)*w,1.708-.214*t,-.098-.024*t-.004*Math.sin(pi*u)+.005*Math.sin(pi*t));uv.push(u,t)}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;ix.push(a,b,c,b,d,c)}out.push({name:'square-cap-tie-'+s,mat:'cap',p,uv,ix})}return out;
}
function poseReferenceHand(data,side){const s=side==='left'?-1:1,p=data.p.slice(),old=[s*.400,.960,0],A=[s*.058,-.998316583,0],B=[-A[1],A[0],0],W=[s*(s<0?.059:.092),s<0?1.074:1.025,s<0?.211:.178],T=[-s*.91,-.07,.408],l=Math.hypot(...T);for(let i=0;i<3;i++)T[i]/=l;const N=[-T[2],0,T[0]],n=Math.hypot(...N);for(let i=0;i<3;i++)N[i]/=n;const U=[N[1]*T[2]-N[2]*T[1],N[2]*T[0]-N[0]*T[2],N[0]*T[1]-N[1]*T[0]];for(let i=0;i<p.length;i+=3){const x=p[i]-old[0],y=p[i+1]-old[1],z=p[i+2],along=x*A[0]+y*A[1],across=x*B[0]+y*B[1];for(let k=0;k<3;k++)p[i+k]=W[k]+.78*(along*T[k]+across*U[k]+z*N[k])}return {...data,p}}
export {referenceSleeve,referenceParts,poseReferenceHand};
