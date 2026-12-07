import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../docs/demos/ming-hanfu-3d/',import.meta.url);
const read=f=>readFileSync(new URL(f,dir),'utf8');
const uri=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const s=read('dao-refinement.js')
 .replace("import * as THREE from 'three';",'') .replace("import {referenceParts,referenceSleeve} from './dao-reference-fit.js?v=3.0-BC.6-M.4';",'').replace("import {contactParts} from './dao-sleeve-contact.js?v=3.0-BC.6-M.5';",'')
 .replace("'./dao-textile.js'",JSON.stringify(uri(read('dao-textile.js'))))
 .replace("'./dao-baked-drape.js?v=3.0-BC.6-M.2'",JSON.stringify(uri(read('dao-baked-drape.js'))));
const {buildDao}=await import(uri(s));
const before=buildDao({hangingSleeves:false}),after=buildDao();
assert.equal(before.length,after.length);
for(let i=0;i<after.length;i++){
 const p=after[i],q=before[i];assert.equal(p.name,q.name);
 assert.deepEqual(p.ix,q.ix);
 if(!/^sleeve-(left|right)(-lining)?$/.test(p.name))assert.deepEqual(p.p,q.p,p.name);
}
let stats=[];
for(const side of ['left','right']){
 const name='sleeve-'+side,p=after.find(p=>p.name===name),q=before.find(p=>p.name===name);
 const rim=81*3;assert.deepEqual(p.p.slice(0,rim),q.p.slice(0,rim));
 assert.deepEqual(p.p.slice(60*rim),q.p.slice(60*rim));
 const width=a=>Math.max(...Array.from({length:a.length/3},(_,i)=>Math.abs(a[i*3])));
 const old=width(q.p),n=width(p.p);
 console.log({old,n,midOld:width(q.p.slice(24*rim,44*rim)),midNew:width(p.p.slice(24*rim,44*rim))});
 assert(old-n>.035);assert(width(q.p.slice(24*rim,44*rim))-width(p.p.slice(24*rim,44*rim))>.095);
 const mid=(r)=>p.p.slice(r*rim,(r+1)*rim);
 const depth=a=>Math.max(...Array.from({length:a.length/3},(_,i)=>Math.abs(a[i*3+2])));
 assert(depth(mid(32))<depth(q.p.slice(32*rim,33*rim))*.90);
 stats.push({side,oldOuterMm:Math.round(old*1000),newOuterMm:Math.round(n*1000)});
}
console.log(stats);
