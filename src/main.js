import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createShore} from './shore.js';
import {createBoats} from './boats.js';
import {createArchitecture} from './architecture.js';
import {createEnvironment} from './environment.js';

const canvas=document.querySelector('#harbor');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.03;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.setClearColor(0xe6f1ed);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe6f1ed);
scene.fog=new THREE.Fog(0xe6f1ed,58,100);
const camera=new THREE.OrthographicCamera(-17,17,17,-17,.1,150);
camera.position.set(24,22,29);
const controls=new OrbitControls(camera,canvas);
controls.target.set(0,.65,0);controls.enableDamping=true;controls.dampingFactor=.065;
controls.minZoom=.58;controls.maxZoom=5.5;controls.minPolarAngle=.15;controls.maxPolarAngle=Math.PI*.49;
controls.rotateSpeed=.65;controls.zoomSpeed=.85;controls.panSpeed=.8;controls.screenSpacePanning=true;
controls.enablePan=true;controls.autoRotate=false;controls.update();
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const hemi=new THREE.HemisphereLight(0xf4fff4,0x9db4a3,1.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffeed0,2.2);sun.position.set(-9,23,13);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;sun.shadow.camera.near=1;sun.shadow.camera.far=55;sun.shadow.normalBias=.045;sun.shadow.bias=-.00025;sun.shadow.radius=3;scene.add(sun);
const fill=new THREE.DirectionalLight(0xd1f6ef,.65);fill.position.set(15,10,-9);scene.add(fill);
// A seamless high-key studio floor makes the whole harbor feel collectible.
const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshBasicMaterial({color:0xe6f1ed}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.975;scene.add(floor);
const floorShadow=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.13}));floorShadow.rotation.x=-Math.PI/2;floorShadow.position.y=-1.973;floorShadow.receiveShadow=true;scene.add(floorShadow);
const modules=[createShore(scene),createBoats(scene),createArchitecture(scene),createEnvironment(scene)];
// A soft, baked contact wash avoids a harsh black base in high-key light.
const c=document.createElement('canvas');c.width=128;c.height=128;const cx=c.getContext('2d'),gr=cx.createRadialGradient(64,64,12,64,64,64);gr.addColorStop(0,'rgba(64,109,94,.18)');gr.addColorStop(.7,'rgba(64,109,94,.09)');gr.addColorStop(1,'rgba(64,109,94,0)');cx.fillStyle=gr;cx.fillRect(0,0,128,128);
const wash=new THREE.Mesh(new THREE.PlaneGeometry(28,28),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));wash.rotation.x=-Math.PI/2;wash.position.y=-1.967;scene.add(wash);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);const aspect=w/h;const halfH=aspect<1?14.5/aspect:12.25;camera.left=-halfH*aspect;camera.right=halfH*aspect;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
let previous=performance.now(),elapsed=0,frames=0,lastReport=0;
function frame(now){const dt=Math.min((now-previous)/1000,.055);previous=now;elapsed+=dt;
 for(const m of modules)m.update?.(elapsed,dt);
 sun.intensity=2.2+Math.sin(elapsed*.073)*.10+Math.sin(elapsed*.11)*.05;
 controls.update();renderer.render(scene,camera);frames++;
 if(elapsed-lastReport>1){canvas.dataset.fps=String(Math.round(frames/(elapsed-lastReport)));canvas.dataset.drawCalls=String(renderer.info.render.calls);canvas.dataset.triangles=String(renderer.info.render.triangles);lastReport=elapsed;frames=0;}
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Read-only diagnostics are available to local development without adding UI.
Object.defineProperty(window,'harbor',{value:{scene,camera,controls,renderer,modules,get time(){return elapsed;}},writable:false});
document.documentElement.dataset.ready='true';
