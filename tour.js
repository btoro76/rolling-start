import {buildBlackwaterGator} from './blackwater-gator.js';
import {buildBlackwaterWetland} from './blackwater-wetland.js';
import {buildBlackwaterWaterfront} from './blackwater-waterfront.js';
import {buildBlackwaterCommercial,blackwaterCommercialReserve} from './blackwater-commercial.js';
import {blackwaterWater,blackwaterGlow,blackwaterBridgeDetail,paintBlackwaterClouds} from './blackwater-water.js';
import {buildSilverResorts} from './silver-resort.js';
import {buildSilverHero} from './silver-hero.js';
import {buildSilverDesert,makeSilverGround} from './silver-desert.js';
import {buildSilverCommercial,silverCommercialReserve} from './silver-commercial.js';
import {artwork} from "./surfaces.js?v=1";
import {trackside,reserved} from "./trackside.js?v=2";
import {countryside,vergeHeight,meadow} from "./golden-state.js?v=2";
import {foothillField,foothillDetail} from './golden-foothills.js';
import {vineyardField,vineyardEdges} from './golden-vineyard.js';
import {finishField,finishLandscape} from './golden-finish.js';
import {finishVillage,finishVillageReserve} from './golden-finish-village.js';
const sceneryField=(s,side,d,x,z)=>{
  const original=foothillField(s,d,x,z);
  if(original[0]>0)return original;
  const vineyard=vineyardField(s,side,d,x,z);
  return s<2200?vineyard:finishField(s,side,d,x,z);
};
import {commercialSigns,commercialReserve,makeGround,vineyardCommercialSigns,vineyardCommercialSlotsReady,vineyardCommercialLegacy,vineyardCommercialFootprintReserve,sponsorTexture} from './golden-commercial.js';
import {wineryCompound} from './golden-winery.js';
import {coat,coastalDetail,meadowMaterial,coastX,meadowWeight,macroWeight,chaparralDensity,oceanMaterial,surfMaterial} from './golden-coast.js';
// Practice circuits. Coordinates are metres, Y is up, and the start faces -Z.
const PI=Math.PI,TAU=2*PI,clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
export const tour={
  golden:{name:'Golden State Raceway',miles:1.65,laps:5,short:'GOLDEN STATE',fog:0xa1d8ef,sun:0xffedc7,
    points:[[294,0],[289,-175],[355,-350],[173,-468],[2,-340],[-145,-460],[-340,-336],[-348,-93],[-195,84],[-350,287],[-268,455],[-35,505],[185,417],[294,255],[299,128]]},
  silver:{name:'Silver State Speedway',miles:1.10,laps:8,short:'SILVER STATE',fog:0x443561,sun:0xffbdd2,
    points:[[174,0],[174,-180],[60,-328],[-162,-332],[-242,-107],[-190,94],[-83,295],[139,283],[174,144]]},
  black:{name:'Blackwater Superspeedway',miles:2.10,laps:4,short:'BLACKWATER',fog:0xf2cc9e,sun:0xffdcaf,
    points:[[397,0],[351,-217],[297,-492],[98,-663],[-207,-655],[-332,-477],[-332,-228],[-332,0],[-332,228],[-332,477],[-207,655],[98,663],[297,492],[351,217]]}
};
export function circuit(T,prototype,id){
  const def=tour[id],{Group,Vec}=T,track=Object.create(prototype);
  const ca=id==='golden',bay=id==='black';
  const width=ca?11.75:bay?17.25:13.5;
  Object.assign(track,{id,group:new Group(),samples:[],minimapPoints:[],bounds:{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity},
    roadHalfWidth:width,curbWidth:2,wallOffset:width+2,tide:{value:0},shutter:{value:0},updateScenery(){},
    tunnelEntry:-2,tunnelExit:-1,tunnelShade:()=>0,surfaceLight:()=>id==='silver'?[.76,.77,1.12]:[1,.99,.95]});
  const p=def.points,n=p.length,N=n*96,rows=track.samples;
  // Periodic cubic spline with continuous tangent and curvature at the seam.
  for(let i=0;i<N;i++){
    const k=Math.floor(i/96),u=(i%96)/96,h=1-u;
    const weights=[h**3,4-6*u*u+3*u**3,4-6*h*h+3*h**3,u**3];
    const pos=new Vec();
    for(let j=0;j<4;j++){
      const [x,z]=p[(k+j+n-1)%n];pos.x+=x*weights[j]/6;pos.z+=z*weights[j]/6;
    }
    rows.push({pos});
  }
  const next=i=>rows[(i+N)%N].pos;
  function measure(){
    let distance=0;
    for(let i=0;i<N;i++){rows[i].s=distance;distance+=next(i).distanceTo(next(i+1))}
    return distance;
  }
  const target=def.miles*1609.344,scale=target/measure();
  for(const {pos} of rows){
    pos.x*=scale;pos.z*=scale;
    pos.y=ca?14+89*ease((pos.z+378)/370)+12*Math.sin(pos.x*.011)*ease((pos.z+320)/290):bay?13:7;
  }
  for(let i=0;i<N;i++){
    const a=next(i).clone().sub(next(i-1)),b=next(i+1).clone().sub(next(i));
    a.y=b.y=0;
    const curve=(a.x*b.z-a.z*b.x)/(a.length()*b.length()*(a.length()+b.length())*.5);
    rows[i].curvature=curve;
    rows[i].bank=ca?-Math.sign(curve)*.11*ease(Math.abs(curve)/.009):(.045+(bay?.53:.29)*ease((Math.abs(curve)-.00055)/(bay?.0037:.0064)));
    if(!ca)rows[i].pos.y+=(width+2)*Math.sin(rows[i].bank);
  }
  const rescale=target/measure();
  for(const r of rows){r.pos.multiplyScalar(rescale);r.curvature/=rescale}
  track.totalLength=measure();track.checkpointS=track.totalLength/2;
  const up=new Vec(0,1,0),bounds=track.bounds;
  rows.forEach((r,i)=>{
    r.tangent=next(i+1).clone().sub(next(i-1)).normalize();
    const right=r.tangent.clone().cross(up).normalize();
    const normal=right.clone().cross(r.tangent).normalize();
    r.right=right.multiplyScalar(Math.cos(r.bank)).addScaledVector(normal,Math.sin(r.bank));
    r.up=r.right.clone().cross(r.tangent).normalize();
    if(i%6===0)track.minimapPoints.push(r.pos);
    bounds.minX=Math.min(bounds.minX,r.pos.x);bounds.maxX=Math.max(bounds.maxX,r.pos.x);
    bounds.minZ=Math.min(bounds.minZ,r.pos.z);bounds.maxZ=Math.max(bounds.maxZ,r.pos.z);
  });
  if(id==='silver'){
    track.tunnelEntry=82;track.tunnelExit=132;
    track.tunnelShade=s=>.86*ease((s-77)/10)*ease((137-s)/10);
  }
  return track;
}

// Build only the selected scene. Repeated scenery shares geometry and draw calls.
export function buildTour(T,prototype,id,player){
  const t=circuit(T,prototype,id),length=t.totalLength,art=artwork(T,id);
  const {Vec,Mesh,Geometry,Attribute,Texture,Lit,Basic,Plane,Sphere,Box,Cylinder,Instances,Node,Color}=T;
  const ca=id==='golden',bay=id==='black',nv=id==='silver';
  let seed=ca?431:bay?967:734;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  const vec=(...args)=>new Vec(...args);
  const at=(r,x,h=0)=>r.pos.clone().addScaledVector(r.right,x).addScaledVector(r.up,h);
  function roadside(s,x){
    const r=t.sampleAt(s),p=at(r,Math.sign(x)*t.wallOffset);
    p.addScaledVector(vec(r.right.x,0,r.right.z).normalize(),x-Math.sign(x)*t.wallOffset);
    return p;
  }
  function mesh(geo,mat){
    const obj=new Mesh(geo,mat);t.group.add(obj);obj.receiveShadow=!!mat.isMeshLambertMaterial;return obj;
  }
  function canvas(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const m=new Texture(c);m.colorSpace=T.srgb;m.anisotropy=4;return m;
  }
  function ribbon(pair,mat,repeats=1,wall=0){
    const positions=[],uv=[],indices=[];
    for(let i=0;i<=t.samples.length;i++){
      const r=t.samples[i%t.samples.length],u=i===t.samples.length?repeats:r.s*repeats/length;
      const [l,h]=pair(r);
      positions.push(...l.toArray(),...h.toArray());if(wall)uv.push(-wall*u,0,-wall*u,1);else uv.push(0,u,1,u);
      const j=i*2;if(j)indices.push(j-2,j-1,j,j-1,j+1,j);
    }
    const geo=new Geometry();
    geo.setAttribute('position',new Attribute(positions,3));geo.setAttribute('uv',new Attribute(uv,2));
    geo.setIndex(indices);geo.computeVertexNormals();mat.side=T.double;mesh(geo,mat);
  }
  let scenery={},vineyardGround=null;
  const batches=new Map(),dummy=new Node(),up=vec(0,1,0);
  function instance(kind,c){
    dummy.updateMatrix();
    // Keep dense vegetation in local batches for frustum and shadow culling.
    const {x,z}=dummy.position;
    const cell=['oak','vine','box','trunk','petals','rock','grape','canopy','moss','stone','leaf','light','hotel','coastRock'].includes(kind)||kind.startsWith('oak')||kind.startsWith('golden')?
      kind+':'+Math.floor((x+435)/290)+','+Math.floor((z+480)/320):kind;
    if(!batches.has(cell))batches.set(cell,{kind,list:[]});
    batches.get(cell).list.push([dummy.matrix.clone(),new Color(c)]);
  }
  function shape(kind,p,x,y,z,color,angle=0,pitch=0){
    dummy.position.copy(p);dummy.rotation.set(pitch,angle,0,"YXZ");dummy.scale.set(x,y,z);instance(kind,color);
  }
  const block=(...a)=>shape('box',...a),ball=(...a)=>shape('rock',...a),light=(...a)=>shape('light',...a);
  function beam(a,b,r,c,lit=false){
    const d=b.clone().sub(a);
    dummy.position.lerpVectors(a,b,.5);dummy.scale.set(r,d.length(),r);
    dummy.quaternion.setFromUnitVectors(up,d.normalize());instance(lit?'tube':'trunk',c);
  }
  // The leaf blade runs along local Y and tapers to a point at its tip.
  function frond(a,b,width,color){
    const d=b.clone().sub(a);
    dummy.position.lerpVectors(a,b,.5);dummy.scale.set(width,d.length(),width);
    dummy.quaternion.setFromUnitVectors(up,d.normalize());instance('leaf',color);
  }
  function stage(s,x){
    const r=t.sampleAt(s),p=roadside(s,x),v=r.tangent;
    const angle=Math.atan2(-v.x,-v.z),cs=Math.cos(angle),sn=Math.sin(angle);
    return {angle,P:(a,b,c)=>vec(p.x+a*cs+c*sn,p.y+b,p.z-a*sn+c*cs)};
  }

  // The horizon follows the camera in XZ. Everything below it has real parallax.
  const sky=canvas(4096,1024,(g,w,h)=>{
    const colors=ca?['#0c4cb1','#2785d6','#75cdfa','#d6edf0']:nv?
      ['#100e33','#422070','#b84f91','#ff9859']:['#345775','#637f98','#f2b285','#ffebae'];
    const ramp=g.createLinearGradient(0,0,0,h);
    [0,.57,.78,.91].forEach((y,i)=>ramp.addColorStop(y,colors[i]));
    g.fillStyle=ramp;g.fillRect(0,0,w,h);
    // Golden's final panorama is an original shaded marine atmosphere. Do
    // not draw the old oval banks even while the artwork is loading.
    if(bay)paintBlackwaterClouds(g,w,h);else if(!ca)art.clouds(g,w,h);
    const x=nv?3130:ca?2610:2890,y=nv?827:ca?700:846;
    const glow=g.createRadialGradient(x,y,0,x,y,300);
    glow.addColorStop(0,'#fffde4');glow.addColorStop(nv?.18:.1,'#fff6b4');glow.addColorStop(nv?.19:.11,'#ffbb6788');glow.addColorStop(1,'#ffb75700');
    g.fillStyle=glow;g.fillRect(0,0,w,h);
    if(!ca)for(let k=0;k<2;k++){
      g.beginPath();g.moveTo(0,h);
      for(let i=0;i<=w;i+=16)g.lineTo(i,918-(nv?75:22)*(.6+.4*Math.sin(i*.014+k)+random()*.36)+k*18);
      g.lineTo(w,h);g.fillStyle=nv?['#964867','#5c3656'][k]:['#937e66','#596553'][k];g.fill();
    }
  });
  if(ca){coat(sky,'sky-coastal.webp');sky.wrapS=T.repeat;}
  const dome=mesh(new Sphere(1470,64,32,0,TAU,0,PI*.55),new Basic({map:sky,side:T.back,fog:false,depthWrite:false}));
  // Draw the coastal sky first so the dome cannot clip the ocean into an arc.
  dome.renderOrder=ca?-1:5;
  t.updateScenery=()=>dome.position.copy(player?.worldPos||t.samples[0].pos);
  t.updateScenery();
  function floor(y,color,water=false){
    const m=mesh(new Plane(3700,3700),water?new Basic({color}):new Lit({color}));
    m.position.y=y;m.rotation.x=-PI/2;
    return m;
  }
  if(!ca){
    const ground=floor(bay?10.6:4,0xffffff,bay);
    if(bay){
      ground.material.dispose();ground.material=blackwaterWater(T,canvas);
      const follow=t.updateScenery;
      t.updateScenery=dt=>{follow(dt);ground.material.userData.advanceWetland(dt);};
    }else ground.material.map=makeSilverGround(T,canvas);
  }
  const asphalt=art.pavement();
  const rail=art.barrier();
  const pavement=new Lit({map:asphalt}),repeats=Math.round(length/31);
  t.motionSurface(pavement,length/repeats);
  ribbon(r=>[at(r,-t.wallOffset),at(r,t.wallOffset)],pavement,repeats);
  const turf=ca?meadow(T,canvas):null;
  const coastalGrass=ca?coat(turf.clone(),'dry-grass.png'):null;
  const coastalSage=ca?coat(turf.clone(),'sage-ground.webp'):null;
  const coastalMacro=ca?coat(turf.clone(),'rev7-meadow.webp'):null;
  let coastalBotanical=null,coastalBluff=null;
  if(ca){
    // Runtime atlas is original transparent artwork. Transparent synchronous
    // placeholder exists solely to permit non-WebGL mesh-construction tests.
    coastalBotanical=coat(canvas(8,4,(g,w,h)=>g.clearRect(0,0,w,h)),'rev7-botanical-atlas.png');
    coastalBluff=coat(art.grain('sandstone').clone(),'rev7-bluff.webp');
    for(const m of [coastalMacro,coastalBluff])m.wrapS=m.wrapT=T.repeat;
  }
  for(const side of [-1,1]){
    const x=side*t.wallOffset,H=ca?.78:1.12;
    if(ca){
      // Low galvanized roadside rails leave the grass, oak groves and ocean
      // visible. The original exact collision boundary remains at x.
      for(const [low,high,c] of [[.27,.42,0xaeb3ac],[.61,.75,0xc6cac2]]){
        ribbon(r=>[at(r,x,low),at(r,x,high)],new Lit({color:c}));
        ribbon(r=>[at(r,x,high),at(r,x+.12*side,high)],new Lit({color:0xf4efe4}));
      }
      for(let s=0;s<length;s+=5){
        const r=t.sampleAt(s),p=roadside(s,x+side*.44);p.y+=.32;
        block(p,.18,.93,.24,0x786f61,Math.atan2(-r.tangent.x,-r.tangent.z));
      }
    }else{
      ribbon(r=>[at(r,x),at(r,x,H)],new Lit({map:rail}),Math.round(length/38),side);
      ribbon(r=>[at(r,x,H-.18),at(r,x,H+.03)],new Basic({color:nv?(side>0?0xff338e:0x44ffff):0x346257}));
      ribbon(r=>[at(r,x,H),at(r,x+.35*side,H)],new Lit({color:0xf0e6df}));
      ribbon(r=>{const a=at(r,x),b=a.clone();b.y=bay?10:3;return [a,b]},new Lit({color:0x51414b}));
    }
    if(ca){
      const verge=(r,d)=>{const p=roadside(r.s,x+side*d);p.y+=vergeHeight(r.s,side,d);return p};
      const pair=(a,b)=>side<0?[b,a]:[a,b];
      for(const [from,to,color] of [[0,8,0xf0c75c],[8,35,0xe2b55b],[35,67,0xd7aa55]]){
        // Same uninterrupted verge ribbon. Only a softly weighted region uses
        // the authored grass; no material boundaries or tiled polygon patches.
        const xyz=[],tex=[],ind=[],world=[],weight=[],shore=[],detailField=[],foothill=[],rep=Math.round(length/19);
        for(let i=0;i<=t.samples.length;i++){
          const r=t.samples[i%t.samples.length],s=i===t.samples.length?length:r.s;
          const [a,b]=pair(verge(r,from),verge(r,to));
          xyz.push(...a.toArray(),...b.toArray());tex.push(0,s*rep/length,1,s*rep/length);
          world.push(a.x,a.z,b.x,b.z);weight.push(meadowWeight(a.x,a.z),meadowWeight(b.x,b.z));shore.push(Math.min(a.z-coastX(a.x),Math.max(0,a.y)*4.8+9),Math.min(b.z-coastX(b.x),Math.max(0,b.y)*4.8+9));
          detailField.push(macroWeight(a.x,a.z),chaparralDensity(a.x,a.z),macroWeight(b.x,b.z),chaparralDensity(b.x,b.z));
          foothill.push(...sceneryField(s,side,side<0?to:from,a.x,a.z),...sceneryField(s,side,side<0?from:to,b.x,b.z));
          if(i){const k=2*i;ind.push(k-2,k-1,k,k-1,k+1,k);}
        }
        const geo=new Geometry();geo.setAttribute('position',new Attribute(xyz,3));geo.setAttribute('uv',new Attribute(tex,2));geo.setAttribute('coastalUV',new Attribute(world,2));geo.setAttribute('coastalWeight',new Attribute(weight,1));geo.setAttribute('coastalShore',new Attribute(shore,1));geo.setAttribute('coastalDetailField',new Attribute(detailField,2));geo.setAttribute('foothillField',new Attribute(foothill,2));geo.setIndex(ind);geo.computeVertexNormals();
        mesh(geo,meadowMaterial(T,turf,coastalGrass,coastalSage,coastalMacro,{color,side:T.double}));
      }
    }
  }
  t.buildStartLine();

  // Cartoon roadside advertising, sized for a glance at speed.
  const ads=ca?[
    [1125,-1,'HOLY GUAC!','YES, IT’S EXTRA.'],[1805,1,'BRAKE FOR PIE','OUR CRUST IS FAST'],[2010,1,'UDDER CHAOS','DAIRY WITH DOWNFORCE'],[2480,-1,'PIT STOP PEACHES','THE PITS ARE FREE']
  ]:bay?[
    [375,1,'GATOR DENTAL','80 TEETH • ONE PRICE'],[930,1,'BAYOU BRAKES','WE STOP FOR GUMBO'],[1520,-1,'SWAMP GAS','SMELLS LIKE VICTORY'],[2220,1,'CROC O’CLOCK','LATER, GATOR!'],[2920,-1,'BUG BUFFET','YOU’RE ON THE MENU']
  ]:[
    [307,1,'LOOSE SLOTS','TIGHT TURNS'],[690,1,'TOW-ALLY LEGAL','WE HOOK YOU UP'],[977,-1,'LUCKY SEVENS','ODDS ARE ODD'],[1340,1,'ALL INN','NO VACANCY • EVER']
  ];
  ads.forEach(([s,side,headline,tag],i)=>{
    const p=roadside(s,side*(t.wallOffset+(bay?21:15))),target=t.sampleAt(s-95).pos;
    const yaw=Math.atan2(target.x-p.x,target.z-p.z),legacyMap=art.board(headline,tag,i);
    // Keep original artwork generation / RNG ordering, replace only this pilot's Guac installation.
    if(nv||bay||(ca&&(s===1125||(vineyardCommercialSlotsReady&&vineyardCommercialLegacy.has(headline)))))return;
    const map=ca&&s===2480?sponsorTexture(T,canvas,'pit-stop-peaches.webp'):legacyMap;
    const panel=mesh(new Plane(25.6,9.6),new Basic({map}));
    panel.position.copy(p);panel.position.y+=10;panel.rotation.y=yaw;panel.name=headline;
    if(ca&&s===2480)panel.userData={goldenCommercial:true,legacyMount:true,asset:'pit-stop-peaches.webp',station:s,side,offset:15};
    const backing=panel.position.clone().addScaledVector(vec(Math.sin(yaw),0,Math.cos(yaw)),-.37);
    block(backing,26,10,.6,0x302d36,yaw);
    const post=(x,y,z)=>vec(p.x+x*Math.cos(yaw)+z*Math.sin(yaw),p.y+y,p.z-x*Math.sin(yaw)+z*Math.cos(yaw));
    for(const d of [-1,1]){
      beam(post(8*d,-19,-.6),post(8*d,10,-.6),.48,0x38404a);
      beam(post(8*d,1,-.6),post(-8*d,6,-.6),.17,0x48444a);
      for(const j of [3,10]){
        beam(post(j*d,14.75,-.34),post(j*d,15.22,1.3),.11,0x273047);
        light(post(j*d,15.2,1.3),2,.22,.57,0xffefb4,yaw);
      }
    }
  });
  const clear=(s,side)=>!reserved(id,s,side,length)&&(nv?!silverCommercialReserve(s,side,length):bay?!blackwaterCommercialReserve(s,side,length):ads.every(([a,b])=>side!==b||Math.abs(s-a)>44));

  if(ca){
    // Shape the whole coastal valley rather than dropping the road onto a
    // flat sand plane. Westward headlands recede into the Pacific while the
    // descending first sector has a deliberately unobstructed view ahead.
    const bell=(x,size)=>Math.exp(-((x/size)**2));
    const hill=(x,z,cx,cz,rx,rz,h)=>h*bell(x-cx,rx)*bell(z-cz,rz);
    const naturalHeight=(x,z)=>{
      const d=z-coastX(x);
      if(d<=0)return -2.2+Math.max(-18,d*.19);
      const shoreRise=ease(d/32),inland=ease((z+378)/400);
      const broad=hill(x,z,-790,-235,325,570,113)+hill(x,z,-1150,-80,320,680,182)
        +hill(x,z,-1430,180,380,740,104)+hill(x,z,690,260,265,410,72)
        +hill(x,z,930,-105,230,420,66)+hill(x,z,-130,710,420,270,60);
      const folds=5*Math.sin(x*.027+z*.013)+4.6*Math.sin(z*.031-x*.018)
        +2.4*Math.cos(x*.065-z*.043)+1.1*Math.sin(x*.14+z*.088);
      const natural=shoreRise*(10+68*inland+7*Math.sin(x*.011)*inland+broad+folds)-2.2;
      // The eastern Golden Coast promontory reads as a specific sea-facing
      // landform, not a rolling inland mound behind a trapped water inset.
      const proof=bell(x-428,205)*bell(z+406,164),
        coastal=shoreRise*(12+25*ease(d/185)+2.3*Math.sin(x*.047+z*.062)+1.8*Math.cos(x*.075-z*.036))-2.2;
      return natural*(1-proof)+coastal*proof;
    };
    // Match the original surveyed road-side profile and terrace levels; blend
    // that profile into the natural relief beyond the outer vineyard verge.
    const rows=t.samples.filter((_,i)=>i%4===0),vergeEnd=67;
    function nearest(x,z){
      let row=rows[0],side=1,d2=Infinity,u=0;
      for(const r of rows){
        const dx=x-r.pos.x,dz=z-r.pos.z,q=dx*dx+dz*dz;
        if(q<d2){d2=q;row=r;u=dx*r.right.x+dz*r.right.z;side=u<0?-1:1}
      }
      return {r:row,side,u,d:Math.sqrt(d2)-t.wallOffset};
    }
    const heightAt=(x,z)=>{
      const h=naturalHeight(x,z),q=nearest(x,z);
      if(q.d>=vergeEnd+45)return h;
      // The relief grid is intentionally recessed beneath the exact road and
      // inner verge ribbons. Even a whole coarse terrain triangle crossing a
      // cambered bend stays below the driving surface.
      const reserve=6.8*ease((38-q.d)/18);
      if(q.d<0)return q.r.pos.y+q.r.right.y*q.u-1.1-reserve;
      const y=q.r.pos.y+q.r.right.y*t.wallOffset*q.side+
        vergeHeight(q.r.s,q.side,Math.min(q.d,vergeEnd))-.85-reserve;
      const b=ease((q.d-vergeEnd)/45);
      const result=y*(1-b)+h*b;
      if(q.r.s>140&&q.r.s<444&&q.side>0&&q.d>35&&z>coastX(x)+9){
        // Connected, subtly crowned land above the actual coastline; preserve
        // the exact low driving corridor and keep the shore at the ocean edge.
        const proof=ease((q.r.s-140)/70)*ease((444-q.r.s)/40)*ease((q.d-35)/16);
        return result+Math.max(0,2.2-result)*proof;
      }
      return result;
    };
    t.landscapeHeight=heightAt;
    const terrain=new Plane(3280,2600,230,188);terrain.rotateX(-PI/2);
    const pos=terrain.attributes.position,uv=terrain.attributes.uv,colors=[],world=[],weight=[],shoreDistances=[],detailField=[],foothill=[];
    const dry=new Color(0xe8c274),amber=new Color(0xb9924f),sage=new Color(0x9b9c57),
      warmRock=new Color(0x917865),shadowRock=new Color(0x71675b),sand=new Color(0xe9d5aa);
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i)-260,y=heightAt(x,z),shore=z-coastX(x);
      const sx=naturalHeight(x+8,z)-naturalHeight(x-8,z),sz=naturalHeight(x,z+8)-naturalHeight(x,z-8);
      const patch=.5+.5*Math.sin(x*.041+z*.023)*Math.cos(x*.016-z*.047);
      const tint=dry.clone().lerp(amber,.26+.38*ease(patch));
      tint.lerp(sage,.32*ease((Math.cos(x*.035-z*.022)+Math.sin(z*.018+x*.013)-.35)/1.25));
      if(shore<40){
        const rock=warmRock.clone().lerp(shadowRock,.28+.22*Math.sin(y*.67+x*.023));
        const mix=(1-ease((shore-13)/30))*ease((Math.hypot(sx,sz)-1)/7);
        tint.lerp(rock,mix).lerp(sand,.74*(1-ease((shore-1)/13)));
      }
      const proof=meadowWeight(x,z),q=nearest(x,z);
      foothill.push(...sceneryField(q.r.s,q.side,q.d,x,z));
      pos.setXYZ(i,x,y,z);uv.setXY(i,x/27,z/27);colors.push(tint.r,tint.g,tint.b);world.push(x,z);weight.push(proof);detailField.push(macroWeight(x,z),chaparralDensity(x,z));shoreDistances.push(Math.min(shore,Math.max(0,y)*4.8+9));
    }
    terrain.setAttribute('color',new Attribute(colors,3));terrain.computeVertexNormals();
    terrain.setAttribute('coastalUV',new Attribute(world,2));terrain.setAttribute('coastalWeight',new Attribute(weight,1));terrain.setAttribute('coastalShore',new Attribute(shoreDistances,1));
    terrain.setAttribute('coastalDetailField',new Attribute(detailField,2));
    terrain.setAttribute('foothillField',new Attribute(foothill,2));
    mesh(terrain,meadowMaterial(T,turf,coastalGrass,coastalSage,coastalMacro,{vertexColors:true})).name='Sculpted coastal headlands and golden hills';
    // Actual triangle interpolation for the art that sits on the terrain,
    // rather than sampling the analytic relief that the mesh approximates.
    function surfaceHeight(x,z){
      const nx=terrain.parameters.widthSegments+1,nz=terrain.parameters.heightSegments+1;
      const u=(x-pos.getX(0))/(pos.getX(1)-pos.getX(0)),v=(z-pos.getZ(0))/(pos.getZ(nx)-pos.getZ(0));
      const i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=nx-1||j>=nz-1)return heightAt(x,z);
      const a=pos.getY(i+j*nx),b=pos.getY(i+(j+1)*nx),c=pos.getY(i+1+(j+1)*nx),d=pos.getY(i+1+j*nx),f=u-i,g=v-j;
      return f+g<=1?a+(d-a)*f+(b-a)*g:c+(b-c)*(1-f)+(d-c)*(1-g);
    }

    // Use world-space wave flecks and shallow/deep colors instead of toy
    // geometry on the ocean. The coastline actually meets the water mesh.
    const sea=canvas(1024,512,(g,w,h)=>{
      g.fillStyle='#c9deed';g.fillRect(0,0,w,h);
      for(let i=0;i<9000;i++){
        const x=random()*w,y=random()*h,l=2+Math.pow(random(),2)*24,wide=.35+random()*1.45;
        g.fillStyle=pick(['#ffffff50','#ebfaff99','#557c9c37','#7c9eb633','#fafbffbf']);
        for(const q of [x,x-w])g.fillRect(q,y,l,wide);
      }
      for(let i=0;i<850;i++){
        const x=random()*w,y=random()*h;
        g.fillStyle='#fffdf9b9';g.fillRect(x,y,.7+random()*2.6,.5+random());
      }
    });
    coat(sea,'ocean-fallback.webp');sea.wrapS=sea.wrapT=T.repeat;
    const water=new Plane(7200,5700,112,90);water.rotateX(-PI/2);
    const waterPos=water.attributes.position,waterUV=water.attributes.uv,waterColors=[];
    const shallow=new Color(0x65b2ac),wet=new Color(0x8ab9b0),middle=new Color(0x2b9db8),deep=new Color(0x245d91),horizon=new Color(0xa1d8ef),silver=new Color(0xd2e9f0);
    for(let i=0;i<waterPos.count;i++){
      const x=waterPos.getX(i),z=waterPos.getZ(i)-2200,d=coastX(x)-z;
      const c=shallow.clone().lerp(middle,ease((d-8)/72)).lerp(deep,ease((d-110)/315));
      // The irregular low inlet has shallower water near the triangulated
      // terrain than the analytic coast alone indicates. A muted wet-edge
      // tint reduces the abrupt flat turquoise cutout.
      if(x>=-300&&x<=880&&d>-95&&d<90){const depth=Math.max(0,-surfaceHeight(x,z));c.lerp(wet,.68*(1-ease(depth/13)));}
      const glint=bell(x-350,235)*bell(z+835,480)*.44*ease(d/65);
      c.lerp(silver,glint).lerp(horizon,ease((-z-1550)/2100)*.65);
      c.multiplyScalar(.94+.065*Math.sin(x*.026+z*.031)+.04*Math.cos(x*.053-z*.042));
      waterPos.setXYZ(i,x,.04,z);waterUV.setXY(i,x/60,z/53);waterColors.push(c.r,c.g,c.b);
    }
    water.setAttribute('color',new Attribute(waterColors,3));water.computeVertexNormals();
    const ocean=oceanMaterial(T,sea);
    mesh(water,ocean).name='Pacific Ocean';

    // Partial lace crests curl around the irregular coves and run in several
    // layers parallel to the real beach, not across a uniformly straight line.
    const foam=canvas(512,96,(g,w,h)=>{
      const ramp=g.createLinearGradient(0,0,0,h);
      for(const [p,c] of [[0,'#e4fdff00'],[.22,'#e4fdff70'],[.43,'#fffefaee'],[.57,'#ffffff99'],[.79,'#d4f9ff51'],[1,'#d4f9ff00']])ramp.addColorStop(p,c);
      g.fillStyle=ramp;g.fillRect(0,0,w,h);
      for(let i=0;i<1600;i++){
        const x=random()*w,y=10+random()*(h-20);
        g.fillStyle=pick(['#fffdfabb','#d6f1fc77','#83c6dd26']);
        g.fillRect(x,y,1+random()*8,.35+random()*2.6);
      }
    });
    coat(foam,'surf-fallback.webp');foam.wrapS=T.repeat;
    // Match true triangulated shore contact in the early scene, including the
    // wet ebb line; the analytic coast curve lies below the visible mesh edge.
    function wetEdge(x){
      const base=coastX(x);if(x< -210||x>850)return base+3;
      let y0=surfaceHeight(x,base-18);
      for(let d=-16;d<=47;d+=2){
        const y=surfaceHeight(x,base+d);
        if(y>=.1&&y0<.1)return base+d-2+2*(.1-y0)/(y-y0);
        y0=y;
      }
      return base+3;
    }
    // One discontinuous run of close shore swash and four independently
    // spaced groups of local breakers. Curved crest lengths, widths, offshore
    // distance and fade differ from one cove to the next; there are no five
    // uniformly parallel lines across the whole bay.
    let surfSeed=98162;
    const surfRand=()=>((surfSeed=Math.imul(surfSeed,1664525)+1013904223>>>0)/4294967296);
    for(let band=0;band<5;band++){
      const xyz=[],coords=[],indices=[],strength=[];
      for(let cursor=-1600-band*41;cursor<1600;){
        const start=cursor,span=band===0?85+surfRand()*85:39+surfRand()*127,
          offset=band===0?1.1+surfRand()*4.6:9+band*4.4+surfRand()*12.8,
          curlShift=surfRand()*TAU,phase=surfRand(),w=band===0?9.1+surfRand()*5.8:4.5+surfRand()*4.6,
          steps=Math.ceil(span/5.2),base=xyz.length/3;
        for(let k=0;k<=steps;k++){
          const f=k/steps,x=start+f*span,runFade=ease(f*8)*ease((1-f)*7),
            curl=2.1*Math.sin(x*.032+curlShift)+1.4*Math.sin(x*.088-curlShift)+Math.sin(Math.PI*f)*offset*.14;
          const z=wetEdge(x)-offset+curl,half=w*(.72+.28*Math.sin(f*PI)+.17*Math.sin(x*.101+phase*TAU));
          for(const sign of [-1,1]){
            xyz.push(x,.12+band*.023,z+half*sign);coords.push(x/38+phase,(sign+1)/2);
            strength.push(runFade*(band===0?.99:.65+.30*Math.sin(PI*f)));
          }
          const n=base+2*k;if(k)indices.push(n-2,n-1,n,n-1,n+1,n);
        }
        cursor+=span+(band===0?5+surfRand()*11:36+surfRand()*105);
      }
      const geo=new Geometry();geo.setAttribute('position',new Attribute(xyz,3));geo.setAttribute('uv',new Attribute(coords,2));geo.setAttribute('foamWeight',new Attribute(strength,1));geo.setIndex(indices);
      const crest=mesh(geo,surfMaterial(T,foam,band===0?1:.95-band*.075));
      crest.name='Breaking surf '+(band+1);
    }
    const follow=t.updateScenery;
    t.updateScenery=(dt=0)=>{follow(dt);ocean.userData.advanceSea(dt);foam.offset.x+=.014*dt};

    // Embedded rocky headlands rather than piles of identical floating ovals.
    for(const cx of [-1350,-1080,-825,-585,-290,-125,180,440,770,1200]){
      for(let j=0;j<12;j++){
        const x=cx+(random()-.5)*98,z=coastX(x)+random()*24-9;
        if(nearest(x,z).d<22)continue;
        const y=Math.max(-.4,heightAt(x,z)-2),s=4+Math.pow(random(),1.9)*14;
        shape('coastRock',vec(x,y,z),s,3+s*.45,s*(.46+random()*.24),pick([0x847b6d,0xa88e73,0x635e58,0xc09e79]),random()*TAU);
      }
    }
    const legacyShape=(kind,p,...args)=>{
      // Do not change original clear()/seed consumption; reserve only already
      // authored footprints in the isolated inland pilot, after placement.
      if(kind.startsWith('oak')||kind.startsWith('goldenRock')){const q=nearest(p.x,p.z);
        // Tall trees and bulky stone must respect commercial sightlines.
        // Keep small legacy flora; do not erase an entire shoulder.
        if(q.r.s>460&&q.d<43&&commercialReserve(q.r.s,q.side))return;
      }
      shape(kind,p,...args);
    };
    const artGround=makeGround(t,roadside,vergeHeight,surfaceHeight);vineyardGround=artGround;
    // Exact actual winery footprint, oriented toward its reveal approach.
    // Neutral billboard slot structures reserve only their tested physical
    // footprints. No rejected artwork active; original approved signs stay.
    const wn=roadside(1958,t.wallOffset+53),wa=t.sampleAt(1838).pos,wy=Math.atan2(wa.x-wn.x,wa.z-wn.z),wc=Math.cos(wy),ws=Math.sin(wy),wineryScale=1.42;
    const wineryFootprint=(p,margin=0)=>{
      const x=((p.x-wn.x)*wc-(p.z-wn.z)*ws)/wineryScale,z=((p.x-wn.x)*ws+(p.z-wn.z)*wc)/wineryScale,m=margin/wineryScale;
      return x>=-23-m&&x<=23+m&&z>=-14-m&&z<=19+m;
    };
    const slotFootprint=p=>vineyardCommercialFootprintReserve(t,roadside,p.x,p.z,1.1);
    const villageFootprint=(p,pad=0)=>finishVillageReserve(t,roadside,p.x,p.z,pad);
    scenery=countryside({T,t,roadside,shape:legacyShape,block,beam,ball,canvas,random,pick,clear,vec,botanicalMap:coastalBotanical,mesh,artGround,nearest,soilMap:coastalSage,siteReserve:(a,b,context)=>wineryFootprint(a,1.1)||wineryFootprint(a.clone().lerp(b,.5),1.1)||wineryFootprint(b,1.1)||slotFootprint(a)||slotFootprint(a.clone().lerp(b,.5))||slotFootprint(b)||(context?.finish&&(villageFootprint(a,1.5)||villageFootprint(a.clone().lerp(b,.5),1.5)||villageFootprint(b,1.5)))});
    commercialSigns({T,t,roadside,mesh,canvas,vec,surfaceHeight,vergeHeight});
    vineyardCommercialSigns({T,t,roadside,mesh,canvas,vec,surfaceHeight,vergeHeight});
    foothillDetail({T,t,nearest,surfaceHeight,roadside,vergeHeight,artGround,vec,shape,scenery,canvas,commercialReserve});
    vineyardEdges({T,t,roadside,nearest,artGround,vec,shape,scenery,oaks:t.vineyardOakExclusions,reserve:(s,side,d)=>{
      const p=roadside(s,side*(t.wallOffset+d));return wineryFootprint(p,3)||(d<43&&commercialReserve(s,side))||vineyardCommercialFootprintReserve(t,roadside,p.x,p.z,3);
    }});
    wineryCompound({T,t,roadside,mesh,canvas,vec,surfaceHeight,vergeHeight,artGround});
    finishLandscape({T,t,roadside,nearest,artGround,vec,shape,scenery,oaks:t.vineyardOakExclusions,reserve:(p,r)=>{
      const q=nearest(p.x,p.z);
      return wineryFootprint(p,r)||vineyardCommercialFootprintReserve(t,roadside,p.x,p.z,r)||villageFootprint(p,r)||reserved(id,q.r.s,q.side,length);
    }});
    finishVillage({T,t,roadside,nearest,artGround,vec,mesh,canvas,scenery,botanicalMap:coastalBotanical});
    const coastRock=new Sphere(1,14,9),v=coastRock.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i),q=1+.15*Math.sin(x*11+z*8+y*16)+.1*Math.cos(z*17-x*8);
      v.setXYZ(i,x*q,(y<-.25?-.25+(y+.25)*.44:y*q)+.07*Math.cos(x*12+z*9),z*q);
    }
    coastRock.computeVertexNormals();scenery.coastRock={geo:coastRock,map:art.grain('sandstone')};
    const coastalRock=coat(scenery.coastRock.map.clone(),'rock-weathered.webp');coastalRock.wrapS=coastalRock.wrapT=T.repeat;
    const strataMap=coat(scenery.coastRock.map.clone(),'strata-fallback.webp');strataMap.wrapS=strataMap.wrapT=T.repeat;
    coastalDetail({T,t,mesh,canvas,vec,coastX,heightAt,nearest,rockMap:coastalRock,strataMap,surfaceHeight,vergeHeight,botanicalMap:coastalBotanical,bluffMap:coastalBluff,macroMap:coastalMacro});
  }

  if(bay){
    const api={T,t,roadside,stage,mesh,canvas,vec,art,at,shape,block,beam,ball,light,frond,clear,length};
    buildBlackwaterWetland(api);
    buildBlackwaterWaterfront(api);
    buildBlackwaterGator(api);
    buildBlackwaterCommercial(api);
    blackwaterGlow(api);
    blackwaterBridgeDetail(api);
  }

  if(nv){
    const api={T,t,roadside,stage,mesh,canvas,vec,art,at,shape,block,beam,ball,light,frond,clear,length};
    buildSilverDesert(api);
    buildSilverResorts(api);
    buildSilverHero(api);
    buildSilverCommercial(api);
  }
  if(nv){
    scenery.hotel={geo:new Box(1,1,1),map:art.texture('windows',512,1024,({rand,rect,w,h})=>{
      rect(0,0,w,h,'#251a43');
      for(let j=0;j<32;j++)for(let i=0;i<16;i++){
        const x=i*32,y=j*32;
        rect(x+2,y+2,27,28,'#110f2c');
        rect(x+4,y+4,23,21,rand()<.47?'#463057':pick(['#ffe190','#ff729d','#91e5f5','#e5ad85']));
        rect(x+14,y+3,2,25,'#211b36');
      }
    })};
    scenery.stone={map:art.grain('sandstone')};
  }
  if(bay){
    scenery.canopy={map:art.grain('foliage')};
    scenery.trunk={geo:new Cylinder(.66,1,1,7),map:art.grain('bark')};
    // Ragged translucent edges on the hanging Spanish moss.
    const veil=art.texture('spanish-moss',128,256,({g,rect,rand})=>{
      for(let i=0;i<205;i++){
        const x=rand()*128,y=60+rand()*195;
        rect(x,0,1+rand()*3,y,rand()<.5?'#b3b884':'#ebdfad');
      }
    });
    scenery.moss={geo:new Cylinder(1,.62,2,5,1,true),map:veil,alphaTest:.42};
  }
  // Six botanical variants share one authored cutout atlas and material.
  // Bake their deterministic instance transforms into just one mesh per
  // original culling cell, without changing card silhouettes or placement.
  // Other scenery and circuits keep their unchanged instanced path.
  const foothillCells=new Map(),vineyardCells=new Map(),vineyardEdgeCells=new Map(),finishVineyardCells=new Map(),finishEdgeCells=new Map();
  if(ca)for(const [key,batch] of batches){
    const isVine=batch.kind.startsWith('goldenVineCanopy'),isEdge=batch.kind.startsWith('goldenVineEdgePlant'),finishVine=batch.kind.startsWith('goldenFinishVineCanopy'),finishEdge=batch.kind.startsWith('goldenFinishEdgePlant');
    if(!isVine&&!isEdge&&!finishVine&&!finishEdge&&!batch.kind.startsWith('goldenFoothillPlant'))continue;
    const cells=finishEdge?finishEdgeCells:finishVine?finishVineyardCells:isEdge?vineyardEdgeCells:isVine?vineyardCells:foothillCells,cell=key.slice(batch.kind.length+1);
    if(!cells.has(cell))cells.set(cell,[]);
    cells.get(cell).push(batch);
  }
  function mergeFoothillCell(cell,groups,family=0){
    const positions=[],normals=[],uvs=[],colors=[],indices=[];
    let plants=0;
    const descriptor=scenery[groups[0].kind];
    for(const {kind,list} of groups){
      const geo=scenery[kind].geo,pa=geo.attributes.position,na=geo.attributes.normal,uv=geo.attributes.uv;
      for(const [matrix,color] of list){
        // InstancedMesh.setMatrixAt uploads Float32 data. Apply that same
        // rounded affine transform and the instancing GLSL inverse-scale
        // normal transform; the usual vertex shader handles normalization.
        const e=Float32Array.from(matrix.elements),base=positions.length/3;
        const sx=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],sy=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],sz=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];
        for(let i=0;i<pa.count;i++){
          const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),nx=na.getX(i)/sx,ny=na.getY(i)/sy,nz=na.getZ(i)/sz;
          const wx=e[0]*x+e[4]*y+e[8]*z+e[12],wz=e[2]*x+e[6]*y+e[10]*z+e[14];
          let wy=e[1]*x+e[5]*y+e[9]*z+e[13];
          // On steep slopes, a large crossed shrub cannot have one horizontal
          // baseline. Shift each card corner to the sampled actual surface;
          // the generated silhouette follows the earth instead of being sunk.
          if((family===2||family===4)&&vineyardGround)wy=vineyardGround(wx,wz)+(wy-e[13]);
          if((family===1||family===3)&&vineyardGround)wy=Math.max(wy,vineyardGround(wx,wz)+.18);
          positions.push(wx,wy,wz);
          normals.push(e[0]*nx+e[4]*ny+e[8]*nz,e[1]*nx+e[5]*ny+e[9]*nz,e[2]*nx+e[6]*ny+e[10]*nz);
          colors.push(color.r,color.g,color.b);uvs.push(uv.getX(i),uv.getY(i));
        }
        for(const i of geo.index.array)indices.push(base+i);
        plants++;
      }
    }
    const geo=new Geometry();
    geo.setAttribute('position',new Attribute(positions,3));geo.setAttribute('normal',new Attribute(normals,3));
    geo.setAttribute('uv',new Attribute(uvs,2));geo.setAttribute('color',new Attribute(colors,3));geo.setIndex(indices);
    if(family!==0)geo.computeVertexNormals();
    // Lambert, same atlas, cutoff, double-sided, shadow reception and no
    // casting, with instance tint baked as exact vertex color. Keep the
    // original cell domain for conservative frustum culling.
    const obj=mesh(geo,new Lit({map:descriptor.map,alphaTest:descriptor.alphaTest,side:T.double,vertexColors:true}));
    obj.name=(family===4?'Golden finish edge plant cell ':family===3?'Golden finish vineyard canopy cell ':family===2?'Golden vineyard edge plant cell ':family===1?'Golden vineyard canopy cell ':'Golden foothill plants cell ')+cell;
    obj.userData[family===4?'finishEdgePlantCount':family===3?'finishVineyardCanopyCount':family===2?'vineyardEdgePlantCount':family===1?'vineyardCanopyCount':'foothillPlantCount']=plants;obj.castShadow=false;obj.receiveShadow=true;
    return obj;
  }
  for(const [key,{kind,list}] of batches){
    if(ca&&(kind.startsWith('goldenFoothillPlant')||kind.startsWith('goldenVineCanopy')||kind.startsWith('goldenVineEdgePlant')||kind.startsWith('goldenFinishVineCanopy')||kind.startsWith('goldenFinishEdgePlant'))){
      const edge=kind.startsWith('goldenVineEdgePlant'),vine=kind.startsWith('goldenVineCanopy'),finishEdge=kind.startsWith('goldenFinishEdgePlant'),finishVine=kind.startsWith('goldenFinishVineCanopy'),cells=finishEdge?finishEdgeCells:finishVine?finishVineyardCells:edge?vineyardEdgeCells:vine?vineyardCells:foothillCells;
      const cell=key.slice(kind.length+1),groups=cells.get(cell);
      if(groups){mergeFoothillCell(cell,groups,finishEdge?4:finishVine?3:edge?2:vine?1:0);cells.delete(cell);}
      continue;
    }
    const glow=['light','tube','bulb','hotel'].includes(kind);
    // Rugged shapes have local vertices. Never displace a shared mesh again per cell.
    const geo=scenery[kind]?.geo??(kind==='leaf'?new Cylinder(.025,1,1,4):
      kind==='moss'?new Cylinder(1,.09,2,5):
      kind==='petals'?new Cylinder(1,.19,1.45,6):
      kind==='canopy'||kind==='stone'?new Sphere(1,9,7):
      kind==='rock'||kind==='bulb'?new Sphere(1,8,6):
      kind==='box'||kind==='light'?new Box(1,1,1):new Cylinder(kind==='trunk'?.66:1,1,1,kind==='trunk'?6:12));
    const rugged=kind==='stone'||kind==='canopy';
    if(rugged){
      const attr=geo.attributes.position;
      for(let i=0;i<attr.count;i++){
        const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
        const scale=1+.11*Math.cos(x*9+z*5+y*17);
        attr.setXYZ(i,x*scale,y*scale,z*scale);
      }
      geo.computeVertexNormals();
    }
    const map=scenery[kind]?.map??null;
    const batch=new Instances(geo,glow?new Basic({map}):new Lit({flatShading:rugged,map,alphaTest:scenery[kind]?.alphaTest??0,...(ca&&(kind.startsWith('goldenBotanical')||kind.startsWith('goldenFinishBotanical')||kind.startsWith('goldenFoothillPlant'))?{side:T.double}:{})}),list.length);
    list.forEach(([mat,c],i)=>{batch.setMatrixAt(i,mat);batch.setColorAt(i,c)});
    batch.name=kind;
    batch.castShadow=['oak','trunk','vine','box','mission','tank','canopy','stone','leaf','goldenRock','coastRock'].includes(kind)||kind.startsWith('oakWood')||kind.startsWith('oakLeaf')||(ca&&(kind==='goldenRockCoastal'||kind==='goldenFoothillRock'||kind==='goldenFinishRock'||kind.startsWith('goldenVineHillOak')||kind.startsWith('goldenFinishOak')));
    batch.receiveShadow=!glow;t.group.add(batch);
  }
  trackside(T,t,id,art,ca?vineyardGround:null);
  return t;
}
