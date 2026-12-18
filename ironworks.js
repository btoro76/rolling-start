import {artwork} from "./surfaces.js?v=1";
import {trackside} from "./trackside.js?v=1";
import {buildTour,tour} from "./tour.js?v=4";
import {buildIronStands} from "./iron-stands.js?v=1";
import {ironCoreMaterials,ironWorldMappedBoxes,ironPitCanopies,preloadIronTrackGpu} from "./iron-core.js?v=1";
import {buildIronMill} from "./iron-mill.js?v=1";
import {buildIronYard} from "./iron-yard.js?v=1";
import {buildIronHardhat} from "./iron-hardhat.js?v=1";
import {buildIronCommercial} from "./iron-commercial.js?v=1";
// Ironworks Speedway. The same sampled frames drive the car, the mesh and the map.
const PI=Math.PI, length=.65*1609.344;
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export function oval(T,prototype){
  const {Vec,Group}=T, track=Object.create(prototype);
  Object.assign(track,{ironworks:true,group:new Group(),roadHalfWidth:13.5,wallOffset:15.6,curbWidth:2,
    samples:[],minimapPoints:[],bounds:{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity},
    tide:{value:0},shutter:{value:0},tunnelEntry:-2,tunnelExit:-1,tunnelShade:()=>0,
    updateScenery(){},surfaceLight:()=>[1.04,.96,.87]});
  // Symmetric eased curvature, with the bank starting ahead of turn-in.
  const count=960,step=length/count,half=length/2;
  const arc=s=>Math.min(s%half,half-s%half);
  const bend=s=>smooth((arc(s)-75)/68);
  const bank=s=>(2+30*smooth((arc(s)-43)/115))*PI/180;
  const turn=PI/Array.from({length:count/2},(_,i)=>bend((i+.5)*step)).reduce((a,b)=>a+b);
  let x=0,z=0,heading=0;
  for(let i=0;i<count;i++){
    const s=i*step,b=bank(s),theta=turn*bend(s+step/2);
    track.samples.push({pos:new Vec(x,.5+15.6*Math.sin(b),z),bank:b,curvature:-bend(s)*turn/step});
    x-=step*Math.sin(heading+theta/2);z-=step*Math.cos(heading+theta/2);heading+=theta;
  }
  const rows=track.samples,radius=-rows[count/2].pos.x/2;
  // Match the nominal lap distance including the rise to the banking.
  const actual=rows.reduce((sum,r,i)=>sum+r.pos.distanceTo(rows[(i+1)%count].pos),0);
  for(const r of rows){r.pos.x=(r.pos.x+radius)*length/actual;r.pos.z*=length/actual}
  const vertical=new Vec(0,1,0);let distance=0;
  rows.forEach((r,i)=>{
    const prev=rows[(i+count-1)%count].pos,next=rows[(i+1)%count].pos;
    if(i)distance+=r.pos.distanceTo(prev);
    r.s=distance;r.tangent=next.clone().sub(prev).normalize();
    const right=r.tangent.clone().cross(vertical).normalize(),up=right.clone().cross(r.tangent).normalize();
    r.right=right.multiplyScalar(Math.cos(r.bank)).addScaledVector(up,Math.sin(r.bank)).normalize();
    r.up=r.right.clone().cross(r.tangent).normalize();
    if(i%6===0)track.minimapPoints.push(r.pos);
    const b=track.bounds;
    b.minX=Math.min(b.minX,r.pos.x);b.maxX=Math.max(b.maxX,r.pos.x);
    b.minZ=Math.min(b.minZ,r.pos.z);b.maxZ=Math.max(b.maxZ,r.pos.z);
  });
  track.totalLength=distance+rows.at(-1).pos.distanceTo(rows[0].pos);
  track.checkpointS=track.totalLength/2;
  return track;
}

export function buildIronworks(T,prototype){
  const t=oval(T,prototype),art=artwork(T,'iron');
  const {Vec,Mesh,Geometry,Attribute,Texture,Lit,Basic,Plane,Sphere,Box,Cylinder,Instances,Node,Color}=T;
  const {group}=t,front=t.samples[0].pos.x,half=t.totalLength/2;
  let seed=98442;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  function texture(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const m=new Texture(c);m.colorSpace=T.srgb;m.wrapS=m.wrapT=T.repeat;m.anisotropy=8;return m;
  }
  const core=ironCoreMaterials(T,art);
  function mesh(geo,mat,cast=false){
    const m=new Mesh(geo,mat);m.receiveShadow=!!mat.isMeshLambertMaterial;m.castShadow=cast;group.add(m);return m;
  }
  function tile(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function lettering(g,txt,x,y,size,color,maxWidth){
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='italic 1000 '+size+'px Impact, Arial Black, sans-serif';g.fillText(txt,x,y,maxWidth);
  }
  // Ruled surfaces. Each pair runs from the lower/left edge to the upper/right edge.
  function strip(start,end,segments,pair,repeats,mat,along=false,cast=false){
    const p=[],uv=[],ix=[];
    for(let i=0;i<=segments;i++){
      const s=start+(end-start)*i/segments,r=t.sampleAt(s),points=pair(r,s);
      p.push(...points[0].toArray(),...points[1].toArray());
      const u=repeats*i/segments;
      if(along)uv.push(0,u,1,u);else uv.push(u,0,u,1);
      const j=2*i;if(i)ix.push(j-2,j-1,j,j-1,j+1,j);
    }
    const geo=new Geometry();
    geo.setAttribute('position',new Attribute(p,3));geo.setAttribute('uv',new Attribute(uv,2));
    geo.setIndex(ix);geo.computeVertexNormals();mat.side=T.double;
    return mesh(geo,mat,cast);
  }
  const at=(r,x,y=0)=>r.pos.clone().addScaledVector(r.right,x).addScaledVector(r.up,y);
  const outer=(r,offset,y)=>{
    const a=at(r,t.wallOffset);a.y+=y;
    return a.addScaledVector(new Vec(r.right.x,0,r.right.z).normalize(),offset);
  };
  const all=(pair,n,mat,along=false)=>strip(0,t.totalLength,960,pair,n,mat,along);
  // A continuous original atmospheric panorama, with a low amber sun and
  // layered thin vapor instead of repetitive opaque ellipse clouds.
  const sky=core.sky;
  const dome=mesh(new Sphere(1280,64,24,0,PI*2,0,PI*.52),new Basic({map:sky,side:T.back,fog:false,depthWrite:false}));
  dome.position.y=-22;dome.renderOrder=-2;dome.name='Ironworks sunset panorama';
  core.slag.repeat.set(2100/13,2100/13);
  const ground=mesh(new Plane(2100,2100),new Lit({color:0xe9ddd0,map:core.slag}));ground.rotation.x=-PI/2;ground.position.y=-.18;ground.name='Compacted industrial slag and gravel';
  // Stained pale concrete, longitudinal slab seams, rubbered grooves and paint.
  const road=art.pavement();
  const pavement=new Lit({map:road});
  t.motionSurface(pavement,t.totalLength/31);
  all(r=>[at(r,-15.6),at(r,15.6)],31,pavement,true);
  const wall=texture(2048,96,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#b7b3ae');grad.addColorStop(.14,'#f1e7cf');grad.addColorStop(.75,'#d4c8b5');grad.addColorStop(1,'#746c65');
    tile(g,0,0,w,h,grad);
    for(let x=0;x<w;x+=256)if(x<512||x>=1536){
      tile(g,x,7,128,h-15,'#ac3324');tile(g,x,7,128,4,'#da7351');tile(g,x,h-12,128,4,'#702922');
    }
    tile(g,512,9,1024,72,'#23394e');
    tile(g,512,9,1024,4,'#59768b');tile(g,512,78,1024,4,'#101c2b');
    lettering(g,'IRONWORKS',1024,48,76,'#ffcf50',886);
    for(let x=0;x<w;x+=128){tile(g,x,0,2,h,'#45343076');tile(g,x+2,0,1,h,'#fff4d54a');tile(g,x+4,12,4,4,'#584e46');}
    tile(g,0,0,w,4,'#fff5d9');tile(g,0,h-8,w,3,'#dd9b38');tile(g,0,h-5,w,5,'#3d302c55');
    for(let j=0;j<380;j++)tile(g,rand()*w,65+rand()*26,rand()*55,rand()*2,'#342b2652');
  });
  for(const side of [1,-1]){
    const edge=15.6*side;
    const paint=side<0?wall:wall.clone();
    if(side>0)paint.repeat.x=-1;
    all(r=>[at(r,edge),at(r,edge,1.48)],32,new Lit({map:paint}));
    all(r=>[at(r,edge,1.48),at(r,edge+.35*side,1.48)],1,new Lit({color:0xe6ddd0}));
    all(r=>{const a=at(r,edge,0),b=a.clone();b.y=-.25;return [b,a]},1,new Lit({color:0x735b4c}));
  }
  t.buildStartLine();
  const fence=texture(512,256,(g,w,h)=>{
    g.strokeStyle='#283443ad';g.lineWidth=1.6;
    for(let x=-256;x<768;x+=21){g.beginPath();g.moveTo(x,0);g.lineTo(x+h,h);g.moveTo(x,h);g.lineTo(x+h,0);g.stroke()}
    tile(g,0,0,10,h,'#354252');tile(g,9,0,3,h,'#acaaa3');for(const y of [0,80,165,252])tile(g,0,y,w,4,'#454751');
  });
  all(r=>[at(r,15.6,1.48),outer(r,-1,5.1)],170,new Basic({map:fence,transparent:true,depthWrite:false,forceSinglePass:true}));
  // Batch hundreds of beams, pipes, garages, lights and stacks by shape.
  const batches=new Map(),dummy=new Node(),unitY=new Vec(0,1,0);
  function add(kind,color){
    dummy.updateMatrix();
    if(!batches.has(kind))batches.set(kind,[]);
    batches.get(kind).push([dummy.matrix.clone(),new Color(color)]);
  }
  function block(x,y,z,w,h,depth,c,ang=0,kind='box'){
    dummy.position.set(x,y,z);dummy.rotation.set(0,ang,0);dummy.scale.set(w,h,depth);add(kind,c);
  }
  function pipe(x,y,z,r,h,c){block(x,y,z,r,h,r,c,0,'round')}
  function beam(a,b,w,c,kind='box'){
    const axis=b.clone().sub(a);
    dummy.position.copy(a).lerp(b,.5);dummy.scale.set(w,axis.length(),w);
    dummy.quaternion.setFromUnitVectors(unitY,axis.normalize());add(kind,c);
  }
  const steel=0x39424b,rust=0xb14726,cream=0xf6d398,oxide=0x7c3023,amber=0xffb64e;
  // Preserve the original deterministic random sequence downstream, without
  // retaining the removed sloped rectangle crowd texture.
  for(let y=0;y<512;y+=16)for(let x=0;x<1024;x+=10)if(x%256>=17){rand();rand();rand();rand();}
  const api={outer,strip,texture,mesh,beam,block,pipe,steel,rust,cream,oxide,amber,front,half,art,core};
  buildIronStands(T,t,api);
  for(let i=0;i<20;i++){
    const r=t.sampleAt((i+.4)*t.totalLength/20),p=outer(r,35,30);
    beam(outer(r,35,-.6),p,.52,steel);
    const yaw=Math.atan2(-r.right.z,r.right.x);
    block(p.x,p.y,p.z,.75,2.2,7,steel,yaw);
    for(let k=-3;k<=3;k++)for(const y of [-.49,.49]){
      const lamp=outer(r,34.5,30+y).addScaledVector(r.tangent,k*.97);
      block(lamp.x,lamp.y,lamp.z,.3,.72,.72,0xffefb5,yaw,'light');
    }
  }
  // The cut ends of the covered stands look out over the mill.
  for(const s of [half-110,half+110]){
    const r=t.sampleAt(s),side=outer(r,31,0);
    beam(new Vec(side.x,0,side.z),outer(r,31,23),.8,steel);
    beam(outer(r,5,2),outer(r,32,19),.9,oxide);
    beam(outer(r,31,19),outer(r,22,22.8),.65,steel);
  }
  // Paved paddock and coloured pit canopies along the front stretch.
  block(0,-.15,0,front*1.62,.34,214,0xb1aaa0,0,'paving');
  const canopyRows=[];
  for(let j=-9;j<=9;j++){
    const z=j*9.1,paint=pick([0xbd2a26,0xf09818,0x265ba1,0xe9d395,0x962822,0x207777]);
    canopyRows.push({z,paint});
    block(front-29,1.6,z,5,3.2,7.9,steel);
    block(front-26.4,1.65,z,.3,2.55,7.2,0x6d747b,0,'door');
    block(front-26,3.42,z,7,.45,8.7,paint);
    block(front-22.65,3.05,z,.24,.55,8.55,paint);
    for(const side of [-1,1])block(front-22.8,1.5,z+side*4,.1,3,.1,0xefe4cc);
    block(front-21,.09,z-4.4,8,.07,.16,0xf0dda5);
    block(front-40,2,z,4,4,8,0xe5d3bb);
    block(front-37.9,1.5,z,.15,1.1,8,paint);
    // Recessed service doors, steel threshold and a workshop window band.
    block(front-37.87,2.61,z,.16,.85,5.7,0x354b5f,0,'door');
    for(const dz of [-2.88,0,2.88])block(front-37.74,2.61,z+dz,.12,.94,.16,steel);
    block(front-37.75,3.13,z,.18,.12,6.2,cream);
    block(front-26.12,.36,z,.36,.23,7.45,oxide);
    beam(new Vec(front-30,3.62,z-4.25),new Vec(front-26.225,4.86,z-4.25),.12,steel);
    beam(new Vec(front-26.225,4.86,z-4.25),new Vec(front-22.45,3.62,z-4.25),.12,steel);
  }
  ironPitCanopies(T,group,front,canopyRows,core.fabric);
  // Parked service rigs and tyre racks give the pit lane a working scale.
  for(let i=-4;i<=4;i++){
    const z=i*18,paint=pick([0xd94323,0x156da5,0x354151,0xe49b28]);
    block(front-42.5,1.6,z+5,3.9,2.7,3.9,paint);
    block(front-41.2,2.3,z+5.3,1.7,.72,2.3,0x223949);
    for(const dz of [-2.5,2.5,5.8]){
      block(front-38.05,.63,z+dz,.6,1.12,1.1,0x27262a);
      block(front-37.69,.62,z+dz,.2,.54,.55,0x9b968b);
    }
    for(const dz of [-4,4]){
      block(front-23,.66,z+dz,1.1,1.3,1.75,paint);
      for(let j=0;j<3;j++)pipe(front-21.6,.22+.39*j,z+dz,.5,.35,0x242227);
    }
  }
  for(const side of [-1,1]){
    block(0,-.06,side*137,126,.18,59,0xafa69a,0,'paving');
    for(let i=-4;i<=4;i++){
      const x=i*13.4,z=side*(128+(i%2)*3);
      const paint=pick([0xab3927,0x296d89,0xb56f24,0x595452,0x983929]);
      block(x,1.24,z,10.6,2.48,3.6,paint);
      for(let k=-5;k<5;k++)block(x+k,1.25,z-1.84,.14,2.47,.18,oxide);
      block(x,2.53,z,10.6,.14,3.7,0x9d8b79);
      for(const dx of [-5,5])block(x+dx,1.25,z, .15,2.5,3.75,steel);
    }
    for(let i=-3;i<=3;i++){
      const x=i*15,z=side*151;
      block(x,.08,z,13,.04,.2,cream);
      for(let k=0;k<3;k++){
        const paint=pick([0x445b76,0xf0ddca,0xda5420,0x3a444d,0x8b2623]);
        block(x-4+4*k,.68,z+3.8,2.1,1.2,4.9,paint);
        block(x-4+4*k,1.5,z+3.5,1.85,.65,2.8,0x31475b);
        block(x-4+4*k,1.86,z+3.5,1.9,.16,2.9,paint);
      }
    }
    for(let k=-1;k<=1;k++){
      const x=k*30,z=side*112;
      pipe(x,5,z,.14,10,steel);
      block(x,10,z,2.4,.25,.8,cream);
    }
  }
  function factory(x,z,w,h,d,color){
    block(x,h/2,z,w,h,d,color,0,'brick');
    for(const side of [-1,1]){
      block(x,h*.36,z+side*(d*.5+.3),w,.39,.42,steel);
      block(x,h*.735,z+side*(d*.5+.3),w,.39,.42,cream);
      for(let k=-w/2+3;k<w/2-1;k+=5){
        block(x+k,h*.59,z+side*(d*.5+.34),.16,h*.31,.16,steel);
        block(x+k,h*.59,z+side*(d*.5+.36),3,.15,.22,steel);
      }
    }
    block(x,h+.3,z,w+1.4,.7,d+1.4,steel);
    block(x,h*.88,z,w+.5,.45,d+.5,0xf2bb80);
    for(const side of [-1,1]){
      for(let k=-d/2+3;k<d/2-1;k+=5){
        block(x+side*(w/2+.05),h*.62,z+k,.25,h*.28,3.3,pick([0x27303b,0x45404a,0x315064,0xe0974c]));
        block(x+side*(w/2+.2),h*.5,z+k-2.5,.4,h,.45,oxide);
      }
      for(let k=-w/2+3;k<w/2-1;k+=5)block(x+k,h*.58,z+side*(d/2+.1),3,h*.31,.3,0x354552);
    }
    // Recognizable brickworks elevations rather than featureless boxes:
    // thick masonry returns, sills, steel-framed multi-light workshop glazing
    // and lower machinery bays with actual roll-up door surfaces.
    // All details hug existing walls and keep their original footprint.
    for(const side of [-1,1]){
      const xx=x+side*(w*.5+.14);
      for(let k=-d/2+3;k<d/2-1;k+=5){
        const zz=z+k,wh=h*.28,yy=h*.62;
        block(xx+side*.13,yy-wh*.5-.15,zz,.44,.25,3.68,0xb8a18a);
        block(xx+side*.16,yy+wh*.5+.14,zz,.48,.25,3.72,0x78482f);
        for(const dz of [-1.6,0,1.6])block(xx+side*.20,yy,zz+dz,.19,wh+.18,.11,0x202e36);
        block(xx+side*.21,yy+.08,zz,.16,.105,3.35,0xa0aeb1);
        block(xx+side*.22,yy-wh*.22,zz,.14,.075,3.15,0x738b97);
      }
      for(let k=-d/2+7;k<d/2-5;k+=15){
        const zz=z+k,doorH=Math.min(4.2,h*.39);
        block(xx+side*.15,doorH*.5,zz,.26,doorH,4.6,0x495965,0,'door');
        for(const dz of [-2.5,2.5])block(xx+side*.3,doorH*.5,zz+dz,.47,doorH+.32,.25,steel);
        block(xx+side*.32,doorH+.13,zz,.57,.29,5.2,0xd4a857);
        block(xx+side*.33,doorH+.39,zz,.30,.14,3.5,0x524439);
      }
      for(let k=-w/2+3;k<w/2-1;k+=5){
        const zz=z+side*(d*.5+.30),yy=h*.58,wh=h*.31;
        block(x+k,yy-wh*.5-.14,zz,3.5,.23,.52,0xb4a498);
        for(const dx of [-1.50,0,1.50])block(x+k+dx,yy,zz+side*.11,.12,wh+.17,.16,steel);
        block(x+k,yy+.04,zz+side*.14,3.09,.11,.14,0xa2a9a4);
      }
    }
    for(let k=-d/2+5;k<d/2;k+=12)block(x,h+1,z+k,w*.64,1.6,4,0x61585a);
    // Roof vents and louvers sit on real raised curbs. Alternating shaded
    // screens, flashed roof seams and exhaust housings give an occupied
    // workshop silhouette instead of identical flat rectilinear roof slabs.
    for(let k=-d/2+5;k<d/2;k+=12){
      const zz=z+k;
      block(x,h+1.84,zz,w*.68,.26,4.35,0x414a53);
      for(const side of [-1,1])for(let q=0;q<5;q++){
        block(x,h+.58+q*.235,zz+side*2.015,w*.57,.12,.16,q%2?0x829297:0x333c43);
      }
      for(const side of [-1,1])block(x+side*w*.326,h+1.06,zz,.17,1.45,4.35,0x384a53);
    }
  }
  factory(22,-24,22,9,64,0xad5235);factory(16,52,24,7,41,0x9a4629);
  factory(-27,-58,22,13,31,0x9b4326);factory(-37,52,22,9,34,0x9b4326);
  // A steel mill parallel to the backstretch. Leave the corners open for racing.
  const mill=-front-86;
  for(let i=-3;i<=3;i++){
    const z=i*52;
    factory(mill-23-rand()*27,z,48,16+rand()*16,49,pick([0x934331,0xbf6242,0x9d492e,0x60484a]));
    for(let k=0;k<2;k++){
      const x=mill+rand()*15;
      pipe(x,11,z+19*k,7,22,0x968a81);
      for(const y of [3,13,21])pipe(x,y,z+19*k,7.2,.58,steel);
    }
  }
  const plumes=[];
  const smoke=texture(128,128,(g,w,h)=>{
    const fill=g.createRadialGradient(64,64,0,64,64,64);
    fill.addColorStop(0,'#eee0cfcc');fill.addColorStop(.48,'#dcbaa765');fill.addColorStop(1,'#b2a6a100');tile(g,0,0,w,h,fill);
  });
  const smokeMat=new Basic({map:smoke,transparent:true,depthWrite:false,side:T.double,forceSinglePass:true});
  const smokeBatch=new Instances(new Plane(1,1),smokeMat,56);
  smokeBatch.name='Steam plumes';group.add(smokeBatch);
  for(const [x,z,H] of [[mill-18,-118,90],[mill-22,-97,79],[mill-55,60,108],[mill-49,94,92],[mill-39,127,82],[mill,-8,73],[-75,269,83],[-83,-273,91]]){
    pipe(x,H/2,z,4.6,H,0x994330);
    for(let y=H-35;y<H-2;y+=12)pipe(x,y,z,4.68,5,0xecc195);
    for(let y=14;y<H;y+=14)pipe(x,y,z,5,.8,steel);
    pipe(x,H,z,5.05,1.25,0x352f37);
    for(let j=0;j<6;j++)block(x+4.8*Math.cos(j*PI/3),H+1,z+4.8*Math.sin(j*PI/3),.6,.85,.6,0xff4517,0,'light');
    for(let k=0;k<7;k++){
      const m=new Node();
      m.rotation.y=PI*.38;m.position.set(x-2*k,H+3+k*3.7,z+2*k+k*k*.92);
      const size=15+5*k;m.scale.set(size*1.5,size,1);plumes.push([m,m.position.z]);
    }
  }
  let time=0;
  t.updateScenery=(dt=0)=>{
    time+=dt;
    plumes.forEach(([m,z],i)=>{
      m.position.z=z+1.2*Math.sin(time*.33+z*.09);
      m.updateMatrix();smokeBatch.setMatrixAt(i,m.matrix);
    });
    smokeBatch.instanceMatrix.needsUpdate=true;
  };
  t.updateScenery();
  for(const z of [-78,32,112]){
    const x=mill+33;
    pipe(x,24,z,8,48,0x82372a);
    pipe(x,52,z,4,14,steel);
    for(let y=4;y<49;y+=8){
      pipe(x,y,z,8.3,1,0x522f2c);
      for(const side of [-1,1]){
        block(x+side*10,y,z,.7,.8,22,rust);
        block(x,y,z+side*10,22,.8,.7,rust);
        beam(new Vec(x+side*10,y,z-10),new Vec(x+side*10,y+8,z+10),.4,steel);
        beam(new Vec(x-10,y,z+side*10),new Vec(x+10,y+8,z+side*10),.4,steel);
      }
    }
    for(const side of [-1,1])for(const k of [-1,1])block(x+side*10,26,z+k*10,1,52,1,steel);
    block(x+8,6,z,.55,8,11,0x321d1c);block(x+8.5,5,z,.35,5,8,0xff6b13,0,'light');
    block(x+8.8,4,z,.25,3,5.5,0xffce46,0,'light');
    beam(new Vec(x,57,z),new Vec(x-19,54,z+9),2.7,0xb25231,'round');
    pipe(x-19,27,z+9,2.7,54,0xb25231);
  }
  // Service piping beside the railway, coal hoppers and raised ore conveyor.
  for(let k=0;k<3;k++)beam(new Vec(-front-39,8+2*k,-143),new Vec(-front-39,8+2*k,148),.83,k===1?steel:rust,'round');
  for(let z=-135;z<=135;z+=15){
    block(-front-39,6,z,.8,12,.8,steel);
    block(-front-27,2.7,z,4.2,3.6,13.7,pick([0x493b3e,0x633a2b,0x38373b]));
    for(let k=-6;k<7;k+=3)block(-front-24.8,2.7,z+k,.13,3.8,.17,0x27262c);
    for(const k of [-5,5])block(-front-27,.6,z+k,4,1.2,2,steel);
  }
  const bridgeZ=-24,start=-front-58,end=-front+50;
  for(const x of [start,-front-21,-front+22,end]){
    for(const side of [-1,1])block(x,9,bridgeZ+side*3,.8,18,.8,oxide);
    for(let y=0;y<17;y+=6){
      beam(new Vec(x,y,bridgeZ-3),new Vec(x,y+6,bridgeZ+3),.34,steel);
      beam(new Vec(x,y,bridgeZ+3),new Vec(x,y+6,bridgeZ-3),.34,steel);
    }
  }
  factory(end+3,bridgeZ,15,22,16,0xa7492a);
  block((start+end)/2,17,bridgeZ,end-start,3.6,5.9,0x9c4026);
  block((start+end)/2,19,bridgeZ,end-start,.48,7,steel);
  for(const side of [-1,1]){
    const z=bridgeZ+side*3.1;
    for(const y of [14.4,18.8])block((start+end)/2,y,z,end-start,.4,.5,oxide);
    for(let i=0;i<18;i++){
      const x=start+i*6;
      block(x,16.7,z,.3,4.6,.5,rust);
      beam(new Vec(x,14.5,z),new Vec(x+6,18.8,z),.29,0xe27441);
      beam(new Vec(x+6,14.5,z),new Vec(x,18.8,z),.24,0x622b20);
    }
  }
  const sign=texture(1536,176,(g,w,h)=>{
    tile(g,0,0,w,h,'#852d1d');tile(g,4,4,w-8,h-8,'#f4da9b');tile(g,9,9,w-18,h-18,'#922b1b');
    lettering(g,'IRONWORKS  SPEEDWAY',w/2,h/2,119,'#fff2ce',w-310);
    for(const x of [26,w-146])for(let j=0;j<5;j++)for(let k=0;k<6;k++)tile(g,x+24*j,16+24*k,24,24,(j+k)%2?'#201f24':'#fff0c9');
  });
  const banner=mesh(new Plane(35,4),new Basic({map:sign}));banner.position.set(-front,16.6,bridgeZ-3.55);banner.rotation.y=PI;
  // A small flag stand over the start line. Keep sightlines clear below it.
  block(front+19,4,0,1.2,8,1.2,steel);
  block(front+16.5,7.5,0,6,.65,4,steel);block(front+16,8.5,0,5,1.6,3.7,rust);
  block(front+16,10.7,0,5.7,.38,4.3,steel);
  for(const side of [-1,1])block(front+14,9.8,side*1.6,.17,2,.17,steel);
  // Integrated industrial scenes, all in the Ironworks-only group. The
  // helpers add to the legacy batches before their single flush.
  buildIronYard(T,t,api);
  buildIronHardhat(T,t,api);
  buildIronCommercial(T,t,api);
  buildIronMill(T,t,api);
  for(const [kind,list] of batches){
    if(kind==='brick'||kind==='paving'){
      group.add(ironWorldMappedBoxes(T,list,kind==='brick'?core.brick:core.slab,kind==='brick'?2.4:4,kind==='brick'?'Original factories: physically scaled weathered masonry':'Textured concrete service slabs'));
      continue;
    }
    const geometry=kind==='round'?new Cylinder(1,1,1,12):new Box(1,1,1);
    const map=kind==='door'?core.door:core.steel;
    const batch=new Instances(geometry,kind==='light'?new Basic():new Lit({map}),list.length);
    list.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color)});
    batch.castShadow=batch.receiveShadow=kind!=='light';group.add(batch);
  }
  trackside(T,t,'iron',art);
  return t;
}

// Lazy creation keeps the additional meshes and textures out of ordinary races.
// Golden's large authored winery and spectator maps formerly first uploaded
// when those meshes entered the Chase Cam at ~981m and ~1911m. Keep the
// actual texture, material and geometry identical: initialize the final image
// and the affected programs while selecting/loading this circuit, not at
// their first in-race draw. Canvas maps are already ready; authored maps must
// wait for their genuine source image, never the diagnostic placeholder.
function preloadGoldenTrackGpu(game,track){
  const renderer=game.renderer,camera=game.camera,scene=game.scene;
  if(!renderer?.initTexture||!renderer?.compile||!camera||!scene)return;
  const started=performance.now(),records={selectionPhase:game.phase,textureJobs:[],programJobs:[],pending:0};
  track.goldenGpuPrewarm=records;
  const maps=new Set(),programMeshes=[],programMaterials=new Set();
  const relevant=map=>map?.name?.startsWith('Golden sponsor: ')||map?.name?.startsWith('Golden winery authored:')||
    map?.name==='Golden finish: original seated spectator atlas'||
    ['golden-finish-weathered-concrete','golden-finish-enamel-seat','golden-finish-worn-apron-gravel','golden-header-GOLDEN STATE','golden-mesh'].includes(map?.name);
  track.group.traverse(obj=>{
    if(!obj.isMesh)return;
    for(const mat of Array.isArray(obj.material)?obj.material:[obj.material]){
      if(!mat||!relevant(mat.map))continue;
      maps.add(mat.map);
      // Actual material/program configuration against the active scene lights,
      // no proxy materials, camera movement, extra draw or scene reparenting.
      if(!programMaterials.has(mat)){programMaterials.add(mat);programMeshes.push(obj);}
    }
  });
  const active=()=>game.track===track;
  const upload=map=>{
    if(!active())return; // selected circuit changed while its Image decoded
    const then=performance.now(),image=map.image;
    try{
      renderer.initTexture(map);
      records.textureJobs.push({name:map.name,asset:map.userData?.asset||null,
        image:[image?.width,image?.height],authored:map.userData?.authored??null,
        version:map.version,phase:game.phase,ms:performance.now()-then,
        sinceSelectionMs:then-started,resident:!!renderer.properties.get(map).__webglTexture});
    }catch(error){records.textureJobs.push({name:map.name,error:String(error)});console.warn('Golden texture preload failed',map.name,error);}
  };
  for(const map of maps){
    const waitsForArt=map.name.startsWith('Golden sponsor: ')||map.name.startsWith('Golden winery authored:')||map.name==='Golden finish: original seated spectator atlas';
    if(waitsForArt&&!map.userData?.authored){
      records.pending++;
      const ready=()=>{
        map.removeEventListener('golden-art-ready',ready);
        records.pending--;
        upload(map);
      };
      map.addEventListener('golden-art-ready',ready);
    }else upload(map);
  }
  for(const obj of programMeshes){
    if(!active())break;
    const then=performance.now(),before=renderer.info.programs?.length;
    try{
      // Three's scoped compile(object,camera,targetScene) uses the real
      // selected scene's fog and lights without drawing or attaching an object.
      renderer.compile(obj,camera,scene);
      records.programJobs.push({name:obj.name,ms:performance.now()-then,before,after:renderer.info.programs?.length,phase:game.phase});
    }catch(error){records.programJobs.push({name:obj.name,error:String(error)});console.warn('Golden program preload failed',obj.name,error);}
  }
  records.selectionWorkMs=performance.now()-started;
}

export function trackSelector(game,T){
  const park=game.track,scene=game.scene,day=game.daylight;
  const title=document.title,canvas=game.renderer?.domElement;
  const originalLabel=canvas?.getAttribute("aria-label");
  const background=scene.background,fog=scene.fog,sun=day.sun.color.clone();
  let iron=null;
  return choice=>{
    const id=choice===true?"iron":choice||"parkway";
    if(id===(game.track.id||(game.track.ironworks?"iron":"parkway")))return;
    const def=tour[id],prototype=Object.getPrototypeOf(park);
    if(id==="iron"&&!iron)iron=buildIronworks(T,prototype);
    const next=def?buildTour(T,prototype,id,game.player):id==="iron"?iron:park;
    const old=game.track;
    scene.remove(old.group);
    if(tour[old.id])old.group.traverse(obj=>{
      if(!obj.isMesh)return;
      obj.geometry.dispose();
      obj.material.map?.dispose();
      obj.material.dispose();
      if(obj.isInstancedMesh)obj.dispose();
    });
    game.track=next;scene.add(next.group);
    const name=def?.name||(id==="iron"?"Ironworks Speedway":null);
    document.title=name?title+" — "+name:title;
    canvas?.setAttribute("aria-label",name?name+" practice":originalLabel);
    scene.background=name?new T.Color(def?.fog??0xffc28c):background;
    scene.fog=name?new T.Fog(def?.fog??0xf8bd91,id==="black"?425:180,id==="black"?1450:id==="golden"?1450:840):fog;
    if(name)day.sun.color.setHex(def?.sun??0xffdaa9);else day.sun.color.copy(sun);
    if(id==='iron'||id==='silver'||id==='black')preloadIronTrackGpu(game,next);
    if(id=="golden")preloadGoldenTrackGpu(game,next);
  };
}
