import * as THREE from 'three';
import { refineModel } from './portrait-refinement.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
const $=id=>document.getElementById(id);
const data={
 dao:{name:'道袍',stage:'道袍 · 样衣 01',period:'明中晚期 · 男式便服参照',description:'男性专项精修：前后衣片、下垂宽袖、交领右衽、内收侧摆与方巾，蓝色暗花使用独立色彩、粗糙度及法线通道，纹样为原创设计示意。',evidence:'研究 M04 图12（O01）提供蓝色暗花纱袍与侧衩内摆线索；独立前后衣片形成侧衩，内摆位于衣身内；O01 文献记长130cm、通袖240cm，此版为穿着态设计参考，非实物裁片测绘。',metrics:'男性衣冠 81,188 三角面 · 三通道织纹 · 连续褶皱',parts:[
 ['outer-robe|outer-hem','衣身','前后衣片共享连续褶皱场，领口约束、下摆保留自然起伏；侧衩开放，非布料物理仿真。'],
 ['sleeve-','宽袖','宽袖含肩部聚褶、袖身垂褶、袖口收束及实际环形厚度；共享变形保持内衬与袖口衔接。'],
 ['inner-lapel|outer-lapel|closure-edge|waist-tie','领襟','右衽叠襟、独立护领、后领缘和系带贴合衣身；仍非裁片实测。'],
 ['inner-flap','内摆','两侧内摆位于外衣片内侧，侧衩由前后衣片形成，可分离查看。'],
 ['head-|neck','人物','CC0 解剖网格衍生的虚构人物，非扫描或肖像复原。'],
 ['square-cap|cap-top','冠帽','方巾软角冠形、帽缘和四条接缝分层；非确定配套冠帽实物复原。'],
 ['shoe-','带履','足履为中性展陈占位；完整带履组合待研究。']]},
 ao:{name:'立领袄裙',stage:'立领袄裙 · 样衣 02',period:'明中晚期 · 女式衣裙组合示意',description:'上衣与马面裙独立网格，重点观察立领、衣缘、裙门与侧褶。青绿色上衣与赭红裙为设计配色；采用衍生解剖头手网格。',evidence:'M04 图15（O03）为马面裙结构线索；O07 的女长衫提供立领相关线索，但两件实物不能证明这一整套组合。裙片、褶数、上衣及身份均待核。',metrics:'头部 34,016 三角面 · CC0 衍生人物 · PBR 织物',parts:[
 ['outer-robe|outer-hem','袄身','中晚明立领上衣的轮廓示意，夹袄结构与衣长尚未测绘。'],
 ['stand-collar|inner-collar|right-overlap|fastener-','领襟','立领、衣襟和系合件独立建模，纽扣形态及位置待实物互证。'],
 ['sleeve-','袖型','袖管、袖口及内衬独立建模，非具体文物袖型测绘。'],
 ['mamian-skirt|skirt-hem','裙褶','侧褶与裙身轮廓通过参数化网格表达，未复原两片裁片与实际搭合。'],
 ['skirt-front-panel|skirt-back-panel','裙门','前后光面裙门独立表达，尺寸、纹样及重叠结构待精修。'],
 ['head-|neck','人物','CC0 解剖网格衍生的虚构人物，非扫描或肖像复原。'],
 ['hair-|shoe-','发式与履','中性展示造型，具体身份和年代尚未考定。']]}
};
let renderer,scene,camera,controls,current=null,currentKey='dao',serial=0,selected=null,exploded=false,ready=false,frame=0,baseDistance=3.5, grazingLight=null, textileLight=false;
const cache=new Map(), loader=new GLTFLoader(), viewport=$('viewport'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const modelButtons=[...document.querySelectorAll('[data-model]')], viewButtons=[...document.querySelectorAll('[data-view]')];
const buttons=[...viewButtons,$('reset'),$('zoom-in'),$('zoom-out'),$('explode'),$('spin'),$('textile-light')];
function enabled(v){buttons.forEach(b=>b.disabled=!v);ready=v;}
function error(msg){$('loading').hidden=false;$('loading').textContent=msg;enabled(false)}
function init(){
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 viewport.prepend(renderer.domElement);
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,1,.05,30);
 controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,.89,0);controls.enableDamping=true;controls.dampingFactor=.085;controls.minDistance=.26;controls.maxDistance=8;controls.maxPolarAngle=Math.PI*.89;controls.minPolarAngle=Math.PI*.1;controls.autoRotateSpeed=.65;
 const hemi=new THREE.HemisphereLight(0xfff5e9,0x8b8d8b,1.28);scene.add(hemi);
 const key=new THREE.DirectionalLight(0xfff2df,2.6);key.position.set(3,5,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-2;key.shadow.camera.right=2;key.shadow.camera.top=2;key.shadow.camera.bottom=-2;key.shadow.normalBias=.003;scene.add(key);
 const rim=new THREE.DirectionalLight(0xe1edff,1.1);rim.position.set(-3,2,-3);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xf0f4ff,.72);fill.position.set(-3,2.5,3);scene.add(fill);
 grazingLight=new THREE.DirectionalLight(0xffecd3,0);grazingLight.position.set(3.5,1.55,.38);grazingLight.target.position.set(0,.83,0);scene.add(grazingLight,grazingLight.target);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.77,.82,.08,96),new THREE.MeshStandardMaterial({color:0x9c8a6b,roughness:.84}));base.position.y=-.044;base.receiveShadow=true;scene.add(base);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.ShadowMaterial({opacity:.17}));floor.rotation.x=-Math.PI/2;floor.position.y=-.09;floor.receiveShadow=true;scene.add(floor);
 const tc=document.createElement('canvas');tc.width=tc.height=64;const ctx=tc.getContext('2d');ctx.fillStyle='#919191';ctx.fillRect(0,0,64,64);for(let i=0;i<64;i+=4){ctx.fillStyle=i%8===0?'#a4a4a4':'#787878';ctx.fillRect(i,0,1,64);ctx.fillStyle='#a0a0a0';ctx.fillRect(0,i,64,1)}const weave=new THREE.CanvasTexture(tc);weave.wrapS=weave.wrapT=THREE.RepeatWrapping;weave.repeat.set(28,28);weave.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());windowWeave=weave;
 function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);baseDistance=Math.max(3.3,2.05/(2*Math.tan(THREE.MathUtils.degToRad(17.5))*Math.min(1,camera.aspect))+0.32);if(!current)place('front')}
 new ResizeObserver(resize).observe(viewport);resize();
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();error('图形上下文已中断，请刷新页面重试。')});
 renderer.domElement.addEventListener('webglcontextrestored',()=>location.reload());
 let press=null;renderer.domElement.addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!ready||!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>5)return;const r=renderer.domElement.getBoundingClientRect(),p=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(p,camera);const hit=ray.intersectObject(current,true)[0];if(hit){const part=data[currentKey].parts.find(x=>matches(hit.object.name,x[0]));if(part)selectPart(part[0]);}});renderer.domElement.addEventListener('pointercancel',()=>{press=null});
 function tick(){frame=requestAnimationFrame(tick);if(!document.hidden){controls.update();renderer.render(scene,camera)}}tick();
}
let windowWeave;
function matches(name,pattern){return pattern.split('|').some(x=>name.startsWith(x))}
function setTextileLight(on){textileLight=!!on&&currentKey==='dao';if(grazingLight)grazingLight.intensity=textileLight?2.1:0;$('textile-light').setAttribute('aria-pressed',String(textileLight))}
function place(view='front'){if(!camera)return;if(view==='weave'){controls.target.set(.055,.79,.14);camera.position.set(.075,.81,.43);controls.update();return}if(view==='collar'||view==='cuff'||view==='slit'){const v={collar:[0,1.30,.56],cuff:[.40,.96,.65],slit:[.63,.54,.30]}[view];controls.target.set(view==='cuff'?.40:view==='slit'?.18:0,v[1],0);camera.position.set(...v);controls.update();return}if(view==='face'||view==='fabric'){const y=view==='face'?1.61:.70;controls.target.set(0,y,0);camera.position.set(0,y+.02,view==='face'?Math.max(.46,.24/(2*Math.tan(THREE.MathUtils.degToRad(17.5))*Math.min(1,camera.aspect))+.06):.96);controls.update();return}const d=baseDistance, angle=view==='side'?Math.PI/2:view==='back'?Math.PI:0;controls.target.set(0,.89,0);camera.position.set(Math.sin(angle)*d,1.06,Math.cos(angle)*d);controls.update();}
function info(key){const d=data[key];$('name').textContent=d.name;document.querySelectorAll('[data-male-view]').forEach(b=>b.hidden=key!=='dao');$('stage-title').textContent=d.stage;$('period').textContent=d.period;$('description').textContent=d.description;$('evidence').textContent=d.evidence;$('metrics').textContent=d.metrics;$('download').href='models/'+key+'.glb';$('portrait-download').href='models/portrait-'+key+'.json';$('parts').replaceChildren();d.parts.forEach(([pattern,label])=>{const b=document.createElement('button');b.textContent=label;b.dataset.part=pattern;b.setAttribute('aria-pressed','false');b.onclick=()=>selectPart(pattern);$('parts').append(b)});$('part-note').textContent='选择部件查看结构说明。';modelButtons.forEach(b=>{const on=b.dataset.model===key;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))})}
function selectPart(pattern){if(!current||!ready)return;selected=selected===pattern?null:pattern;const part=data[currentKey].parts.find(x=>x[0]===selected);$('part-note').textContent=part?part[2]:'选择部件查看结构说明。';document.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.part===selected)));current.traverse(m=>{if(!m.isMesh)return;const hit=selected&&matches(m.name,selected);m.material.emissive.setHex(hit?0x624217:0x000000);m.material.emissiveIntensity=hit?.42:0})}
function setExplode(v){exploded=v;$('explode').setAttribute('aria-pressed',String(v));if(!current)return;current.traverse(m=>{if(!m.isMesh)return;m.position.copy(m.userData.original);if(!v)return;const n=m.name;if(n.startsWith('outer-robe-front')||n.startsWith('outer-hem-front'))m.position.z+=.12;else if(n.startsWith('outer-robe-back')||n.startsWith('outer-hem-back'))m.position.z-=.12;else if(n.startsWith('sleeve-left'))m.position.x-=.25;else if(n.startsWith('sleeve-right'))m.position.x+=.25;else if(matches(n,'head-|hair-|square-cap|cap-top|neck'))m.position.y+=.22;else if(n.startsWith('inner-flap-left'))m.position.x-=.13;else if(n.startsWith('inner-flap-right'))m.position.x+=.13;else if(matches(n,'inner-|outer-lapel|closure-edge|right-overlap|stand-collar|fastener-'))m.position.z+=.16;else if(matches(n,'skirt-front-panel'))m.position.z+=.22;else if(matches(n,'skirt-back-panel'))m.position.z-=.22;else if(matches(n,'outer-robe|outer-hem')&&currentKey==='ao')m.position.y+=.10})}
async function load(key){const ticket=++serial;currentKey=key;selected=null;setTextileLight(false);info(key);enabled(false);$('loading').hidden=false;$('loading').textContent='正在加载 '+data[key].name+' 三维网格…';if(current){scene.remove(current);current=null}controls.autoRotate=false;$('spin').setAttribute('aria-pressed','false');setExplode(false);
 try{let model=cache.get(key);if(!model){const gltf=await loader.loadAsync('models/'+key+'.glb');model=gltf.scene;await refineModel(model,key,renderer);model.traverse(m=>{if(!m.isMesh)return;m.userData.original=m.position.clone();m.castShadow=true;m.receiveShadow=true;m.material=m.material.clone();if(m.material.name.startsWith('silk-')&&windowWeave&&!m.material.bumpMap){m.material.bumpMap=windowWeave;m.material.bumpScale=.0008;m.material.needsUpdate=true}});cache.set(key,model)}if(ticket!==serial)return;current=model;scene.add(current);current.traverse(m=>{if(m.isMesh){m.position.copy(m.userData.original);m.material.emissive.setHex(0);m.material.emissiveIntensity=0}});place('front');$('loading').hidden=true;enabled(true)}catch(err){if(ticket===serial)error('模型加载失败。请通过 HTTPS 访问，检查网络后切换展品或刷新重试。');console.error(err)}}
enabled(false);info('dao');
try{init();modelButtons.forEach(b=>b.onclick=()=>load(b.dataset.model));viewButtons.forEach(b=>b.onclick=()=>place(b.dataset.view));$('reset').onclick=()=>{setExplode(false);setTextileLight(false);if(selected)selectPart(selected);controls.autoRotate=false;$('spin').setAttribute('aria-pressed','false');place('front')};$('explode').onclick=()=>setExplode(!exploded);$('textile-light').onclick=()=>setTextileLight(!textileLight);$('spin').onclick=()=>{controls.autoRotate=!controls.autoRotate;$('spin').setAttribute('aria-pressed',String(controls.autoRotate))};function zoom(f){const delta=camera.position.clone().sub(controls.target);delta.setLength(THREE.MathUtils.clamp(delta.length()*f,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(delta);controls.update()}$('zoom-in').onclick=()=>zoom(.82);$('zoom-out').onclick=()=>zoom(1.22);viewport.addEventListener('keydown',e=>{if(!ready||e.target!==viewport)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const d=camera.position.clone().sub(controls.target);d.applyAxisAngle(new THREE.Vector3(0,1,0),e.key==='ArrowLeft'?-.16:.16);camera.position.copy(controls.target).add(d);controls.update()}else if(e.key==='+'||e.key==='='){e.preventDefault();zoom(.82)}else if(e.key==='-'){e.preventDefault();zoom(1.22)}});reduced.addEventListener?.('change',e=>{if(e.matches){controls.autoRotate=false;$('spin').setAttribute('aria-pressed','false')}});load('dao')}catch(err){console.error(err);error('当前浏览器无法启动 WebGL 三维展厅。请使用支持 WebGL 的浏览器，或访问原二维图鉴。');modelButtons.forEach(b=>b.disabled=true)}
window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);renderer?.setAnimationLoop(null)});
