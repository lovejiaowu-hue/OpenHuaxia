// Export the same rest surfaces that the exhibit uses, without loading WebGL.
// Usage: node tools/sample-dao-drape.mjs > /tmp/dao-rest.json
import { readFileSync } from 'node:fs';
const exhibit = new URL('../docs/demos/ming-hanfu-3d/', import.meta.url);
const read = name => readFileSync(new URL(name, exhibit), 'utf8');
const uri = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
let source = read('dao-refinement.js').replace("import * as THREE from 'three';", '')
 .replace("import {referenceParts,referenceSleeve} from './dao-reference-fit.js?v=3.0-BC.6-M.4';", '').replace("import {contactParts} from './dao-sleeve-contact.js?v=3.0-BC.6-M.5';",'')
 .replace("'./dao-textile.js'", JSON.stringify(uri(read('dao-textile.js'))))
 .replace(/^import .*dao-baked-drape.*$/m, 'const bakedDelta=()=>[0,0,0];');
const { buildDao } = await import(uri(source));
const parts = buildDao(), rows = 32, cols = 28;
const panels = ['front', 'back'].map(side => {
  const { p } = parts.find(q => q.name === 'outer-robe-' + side);
  const samples = [];
  for (let j=0; j<=rows; j++) for (let i=0; i<=cols; i++) {
    const y=j*82/rows,x=i*84/cols,a=Math.min(81,Math.floor(y)),b=Math.min(83,Math.floor(x));
    const pick=(r,c,k)=>p[3*(r*85+c)+k];
    samples.push([0,1,2].map(k=>{
      const top=pick(a,b,k)*(1-x+b)+pick(a,b+1,k)*(x-b);
      const bot=pick(a+1,b,k)*(1-x+b)+pick(a+1,b+1,k)*(x-b);
      return top*(1-y+a)+bot*(y-a);
    }));
  }
  return { side,samples };
});
console.log(JSON.stringify({rows,cols,panels}));
