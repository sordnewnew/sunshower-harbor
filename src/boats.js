import * as THREE from 'three';
import {box,cyl,sphere,torus,line,curve,mat,label,mesh,batchStatic} from './kit.js';

// Everything, including the bridge interiors, is modeled at miniature scale.
const C={ivory:0xf2f3e8,trim:0xd9e5de,ink:0x46656b,glass:0xb3e1d8,wood:0xa99c77,rubber:0x3d5354,rope:0xb68159,orange:0xe88750};
const textures={};
function panelTexture(kind){
 if(textures[kind]) return textures[kind];
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const c=canvas.getContext('2d');
 if(kind==='radar'){
  c.fillStyle='#173f43';c.fillRect(0,0,256,256);c.strokeStyle='#65b8a4';c.lineWidth=2;
  for(let r=24;r<=100;r+=25){c.beginPath();c.arc(128,128,r,0,Math.PI*2);c.stroke();}
  c.beginPath();c.moveTo(128,25);c.lineTo(128,231);c.moveTo(25,128);c.lineTo(231,128);c.stroke();
  c.fillStyle='#7eddb2';c.beginPath();c.moveTo(128,128);c.arc(128,128,100,-1.25,-.6);c.closePath();c.fill();
  [[70,80],[164,180],[180,60],[110,180]].forEach(([x,y])=>c.fillRect(x,y,5,5));c.fillStyle='#d1ebc4';c.font='16px monospace';c.fillText('24.6 m',12,245);
 }else if(kind==='fish'){
  c.fillStyle='#244a57';c.fillRect(0,0,256,256);c.fillStyle='#52c6bd';c.fillRect(0,0,256,45);c.fillStyle='#e6be78';
  c.beginPath();c.moveTo(0,200);for(let x=0;x<=256;x+=10)c.lineTo(x,188+Math.sin(x*.05)*15);c.lineTo(256,256);c.lineTo(0,256);c.fill();
  c.strokeStyle='#f4b47a';c.lineWidth=4;for(let i=0;i<8;i++){c.beginPath();c.arc(25+i*31,94+(i%3)*20,12,Math.PI,Math.PI*2);c.stroke();}
  c.fillStyle='#eff9d8';c.font='25px monospace';c.fillText('12.8',12,32);c.font='13px monospace';c.fillText('FISH FINDER',125,26);
 }else if(kind==='chart'){
  c.fillStyle='#ede8cb';c.fillRect(0,0,256,256);c.strokeStyle='#bad1c3';c.lineWidth=1;
  for(let n=0;n<256;n+=28){c.beginPath();c.moveTo(n,0);c.lineTo(n,256);c.moveTo(0,n);c.lineTo(256,n);c.stroke();}
  c.fillStyle='#a4c7b4';c.beginPath();c.moveTo(0,0);c.lineTo(95,0);c.lineTo(100,40);c.lineTo(70,70);c.lineTo(120,115);c.lineTo(55,150);c.lineTo(0,210);c.fill();
  c.strokeStyle='#cf8a62';c.lineWidth=3;c.setLineDash([6,5]);c.beginPath();c.moveTo(210,240);c.lineTo(160,160);c.lineTo(178,90);c.lineTo(115,40);c.stroke();c.setLineDash([]);
  c.fillStyle='#486664';c.font='17px serif';c.fillText('潮汐表 / 海図',83,28);c.font='12px monospace';c.fillText('06:24  ↑  11:58',91,214);c.fillText('18:37  ↓  00:12',91,233);
 }else{
  c.fillStyle='#eee2c6';c.fillRect(0,0,256,256);c.fillStyle='#8bbabb';c.fillRect(15,15,226,170);c.fillStyle='#f0e6d1';c.beginPath();c.ellipse(125,102,75,30,-.2,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(185,92);c.lineTo(221,57);c.lineTo(225,120);c.fill();c.fillStyle='#36565a';c.beginPath();c.arc(73,108,5,0,7);c.fill();c.font='21px serif';c.fillText('大漁の記憶',51,222);
 }
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;textures[kind]=tex;return tex;
}
function texturedPlane(parent,kind,x,y,z,w,h,rotation=[0,0,0]){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:panelTexture(kind),side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.set(...rotation);parent.add(m);return m;
}
function rod(parent,a,b,r=.015,color=C.trim){
 const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p);
 const m=cyl(parent,...p.clone().add(q).multiplyScalar(.5).toArray(),r,r,d.length(),color,6);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;
}
const sections=[[-1.97,.035],[-1.72,.34],[-1.2,.66],[-.45,.79],[.45,.8],[1.25,.74],[1.7,.59]];
function hullStrip(g,y0,y1,s0,s1,color){
 const p=[],ind=[];
 for(const [z,w] of sections){const lift=z<-1.2?(-1.2-z)*.13:0;p.push(-w*s0,y0+lift,z,w*s0,y0+lift,z,-w*s1,y1+lift,z,w*s1,y1+lift,z);}
 for(let j=0;j<sections.length-1;j++){
  const i=j*4,n=i+4;ind.push(i,n,i+2,n,n+2,i+2,i+1,i+3,n+1,n+1,i+3,n+3);
 }
 const last=(sections.length-1)*4;ind.push(last,last+2,last+1,last+1,last+2,last+3,0,1,2,1,3,2);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(ind);geo.computeVertexNormals();return mesh(g,geo,color,{side:THREE.DoubleSide});
}
function deck(g,y,color,scale=1){
 const s=new THREE.Shape();sections.forEach(([z,w],i)=>i?s.lineTo(-w*scale,-z):s.moveTo(-w*scale,-z));[...sections].reverse().forEach(([z,w])=>s.lineTo(w*scale,-z));s.closePath();const m=mesh(g,new THREE.ShapeGeometry(s),color);m.rotation.x=-Math.PI/2;m.position.y=y;return m;
}
function tire(g,x,y,z,scale=1){
 const t=torus(g,x,y,z,.16,.061,C.rubber,[0,Math.PI/2,0]);t.scale.setScalar(scale);line(g,[[x,y+.18,z],[x*.9,.81,z]],C.rope);torus(g,x+(x>0?.025:-.025),y,z,.168,.01,0x71807b,[0,Math.PI/2,0]);return t;
}
function lifeRing(g,x,y,z){
 const ring=new THREE.Group();ring.position.set(x,y,z);ring.rotation.y=Math.PI/2;g.add(ring);torus(ring,0,0,0,.185,.052,C.orange);
 for(let i=0;i<4;i++){const a=i*Math.PI/2;const m=mesh(ring,new THREE.TorusGeometry(.185,.055,6,4,.3),C.ivory);m.rotation.z=a-.15;}
 torus(ring,0,0,.007,.265,.011,0xebd7ae);return ring;
}
function coil(g,x,y,z,r=.15){
 for(let i=0;i<3;i++)torus(g,x,y+i*.016,z,r-i*.027,.014,C.rope,[Math.PI/2,0,0]);
}
function wheel(g,x,y,z){
 torus(g,x,y,z,.15,.014,C.wood,[.13,0,0]);sphere(g,x,y,z,.035,C.ink);for(let i=0;i<5;i++){const a=i*Math.PI*.4;rod(g,[x,y,z],[x+Math.cos(a)*.155,y+Math.sin(a)*.155,z],.01,C.ink);}rod(g,[x,y,z-.03],[x,y-.1,z-.19],.025,C.ink);
}
function cabin(g,accent,index,caustics){
 const cab=new THREE.Group();cab.position.set(0,0,-.34);g.add(cab);
 // Thin lower walls and framed glazing leave the furnished bridge readable.
 box(cab,0,.72,-.59,1.25,.38,.07,C.ivory);box(cab,-.61,.72,0,.06,.38,1.2,C.ivory);box(cab,.61,.72,0,.06,.38,1.2,C.ivory);
 box(cab,-.39,.79,.6,.43,.5,.065,C.ivory);box(cab,.49,.79,.6,.24,.5,.065,C.ivory);box(cab,0,1.62,0,1.42,.12,1.47,C.ivory,{outline:true});box(cab,0,1.688,0,1.37,.025,1.42,accent);
 const glass=new THREE.MeshBasicMaterial({color:C.glass,transparent:true,opacity:.15,side:THREE.DoubleSide,depthWrite:false});
 [-.61,.61].forEach(x=>{
  box(cab,x,1.245,0,.018,.59,1.12,glass);
  [-.59,0,.59].forEach(z=>box(cab,x,1.25,z,.036,.66,.036,C.trim));box(cab,x,.935,0,.042,.038,1.23,C.trim);
 });
 box(cab,0,1.24,-.61,1.17,.57,.014,glass);[-.6,0,.6].forEach(x=>box(cab,x,1.25,-.62,.035,.65,.035,C.trim));box(cab,0,.95,-.62,1.22,.035,.035,C.trim);
 box(cab,-.39,1.28,.615,.37,.47,.012,glass);box(cab,.49,1.28,.615,.2,.47,.012,glass);
 [-.61,-.17,.37,.61].forEach(x=>box(cab,x,1.245,.625,.03,.64,.03,C.trim));box(cab,.1,1.54,.62,.56,.035,.04,C.trim);
 // Open sliding door on the stern; its parked leaf remains visible at starboard.
 box(cab,.6,1.15,.7,.035,.81,.48,C.trim);box(cab,.622,1.24,.7,.012,.49,.39,glass);box(cab,.646,1.1,.87,.016,.1,.025,C.ink);
 box(cab,0,.84,-.4,1.12,.08,.29,0xa2b8ac);box(cab,-.36,.78,-.35,.32,.2,.26,C.ivory);
 wheel(cab,-.28,1.08,-.26);
 for(let i=0;i<2;i++){
  box(cab,.14+i*.27,1.035,-.4,.24,.24,.075,C.ink);const display=texturedPlane(cab,i?'fish':'radar',.14+i*.27,1.04,-.357,.2,.18,[.08,0,0]);
  box(cab,.14+i*.27,.9,-.38,.06,.08,.05,C.ink);box(cab,.14+i*.27,.91,-.31,.21,.025,.09,0x708c82);
 }
 box(cab,.31,.935,.09,.43,.03,.34,0x9a8665);texturedPlane(cab,'chart',.31,.954,.09,.4,.31,[-Math.PI/2,0,0]);box(cab,.31,.966,-.055,.08,.025,.025,0x718375);
 cyl(cab,-.47,1.01,-.05,.042,.044,.19,0xa4b8ab,10);cyl(cab,-.47,1.115,-.05,.043,.043,.025,C.ink,10);
 cyl(cab,-.48,.947,.19,.05,.043,.085,0xf3eacf,10);torus(cab,-.413,.956,.19,.025,.009,0xe4dcc5,[Math.PI/2,0,Math.PI/2]);
 // Chair, backrest and hanging yellow oilskin coat.
 cyl(cab,-.28,.67,.1,.025,.03,.24,C.ink,8);box(cab,-.28,.8,.1,.32,.07,.27,0x8bada1);box(cab,-.28,.97,.24,.31,.3,.05,0x8bada1);
 const coat=new THREE.Group();coat.position.set(-.53,1.12,.38);cab.add(coat);box(coat,0,-.1,0,.06,.38,.19,0xf1c85d);box(coat,.03,.03,.13,.07,.22,.075,0xf1c85d).rotation.x=-.35;sphere(coat,0,.14,0,.07,0xf3d473,[.6,1,1]);curve(cab,[[-.56,1.37,.37],[-.49,1.4,.37],[-.48,1.34,.37]],.012,C.ink);
 texturedPlane(cab,'photo',-.58,1.21,-.16,.18,.2,[0,Math.PI/2,0]);box(cab,.51,1.34,-.593,.075,.17,.012,0xe9c38b);label(cab,'海\n守',.51,1.345,-.582,.065,.14,{color:'#9f7751',fontSize:50});line(cab,[[.51,1.44,-.59],[.51,1.51,-.58]],0xa48055);
 // Water caustics beneath the roof, visible through the open aft doorway.
 const causticMat=new THREE.MeshBasicMaterial({color:0xcdf9df,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false});
 for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.18+i*.04,.075),causticMat.clone());m.rotation.x=Math.PI/2;m.rotation.z=i*.8;m.position.set(-.4+i*.24,1.552,-.3+(i%2)*.4);cab.add(m);caustics.push({mesh:m,phase:index+i});}
 // Wipers, grab handles, roof radar and antennas.
 line(cab,[[-.46,1,-.64],[-.19,1.4,-.64]],0x637b76);line(cab,[[.19,1,-.64],[.46,1.4,-.64]],0x637b76);
 cyl(cab,0,1.78,.1,.045,.055,.16,C.trim,8);const radar=new THREE.Group();radar.position.set(0,1.91,.1);cab.add(radar);box(radar,0,0,0,.66,.08,.13,C.ivory,{outline:true});g.userData.radar=radar;
 rod(cab,[-.45,1.69,.43],[-.48,2.65,.46],.012,C.ink);rod(cab,[.42,1.69,.43],[.45,2.3,.43],.011,C.trim);sphere(cab,-.48,2.65,.46,.024,C.orange);
 cyl(cab,-.4,1.77,-.42,.07,.08,.1,C.orange,10,{emissive:0x9d6435,emissiveIntensity:.1});box(cab,.44,1.76,-.39,.13,.08,.1,0xa4bd9d);
 label(cab,['汐風丸','第八 青凪丸','しらなみ'][index],0,1.72,-.743,.85,.12,{color:'#5d7974',fontSize:65});
 return cab;
}
function makeBoat(scene,index,caustics){
 const g=new THREE.Group();scene.add(g);const accent=[0x5c9f9c,0x759fc0,0x6faaa4][index];
 hullStrip(g,-.29,-.03,.3,.7,0x608e8d);hullStrip(g,-.03,.14,.7,.9,accent);hullStrip(g,.14,.47,.9,1,C.ivory);hullStrip(g,.38,.425,.98,.995,accent);
 deck(g,.445,0xb9c9b8,.94);const rim=[];sections.forEach(([z,w])=>rim.push([-w,.49+(z<-1.2?(-1.2-z)*.13:0),z]));[...sections].reverse().forEach(([z,w])=>rim.push([w,.49+(z<-1.2?(-1.2-z)*.13:0),z]));rim.push(rim[0]);curve(g,rim,.032,C.ivory);
 const stripe=[];sections.forEach(([z,w])=>stripe.push([w*.996,.425+(z<-1.2?(-1.2-z)*.13:0),z]));line(g,stripe,0x6e8e89,.65);
 // A slender railing follows the bow shape, with an open working stern.
 [-1,1].forEach(side=>{
  const pts=[];for(let j=0;j<sections.length-1;j++){const [z,w]=sections[j];const y=.88+(z<-1.2?(-1.2-z)*.13:0);pts.push([w*side,y,z]);if(j%2===0||j===5)rod(g,[w*side,.5,z],[w*side,y,z],.015,C.trim);}
  curve(g,pts,.017,C.ivory);
 });
 box(g,0,.51,1.27,1.2,.1,.53,C.ivory);box(g,0,.57,1.28,.66,.04,.4,0xb8c5b6);box(g,0,.6,1.28,.62,.02,.36,C.ivory);box(g,0,.625,1.28,.19,.02,.025,C.ink);
 cabin(g,accent,index,caustics);
 // Stern safety frame and the little cream canvas sun shade.
 [-.64,.64].forEach(x=>{rod(g,[x,.48,.7],[x,1.48,.7],.024,C.trim);rod(g,[x,.48,1.47],[x,1.48,1.47],.024,C.trim);});
 rod(g,[-.64,1.48,1.47],[.64,1.48,1.47],.022,C.trim);rod(g,[-.64,1.48,.7],[.64,1.48,.7],.022,C.trim);
 box(g,0,1.495,1.09,1.43,.035,.92,index===1?0xc6d9d1:0xe5e3c7);for(let i=0;i<5;i++)line(g,[[-.7+i*.35,1.52,.63],[-.7+i*.35,1.52,1.55]],0xc7cdb4,.5);
 [-1,1].forEach(side=>{tire(g,side*.82,.34,.87);tire(g,side*.74,.35,-1.07,.88);});lifeRing(g,.85,1.02,.78);if(index!==1)lifeRing(g,-.85,.96,.88);
 // Working clutter, kept clear of the cabin doorway.
 coil(g,-.36,.64,1.23,.17);coil(g,.34,.49,-1.46,.12);
 box(g,.32,.56,.97,.33,.18,.27,0xb8d3c7);box(g,.32,.66,.97,.35,.025,.29,C.ivory);for(let i=0;i<3;i++)box(g,.49,.55,.88+i*.08,.012,.1,.045,0x7eaaa3);
 cyl(g,-.4,.56,.8,.1,.082,.2,0xe0e2cd,12);torus(g,-.4,.67,.8,.104,.009,C.ink,[Math.PI/2,0,0]);
 rod(g,[.49,.55,1.3],[.74,2.14,1.89],.014,C.ink);rod(g,[.3,.55,1.4],[.18,1.96,2.04],.012,0x788c74);line(g,[[.74,2.14,1.89],[.91,.45,2.18]],0x92aaa0,.7);
 // Stern registration plates and colored port and starboard running lights.
 label(g,['汐風丸','青 凪 丸','しらなみ'][index],0,.3,1.716,.65,.17,{color:'#506e6b',fontSize:65});label(g,['KG 27-041','KG 16-820','KG 33-108'][index],.786,.28,.12,.45,.09,{color:'#65817c',rotation:[0,Math.PI/2,0],fontSize:50});
 sphere(g,.65,1.52,-.32,.037,0xa9c5a7);sphere(g,-.65,1.52,-.32,.037,0xd28b76);
 cyl(g,0,.57,-1.66,.055,.07,.14,C.ink,8);rod(g,[-.14,.63,-1.66],[.14,.63,-1.66],.027,C.ink);
 g.position.set([-1.6,2,5.9][index],.22,[.35,-.2,-.3][index]);g.rotation.y=[-.065,.04,-.055][index];g.userData.base=g.position.clone();g.userData.phase=index*2.4;return g;
}
function mooring(scene,boat,index,side){
 const local=new THREE.Vector3(side*.55,.6,1.51),anchor=new THREE.Vector3(boat.position.x+side*.73,.99,3.1);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(25*3),3));const rope=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xb27f51}));scene.add(rope);
 // Short orange tail tied around a deck cleat.
 curve(scene,[[anchor.x-.11,.97,3.1],[anchor.x,.97,3.17],[anchor.x+.1,.97,3.1],[anchor.x,.97,3.03]],.018,C.rope);
 return {boat,local,anchor,rope,phase:index+side};
}
function smallSkiff(scene){
 const g=new THREE.Group();g.position.set(-3.02,.24,-3.55);g.rotation.y=.08;g.scale.set(.62,.7,.72);scene.add(g);
 hullStrip(g,-.25,.08,.25,.72,0x8eaa99);hullStrip(g,.08,.45,.72,1,0xc5ceae);deck(g,.03,0x9b9f7c,.7);
 const path=[];sections.forEach(([z,w])=>path.push([-w,.45,z]));[...sections].reverse().forEach(([z,w])=>path.push([w,.45,z]));path.push(path[0]);curve(g,path,.04,0xede4bd);
 [-.85,.18,1.02].forEach(z=>box(g,0,.34,z,1.18,.075,.18,0xbba77a));rod(g,[-.62,.43,.78],[.77,.5,-.82],.035,0xa79268);box(g,.73,.49,-.83,.17,.035,.43,0xbba77a).rotation.y=-.7;coil(g,0,.1,1.2,.15);
 curve(scene,[[-3.12,.6,-2.4],[-3.7,.38,-2.12],[-4.04,.95,-1.8]],.02,C.rope);g.userData.base=g.position.clone();g.userData.phase=7;return g;
}
export function createBoats(scene){
 const caustics=[],boats=[0,1,2].map(i=>makeBoat(scene,i,caustics));const ropes=boats.flatMap((b,i)=>[-1,1].map(s=>mooring(scene,b,i,s)));const skiff=smallSkiff(scene);boats.push(skiff);
 // Batch in boat-local space: the complete miniature can still rock and bob.
 // Animated radar and ceiling reflections retain their independent transforms.
 boats.forEach((b,i)=>batchStatic(b,[b.userData.radar,...caustics.slice(i*4,i*4+4).map(c=>c.mesh)].filter(Boolean)));
 const p=new THREE.Vector3();
 function update(t,dt=1/60){
  boats.forEach((b,i)=>{b.position.y=b.userData.base.y+Math.sin(t*.74+b.userData.phase)*.032;b.rotation.z=Math.sin(t*.62+b.userData.phase)*.014;b.rotation.x=Math.sin(t*.57+b.userData.phase)*.009;if(b.userData.radar)b.userData.radar.rotation.y=t*.16+i;});
  ropes.forEach(r=>{
   r.boat.updateMatrixWorld();p.copy(r.local).applyMatrix4(r.boat.matrixWorld);const a=r.rope.geometry.attributes.position;
   for(let i=0;i<25;i++){const f=i/24,sag=Math.sin(f*Math.PI)*(.11+Math.sin(t*.74+r.phase)*.025);a.setXYZ(i,THREE.MathUtils.lerp(p.x,r.anchor.x,f),THREE.MathUtils.lerp(p.y,r.anchor.y,f)-sag,THREE.MathUtils.lerp(p.z,r.anchor.z,f));}a.needsUpdate=true;
  });
  caustics.forEach(c=>{c.mesh.material.opacity=.15+Math.sin(t*.7+c.phase)*.08;c.mesh.rotation.z=c.phase*.7+Math.sin(t*.3+c.phase)*.17;c.mesh.position.x+=Math.sin(t*.8+c.phase)*dt*.009;});
 }
 update(0,0);return {boats,update};
}
