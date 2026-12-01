import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const palette = new Map();
// A luminance ramp keeps shadows airy, with clearly separated animation cels.
const rampRGBA = new THREE.DataTexture(new Uint8Array([162,162,162,255, 212,212,212,255, 241,241,241,255, 255,255,255,255]),4,1,THREE.RGBAFormat);
rampRGBA.minFilter=THREE.NearestFilter; rampRGBA.magFilter=THREE.NearestFilter; rampRGBA.needsUpdate=true;
export function mat(color=0xffffff,opts={}){
 const {outline, ...rest}=opts; const key=String(color)+JSON.stringify(rest);
 if(!palette.has(key)) palette.set(key,new THREE.MeshToonMaterial({color,gradientMap:rampRGBA,...rest}));
 return palette.get(key);
}
const edgeMat=new THREE.LineBasicMaterial({color:0x426367,transparent:true,opacity:.46});
const lineMaterials=new Map();
export function mesh(parent,geometry,color,opts={}){
 const m=new THREE.Mesh(geometry,color?.isMaterial?color:mat(color,opts)); m.castShadow=true; m.receiveShadow=true;
 if(opts.outline){const e=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,30),edgeMat);m.add(e);}
 parent.add(m);return m;
}
const cube=new THREE.BoxGeometry(1,1,1);
export function box(parent,x,y,z,w,h,d,color,opts={}){const m=mesh(parent,cube,color,opts);m.position.set(x,y,z);m.scale.set(w,h,d);return m;}
export function cyl(parent,x,y,z,rt,rb,h,color,n=12,opts={}){const m=mesh(parent,new THREE.CylinderGeometry(rt,rb,h,n),color,opts);m.position.set(x,y,z);return m;}
const ball=new THREE.SphereGeometry(1,12,8);
export function sphere(parent,x,y,z,r,color,scale=[1,1,1],opts={}){const m=mesh(parent,ball,color,opts);m.position.set(x,y,z);m.scale.set(r*scale[0],r*scale[1],r*scale[2]);return m;}
export function torus(parent,x,y,z,r,tube,color,rotation=[0,0,0]){const m=mesh(parent,new THREE.TorusGeometry(r,tube,6,24),color);m.position.set(x,y,z);m.rotation.set(...rotation);return m;}
export function line(parent,points,color=0x375c60,opacity=1){const geo=new THREE.BufferGeometry().setFromPoints(points.map(p=>p.isVector3?p:new THREE.Vector3(...p)));const key=String(color)+':'+opacity;if(!lineMaterials.has(key))lineMaterials.set(key,new THREE.LineBasicMaterial({color,transparent:opacity<1,opacity}));const l=new THREE.Line(geo,lineMaterials.get(key));parent.add(l);return l;}
export function curve(parent,points,radius=.025,color=0xbf7956){const c=new THREE.CatmullRomCurve3(points.map(p=>p.isVector3?p:new THREE.Vector3(...p)));return mesh(parent,new THREE.TubeGeometry(c,24,radius,5,false),color);}
export function label(parent,text,x,y,z,w,h,opts={}){
 const c=document.createElement('canvas');c.width=512;c.height=Math.max(64,Math.round(512*h/w));const ctx=c.getContext('2d');
 if(opts.background){ctx.fillStyle=opts.background;ctx.fillRect(0,0,c.width,c.height);}
 ctx.fillStyle=opts.color||'#36575b';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${opts.bold?'bold ':''}${opts.fontSize||Math.floor(c.height*.62)}px "Yu Gothic", "Noto Sans JP", sans-serif`;
 const lines=String(text).split('\n');lines.forEach((t,i)=>ctx.fillText(t,256,c.height*(i+.5)/lines.length,480));
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.position.set(x,y,z);if(opts.rotation)m.rotation.set(...opts.rotation);parent.add(m);return m;
}
export function seeded(seed=1){let a=seed;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}

// Bake each rigid miniature into a few material batches, leaving moving parts alone.
export function batchStatic(root,exclude=[]){
 root.updateWorldMatrix(true,true);const inverse=root.matrixWorld.clone().invert(),skip=new Set(exclude),buckets=new Map(),lineBuckets=new Map(),remove=[];
 function walk(o){if(skip.has(o))return;
  if(o.isMesh&&!Array.isArray(o.material)&&!o.material.transparent){
   const rel=inverse.clone().multiply(o.matrixWorld);let geo=o.geometry.clone();if(geo.index)geo=geo.toNonIndexed();geo.applyMatrix4(rel);
   for(const key of Object.keys(geo.attributes))if(!['position','normal','uv',...(o.material.vertexColors?['color']:[])].includes(key))geo.deleteAttribute(key);
   if(!geo.getAttribute('normal'))geo.computeVertexNormals();if(!geo.getAttribute('uv'))geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(geo.getAttribute('position').count*2),2));
   const key=o.material.uuid;if(!buckets.has(key))buckets.set(key,{material:o.material,geos:[]});buckets.get(key).geos.push(geo);remove.push(o);
  }else if(o.isLine&&!Array.isArray(o.material)){
   const geo=o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld)),p=geo.getAttribute('position'),v=[];
   if(o.isLineSegments){for(let i=0;i<p.count;i++)v.push(p.getX(i),p.getY(i),p.getZ(i));}else for(let i=0;i<p.count-1;i++)v.push(p.getX(i),p.getY(i),p.getZ(i),p.getX(i+1),p.getY(i+1),p.getZ(i+1));
   const key=o.material.uuid;if(!lineBuckets.has(key))lineBuckets.set(key,{material:o.material,vertices:[]});lineBuckets.get(key).vertices.push(...v);remove.push(o);
  }
  for(const ch of [...o.children])walk(ch);
 }
 for(const ch of [...root.children])walk(ch);
 for(const o of remove)o.removeFromParent();
 for(const {material,geos}of buckets.values()){const geo=mergeGeometries(geos,false);if(!geo)throw new Error('Static geometry batch failed');const m=new THREE.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;root.add(m);for(const g of geos)g.dispose();}
 for(const {material,vertices}of lineBuckets.values()){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));root.add(new THREE.LineSegments(geo,material));}
}
