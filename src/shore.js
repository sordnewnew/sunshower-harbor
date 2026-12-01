import * as THREE from 'three';
import {box,cyl,sphere,torus,line,curve,mat,label,mesh,seeded,batchStatic} from './kit.js';

export function createShore(scene){
 const g=new THREE.Group();scene.add(g);const rnd=seeded(942);const flags=[],nets=[];
 const concrete=0xc7d4ce,light=0xdce2d8,dark=0x648e88,iron=0x344f52,rust=0xa77151;
 // The square is a physical miniature, complete with masonry and cutaway water.
 box(g,0,-1.86,0,18.14,.18,18.14,0x9bb5ac,{outline:true});
 box(g,0,-1.72,0,18,.16,18,0x849f92);
 box(g,0,-1.54,0,18,.20,18,0xc6d1b9);
 box(g,0,-.32,6.05,18,2.44,5.9,concrete,{outline:true});
 box(g,-6.5,-.32,-2.95,5,2.44,12.1,concrete,{outline:true});
 // Thin slabs and expansion joints; the edges remain slightly worn and uneven.
 for(let z=3.1;z<9;z+=1.48)for(let x=-9;x<9;x+=2.25){
  box(g,x+1.12,.913,z+.735,2.225,.032,1.45,[0xd7e0d8,0xcfdcd4,0xdce2da,0xd1ddd6][Math.floor(rnd()*4)]);
 }
 for(let z=-9;z<3.1;z+=1.52)for(let x=-9;x<-4;x+=1.67)box(g,x+.83,.912,z+.75,1.65,.03,1.49,[0xd4dfd6,0xcfdad2,0xdbe2d8][Math.floor(rnd()*3)]);
 // Courses of tide-stained quay blocks, right along the inside of the L.
 const tones=[0x94b1a8,0x8aa99f,0xa6bdb2,0xb1c4b9,0x7b9e94];
 for(let row=0;row<5;row++){
  let y=-1.32+row*.43;
  for(let x=-4;x<9;x+=.88){const xx=Math.min(x+.43+(row%2)*.14,8.66);box(g,xx,y,3.077,.84,.405,.07,tones[(row+Math.floor(rnd()*3))%5],{outline:true});}
  for(let z=-9;z<3.0;z+=.92)box(g,-3.977,y,z+.445,.075,.405,.87,tones[(row+Math.floor(rnd()*3))%5],{outline:true});
 }
 box(g,2.5,-.23,3.024,13,.075,.024,0x5f9084);
 box(g,-3.925,-.23,-2.95,.024,.075,12.1,0x5f9084);
 box(g,2.5,.12,3.015,13,.12,.026,0x7faaa0);
 for(let row=0;row<5;row++)for(let x=-9;x<9;x+=1.1)box(g,x+.54,-1.3+row*.43,9.014,1.065,.405,.036,[0xadc1b5,0xbccbbf,0xc6d2c5][Math.floor(rnd()*3)],{outline:true});
 // A crisp safety kerb with individual oblique black stripes.
 function kerb(x,z,length,rot){const k=new THREE.Group();k.position.set(x,1.01,z);k.rotation.y=rot;g.add(k);box(k,0,0,0,length,.18,.25,0xe4bd58,{outline:true});
  for(let a=-length/2+.12;a<length/2-.12;a+=.35){let b=box(k,a,.003,.127,.135,.182,.012,0x465557);b.rotation.z=-.48;let top=box(k,a,.094,0,.135,.009,.25,0x465557);top.rotation.y=.24;}
 }
 kerb(-.1,3.2,7.3,0);kerb(7.7,3.2,2.3,0);kerb(-4.12,-2.3,12,-Math.PI/2);
 // Low boarding platform and stairs with their own wet sheen.
 box(g,4.65,.35,2.65,2.2,.65,1.6,0xafc5bb,{outline:true});
 for(let i=0;i<4;i++)box(g,4.65,.77-i*.16,3.05-i*.36,2.05,.19,.38,0xd3ddd2,{outline:true});
 box(g,4.65,.07,1.77,2.28,.12,.16,0x6b9c8e);
 // Drain grates, hairline cracks, scuffs, rainwater and scattered leaves.
 for(const x of [-7,-3,1,7]){
  box(g,x,.939,4.15,.6,.025,.27,0x748f87,{outline:true});
  for(let i=0;i<7;i++)box(g,x-.25+i*.082,.954,4.15,.022,.007,.22,0x455f5a);
 }
 for(let i=0;i<38;i++){const x=-8.6+rnd()*17.1,z=3.5+rnd()*5.1;
  if(i%3===0)line(g,[[x,.94,z],[x+.2,.94,z+.09],[x+.4,.94,z+.045]],0x92aaa0,.45);
  else {const p=mesh(g,new THREE.CircleGeometry(.13+rnd()*.42,7),new THREE.MeshBasicMaterial({color:0xa1c8bc,transparent:true,opacity:.20,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(x,.94,z);p.scale.set(1,.23+rnd()*.5,1);}
 }
 // Tiny shells and barnacle colonies on the intertidal blocks.
 for(let i=0;i<190;i++){let x=-3.7+rnd()*12.4,y=-.9+rnd()*.85; if(i<120){sphere(g,x,y,3.004,.025+rnd()*.035,[0xe3dfbc,0xb5c6b0,0xece7ce][i%3],[1,.75,.38]);}else sphere(g,-3.925,y,-8.6+rnd()*11.1,.035,0xd3dcc0,[.38,1,.8]);}
 // Seabed cobbles, a discarded tyre and a slack chain visible through the cutaway.
 for(let i=0;i<115;i++){const x=-3.6+rnd()*12.3,z=-8.7+rnd()*11.3;const s=.055+rnd()*.18;sphere(g,x,-1.35+rnd()*.025,z,s,[0x9cae99,0xc5ccb4,0x839e91,0xb4bea5][i%4],[1.4,.5,1]);}
 const tire=torus(g,6.8,-1.3,1.1,.48,.12,0x45635f,[-Math.PI/2,.1,0]);
 for(let i=0;i<28;i++)torus(g,7.0-i*.11,-1.35+.015*Math.sin(i),.6-i*.10,.075,.017,0x587469,[Math.PI/2,i%2*Math.PI/2,0]);
 const anchor=new THREE.Group();anchor.position.set(5.5,-1.28,-1.4);anchor.rotation.set(-Math.PI/2,.2,-.4);g.add(anchor);box(anchor,0,0,0,.07,.8,.07,iron);torus(anchor,0,.47,0,.10,.026,iron);curve(anchor,[[-.34,-.25,0],[-.25,-.46,0],[0,-.51,0],[.25,-.46,0],[.34,-.25,0]],.04,iron);
 // Mooring bollards, orange wet ropes and mooring rings.
 for(const x of [-7.9,-3.2,-.2,2.4,6.6,8.1]){
  cyl(g,x,.973,3.6,.22,.25,.10,iron,12);cyl(g,x,1.18,3.6,.115,.15,.40,iron,12,{outline:true});
  const head=cyl(g,x,1.39,3.6,.13,.13,.45,iron,10);head.rotation.z=Math.PI/2;
  for(let j=0;j<3;j++)torus(g,x,1.06+j*.048,3.6,.165+j*.008,.027,0xae7957,[Math.PI/2,0,0]);
  curve(g,[[x+.15,1.17,3.6],[x+.32,1.03,3.45],[x+.48,.95,3.75],[x+.3,.95,4.1]],.028,0xb47c57);
 }
 for(const z of [-6,-3,0]){torus(g,-3.9,.43,z,.14,.025,rust,[0,Math.PI/2,0]);box(g,-3.975,.43,z,.025,.26,.24,0x839d90);}
 // Rusting ladder descends below the tide line.
 for(const x of [1.05,1.65]){curve(g,[[x,-1.05,2.95],[x,1.13,2.95],[x,1.30,3.15],[x,1.12,3.5]],.037,rust);}
 for(let y=-.9;y<1.0;y+=.25){const s=cyl(g,1.35,y,2.95,.025,.025,.6,rust,8);s.rotation.z=Math.PI/2;}
 // Quay lights with circular shades; their reflective undersides catch the sun.
 const lamps=[[-3.6,4.3],[7.4,5.9],[-4.4,-4.8]];
 for(const [x,z] of lamps){cyl(g,x,1.01,z,.18,.23,.18,0x829e93);cyl(g,x,2.54,z,.044,.065,3.05,0x627e77,10);cyl(g,x,4.12,z,.30,.13,.10,0x597a74,20,{outline:true});torus(g,x,4.10,z,.26,.022,0x314f50,[Math.PI/2,0,0]);sphere(g,x,4.06,z,.13,0xffefd0,[1,.45,1],{emissive:0xffdf9b,emissiveIntensity:.3});cyl(g,x,4.2,z,.07,.30,.13,0xb1c5b4,16);}
 // Stackable fish boxes and ventilated blue crates.
 function fishBox(x,y,z,blue=false){const c=blue?0x6bafbd:0xe8e8d7;box(g,x,y,z,.62,.24,.43,c,{outline:true});box(g,x,y+.125,z,.51,.012,.32,blue?0x508d9a:0xadbfb5);for(const s of [-1,1]){box(g,x+s*.305,y+.02,z,.025,.11,.18,blue?0x387582:0x91a99f);}if(blue)for(let a=0;a<7;a++)box(g,x-.25+a*.08,y,z+.219,.025,.14,.009,0x377382);}
 for(let i=0;i<5;i++)fishBox(-2.55,1.07+i*.24,5.7,i%3===0);
 for(let i=0;i<3;i++)fishBox(-1.8,1.07+i*.24,5.9,true);
 for(let i=0;i<2;i++)fishBox(-2.7,1.07+i*.24,6.32);
 fishBox(-3.4,1.05,5.25);
 // A softly lit vending machine beneath a little rusted rain awning.
 const vending=new THREE.Group();vending.position.set(-4.9,.94,6.25);g.add(vending);
 box(vending,0,.87,0,.87,1.74,.65,0xc1d5ce,{outline:true});box(vending,0,.88,.334,.73,1.52,.018,0xe7e7d4,{outline:true});
 box(vending,-.1,1.10,.352,.49,.83,.021,0x789f97);box(vending,-.1,1.11,.369,.43,.75,.012,0xd9e4cb,{emissive:0xd6edbe,emissiveIntensity:.35});
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){cyl(vending,-.26+col*.105,.86+row*.225,.397,.026,.027,.115,[0xddb378,0x7faaa1,0xc99c80,0xbcd0bc][col],8);sphere(vending,-.26+col*.105,.78+row*.225,.407,.018,0xe7d488,[1,.5,.25]);}
 box(vending,.242,.93,.37,.082,.31,.024,0x567b72);box(vending,.242,1.0,.39,.045,.012,.01,0xd6d8b8);box(vending,-.07,.25,.37,.47,.18,.025,0x45665f);box(vending,-.07,.3,.395,.42,.025,.025,0x9daf9c);
 label(vending,'港の飲みもの',0,1.64,.373,.70,.13,{color:'#638e7d',background:'#e2e7ce'});
 for(const x of [-.53,.53])cyl(vending,x,1.08,-.22,.018,.023,2.16,0x8b9b88,8);
 const awning=box(vending,0,2.15,.04,1.2,.055,1.03,0x8baba0,{outline:true});awning.rotation.x=.09;
 for(let i=0;i<9;i++)box(vending,-.54+i*.135,2.19,.04,.016,.025,.99,0xa6b9a6).rotation.x=.09;
 for(let i=0;i<11;i++)sphere(vending,-.52+rnd()*1.05,2.114,.54,.025+rnd()*.025,0xb48e65,[2,.2,1]);
 // Broken flat patches of reflected sky, light poles and boat-white in puddles.
 for(const [px,pz,s]of [[6.3,6.5,1.0],[2.8,5.15,.65],[-5.1,4.65,.6]]){
  const shape=new THREE.Shape();shape.moveTo(-s*.9,-s*.22);shape.lineTo(-s*.35,-s*.39);shape.lineTo(s*.59,-s*.27);shape.lineTo(s*.96,-s*.04);shape.lineTo(s*.6,s*.27);shape.lineTo(-s*.48,s*.32);shape.closePath();
  const p=mesh(g,new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color:0xb6d5ca,transparent:true,opacity:.36,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(px,.946,pz);
  for(let i=0;i<4;i++)box(g,px+(rnd()-.5)*s,.948,pz+(i-1.5)*s*.09,s*(.17+rnd()*.5),.002,.018,0xe1eddd,{transparent:true,opacity:.60});
  line(g,[[px-.05,.951,pz-s*.2],[px+.015,.951,pz],[px-.04,.951,pz+s*.22]],0x739b8c,.33);
 }
 // A hand winch, chipped boom, buckets and a long handled landing net.
 box(g,7.7,1.05,4.45,.75,.22,.62,0x91aaa0,{outline:true});
 cyl(g,7.7,1.5,4.45,.10,.14,.8,rust);const win=cyl(g,7.7,1.5,4.45,.24,.24,.48,0xb0bdab,16);win.rotation.x=Math.PI/2;
 for(let i=0;i<7;i++)torus(g,7.7,1.5,4.25+i*.06,.19,.022,0x9a7960);
 curve(g,[[7.7,1.65,4.45],[7.7,2.5,4.45],[7.7,3.15,3.7],[7.7,3.15,2.8]],.055,rust);
 line(g,[[7.7,3.15,2.8],[7.7,1.25,2.8]],0x506d67);torus(g,7.7,1.17,2.8,.09,.023,iron,[0,0,.6]);
 line(g,[[7.4,1.55,4.75],[7.1,1.55,4.75],[7.1,1.9,4.75]],rust);
 for(const [x,z] of [[-3.15,6.35],[6.8,4.5]]){cyl(g,x,1.11,z,.18,.13,.36,0xc9d5ca,14,{outline:true});cyl(g,x,1.3,z,.155,.155,.012,0x7eaaa3);curve(g,[[x-.18,1.2,z],[x-.18,1.6,z],[x+.18,1.6,z],[x+.18,1.2,z]],.012,0x57746e);}
 curve(g,[[-3.5,.97,6.1],[-3.6,2.9,5.8]],.018,0x8d8f72);const netring=torus(g,-3.62,2.87,5.8,.26,.019,iron,[0,.1,0]);
 for(let i=-2;i<=2;i++)line(g,[[-3.62+i*.08,3.1,5.81],[-3.62+i*.065,2.64,5.8]],0x829b8c,.6);
 // Two silver instrument hard cases, abandoned together in the sunshower.
 for(let j=0;j<2;j++){const c=new THREE.Group();g.add(c);c.position.set(1.0+j*.72,1.07,6.3+j*.1);c.rotation.y=-.16;
  box(c,0,0,0,.54,.24,1.52,0xb7c4bd,{outline:true});box(c,0,.13,0,.51,.045,1.49,0xd6ded5,{outline:true});
  for(const z of [-.59,.59]){box(c,0,.16,z,.53,.017,.025,0x77958e);box(c,.277,.02,z,.025,.09,.08,0x58746f);}
  for(const x of [-.23,.23])for(const z of [-.7,.7])box(c,x,.07,z,.08,.19,.10,0x778d84);
  curve(c,[[.28,-.01,-.16],[.37,-.01,-.16],[.37,-.01,.16],[.28,-.01,.16]],.018,0x405f5b);
 }
 // Transparent umbrella with eight slender ribs and individual rain beads.
 const umb=new THREE.Group();umb.position.set(3.35,1.0,4.3);umb.rotation.z=.64;umb.rotation.x=.18;g.add(umb);
 curve(umb,[[0,-.03,0],[0,1.15,0],[0,1.38,0]],.018,0x7a9b92);curve(umb,[[0,.02,0],[0,-.2,0],[.11,-.25,0],[.18,-.19,0]],.027,0xb9c3ab);
 const canopyGeo=new THREE.SphereGeometry(.72,32,10,0,Math.PI*2,0,Math.PI*.44);const canopy=mesh(umb,canopyGeo,new THREE.MeshPhysicalMaterial({color:0xd2f1e6,roughness:.15,metalness:.0,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));canopy.position.y=.86;canopy.scale.y=.42;
 for(let j=0;j<8;j++){const a=j*Math.PI/4;const pts=[];for(let k=0;k<10;k++){const th=k/9*Math.PI*.44;pts.push([Math.sin(th)*.72*Math.cos(a),.86+Math.cos(th)*.72*.42,Math.sin(th)*.72*Math.sin(a)]);}curve(umb,pts,.007,0x79988b);sphere(umb,Math.cos(a)*.71,.92,Math.sin(a)*.71,.018,0xe5f9ed);}
 // Netted drying frame, buoy string and faded local warning board.
 for(const x of [-1.2,1.15]){cyl(g,x,1.9,7.92,.025,.03,1.95,0x82988b,8);}line(g,[[-1.2,2.84,7.92],[1.15,2.84,7.92]],iron);
 const net=new THREE.Group();net.position.set(-.03,2.75,7.92);g.add(net);nets.push(net);
 for(let i=0;i<16;i++){const x=-1.1+i*.147;line(net,[[x,0,0],[x*.95,-1.25,.08]],0x76988b,.75);}
 for(let j=0;j<11;j++){let y=-j*.12;line(net,[[-1.1,y,.04],[0,y-.07,.08],[1.1,y,.04]],0x76988b,.75);}
 for(let i=0;i<11;i++)sphere(g,-1.1+i*.22,2.86,7.91,.065,i%3===0?0xd89360:0xe7dfb1,[.72,1,1]);
 for(const x of [5.5,6.6])cyl(g,x,1.55,7.8,.025,.032,1.3,0x7f9586,8);
 box(g,6.05,2.1,7.8,1.35,.65,.07,0x9db4a4,{outline:true});label(g,'汐凪漁港',6.05,2.25,7.845,1.18,.24,{color:'#365d5a',bold:true});label(g,'注意落水',6.05,1.98,7.846,.95,.18,{color:'#936e4e'});
 // Faded numbered buoys and a wooden boat hauled partway onto the slipway.
 for(let i=0;i<3;i++){sphere(g,-7.8+i*.47,1.15,5.8,.21,[0xd6a15c,0xa4bda8,0xd39470][i],[1,1.2,1]);torus(g,-7.8+i*.47,1.39,5.8,.05,.012,iron);label(g,String(17+i),-7.8+i*.47,1.17,6.009,.17,.12,{color:'#566f60'});}
 const slip=box(g,-7.2,.97,7.35,2.5,.12,2.35,0xa8b9a9,{outline:true});slip.rotation.x=-.10;
 const skiff=new THREE.Group();g.add(skiff);skiff.position.set(-7.2,1.1,7.5);skiff.rotation.set(.08,.16,Math.PI);
 const shape=new THREE.Shape();shape.moveTo(-.46,.7);shape.quadraticCurveTo(-.7,-.3,0,-1.1);shape.quadraticCurveTo(.7,-.3,.46,.7);shape.closePath();const hull=mesh(skiff,new THREE.ExtrudeGeometry(shape,{depth:.32,bevelEnabled:true,bevelThickness:.12,bevelSize:.10,bevelSegments:2,steps:1}),0x9b8062,{outline:true});hull.rotation.x=Math.PI/2;
 for(let i=0;i<6;i++)line(skiff,[[-.44+i*.16,-.4,.6],[-.35+i*.125,-.4,-.55]],0x655f4b,.6);
 // Sculptural concrete tetrapods: four conical arms, rather than crossed cubes.
 function tetrapod(x,y,z,s,a){const p=new THREE.Group();g.add(p);p.position.set(x,y,z);p.rotation.set(.17,a,.25);p.scale.setScalar(s);sphere(p,0,0,0,.29,0xc6d3c7);
  for(const d of [[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]]){const v=new THREE.Vector3(...d);const m=cyl(p,0,0,0,.22,.35,.97,0xd5ded3,7,{outline:true});m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);m.position.copy(v.multiplyScalar(.36));}
 }
 for(const a of [[8.25,.35,2.2,.8,.4],[8.4,-.1,.9,.85,1.2],[7.55,-.15,1.65,.78,2],[8.45,.43,3.1,.7,2.7],[7.7,.15,2.45,.72,0]])tetrapod(...a);
 // A striped windsock and pennants, softly deformed by the sea breeze.
 cyl(g,8.1,2.3,7.55,.03,.04,2.8,0x708e82,9);line(g,[[8.1,3.7,7.55],[8.3,3.74,7.55]],iron);
 const sock=new THREE.Group();sock.position.set(8.25,3.65,7.55);g.add(sock);flags.push(sock);
 for(let i=0;i<6;i++){const q=cyl(sock,.1+i*.14,0,0,.16-i*.017,.175-i*.017,.15,i%2?0xeee6cc:0xda8964,12);q.rotation.z=-Math.PI/2;}
 for(const [x,z]of [[-3.9,6.7],[6.9,6.7]]){cyl(g,x,2.12,z,.018,.022,2.4,0x7a9387,8);const f=mesh(g,new THREE.PlaneGeometry(.47,.26,6,2),new THREE.MeshToonMaterial({color:0xd4b972,side:THREE.DoubleSide}));f.position.set(x+.24,3.17,z);flags.push(f);}
 batchStatic(g,[...flags,...nets]);
 return {update(t){for(let i=0;i<flags.length;i++){flags[i].rotation.y=Math.sin(t*.8+i)*.12;flags[i].rotation.z=Math.sin(t*1.4+i)*.035;}for(const n of nets){n.rotation.x=Math.sin(t*.72)*.025;}}};
}
