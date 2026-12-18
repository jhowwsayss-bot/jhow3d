import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {SoftwareRenderer} from './software.js?v=27';
const canvas=document.querySelector('canvas'),label=document.querySelector('#state');let renderer;
try{const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});renderer=context?new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true}):new SoftwareRenderer(canvas);}catch{renderer=new SoftwareRenderer(canvas);}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.01,20),pivot=new THREE.Group();scene.add(pivot);camera.position.set(0,0,2.05);
if(!renderer.software){renderer.setClearColor(0,0);const pm=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pm.fromScene(room,.04).texture;scene.environmentIntensity=.055;room.dispose();pm.dispose();}
scene.add(new THREE.HemisphereLight(0xbbb6d1,0x0a1107,.18));
function light(color,intensity,x,y,z){const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);return l;}
light(0xffdfce,1.05,-.6,1.5,2.5);light(0x49ff12,6,-1.5,.7,-.1);light(0x344fff,7,1.5,.9,-.35);
const cursorLight=new THREE.PointLight(0xb7ff75,0,4,2);cursorLight.position.set(0,0,1);scene.add(cursorLight);
const names=['BOCA','NARIZ','ORELHA','OLHO','achatado','esticado','olçho esq','Key 8'],values=names.map(()=>0),vel=names.map(()=>0),meshes=[];
let model,main,active=null,raf=0,last=0,visible=true,paused=false,aim={x:0,y:0},rotation={x:0,y:0},manual={x:0,y:0},cursor={x:0,y:0},glow=0,glowTarget=0,dirty=true,slow=0;
function post(data){parent.postMessage({source:'jhow-head',...data},location.origin);}
function schedule(){dirty=true;if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick);}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=Math.max(innerWidth>500?1.77:2.35,1.20/camera.aspect);camera.updateProjectionMatrix();schedule();}new ResizeObserver(resize).observe(document.body);
new GLTFLoader().load(location.hostname==='localhost'?'./model.glb':'/_blob/7d3a62d93e76afbf55b945ba7d8ab76d',g=>{model=g.scene;model.traverse(o=>{if(o.isLight)o.visible=false;if(o.isMesh){meshes.push(o);o.frustumCulled=false;}});main=meshes.find(m=>m.geometry.attributes.position.count>1000);model.position.set(0,-.506,.023);pivot.add(model);label.textContent='';document.body.dataset.ready='true';post({type:'ready',mode:renderer.software?'compatibility':'webgl'});schedule();},undefined,e=>{label.textContent='Não foi possível carregar a cabeça. Recarregue a página.';console.error(e);});
// Pointer coordinates are local to this canvas, so cursor and model share one origin.
function setPointer(x,y){if(paused||active)return;cursor={x:THREE.MathUtils.clamp(x,-1.5,1.5),y:THREE.MathUtils.clamp(y,-1.5,1.5)};aim={x:THREE.MathUtils.clamp(y*.22,-.28,.28),y:THREE.MathUtils.clamp(x*.42,-.55,.55)};glowTarget=1;schedule();}
addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.source!=='jhow-hero')return;const d=e.data;if(d.type==='pointer'&&[d.x,d.y].every(Number.isFinite))setPointer(d.x,d.y);if(d.type==='leave'&&!active){aim={x:0,y:0};glowTarget=0;schedule();}if(d.type==='motion'){paused=!!d.paused;if(paused){aim={x:0,y:0};glowTarget=0;}schedule();}if(d.type==='visible'){visible=!!d.visible;if(!visible){cancelAnimationFrame(raf);raf=0;last=0;}else schedule();}});
const ray=new THREE.Raycaster(),ring=document.querySelector('#grab-ring');const tool='auto';
const pullDirections=new Map();
// Landmark vertices come from the original mesh. getVertexPosition includes morphs.
const landmarks=[{index:5,p:[0,.76,.04]},{index:6,p:[.13,.49,.22]},{index:7,p:[-.13,.49,.22]},{index:1,p:[0,.37,.26]},{index:2,p:[.29,.42,.03]},{index:2,p:[-.29,.42,.03]}];
function cacheLandmarks(){if(!main)return;const pos=main.geometry.attributes.position,v=new THREE.Vector3();for(const a of landmarks){let best=Infinity;for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);const d=(v.x-a.p[0])**2+(v.y-a.p[1])**2+(v.z-a.p[2])**2;if(d<best){best=d;a.vertex=i;}}}}
function pick(e){if(!model)return null;if(tool!=='auto')return {head:5,eyes:3,nose:1,ears:2,rotate:null}[tool];
scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);if(landmarks[0].vertex===undefined)cacheLandmarks();
const v=new THREE.Vector3();let nearest=null,best=Infinity;const radius=e.pointerType==='touch'?Math.max(30,innerHeight*.075):Math.max(22,innerHeight*.043);
for(const a of landmarks){main.getVertexPosition(a.vertex,v);main.localToWorld(v);v.project(camera);const d=Math.hypot((v.x*.5+.5)*innerWidth-e.clientX,(-v.y*.5+.5)*innerHeight-e.clientY);if(d<radius&&d<best){best=d;nearest=a.index;}}if(nearest!==null)return nearest;
ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);const hit=ray.intersectObjects(meshes,false)[0];if(!hit)return null;const p=main.worldToLocal(hit.point.clone());if(p.y>.65)return 5;if(p.z>.20&&Math.abs(p.x)<.09&&p.y>.29&&p.y<.44)return 1;if(Math.abs(p.x)>.24&&p.y>.24&&p.y<.59)return 2;if(p.z>.15&&p.y>.42&&p.y<.56&&Math.abs(p.x)<.23)return p.x>0?6:7;if(p.z>.19&&p.y>.16&&p.y<.30)return 0;return null;}
canvas.addEventListener('pointerdown',e=>{if(paused||active||e.button>0||!model)return;const index=pick(e);cursor={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1};glowTarget=1;active={id:e.pointerId,index,x:e.clientX,y:e.clientY,start:{...rotation},peak:0,initial:[...values],rotation:{...rotation},direction:pullDirections.get(index),eyeMode:null};if(index===null){aim={x:0,y:0};manual={...rotation};}canvas.setPointerCapture(e.pointerId);e.preventDefault();ring.hidden=false;ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';ring.dataset.mode=index===null?'rotate':'pull';document.body.dataset.interacting='true';schedule();});
canvas.addEventListener('pointermove',e=>{if(!active){if(e.pointerType!=='touch')setPointer(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1);post({type:'cursor',x:e.clientX,y:e.clientY,local:true});return;}if(active.id!==e.pointerId)return;e.preventDefault();cursor={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1};glowTarget=1;post({type:'cursor',x:e.clientX,y:e.clientY,local:true});
const dx=e.clientX-active.x,dy=e.clientY-active.y,sensitivity=Math.max(80,Math.min(210,innerHeight*.30));ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';
if(active.index===null){manual.x=THREE.MathUtils.clamp(active.start.x+dy/innerHeight*2,-.42,.42);manual.y=THREE.MathUtils.clamp(active.start.y+dx/innerWidth*2.2,-.85,.85);}else{const index=active.index;if(index===5){const amount=THREE.MathUtils.clamp(active.initial[5]-active.initial[4]-dy/sensitivity,-.85,.85);values[5]=Math.max(0,amount);values[4]=Math.max(0,-amount); }else if(index===3||index===6||index===7){
// Choose once per gesture, then retain the mode while reversing direction.
if(!active.eyeMode&&Math.hypot(dx,dy)>4)active.eyeMode=(index!==3&&(active.initial[index]>.01||dy>Math.abs(dx)))?'lid':'size';
if(active.eyeMode==='lid')values[index]=THREE.MathUtils.clamp(active.initial[index]+dy/sensitivity,0,.85);
else if(active.eyeMode==='size'){const side=active.x>=innerWidth/2?1:-1;values[3]=THREE.MathUtils.clamp(active.initial[3]+(dx*side-dy)/sensitivity,0,.85);}
}else{
// Re-grabbing starts at the saved value; reverse the previous pull to undo it.
if(!active.direction&&Math.hypot(dx,dy)>4){const length=Math.hypot(dx,dy);active.direction={x:dx/length,y:dy/length};pullDirections.set(index,active.direction);}
if(active.direction)values[index]=THREE.MathUtils.clamp(active.initial[index]+(dx*active.direction.x+dy*active.direction.y)/sensitivity,0,.85);
}active.peak=Math.max(...values);}schedule();},{passive:false});
function end(e){if(active?.id!==e.pointerId)return;document.body.dataset.gesture=JSON.stringify({index:active.index,peak:active.peak,start:active.rotation,end:rotation});if(active.index!==null){manual={...rotation};aim={x:0,y:0};}active=null;ring.hidden=true;document.body.dataset.interacting='false';if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);schedule();}for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,end);
canvas.addEventListener('pointerleave',()=>{if(!active){aim={x:0,y:0};glowTarget=0;post({type:'leave'});schedule();}});
const headSlider=document.querySelector('#stretch-head'),eyeSlider=document.querySelector('#stretch-eyes');headSlider.oninput=()=>{const n=+headSlider.value;values[5]=Math.max(0,n);values[4]=Math.max(0,-n);schedule();};eyeSlider.oninput=()=>{values[3]=+eyeSlider.value;schedule();};
document.querySelector('#reset').onclick=()=>{active=null;ring.hidden=true;document.body.dataset.interacting='false';values.fill(0);vel.fill(0);pullDirections.clear();manual={x:0,y:0};aim={x:0,y:0};schedule();};
function tick(now){raf=0;if(!visible||document.hidden)return;const dt=Math.min((now-last)/1000||.016,.04);last=now;let moving=false;
const ease=1-Math.exp(-dt*18),locked=active&&active.index!==null;for(const axis of ['x','y']){const target=paused?0:aim[axis]+manual[axis];if(!locked){rotation[axis]+=(target-rotation[axis])*ease;if(Math.abs(target-rotation[axis])>.0001)moving=true;}}
pivot.rotation.set(rotation.x,rotation.y,0);for(const mesh of meshes)names.forEach((n,i)=>{const j=mesh.morphTargetDictionary?.[n];if(j!==undefined)mesh.morphTargetInfluences[j]=values[i];});glow+=(glowTarget-glow)*ease;if(Math.abs(glowTarget-glow)>.001)moving=true;cursorLight.position.set(cursor.x*.65,-cursor.y*.6,.85);cursorLight.intensity=glow*1.8;scene.userData.cursor={x:cursor.x,y:cursor.y,power:glow};
if(dirty||moving){camera.position.z=Math.max(innerWidth>500?1.77:2.35,1.20/camera.aspect)+values[5]*.24;const start=performance.now();renderer.render(scene,camera);if(performance.now()-start>30)slow++;if(slow>35&&renderer.getPixelRatio()>1)renderer.setPixelRatio(1);dirty=false;headSlider.value=values[5]-values[4];eyeSlider.value=values[3];document.body.dataset.diagnostics=JSON.stringify({ready:!!model,mode:renderer.software?'compatibility':'webgl',rotation,morphs:values,cursor:scene.userData.cursor,paused,transparent:true});}if(moving||active)raf=requestAnimationFrame(tick);}
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;last=0;active=null;ring.hidden=true;schedule();});resize();
