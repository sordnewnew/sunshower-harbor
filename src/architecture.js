import * as THREE from 'three';
import { box, cyl, sphere, torus, line, curve, mat, label, mesh, seeded, batchStatic } from './kit.js';

// Everything is modeled at miniature scale, including the objects behind the glass.
export function createArchitecture(scene) {
  const root = new THREE.Group(); root.name = 'Minato shore architecture'; scene.add(root);
  const random = seeded(7421);
  const C = { wall:0xe4e5d8, ivory:0xf0eee0, timber:0x82745d, dark:0x365b5c,
    roof:0x769a99, roofLight:0x93b0aa, roofDark:0x557b7d, rust:0xb07c5c,
    blue:0x729eaf, white:0xf5f4e9, glass:0xb8e7db, brass:0xc5a35e };
  const movingLeaves = [], caustics = [];

  function beam(parent, a, b, radius=.025, color=C.dark) {
    const av=new THREE.Vector3(...a), bv=new THREE.Vector3(...b), delta=bv.clone().sub(av);
    const m=cyl(parent,...av.clone().add(bv).multiplyScalar(.5).toArray(),radius,radius,delta.length(),color,8);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()); return m;
  }
  function pane(parent,x,y,z,w,h,d) {
    const m=box(parent,x,y,z,w,h,d,C.glass,{transparent:true,opacity:.11,depthWrite:false});
    m.castShadow=false; return m;
  }
  function roof(parent,w,d,eave,peak,color=C.roof,alongZ=true) {
    const g=new THREE.BufferGeometry();
    // Two pitched sheets, with open gable ends so daylight can enter the model.
    let p;
    if(alongZ) p=[-w/2,eave,-d/2,0,peak,-d/2,0,peak,d/2,-w/2,eave,d/2,
                  0,peak,-d/2,w/2,eave,-d/2,w/2,eave,d/2,0,peak,d/2];
    else p=[-w/2,eave,-d/2,w/2,eave,-d/2,w/2,peak,0,-w/2,peak,0,
            -w/2,peak,0,w/2,peak,0,w/2,eave,d/2,-w/2,eave,d/2];
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]); g.computeVertexNormals();
    mesh(parent,g,color,{side:THREE.DoubleSide,outline:true});
    if(alongZ) {
      const count=32;
      for(let j=0;j<=count;j++) { const z=-d/2+j*d/count;
        line(parent,[[-w/2,eave+.012,z],[0,peak+.012,z],[w/2,eave+.012,z]],j%5===0?C.roofLight:C.roofDark,.40);
      }
      beam(parent,[0,peak+.03,-d/2],[0,peak+.03,d/2],.055,C.roofLight);
      for(const z of [-d/2,d/2]) {
        beam(parent,[-w/2,eave-.025,z],[0,peak-.025,z],.045,C.ivory);
        beam(parent,[0,peak-.025,z],[w/2,eave-.025,z],.045,C.ivory);
      }
    } else {
      for(let j=0;j<=28;j++) {const x=-w/2+j*w/28;
        line(parent,[[x,eave+.01,-d/2],[x,peak+.01,0],[x,eave+.01,d/2]],C.roofDark,.4);
      }
      beam(parent,[-w/2,peak+.035,0],[w/2,peak+.035,0],.06,C.roofLight);
    }
  }
  function crate(parent,x,y,z,color=C.white,fish=false) {
    const g=new THREE.Group(); parent.add(g); g.position.set(x,y,z);
    box(g,0,.025,0,.65,.05,.44,color);
    box(g,0,.145,-.21,.65,.24,.045,color,{outline:true});
    box(g,0,.145,.21,.65,.24,.045,color,{outline:true});
    for(const sx of [-.303,.303]) {
      box(g,sx,.145,0,.045,.24,.44,color);
      box(g,sx,.2,0,.048,.045,.17,0x849e9a);
    }
    for(let j=-2;j<=2;j++) box(g,j*.11,.15,.237,.028,.13,.012,0xd6ded3);
    if(fish) for(let j=0;j<3;j++) {
      sphere(g,-.19+j*.18,.12,j%2*.06-.03,.10,0xb7c8c3,[.43,.4,1.5]);
      const tail=mesh(g,new THREE.ConeGeometry(.065,.11,3),0x8cadaa);tail.rotation.x=Math.PI/2;tail.position.set(-.19+j*.18,.12,.13);
      sphere(g,-.19+j*.18,.146,-.13,.011,0x365e65);
    }
    return g;
  }
  function boot(parent,x,y,z) {
    cyl(parent,x,y+.13,z,.065,.075,.26,0x4e7775,9);
    sphere(parent,x+.035,y+.027,z+.035,.095,0x436965,[1.22,.47,.8]);
    torus(parent,x,y+.261,z,.062,.012,0x375954,[Math.PI/2,0,0]);
  }
  function puddle(parent,x,z,rx,rz,angle=0) {
    const g=new THREE.CircleGeometry(1,10); const m=mesh(parent,g,0xc1d8cf,{transparent:true,opacity:.63,side:THREE.DoubleSide});
    m.rotation.x=-Math.PI/2; m.rotation.z=angle; m.position.set(x,.026,z);m.scale.set(rx,rz,1);m.castShadow=false;
    return m;
  }
  function plant(parent,x,y,z,size=.4) {
    cyl(parent,x,y+.10,z,.13,.1,.20,0xc5b8a0,12);
    cyl(parent,x,y+.197,z,.118,.118,.014,0x6f8171,12);
    for(let i=0;i<9;i++) {
      const a=i*2.399, r=.06+random()*.09;
      const leaf=sphere(parent,x+Math.cos(a)*r,y+.24+random()*.18,z+Math.sin(a)*r,.11, [0x6b9c7d,0x8db394,0xadc4a2][i%3],[.5,1.6,.8]);
      leaf.rotation.z=Math.cos(a)*.7;leaf.rotation.x=Math.sin(a)*.7;
    }
  }

  // Fishing cooperative: an open east-facing roll-up door frames the auction room.
  const warehouse=new THREE.Group();root.add(warehouse);warehouse.position.set(-6.45,.93,-2.1);
  box(warehouse,0,.01,0,3.62,.09,3.62,0xc5ccc0,{outline:true});
  box(warehouse,-1.76,1.14,0,.13,2.28,3.6,C.wall,{outline:true});
  box(warehouse,0,1.14,-1.76,3.6,2.28,.13,C.wall,{outline:true});
  // The south side includes a long high window, a solid lower sill and pale posts.
  box(warehouse,0,.48,1.76,3.6,.96,.13,C.wall,{outline:true});
  box(warehouse,0,2.16,1.76,3.6,.25,.13,C.ivory,{outline:true});
  for(const x of [-1.74,-.58,.58,1.74]) box(warehouse,x,1.52,1.76,.07,1.15,.14,C.roofDark);
  pane(warehouse,0,1.52,1.765,3.38,1.04,.022);
  for(const z of [-1.73,1.73]) box(warehouse,1.76,1.14,z,.13,2.28,.17,C.ivory,{outline:true});
  box(warehouse,1.76,.4,-1.50,.13,.8,.35,C.wall);
  box(warehouse,1.76,.4,1.5,.13,.8,.35,C.wall);
  // Half-raised shutter with individual horizontal ridges.
  box(warehouse,1.78,2.08,0,.16,.43,3.30,0x9faeaa,{outline:true});
  for(let i=0;i<9;i++) line(warehouse,[[1.874,1.89+i*.045,-1.63],[1.874,1.89+i*.045,1.63]],0x6f8989,.7);
  for(const z of [-1.59,1.59]) box(warehouse,1.85,.98,z,.045,1.86,.045,C.rust);
  box(warehouse,1.89,2.30,0,.35,.12,3.50,0xd2d3be,{outline:true});
  for(let j=0;j<21;j++) box(warehouse,2.01,2.365,-1.65+j*.165,.5,.025,.018,C.roofLight);
  label(warehouse,'汐凪漁業協同組合',1.887,2.14,0,2.82,.25,{rotation:[0,Math.PI/2,0],color:'#395f61',background:'#e4e2cd',bold:true});
  label(warehouse,'鮮魚競り場  ·  関係者以外立入禁止',1.873,1.02,1.505,.25,.45,{rotation:[0,Math.PI/2,0],color:'#6d766b',background:'#e0dfc9',fontSize:32});
  roof(warehouse,4.10,4.02,2.33,3.00,C.roof,true);
  // Timber roof trusses remain legible through the doorway.
  for(const z of [-1.5,0,1.5]) {
    beam(warehouse,[-1.65,2.24,z],[1.65,2.24,z],.045,C.timber);
    beam(warehouse,[-1.65,2.24,z],[0,2.84,z],.035,C.timber);
    beam(warehouse,[0,2.84,z],[1.65,2.24,z],.035,C.timber);
  }
  for(const z of [-1.1,.3]) {
    box(warehouse,-.30,2.18,z,.96,.065,.15,C.white,{emissive:0xf7e4a9,emissiveIntensity:.18});
    beam(warehouse,[-.65,2.19,z],[-.65,2.32,z],.008,C.dark);
  }
  // Auction floor: a freezer, a mechanical scale, fish boxes, boots and stray ice.
  for(let i=0;i<3;i++) for(let j=0;j<3;j++) crate(warehouse,-1.1+j*.69,.04+i*.27,-1.16,j===1?0x9fbcc0:C.white,i===2);
  for(let i=0;i<3;i++) crate(warehouse,-1.23,.04+i*.27,.14,C.blue,i===2);
  crate(warehouse,1.02,.04,.93,C.white,true);crate(warehouse,.36,.04,1.08,C.white,true);
  box(warehouse,-.84,.46,.96,1.18,.80,.62,0xd8e1d7,{outline:true});
  box(warehouse,-.84,.88,.96,1.23,.08,.66,C.white,{outline:true});
  box(warehouse,-.84,.72,1.3,.25,.04,.045,C.dark);
  for(const x of [-1.27,-.42]) cyl(warehouse,x,.065,1.12,.045,.045,.09,0x536967,8);
  box(warehouse,.42,.37,-.95,.62,.64,.48,0x809d9a,{outline:true});
  box(warehouse,.42,.72,-.95,.76,.075,.62,0xdbe1d6,{outline:true});
  cyl(warehouse,.42,.87,-1.00,.16,.16,.06,0x436660,16);
  const dial=cyl(warehouse,.42,.87,-.85,.15,.15,.04,0xe5e4cc,20);dial.rotation.x=Math.PI/2;
  const needle=line(warehouse,[[.42,.87,-.825],[.49,.945,-.825]],0xb56f56);
  box(warehouse,.42,.92,-.95,.05,.35,.05,C.dark);
  const tray=box(warehouse,.42,1.11,-.95,.59,.035,.43,0xc2cfc3,{outline:true});
  label(warehouse,'本日の競り\nさば 680    あじ 420\nいか 950    鯛 1,800',-.03,1.46,-1.682,1.65,.79,{background:'#365d57',color:'#e0e1c8',fontSize:76});
  for(const x of [-.97,.98]) box(warehouse,x,1.46,-1.65,.045,.92,.04,0x82795d);
  box(warehouse,.02,1.91,-1.65,1.95,.045,.045,0x82795d);
  box(warehouse,.02,1.01,-1.65,1.95,.045,.045,0x82795d);
  for(let i=0;i<3;i++) { boot(warehouse,-1.56,1.0,.15+i*.27); beam(warehouse,[-1.70,1.35,.15+i*.27],[-1.49,1.35,.15+i*.27],.015,C.rust); }
  cyl(warehouse,1.17,.23,-1.15,.20,.17,.39,0x98b6b2,14);
  torus(warehouse,1.17,.43,-1.15,.205,.018,C.dark,[Math.PI/2,0,0]);
  const mop=beam(warehouse,[1.30,.07,-1.55],[1.52,1.58,-1.46],.023,C.timber);
  box(warehouse,1.30,.07,-1.55,.30,.07,.16,0xd5d6bf);
  for(let i=0;i<14;i++) {
    const ice=box(warehouse,.04+random()*1.5,.055,-.55+random()*1.45,.05+random()*.07,.055,.07,0xe8f5e8,{transparent:true,opacity:.75});
    ice.rotation.y=random()*3;
  }
  puddle(warehouse,.7,.3,.85,.31,.2);puddle(warehouse,-.15,.45,.40,.19,-.7);
  // Pale reflected water ribbons on the interior ceiling.
  for(let i=0;i<4;i++) {
    const ribbon=box(warehouse,.6-i*.35,2.21,.6,.07,.007,1.02,0xc5ebd3,{transparent:true,opacity:.29,depthWrite:false});
    ribbon.rotation.y=.25+i*.23; ribbon.castShadow=false; caustics.push(ribbon);
  }
  // Rain gutter and softly weathered metal hardware.
  for(const sx of [-1.97,1.97]) beam(warehouse,[sx,2.27,-1.98],[sx,2.27,1.98],.045,C.roofDark);
  beam(warehouse,[-1.97,2.27,1.87],[-1.97,.05,1.87],.045,C.roofDark);
  for(let i=0;i<12;i++) {
    const z=-1.62+random()*3.25;
    box(warehouse,1.858,2.02+random()*.25,z,.013,.025+random()*.12,.035+random()*.09,C.rust);
  }

  // Waiting room, with two transparent sides and a small lived-in interior.
  const waiting=new THREE.Group();root.add(waiting);waiting.position.set(-6.25,.94,2.12);
  box(waiting,0,.015,0,3.55,.1,2.40,0xbac9bf,{outline:true});
  box(waiting,-1.71,1.02,0,.13,2.04,2.35,C.ivory,{outline:true});
  box(waiting,0,1.02,-1.14,3.55,2.04,.13,C.ivory,{outline:true});
  for(const z of [-1.15,0,1.15]) box(waiting,1.72,1.02,z,.065,2.04,.065,C.roofDark,{outline:true});
  box(waiting,1.72,.22,0,.07,.44,2.35,0xd4ded1);
  box(waiting,1.72,1.99,0,.08,.15,2.35,C.roofDark);
  for(const z of [-.56,.57]) pane(waiting,1.73,1.14,z,.015,1.47,1.06);
  for(const x of [-1.72,-.64,.66,1.72]) box(waiting,x,1.02,1.16,.065,2.04,.065,C.roofDark,{outline:true});
  box(waiting,0,.22,1.16,3.5,.44,.07,0xd4ded1);
  box(waiting,0,1.99,1.16,3.5,.15,.08,C.roofDark);
  for(const x of [-1.15,0,1.16]) pane(waiting,x,1.15,1.169,1.04,1.47,.012);
  for(const x of [-.58,.60]) box(waiting,x,1.14,1.19,.03,1.42,.035,0x76978c);
  box(waiting,.48,1.12,1.218,.035,.23,.045,C.brass);
  label(waiting,'汐凪港  待合所',0,1.93,1.213,2.54,.24,{background:'#e4e4cf',color:'#4c706d',bold:true});
  roof(waiting,3.94,2.84,2.08,2.54,0x8eabaa,false);
  // A bench built from slats, a side console and a tiny old radio.
  for(let i=0;i<4;i++) box(waiting,-1.13+i*.12,.53,-.10,.092,.06,1.55,0xae9872);
  for(let i=0;i<3;i++) box(waiting,-1.43,.73+i*.12,-.1,.05,.085,1.55,0xb09e79);
  for(const z of [-.70,.47]) for(const x of [-1.35,-.83]) box(waiting,x,.28,z,.065,.5,.07,0x607c73);
  for(const z of [-.69,.48]) box(waiting,-1.44,.63,z,.055,.87,.055,0x607c73);
  label(waiting,'汐凪航路 時刻表\n朝凪島  07:20  10:45\n青浜島  13:10  16:30\n天候により欠航あり',-1.628,1.45,-.05,1.36,.72,{rotation:[0,Math.PI/2,0],background:'#dddcc6',color:'#6a7971',fontSize:79});
  box(waiting,.84,.46,-.77,.96,.85,.42,0x9da88d,{outline:true});
  box(waiting,.84,.91,-.77,1.05,.055,.48,0xd7d6bb);
  box(waiting,.93,1.09,-.77,.43,.30,.23,0x9c785d,{outline:true});
  box(waiting,.93,1.1,-.641,.36,.22,.015,0xd3c29a);
  for(let i=0;i<8;i++) line(waiting,[[.78+i*.028,1.025,-.63],[.78+i*.028,1.17,-.63]],0x8b8067,.8);
  cyl(waiting,1.06,1.10,-.615,.034,.034,.02,0x5f6e5e,12).rotation.x=Math.PI/2;
  line(waiting,[[.93,1.24,-.77],[.87,1.61,-.8]],0x536f66);
  cyl(waiting,.40,1.085,-.76,.09,.105,.29,0xe7e4ce,14);
  cyl(waiting,.4,1.245,-.76,.11,.11,.04,0x789084,12);
  curve(waiting,[[.48,1.19,-.76],[.59,1.21,-.76],[.6,1.05,-.76],[.49,1.00,-.76]],.018,0x789084);
  cyl(waiting,.66,.99,-.67,.055,.046,.10,0xd1e0c9,12);
  torus(waiting,.719,.99,-.67,.033,.008,0xa6b9a6,[0,Math.PI/2,0]);
  plant(waiting,.91,.07,.64);
  // Trailing pothos leaves curl down from the pot, without blocking the window.
  for(let i=0;i<8;i++) sphere(waiting,1.0+Math.sin(i*.9)*.06,.25-i*.023,.73+i*.014,.061,0x83ad80,[.8,1,.45]);
  const clock=new THREE.Group();waiting.add(clock);clock.position.set(-.40,1.62,-1.063);clock.rotation.z=.075;
  const face=cyl(clock,0,0,0,.19,.19,.045,0x7a978a,24);face.rotation.x=Math.PI/2;
  const paper=cyl(clock,0,0,.025,.163,.163,.015,0xe8e6ce,24);paper.rotation.x=Math.PI/2;
  for(let i=0;i<12;i++) {const a=i*Math.PI/6;line(clock,[[Math.sin(a)*.136,Math.cos(a)*.136,.04],[Math.sin(a)*.153,Math.cos(a)*.153,.04]],0x6b7d71);}
  line(clock,[[0,0,.045],[-.09,.035,.045]],0x455f55);line(clock,[[0,0,.046],[.03,.12,.046]],0x455f55);
  // A folded newspaper and a forgotten travel ticket on the bench.
  box(waiting,-1.1,.568,.20,.27,.018,.36,0xdcdcc5).rotation.y=-.14;
  label(waiting,'汐凪新聞',-1.1,.58,.2,.23,.08,{rotation:[-Math.PI/2,0,-.14],fontSize:65,color:'#829080'});
  box(waiting,-.97,.573,-.45,.17,.006,.075,0xe8d7ab).rotation.y=.2;
  puddle(waiting,1.23,.78,.23,.11,.4);
  // Small utility boxes, copper pipe and a faded notice outside.
  box(waiting,-.76,.66,1.23,.56,.43,.12,0xc9d2bc,{outline:true});
  label(waiting,'乗船券\n大人 350 円',-.76,.67,1.303,.47,.29,{color:'#6a7e70',fontSize:90});
  for(const z of [-1.35,1.35]) beam(waiting,[-1.93,2.04,z],[1.93,2.04,z],.042,0x75958c);

  // A low wooded headland. Its custom rings remain inside the square footprint.
  const hill=new THREE.Group();root.add(hill);hill.position.set(-6.68,.87,-6.76);
  const hillGeo=new THREE.BufferGeometry(), hv=[],hi=[],hc=[];
  const rings=5,slices=32;
  for(let r=0;r<=rings;r++) for(let j=0;j<slices;j++) {
    const a=j/slices*Math.PI*2, q=r/rings;
    const radius=q*(1+.045*Math.sin(j*2.1));
    const yy=1.62*Math.pow(Math.max(0,1-q*q),.85)+.04*Math.sin(a*3)*q;
    hv.push(Math.cos(a)*2.21*radius,yy,Math.sin(a)*2.10*radius);
    const cc=new THREE.Color([0x9bbd9b,0xadc5a0,0x84ac91][(j+r)%3]);hc.push(cc.r,cc.g,cc.b);
  }
  for(let r=0;r<rings;r++) for(let j=0;j<slices;j++) {
    const a=r*slices+j,b=r*slices+(j+1)%slices,c=(r+1)*slices+j,d=(r+1)*slices+(j+1)%slices;
    hi.push(a,c,b,b,c,d);
  }
  hillGeo.setAttribute('position',new THREE.Float32BufferAttribute(hv,3));hillGeo.setAttribute('color',new THREE.Float32BufferAttribute(hc,3));hillGeo.setIndex(hi);hillGeo.computeVertexNormals();
  mesh(hill,hillGeo,0xffffff,{vertexColors:true,side:THREE.DoubleSide});
  function groundHeight(x,z) {return .87+1.62*Math.pow(Math.max(0,1-((x+6.68)/2.21)**2-((z+6.76)/2.10)**2),.85);}
  // A small climbing path and retaining stones at the foot.
  for(let i=0;i<13;i++) {
    const x=-5.03-i*.10,z=-5.34-i*.12,y=groundHeight(x,z)+.035;
    const s=box(root,x,y,z,.31,.065,.19,0xcbd1bb,{outline:true});s.rotation.y=.14;
  }
  for(let i=0;i<17;i++) {
    const a=.1+i/16*Math.PI*.9;
    sphere(root,-6.68+Math.cos(a)*2.15,1.0,-6.76+Math.sin(a)*2.03,.22,0xaab6a2,[1.3,.65,.83]);
  }
  function littleHouse(x,z,s,roofColor) {
    const y=groundHeight(x,z)-.04,g=new THREE.Group();root.add(g);g.position.set(x,y,z);g.scale.setScalar(s);
    box(g,0,.43,0,.92,.86,.82,0xe6e3ce,{outline:true});
    box(g,0,.10,0,1.03,.20,.92,0xa5b3a2,{outline:true});
    box(g,0,.39,.425,.25,.57,.025,0x6d8d82,{outline:true});
    box(g,.08,.39,.446,.025,.025,.023,0xd8c18d);
    for(const xx of [-.29,.29]) {
      box(g,xx,.58,.427,.20,.21,.023,0x91b7ad,{outline:true});
      box(g,xx,.58,.442,.018,.22,.01,0x657f75);
      box(g,xx,.58,.442,.21,.018,.01,0x657f75);
    }
    for(const zz of [-.23,.23]) box(g,.472,.57,zz,.025,.25,.24,0xa6c8b7,{outline:true});
    roof(g,1.16,1.07,.9,1.23,roofColor,true);
    // Overlapping tile rows with softly scalloped eaves.
    for(const side of [-1,1]) for(let row=0;row<4;row++) {
      const q=(row+.3)/4;
      for(let j=0;j<9;j++) {
        const tile=cyl(g,side*q*.58,1.23-q*.33+.018,-.48+j*.12,.028,.028,.14,roofColor,6);
        tile.rotation.x=Math.PI/2;
      }
    }
    beam(g,[.43,.85,.3],[.43,.31,.3],.018,0x81998a);
    box(g,-.40,.32,.49,.18,.16,.18,0xb4b69d,{outline:true});
    plant(g,-.34,.10,.66);
    return g;
  }
  littleHouse(-7.43,-7.30,.84,0x668885);
  littleHouse(-5.76,-7.42,.77,0x6b858c);
  littleHouse(-7.54,-5.84,.75,0x879a92);
  function tree(x,z,h=.95) {
    const y=groundHeight(x,z),g=new THREE.Group();root.add(g);g.position.set(x,y,z);
    cyl(g,0,h*.30,0,.045,.07,h*.60,0x8b9072,8);
    for(let k=0;k<3;k++) {
      const a=k*2.4+random();beam(g,[0,h*.25,0],[Math.cos(a)*.18,h*.64,Math.sin(a)*.18],.025,0x8b9072);
    }
    const colors=[0x82ad92,0xa1c0a0,0x6c9a85,0xb1cba5];
    for(let k=0;k<5;k++) {
      const a=k*2.4;
      const leaf=sphere(g,Math.cos(a)*h*.21,h*(.63+(k%2)*.13),Math.sin(a)*h*.21,h*.35,colors[k%4],[1,1.08,.95]);
      movingLeaves.push({leaf,base:leaf.position.x,phase:random()*6});
    }
    return g;
  }
  const trees=[[-8.4,-7.4,1.15],[-8.25,-6.66,.88],[-8.48,-5.92,1.15],[-7.9,-8.27,.91],[-6.8,-8.48,1.05],[-5.58,-8.40,.88],[-4.74,-7.63,.90],[-4.75,-6.75,.95],[-5.23,-5.93,.72],[-6.15,-5.22,.85],[-7.1,-5.0,.78],[-8.0,-4.98,.74]];
  trees.forEach(p=>tree(...p));
  // Low clipped shrubs and a tiny shrine tucked beside the path.
  for(let i=0;i<8;i++) {
    const x=-4.80-random()*.5,z=-5.6-random()*2.6;
    sphere(root,x,groundHeight(x,z)+.13,z,.22,0x96bca0,[1.2,.8,1]);
  }
  const shrine=new THREE.Group();root.add(shrine);shrine.position.set(-5.15,groundHeight(-5.15,-5.6),-5.6);shrine.scale.setScalar(.65);
  box(shrine,0,.32,0,.39,.59,.35,0xa89473,{outline:true});roof(shrine,.64,.57,.64,.85,0x667f77,true);
  label(shrine,'海上安全',0,.40,.185,.22,.31,{background:'#dcd6b8',color:'#6a7765',fontSize:70});

  // Short breakwater and striped harbour light, with blocks, cleats and a rail.
  const pier=new THREE.Group();root.add(pier);pier.position.set(1.85,0,-7.65);
  box(pier,0,.32,0,11.8,.95,.87,0xc4d0c2,{outline:true});
  box(pier,0,.84,0,11.95,.12,.99,0xe4e7da,{outline:true});
  for(let j=0;j<29;j++) {
    const x=-5.7+j*.407;
    line(pier,[[x,-.07,.441],[x,.78,.441]],0x819e91,.5);
    line(pier,[[x+.2,.20,-.44],[x+.2,.78,-.44]],0x819e91,.4);
  }
  line(pier,[[-5.9,.27,.445],[5.9,.27,.445]],0x87a396,.6);
  for(let i=0;i<25;i++) {
    const x=-5.5+random()*11;
    box(pier,x,.11,.449,.04+random()*.12,.17+random()*.15,.009,0x779b85,{transparent:true,opacity:.5});
  }
  for(let i=0;i<6;i++) {
    const x=-5.4+i*1.8;
    cyl(pier,x,.98,0,.055,.07,.18,0x54736b,10);
    box(pier,x,1.04,0,.26,.06,.07,0x54736b);
  }
  // At the shoreward end, a simple handrail protects the narrow passage.
  for(let i=0;i<12;i++) {
    const x=-5.6+i*.8;
    beam(pier,[x,.88,-.37],[x,1.28,-.37],.018,0x819f93);
  }
  beam(pier,[-5.6,1.28,-.37],[3.2,1.28,-.37],.018,0x819f93);
  const lighthouse=new THREE.Group();root.add(lighthouse);lighthouse.position.set(7.02,.91,-7.65);
  cyl(lighthouse,0,.035,0,.56,.58,.14,0xe3e5d5,24,{outline:true});
  cyl(lighthouse,0,.48,0,.31,.42,.82,0xf3f0df,24,{outline:true});
  cyl(lighthouse,0,1.12,0,.28,.32,.48,0xd66f62,24,{outline:true});
  cyl(lighthouse,0,1.65,0,.25,.28,.58,0xf4f0dd,24,{outline:true});
  box(lighthouse,0,.39,.407,.19,.46,.025,0x657e73,{outline:true});
  box(lighthouse,.057,.39,.426,.014,.025,.018,C.brass);
  box(lighthouse,0,1.65,.267,.12,.21,.022,0x8bb4a8,{outline:true});
  cyl(lighthouse,0,2.00,0,.44,.36,.13,0xd77866,24,{outline:true});
  cyl(lighthouse,0,2.29,0,.30,.30,.47,0xd4eee0,16,{transparent:true,opacity:.24,depthWrite:false});
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4;beam(lighthouse,[Math.cos(a)*.30,2.06,Math.sin(a)*.30],[Math.cos(a)*.30,2.53,Math.sin(a)*.30],.017,0x718b7c);
  }
  cyl(lighthouse,0,2.55,0,.40,.36,.1,0xd36f61,24,{outline:true});
  mesh(lighthouse,new THREE.ConeGeometry(.43,.26,24),0xd97762,{outline:true}).position.y=2.73;
  cyl(lighthouse,0,2.91,0,.025,.035,.16,0xb97559,10);
  sphere(lighthouse,0,2.998,0,.047,0xc6a363);
  for(let i=0;i<14;i++) {
    const a=i/14*Math.PI*2, x=Math.cos(a)*.417,z=Math.sin(a)*.417;
    beam(lighthouse,[x,2.04,z],[x,2.35,z],.012,0x6e8879);
  }
  torus(lighthouse,0,2.35,0,.417,.012,0x6e8879,[Math.PI/2,0,0]);
  torus(lighthouse,0,2.17,0,.417,.009,0x6e8879,[Math.PI/2,0,0]);
  for(const x of [-.11,.11]) beam(lighthouse,[x,.12,-.40],[x,2.03,-.33],.018,0x7f8e7b);
  for(let i=0;i<12;i++) beam(lighthouse,[-.11,.22+i*.15,-.40+i*.0055],[.11,.22+i*.15,-.40+i*.0055],.012,0x8c947d);
  // Fresnel lens rings and a single uncommon daytime flash.
  const lensMaterial=new THREE.MeshBasicMaterial({color:0xffe3a1,transparent:true,opacity:.38});
  const lens=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),lensMaterial);lens.position.y=2.29;lens.scale.y=1.35;lighthouse.add(lens);
  for(let i=0;i<6;i++) torus(lighthouse,0,2.18+i*.045,0,.13,.008,0xcab57c,[Math.PI/2,0,0]);
  const lighthouseLight=new THREE.PointLight(0xffe8aa,0,8,1.8);lighthouseLight.position.set(0,2.29,0);lighthouse.add(lighthouseLight);
  label(lighthouse,'汐凪港',0,.82,.356,.36,.11,{color:'#547c73',fontSize:80});
  // A quiet distant arm is intentionally pale enough to recede into sea mist.
  box(root,3.75,.36,-8.66,9.5,.30,.25,0xb4d2c5);
  for(let i=0;i<16;i++) box(root,-.77+i*.58,.56,-8.66,.43,.10,.31,0xc6dbcb);

  // Utility poles and loose overhead wires cross the open pale sky.
  const poles=[[-8.52,-3.94,4.55],[-8.47,3.9,4.34],[-4.50,7.62,4.46]];
  for(const [x,z,h] of poles) {
    cyl(root,x,.92+h/2,z,.052,.082,h,0x829188,10,{outline:true});
    box(root,x,.94+h-.26,z,.87,.065,.08,0x627c74);
    for(const dx of [-.34,0,.34]) {
      cyl(root,x+dx,.94+h-.14,z,.038,.047,.14,0xd8dec8,8);
      torus(root,x+dx,.94+h-.135,z,.044,.01,0x90a894,[Math.PI/2,0,0]);
    }
    box(root,x,.92+h*.45,z+.092,.12,.30,.13,0xabb5a3,{outline:true});
    for(let i=0;i<4;i++) line(root,[[x-.045,.95+i*.9,z+.08],[x+.045,.95+i*.9,z+.08]],0x586f65);
  }
  for(let n=0;n<poles.length-1;n++) {
    const [ax,az,ah]=poles[n], [bx,bz,bh]=poles[n+1];
    for(const dx of [-.34,.34]) {
      const points=[];for(let i=0;i<=28;i++) {const q=i/28;points.push([ax+(bx-ax)*q+dx,.94+ah+(bh-ah)*q-.50*Math.sin(q*Math.PI),az+(bz-az)*q]);}
      line(root,points,0x61776e,.73);
    }
  }

  batchStatic(root,[...movingLeaves.map(i=>i.leaf),...caustics]);

  return {
    root, lighthouseLight,
    update(t) {
      movingLeaves.forEach(({leaf,base,phase})=>{leaf.position.x=base+Math.sin(t*.7+phase)*.008;});
      caustics.forEach((r,i)=>{r.material.opacity=.19+.08*Math.sin(t*.65+i);r.scale.x=1+.27*Math.sin(t*.5+i);r.position.z=.6+Math.sin(t*.4+i)*.12;});
      const time=t%113, flash=time>81&&time<82.9 ? Math.pow(Math.sin((time-81)/1.9*Math.PI),6):0;
      lighthouseLight.intensity=flash*3.4; lensMaterial.opacity=.3+flash*.7;
    }
  };
}
