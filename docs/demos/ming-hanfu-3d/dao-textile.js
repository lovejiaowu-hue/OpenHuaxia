// OpenHuaxia BC.4-M original deterministic numerical fold field and textile channels.
function makeDrape(){
 const W=128,H=81,N=W*H,TAU=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
 const target=new Float64Array(N),field=new Float64Array(N);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const t=j/(H-1),a=i/W*TAU,amp=(1-sm((t-.20)/.68))*(.65+.35*(1-t));let f=amp*(.017*Math.sin(7*a+.42*Math.sin(t*4))+.009*Math.cos(11*a+.42*t)+.004*Math.sin(17*a-1.2*t));f+=.006*Math.sin(4*a+1.7*t)*Math.sin(Math.PI*t)**2;target[j*W+i]=field[j*W+i]=f}
 // Numerical relaxation of an artistic fold field, not a physical cloth simulation.
 const next=new Float64Array(N);
 for(let iter=0;iter<32;iter++){for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(j===H-1){next[k]=0;continue}const l=field[j*W+(i+W-1)%W],rr=field[j*W+(i+1)%W],u=field[Math.min(H-1,j+1)*W+i],b=field[Math.max(0,j-1)*W+i];next[k]=.52*target[k]+.48*(.10*l+.10*rr+.40*u+.40*b)}field.set(next)}
 function sample(y,a){const t=clamp((y-.115)/(1.46-.115))*(H-1),v=((a/TAU%1+1)%1)*W,j=Math.min(H-2,Math.floor(t)),i=Math.floor(v)%W,du=v-Math.floor(v),dv=t-j;return (1-dv)*((1-du)*field[j*W+i]+du*field[j*W+(i+1)%W])+dv*((1-du)*field[(j+1)*W+i]+du*field[(j+1)*W+(i+1)%W])}
 return {sample,field,target,width:W,height:H}
}
function sleeveDrape(t,a){const envelope=Math.sin(Math.PI*t),gather=Math.exp(-(((t-.20)/.17)**2)),cuff=Math.exp(-(((t-.88)/.12)**2));return (.009+.013*envelope)*Math.sin(5*a+1.2*t)+.004*Math.sin(9*a-2*t)+.006*gather*Math.cos(3*a+.4)+.003*cuff*Math.sin(12*a)}
function textileData(size=512,pattern=true){
 if(!Number.isInteger(size)||size<64||size>1024)throw Error("texture size");
 const n=size*size,albedo=new Uint8Array(n*4),rough=new Uint8Array(n*4),normal=new Uint8Array(n*4),height=new Float32Array(n),clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x)},wrap=x=>x-Math.floor(x),TAU=2*Math.PI;
 const mask=(u,v)=>{let result=0;for(const [ox,oy] of [[.25,.25],[.75,.75]]){const x=wrap(u-ox+.5)-.5,y=wrap(v-oy+.5)-.5,r=Math.hypot(x,y),a=Math.atan2(y,x),edge=.108+.042*Math.cos(6*a+.18*Math.sin(3*a)),ring=1-sm(Math.abs(r-edge)/.014),core=1-sm(Math.abs(r-.032)/.012),leaves=(1-sm(Math.abs(r-(.164+.022*Math.cos(3*a)))/.011))*sm((Math.cos(3*a)-.12)/.50);result=Math.max(result,ring*.8,core*.6,leaves*.65)}return result};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size,v=y/size,k=y*size+x,i=k*4,m=pattern?mask(u,v):0,warp=Math.cos(TAU*64*u),weft=Math.cos(TAU*64*v),parity=(Math.floor(64*u)+Math.floor(64*v))%2,top=parity?warp:weft,bottom=parity?weft:warp,yarn=.58*top+.27*bottom+.15*Math.cos(TAU*128*(u+v));height[k]=.58*yarn+.38*m+.04*Math.sin(TAU*9*u)*Math.sin(TAU*11*v);let c=Math.round(226+5*yarn-13*m),q=Math.round(153+11*yarn-42*m);for(let k=0;k<3;k++){albedo[i+k]=c;rough[i+k]=q}albedo[i+3]=rough[i+3]=255}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,dx=(height[y*size+(x+1)%size]-height[y*size+(x+size-1)%size])*.21,dy=(height[((y+1)%size)*size+x]-height[((y+size-1)%size)*size+x])*.21,len=Math.hypot(dx,dy,1);normal[i]=Math.round(127.5*(1-dx/len));normal[i+1]=Math.round(127.5*(1+dy/len));normal[i+2]=Math.round(127.5*(1+1/len));normal[i+3]=255}
 return {size,albedo,rough,normal}
}
function metricUV(part){
 const p=part.p,uv=part.uv,out=[],TAU=2*Math.PI,body=/^(outer-robe|outer-hem|inner-flap|closure-edge-slit)/.test(part.name),sleeve=part.name.startsWith('sleeve-');
 for(let i=0;i<p.length/3;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],u=uv[i*2],v=uv[i*2+1];if(body){let angle=Math.atan2(x/.25,z/.16);if(part.name.includes('-back')&&angle<0)angle+=TAU;out.push(angle*8/TAU,(y-.115)/.18)}else if(sleeve){out.push(u*4,(1.35-y)/.18)}else{out.push(u*.24/.18,v*.37/.18)}}return out
}
export {makeDrape,sleeveDrape,textileData,metricUV};
