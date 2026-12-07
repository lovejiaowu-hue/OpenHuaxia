import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const exhibit = new URL('../docs/demos/ming-hanfu-3d/', import.meta.url);
const read = name => readFileSync(new URL(name, exhibit), 'utf8');
const uri = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const source=read('dao-refinement.js').replace("import * as THREE from 'three';",'') .replace("import {referenceParts,referenceSleeve} from './dao-reference-fit.js?v=3.0-BC.6-M.4';",'').replace("import {contactParts} from './dao-sleeve-contact.js?v=3.0-BC.6-M.5';",'').replace("'./dao-textile.js'",JSON.stringify(uri(read('dao-textile.js')))).replace("'./dao-baked-drape.js?v=3.0-BC.6-M.2'",JSON.stringify(uri(read('dao-baked-drape.js'))));
const {buildDao}=await import(uri(source));
const m=buildDao(), rest=buildDao({baked:false}), byName=new Map(m.map(p=>[p.name,p]));
assert.equal(byName.size,36);
let largest=0,changed=0,total=0;
for(let j=0;j<m.length;j++){
 const p=m[j],old=rest[j]; assert.equal(p.p.length/3,p.uv.length/2);assert.equal(p.p.length,old.p.length);
 for(let i=0;i<p.p.length;i+=3){
  assert(p.p.slice(i,i+3).every(Number.isFinite),p.name);
  const d=Math.hypot(...p.p.slice(i,i+3).map((x,k)=>x-old.p[i+k]));
  largest=Math.max(d,largest);if(d>.002)changed++;
  if (/^(sleeve-|square-cap|cap-top)/.test(p.name)) assert(d<1e-9);
 }
 for(let i=0;i<p.ix.length;i+=3){
  const [a,b,c]=p.ix.slice(i,i+3).map(v=>v*3);assert(Math.max(a,b,c)<p.p.length);
  const u=[0,1,2].map(k=>p.p[b+k]-p.p[a+k]),v=[0,1,2].map(k=>p.p[c+k]-p.p[a+k]);
  assert(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-11,p.name);
  total++;
 }
}
assert(largest>.018 && largest<.081 && changed>1000);
for(const side of ['front','back']){
 const [edge,turn,facing]=['outer-hem-','outer-hem-return-','outer-hem-facing-'].map(k=>byName.get(k+side));
 assert.deepEqual(edge.p.slice(0,255),turn.p.slice(0,255));
 for(let i=0;i<255;i++)assert(Math.abs(turn.p.at(-255+i)-facing.p[i])<1e-10);
}
console.log({parts:m.length,triangles:total,verticesMovedMoreThan2mm:changed,maxAppliedMm:Math.round(largest*1000)});
