// Structural intake inspection only: not a full glTF validator or visual acceptance.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
function inspectGLB(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),fail=msg=>{throw Error(msg)},warnings=[];
 if(bytes.length<20||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.length)fail("invalid GLB2 header/length");
 let pos=12,j=null,bin=null,n=0;
 while(pos<bytes.length){if(pos+8>bytes.length)fail("truncated chunk header");const len=v.getUint32(pos,true),type=v.getUint32(pos+4,true);pos+=8;if(len%4||pos+len>bytes.length)fail("invalid chunk length");if(n===0&&type!==0x4e4f534a)fail("first chunk is not JSON");if(type===0x4e4f534a){if(j)fail("duplicate JSON");const a=bytes.subarray(pos,pos+len);const decoded=typeof TextDecoder!=="undefined"?new TextDecoder().decode(a):decodeURIComponent(Array.from(a,x=>"%"+x.toString(16).padStart(2,"0")).join(""));j=JSON.parse(decoded.trim())}else if(type===0x004e4942){if(bin!==null)fail("duplicate BIN");bin=len}pos+=len;n++}
 if(!j||j.asset?.version!=="2.0")fail("invalid glTF asset version");const meshes=j.meshes||[],acc=j.accessors||[],views=j.bufferViews||[],buf=j.buffers||[],mat=j.materials||[],img=j.images||[],tex=j.textures||[];
 const external=[...buf,...img].filter(x=>x.uri&&!x.uri.startsWith("data:"));if(external.length)warnings.push("external resources; not standalone");
 for(const [i,b] of buf.entries())if(!b.uri&&(i!==0||bin===null||b.byteLength>bin||bin-b.byteLength>3))fail("embedded buffer length mismatch");
 for(const x of views){const b=buf[x.buffer];if(!b||!Number.isInteger(x.byteLength)||x.byteLength<0||!Number.isInteger(x.byteOffset||0)||(x.byteOffset||0)<0||(x.byteOffset||0)+x.byteLength>b.byteLength)fail("invalid bufferView")}
 for(const x of acc){if(!Number.isInteger(x.count)||x.count<1)fail("invalid accessor count");if(x.bufferView!==undefined&&!views[x.bufferView])fail("missing accessor bufferView")}
 let primitives=0,vertices=0,triangles=0,uv=0,normals=0;
 for(const mesh of meshes)for(const p of mesh.primitives||[]){primitives++;const a=acc[p.attributes?.POSITION];if(!a||a.type!=="VEC3")fail("primitive has no POSITION VEC3");vertices+=a.count;for(const idx of Object.values(p.attributes))if(!acc[idx]||acc[idx].count!==a.count)fail("attribute count mismatch");if(p.attributes.TEXCOORD_0!==undefined)uv++;if(p.attributes.NORMAL!==undefined)normals++;if(p.indices!==undefined&&(!acc[p.indices]||acc[p.indices].type!=="SCALAR"))fail("invalid index accessor");if(p.material!==undefined&&!mat[p.material])fail("missing material");if((p.mode??4)===4){const count=p.indices===undefined?a.count:acc[p.indices].count;if(count%3)fail("triangle index count not divisible by 3");triangles+=count/3}}
 if(!primitives||!triangles)fail("no triangle primitives");
 for(const i of img)if(i.bufferView!==undefined&&!views[i.bufferView])fail("invalid image bufferView");
 const channels={baseColor:0,metallicRoughness:0,normal:0,occlusion:0};for(const m of mat){for(const [name,t] of Object.entries({baseColor:m.pbrMetallicRoughness?.baseColorTexture,metallicRoughness:m.pbrMetallicRoughness?.metallicRoughnessTexture,normal:m.normalTexture,occlusion:m.occlusionTexture})){if(t!==undefined){if(!tex[t.index])fail("missing material texture");channels[name]++}}}
 if(!channels.baseColor)warnings.push("no base-color texture; inspect appearance");if(!channels.normal)warnings.push("no normal texture; inspect appearance");
 return {bytes:bytes.length,meshes:meshes.length,nodes:(j.nodes||[]).length,primitives,verticesByPrimitive:vertices,triangles,uvPrimitives:uv,normalPrimitives:normals,materials:mat.length,images:img.length,textures:tex.length,channels,externalResources:external.length,extensionsRequired:j.extensionsRequired||[],warnings};
}
const file=process.argv[2];if(!file){console.error('Usage: node tools/inspect-3d-asset.mjs candidate.glb');process.exit(2)}try{const bytes=readFileSync(file);console.log(JSON.stringify({file,sha256:createHash('sha256').update(bytes).digest('hex'),...inspectGLB(bytes)},null,2))}catch(e){console.error(e.message);process.exitCode=1}
