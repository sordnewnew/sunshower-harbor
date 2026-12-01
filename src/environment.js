import * as THREE from 'three';
import { mat, sphere, mesh, seeded, line } from './kit.js';

// The harbor is an illustration in motion: deliberately broad color cels,
// short silver-gold rain, and only a little movement in every small detail.
export function createEnvironment(scene) {
  const rng = seeded(73461);
  const group = new THREE.Group(); group.name = 'Sunshower, water and harbor wildlife'; scene.add(group);
  const uniforms = { uTime: {value: 0} };
  const water = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorld;
      varying vec2 vUv;
      void main(){
        vec3 p = position;
        p.z += sin(p.x*1.6+uTime*.72)*.018 + sin(p.y*2.2-uTime*.57)*.012;
        vec4 world = modelMatrix * vec4(p,1.);
        vWorld=world.xyz; vUv=uv;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      precision highp float;
      uniform float uTime;
      varying vec3 vWorld;
      varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float band(float x,float lo,float hi){return smoothstep(lo,lo+.08,x)*(1.-smoothstep(hi-.08,hi,x));}
      void main(){
        vec2 p=vWorld.xz;
        float t=uTime;
        vec2 flow=p+vec2(sin(p.y*1.2+t*.36)*.10, sin(p.x*.84-t*.22)*.09);
        float broad=sin(flow.y*1.16 + sin(flow.x*.66)*.85+t*.22);
        vec3 c=mix(vec3(.31,.69,.66),vec3(.48,.78,.73),step(-.05,broad));
        c=mix(c,vec3(.58,.82,.76),step(.82,broad)*.42);
        // Elongated, hard-edged facets loosely follow the boats above them.
        vec2 cell=vec2(floor(flow.x*1.7+sin(flow.y*3.0)*.18),floor(flow.y*7.5));
        float r=hash(cell);
        vec2 f=fract(vec2(flow.x*1.7+sin(flow.y*3.0)*.18,flow.y*7.5));
        float shard=step(.13,f.x)*step(f.x,.87)*step(.18,f.y)*step(f.y,.72);
        float boat=exp(-pow((p.x+1.6)*1.1,2.))*band(p.y,-2.0,2.4)
                 +exp(-pow((p.x-2.)*1.1,2.))*band(p.y,-2.3,2.1)
                 +exp(-pow((p.x-5.9)*1.1,2.))*band(p.y,-2.2,2.0);
        float dark=shard*step(.43,r)*min(boat,.92);
        c=mix(c,vec3(.065,.31,.39),dark*.84);
        c=mix(c,vec3(.91,.97,.92),shard*step(.80,r)*min(boat+.15,.9)*.86);
        // Small clean flat glints, stretched across a crest, never glitter noise.
        float shine=step(.943,r)*step(.20,f.y)*step(f.y,.39)*step(.05,f.x)*step(f.x,.84);
        float flicker=.55+.45*sin(t*.8+cell.x+cell.y*.38);
        c=mix(c,vec3(.99,.99,.83),shine*flicker*.80);
        float thin=1.-smoothstep(.0,.022,abs(sin(flow.y*3.8+sin(flow.x*.72)*.68+t*.42)));
        c=mix(c,vec3(.78,.91,.84),thin*.23);
        float edge=1.-smoothstep(.0,.75,min(min(p.x+4.,9.-p.x),min(p.y+9.,3.1-p.y)));
        c=mix(c,vec3(.42,.74,.67),edge*.16);
        gl_FragColor=vec4(c,.73);
      }`
  });
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(13,12.1,95,88),water);
  surface.rotation.x=-Math.PI/2; surface.position.set(2.5,.22,-2.95); surface.renderOrder=7; group.add(surface);
  surface.name='Posterized sea-glass water';

  const sideMat = new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float uTime; varying vec2 vUv;
      void main(){
        vec3 c=mix(vec3(.22,.57,.55),vec3(.55,.83,.77),vUv.y);
        float caustic=pow(max(0.,sin(vUv.x*65.+sin(vUv.y*12.+uTime*.35)*1.1)),18.);
        float tide=pow(max(0.,sin(vUv.y*52.+sin(vUv.x*13.+uTime*.3)*.32)),30.);
        c=mix(c,vec3(.77,.95,.84),caustic*.16+tide*.14);
        gl_FragColor=vec4(c,.27+.12*(1.-vUv.y));
      }`
  });
  const sideRight=new THREE.Mesh(new THREE.PlaneGeometry(12.1,2.02),sideMat);
  sideRight.rotation.y=Math.PI/2;sideRight.position.set(9,-.79,-2.95);sideRight.renderOrder=4;group.add(sideRight);
  const sideBack=new THREE.Mesh(new THREE.PlaneGeometry(13,2.02),sideMat);
  sideBack.position.set(2.5,-.79,-9);sideBack.renderOrder=4;group.add(sideBack);
  // A crisp glass rim makes the cutaway read as a solid collectible block.
  line(group,[[9,-1.8,3.08],[9,-1.8,-9],[-3.98,-1.8,-9]],0x3b9c94,.45);
  line(group,[[9,.22,3.08],[9,.22,-9],[-3.98,.22,-9]],0x8bc7b9,.50);
  for(let i=0;i<5;i++) {
    const y=-1.65+i*.36;
    line(group,[[9.006,y,2.9],[9.006,y+.025,-1],[9.006,y-.018,-4.1],[9.006,y,-8.9]],0x91d3c3,.12);
  }

  // Blades are geometry, rather than billboards, so the cutaway rewards orbiting.
  const weedMeshes=[];
  const weedColors=[0x3c8580,0x519885,0x74ad8e,0x317a76];
  for(let i=0;i<22;i++){
    const x=-3.5+rng()*11.9,z=-8.7+rng()*10.8;
    const clump=new THREE.Group();clump.position.set(x,-1.68,z);group.add(clump);
    for(let j=0;j<4;j++){
      const h=.32+rng()*.65,w=.045+rng()*.052,bend=(rng()-.5)*.31;
      const positions=[],indices=[];
      for(let k=0;k<=7;k++){
        const s=k/7,center=Math.sin(s*2.2)*bend,half=w*Math.sin((s*.92+.04)*Math.PI);
        positions.push(center-half,s*h,0,center+half,s*h,0);
        if(k<7){const n=k*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
      }
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
      const m=mesh(clump,geo,weedColors[(i+j)%4],{side:THREE.DoubleSide});
      m.rotation.y=rng()*Math.PI;m.position.set((rng()-.5)*.28,0,(rng()-.5)*.28);
      m.userData={phase:rng()*6.28,base:new Float32Array(positions),height:h};weedMeshes.push(m);
    }
  }
  const fish=[];
  const fishMat=mat(0x4a7f80),fishBelly=mat(0xb6cfc2);
  const fishBody=new THREE.SphereGeometry(1,9,6);
  const tailGeo=new THREE.BufferGeometry();tailGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.19,0,0,-.36,.10,0,-.36,-.09,0],3));tailGeo.computeVertexNormals();
  for(let i=0;i<18;i++){
    const school=Math.floor(i/6),g=new THREE.Group();group.add(g);
    const body=new THREE.Mesh(fishBody,i%3===0?fishBelly:fishMat);body.scale.set(.18,.052,.05);g.add(body);
    const tail=new THREE.Mesh(tailGeo,mat(0x508887,{side:THREE.DoubleSide}));g.add(tail);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.009,5,4),mat(0x24474b));eye.position.set(.12,.015,.043);g.add(eye);
    fish.push({g,tail,school,phase:rng()*6.28,speed:.17+rng()*.10,offset:(i%6)*.17});
  }

  // One buffer for all the short rain strokes keeps the sunshower inexpensive.
  const rainCount=620,rainData=[],rainPositions=new Float32Array(rainCount*6),rainColors=new Float32Array(rainCount*6);
  for(let i=0;i<rainCount;i++){
    const x=-9.2+rng()*18.4,z=-9.2+rng()*18.4;
    rainData.push({x,z,phase:rng()*8.3,len:.095+rng()*.16,speed:4.2+rng()*1.8});
    const warm=rng()>.45,c=warm?new THREE.Color(0xfff1c4):new THREE.Color(0xe7f5ee);
    for(let j=0;j<2;j++){rainColors[i*6+j*3]=c.r;rainColors[i*6+j*3+1]=c.g;rainColors[i*6+j*3+2]=c.b;}
  }
  const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3).setUsage(THREE.DynamicDrawUsage));rainGeo.setAttribute('color',new THREE.BufferAttribute(rainColors,3));
  const rainMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.43,depthWrite:false});
  const rain=new THREE.LineSegments(rainGeo,rainMat);rain.renderOrder=12;rain.frustumCulled=false;group.add(rain);

  const ripples=[];
  const ringGeo=new THREE.RingGeometry(.92,1,26);ringGeo.rotateX(-Math.PI/2);
  for(let i=0;i<46;i++){
    const onLand=i>31;
    const x=onLand?(-3.5+rng()*11.7):(-3.65+rng()*12.3);
    const z=onLand?(3.45+rng()*4.65):(-8.7+rng()*11.35);
    const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:onLand?0xe8f1df:0xc9eee0,transparent:true,opacity:.20,depthWrite:false,side:THREE.DoubleSide}));
    m.position.set(x,onLand?.953:.265,z);m.renderOrder=9;group.add(m);
    ripples.push({m,phase:rng(),speed:.21+rng()*.17,onLand});
  }
  // Drops under the quayside fittings and umbrella are sparse and very small.
  const dropGeo=new THREE.SphereGeometry(.018,5,4);
  const dripPositions=[[-3.97,1.4,-1.9],[-3.97,1.25,1.1],[1.4,1.3,2.8],[5.6,1.6,2.5],[7.7,1.5,3.1]];
  const drips=dripPositions.map((p,i)=>{
    const m=new THREE.Mesh(dropGeo,new THREE.MeshBasicMaterial({color:0xf8f6db,transparent:true,opacity:.65}));group.add(m);m.scale.set(.7,1.8,.7);return {m,p,phase:i*.23};
  });

  // A gull's black-tipped, jointed wings are modeled separately for gentle beats.
  function gull(){
    const g=new THREE.Group();
    sphere(g,0,0,0,.09,0xfafbf0,[.75,.7,1.6]);
    sphere(g,0,.045,-.11,.055,0xfafbf0,[.9,.85,1]);
    const beak=new THREE.Mesh(new THREE.ConeGeometry(.018,.08,5),mat(0xd9b466));beak.rotation.x=-Math.PI/2;beak.position.set(0,.035,-.175);g.add(beak);
    const wings=[];
    for(const s of [-1,1]){
      const w=new THREE.Group();g.add(w);
      const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute([s*.035,0,-.035,s*.25,.025,-.035,s*.47,-.018,.12,s*.28,0,.105,s*.035,0,.06],3));pg.setIndex([0,1,4,1,3,4,1,2,3]);pg.computeVertexNormals();
      w.add(new THREE.Mesh(pg,mat(0xf9faf0,{side:THREE.DoubleSide})));
      const tipGeo=new THREE.BufferGeometry();tipGeo.setAttribute('position',new THREE.Float32BufferAttribute([s*.36,.0,.065,s*.47,-.018,.12,s*.28,0,.105],3));tipGeo.computeVertexNormals();w.add(new THREE.Mesh(tipGeo,mat(0x54716f,{side:THREE.DoubleSide})));
      wings.push(w);
    }
    group.add(g);return {g,wings};
  }
  const gulls=[];
  for(let i=0;i<7;i++)gulls.push({...gull(),phase:i*.88,radius:4.8+(i%3)*1.1,height:5.1+(i%4)*.37});
  const perched=[];
  for(const [x,y,z] of [[-3.2,1.48,3.6],[8.1,1.48,3.6]]){
    const b=gull();b.g.position.set(x,y+.09,z);b.g.rotation.y=.5;for(let i=0;i<2;i++)b.wings[i].rotation.z=(i?1:-1)*1.3;b.g.scale.setScalar(.83);perched.push(b);
    for(const dx of [-.025,.025])line(b.g,[[dx,-.04,.02],[dx,-.12,.02],[dx+.018,-.12,-.01]],0xc7a364,.8);
  }

  // Transparent shafts have feathered edges, so daylight feels filtered by cloud.
  const beamMat=new THREE.ShaderMaterial({uniforms:{...uniforms,uOpacity:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float uTime;uniform float uOpacity;varying vec2 vUv;void main(){float edge=pow(sin(vUv.x*3.1415926),4.);float ends=smoothstep(0.,.25,vUv.y)*(1.-smoothstep(.8,1.,vUv.y));float a=edge*ends*.023*(.65+.35*sin(uTime*.17))*uOpacity;gl_FragColor=vec4(1.,.91,.61,a);}`});
  for(const [x,z,w] of [[-4.6,-1.2,.6],[1,-2.2,.8],[4.8,-4.3,1.0]]){
    const b=new THREE.Mesh(new THREE.PlaneGeometry(w,8),beamMat);b.position.set(x,3.5,z);b.rotation.z=-.29;b.rotation.y=.45;b.renderOrder=10;group.add(b);
  }

  // Almost invisible strands of cloud soften the space above the miniature.
  const cloudUniforms={uTime:uniforms.uTime};
  const cloudMat=new THREE.ShaderMaterial({uniforms:cloudUniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float uTime;varying vec2 vUv;void main(){vec2 p=(vUv-.5)*vec2(1.,3.6);float a=exp(-dot(p,p)*8.)*.08;float n=.65+.35*sin(vUv.x*15.+uTime*.025);gl_FragColor=vec4(.96,.985,.94,a*n);}`});
  const clouds=[];
  for(let i=0;i<3;i++){
    const c=new THREE.Mesh(new THREE.PlaneGeometry(8+i,2.0),cloudMat);c.rotation.x=-Math.PI*.48;c.rotation.z=.13;c.position.set(-4+i*4,7.7+i*.3,-6.7+i*.6);group.add(c);clouds.push(c);
  }

  // Low foamy crescents between the concrete tetrapods.
  const foam=[];
  for(let i=0;i<18;i++){
    const a=rng()*Math.PI*2,r=.25+rng()*.8;
    const fg=new THREE.TorusGeometry(.08+rng()*.18,.011,3,15,Math.PI*(.35+rng()*.7));fg.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0xe8f5e7,transparent:true,opacity:.52,depthWrite:false}));
    m.position.set(7.9+Math.cos(a)*r,.265,2.55+Math.sin(a)*r*.45);m.rotation.y=a;group.add(m);foam.push({m,phase:rng()*6.28,baseX:m.position.x,baseZ:m.position.z});
  }

  // A delicate occasional rainbow appears only when a passing shower eases.
  const rainbow=new THREE.Group();group.add(rainbow);rainbow.position.set(2,1.2,-5.1);rainbow.rotation.y=-.25;
  const rainbowMaterials=[];
  const rainbowColors=[0xe8a39d,0xe9c298,0xe8dcb0,0xb5d7b1,0xabcfd1,0xb2bbd6];
  for(let i=0;i<6;i++){
    const r=3.0-i*.038;
    const rg=new THREE.TorusGeometry(r,.021,3,70,Math.PI);
    const rm=new THREE.MeshBasicMaterial({color:rainbowColors[i],transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
    const arc=new THREE.Mesh(rg,rm);rainbow.add(arc);rainbowMaterials.push(rm);
  }

  // Small moving environmental details do not need expensive shadow passes.
  group.traverse(o=>{ if(o.isMesh){o.castShadow=false;o.receiveShadow=false;} });
  let tick=0;
  return {
    water:surface,
    update(t,dt){
      uniforms.uTime.value=t;
      const rare=(t+25)%100;
      const rainbowAlpha=rare>84&&rare<96?Math.sin((rare-84)/12*Math.PI)*.15:0;
      rainbowMaterials.forEach(m=>m.opacity=rainbowAlpha);
      rainMat.opacity=.55-(rainbowAlpha/.15)*.30;
      for(let i=0;i<rainCount;i++){
        const d=rainData[i],min=d.x< -4||d.z>3.1?.95:.28;
        const y=min+((d.phase-t*d.speed)%8.3+8.3)%8.3;
        const drift=(y-min)*.14;
        rainPositions[i*6]=d.x+drift;rainPositions[i*6+1]=y;rainPositions[i*6+2]=d.z;
        rainPositions[i*6+3]=d.x+drift-d.len*.14;rainPositions[i*6+4]=y-d.len;rainPositions[i*6+5]=d.z+d.len*.08;
      }
      rainGeo.attributes.position.needsUpdate=true;
      for(const r of ripples){const age=(t*r.speed+r.phase)%1,s=.025+age*(r.onLand?.29:.41);r.m.scale.set(s,1,s);r.m.material.opacity=Math.sin(age*Math.PI)*(r.onLand?.16:.25);}
      for(const d of drips){const age=(t*.41+d.phase)%1;d.m.visible=age<.45;d.m.position.set(d.p[0]-.03*age,d.p[1]-age*age*6,d.p[2]);}
      for(const f of fish){
        const angle=t*f.speed+f.phase,school=f.school;
        const cx=[-.6,3.0,6.9][school],cz=[-4.8,-6.0,-1.3][school];
        const rx=[1.4,1.45,1.0][school],rz=[.9,.85,.65][school];
        f.g.position.set(cx+Math.cos(angle)*rx,-1.03+Math.sin(angle*1.3)*.22+f.offset*.14,cz+Math.sin(angle)*rz);
        const dx=-Math.sin(angle)*rx,dz=Math.cos(angle)*rz;f.g.rotation.y=-Math.atan2(dz,dx);f.tail.rotation.y=Math.sin(t*7+f.phase)*.25;
      }
      // Vegetation waves slowly; update every other frame to avoid unnecessary work.
      if((tick++&1)===0){for(const w of weedMeshes){
        const p=w.geometry.attributes.position,base=w.userData.base;
        for(let j=0;j<p.count;j++){
          const s=base[j*3+1]/w.userData.height;
          p.setX(j,base[j*3]+Math.sin(t*.8+s*2.3+w.userData.phase)*s*s*.105);
          p.setZ(j,Math.cos(t*.65+s*1.8+w.userData.phase)*s*s*.045);
        }
        p.needsUpdate=true;
      }}
      for(let i=0;i<gulls.length;i++){
        const b=gulls[i],a=t*.075+b.phase;
        const swoop=i===0?Math.pow(Math.max(0,Math.sin(t*.065)),8)*3.85:0;
        b.g.position.set(1.4+Math.cos(a)*b.radius,b.height+Math.sin(a*2.3)*.22-swoop,-1.2+Math.sin(a)*b.radius*.69);
        b.g.rotation.y=Math.atan2(Math.sin(a),-Math.cos(a)*.69);b.g.rotation.z=Math.sin(a)*.12;
        const flap=Math.sin(t*3.4+i*1.17)*(.09+.17*Math.pow(Math.max(0,Math.sin(t*.28+i)),6));
        b.wings[0].rotation.z=flap;b.wings[1].rotation.z=-flap;
      }
      perched.forEach((b,i)=>{b.g.rotation.y=.5+Math.sin(t*.4+i)*.15;});
      clouds.forEach((c,i)=>{c.position.x=-4+i*4+Math.sin(t*.018+i)*.45;});
      foam.forEach(f=>{const q=t*.65+f.phase;f.m.position.x=f.baseX+Math.sin(q)*.06;f.m.position.z=f.baseZ+Math.cos(q)*.035;f.m.position.y=.265+Math.sin(q)*.014;f.m.material.opacity=.23+.2*Math.sin(q*.8);});
    }
  };
}


