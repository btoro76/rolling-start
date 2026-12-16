import {artwork} from "./surfaces.js?v=1";
import {trackside,reserved} from "./trackside.js?v=1";
import {countryside,vergeHeight,meadow} from "./golden-state.js?v=1";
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
  let scenery={};
  const batches=new Map(),dummy=new Node(),up=vec(0,1,0);
  function instance(kind,c){
    dummy.updateMatrix();
    // Keep dense vegetation in local batches for frustum and shadow culling.
    const {x,z}=dummy.position;
    const cell=['oak','vine','box','trunk','petals','rock','grape','canopy','moss','stone','leaf','light','hotel'].includes(kind)?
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
    const colors=ca?['#0c4cb1','#2785d6','#75cdfa','#fff1c9']:nv?
      ['#100e33','#422070','#b84f91','#ff9859']:['#345775','#637f98','#f2b285','#ffebae'];
    const ramp=g.createLinearGradient(0,0,0,h);
    [0,.57,.78,.91].forEach((y,i)=>ramp.addColorStop(y,colors[i]));
    g.fillStyle=ramp;g.fillRect(0,0,w,h);
    art.clouds(g,w,h);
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
  const dome=mesh(new Sphere(1470,64,32,0,TAU,0,PI*.55),new Basic({map:sky,side:T.back,fog:false,depthWrite:false}));
  dome.renderOrder=5;
  t.updateScenery=()=>dome.position.copy(player?.worldPos||t.samples[0].pos);
  t.updateScenery();
  function floor(y,color,water=false){
    const m=mesh(new Plane(3700,3700),water?new Basic({color}):new Lit({color}));
    m.position.y=y;m.rotation.x=-PI/2;
    return m;
  }
  if(!ca){
    const ground=floor(bay?10.6:4,bay?0xffffff:0x934c42,bay);
    ground.material.map=art.ground(bay?'water':'sand');
    if(bay){
      const follow=t.updateScenery;
      t.updateScenery=dt=>{follow(dt);ground.material.map.offset.x+=dt*.006};
    }
  }
  const asphalt=art.pavement();
  const rail=art.barrier();
  const pavement=new Lit({map:asphalt}),repeats=Math.round(length/31);
  t.motionSurface(pavement,length/repeats);
  ribbon(r=>[at(r,-t.wallOffset),at(r,t.wallOffset)],pavement,repeats);
  const turf=ca?meadow(T,canvas):null;
  for(const side of [-1,1]){
    const x=side*t.wallOffset,H=ca?.78:1.12;
    ribbon(r=>[at(r,x),at(r,x,H)],new Lit({map:rail}),Math.round(length/38),side);
    ribbon(r=>[at(r,x,H-.18),at(r,x,H+.03)],new Basic({color:nv?(side>0?0xff338e:0x44ffff):ca?0x147457:0x346257}));
    ribbon(r=>[at(r,x,H),at(r,x+.35*side,H)],new Lit({color:0xf0e6df}));
    ribbon(r=>{const a=at(r,x),b=a.clone();b.y=ca?-3:bay?10:3;return [a,b]},new Lit({color:ca?0xbd8645:0x51414b}));
    if(ca){
      const verge=(r,d)=>{const p=roadside(r.s,x+side*d);p.y+=vergeHeight(r.s,side,d);return p};
      const pair=(a,b)=>side<0?[b,a]:[a,b];
      for(const [from,to,color] of [[0,8,0xe7b94a],[8,35,0xd0a04b],[35,47,0xc58d3f]]){
        ribbon(r=>pair(verge(r,from),verge(r,to)),new Lit({color,map:turf}),Math.round(length/19));
      }
      ribbon(r=>{const end=roadside(r.s,x+side*67);end.y=-3;return pair(verge(r,47),end)},new Lit({color:0xa86a3d}));
    }
  }
  t.buildStartLine();

  // Cartoon roadside advertising, sized for a glance at speed.
  const ads=ca?[
    [505,-1,'HOLY GUAC!','YES, IT’S EXTRA.'],[1035,1,'BRAKE FOR PIE','OUR CRUST IS FAST'],[1510,-1,'UDDER CHAOS','DAIRY WITH DOWNFORCE'],[2110,1,'PIT STOP PEACHES','THE PITS ARE FREE']
  ]:bay?[
    [375,1,'GATOR DENTAL','80 TEETH • ONE PRICE'],[930,1,'BAYOU BRAKES','WE STOP FOR GUMBO'],[1520,-1,'SWAMP GAS','SMELLS LIKE VICTORY'],[2220,1,'CROC O’CLOCK','LATER, GATOR!'],[2920,-1,'BUG BUFFET','YOU’RE ON THE MENU']
  ]:[
    [307,1,'LOOSE SLOTS','TIGHT TURNS'],[690,1,'TOW-ALLY LEGAL','WE HOOK YOU UP'],[977,-1,'LUCKY SEVENS','ODDS ARE ODD'],[1340,1,'ALL INN','NO VACANCY • EVER']
  ];
  ads.forEach(([s,side,headline,tag],i)=>{
    const p=roadside(s,side*(t.wallOffset+(bay?21:15))),target=t.sampleAt(s-95).pos;
    const yaw=Math.atan2(target.x-p.x,target.z-p.z),map=art.board(headline,tag,i);
    const panel=mesh(new Plane(25.6,9.6),new Basic({map}));
    panel.position.copy(p);panel.position.y+=10;panel.rotation.y=yaw;panel.name=headline;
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
  const clear=(s,side)=>!reserved(id,s,side,length)&&ads.every(([a,b])=>side!==b||Math.abs(s-a)>44);

  if(ca){
    const sea=canvas(1024,1024,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h);
      for(const [k,c] of [[0,'#185dba'],[.65,'#127bc1'],[.91,'#0badd0'],[1,'#63ede1']])grad.addColorStop(k,c);
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      for(let i=0;i<3000;i++){
        g.fillStyle=pick(['#b5ffff55','#03498633','#ffffffaa']);g.fillRect(random()*w,random()*h,random()*14,random()*1.4);
      }
    });
    const ocean=mesh(new Plane(3800,1770),new Basic({map:sea}));
    ocean.rotation.x=-PI/2;ocean.position.z=-1165;ocean.name='Pacific Ocean';
    // Rolling dry grassland underneath the elevated ribbon.
    const grid=new Plane(2150,1540,150,110);grid.rotateX(-PI/2);
    const pos=grid.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i)+335;
      const bluff=399+13*Math.sin(x*.021)+6*Math.cos(x*.046);
      const foothills=ease((Math.hypot(x,z)-505)/190)*ease((z+245)/165);
      const ridge=98+31*Math.sin(x*.022+z*.013)+24*Math.cos(z*.035-x*.012)+16*Math.sin(x*.048+z*.037);
      const height=5+89*ease((z+378)/370)+12*Math.sin(x*.011)*ease((z+320)/290)-20*ease((-z-bluff)/35);
      pos.setXYZ(i,x,height+foothills*ridge,z);
    }
    const uv=grid.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*42,uv.getY(i)*30);
    grid.computeVertexNormals();mesh(grid,new Lit({color:0xe3b559,map:turf}));
    for(let i=0;i<110;i++){
      const x=random()*1800-900,z=-445-random()*750;
      light(vec(x,.45,z),6+random()*33,.17,.95,0x96eeff);
    }
    for(const [x,z,scale] of [[210,-558,1],[375,-650,1.55],[285,-880,1.8],[-105,-545,1],[-250,-720,1.45],[550,-510,.92]]){
      const p=(a,b)=>vec(x+a*scale,b*scale,z);
      ball(p(0,1),14*scale,2.2*scale,4*scale,0x132e5a);
      beam(p(0,1),p(0,31),.32*scale,0xfff3e4);
      const sails=new Geometry(),verts=[];
      for(const [a,b,h] of [[-12,-1,30],[10,1,24]])for(const v of [p(a,4),p(b,4),p(b,h)])verts.push(...v.toArray());
      sails.setAttribute('position',new Attribute(verts,3));mesh(sails,new Basic({color:0xfffbed,side:T.double}));
      light(p(-16,.5),19*scale,.3,1.6,0xe5ffff);
    }
    for(const [x,z] of [[-465,-535],[58,-620],[660,-665],[-420,-487]]){
      for(let j=0;j<7;j++)ball(vec(x+random()*86,-4,z+random()*30),24,16+random()*30,24,0x79574b);
    }
    // Clusters of sea stacks and white surf break up the edge of the bay.
    for(let i=0;i<60;i++){
      const x=i*22-610,z=-440-13*Math.sin(x*.021)-6*Math.cos(x*.046);
      light(vec(x,1,z),18,.25,2.3,0xbbf7ef,.19*Math.cos(x*.021));
      if(Math.cos(i*.52)>.22)shape('stone',vec(x,0,z+5),13,6+6*Math.sin(i*1.5),11,0x9b6141,i);
    }
    scenery=countryside({T,t,roadside,shape,block,beam,ball,canvas,random,pick,clear,vec});
    scenery.mission.map=art.grain('stucco');
    scenery.trunk={map:art.grain('bark')};
  }

  if(bay){
    // Cypress knees, flared trunks, broad crowns and long curtains of Spanish moss.
    for(let s=8;s<length;s+=18+random()*17){
      for(const side of [-1,1]){
        if(!clear(s,side)||side===1&&(s<140||s>length-110||Math.abs(s-1710)<88||Math.abs(s-1840)<36))continue;
        if(side===-1&&[307,683,1220,2455,3020].some(a=>Math.abs(s-a)<43))continue;
        const offset=36+random()*45,k=.82+random()*.94;
        const p=roadside(s,side*Math.max(offset,t.wallOffset+20*k+5));
        const P=(x,y,z)=>vec(p.x+x*k,10+y*k,p.z+z*k);
        beam(P(0,-1,0),P(0,7,0),3.3*k,0x584537);
        beam(P(0,5,0),P(1,21,0),1.54*k,0x4d392b);
        for(let j=0;j<5;j++){
          const a=j*2.4,x=Math.cos(a),z=Math.sin(a),h=18+random()*10;
          beam(P(0,4,0),P(x*5,.1,z*5),1.24*k,0x635243);
          beam(P(0,12,0),P(x*7,h,z*7),.96*k,0x443a2a);
          shape('canopy',P(x*7,h,z*7),9*k,5.4*k,8*k,pick([0x244737,0x40542b,0x516332,0x1b4031]),a);
          for(let m=0;m<4;m++){
            const u=10+random()*4,d=4+random()*6;
            shape('moss',P(x*u,h-d*.6,z*u+m-2),k*.68,k*d,k*.63,pick([0x869051,0x9da368,0x556744]));
          }
        }
      }
    }
    for(let s=0;s<length;s+=4){
      const p=roadside(s,pick([-1,1])*(23+random()*42));p.y=10.72;
      ball(p,2.7,.12,1.7,pick([0x547534,0x70843b,0x81903f]));
      light(vec(p.x+2,10.68,p.z+4),1+random()*6,.1,.32,0xe8c689);
      if(s%16===0)ball(vec(p.x,11,p.z),.55,.53,.55,0xffacca);
    }
    for(let s=0;s<length;s+=14){
      const p=roadside(s,(s%4===0?-1:1)*(32+8*Math.sin(s)));
      for(let j=0;j<7;j++){
        const x=p.x+Math.cos(s+j)*2,z=p.z+Math.sin(j)*2;
        const tip=vec(x+Math.sin(j)*.75,14+Math.sin(j+s),z+.6);
        beam(vec(x,10,z),tip,.13,0x687434);
        if(j%2===0)ball(tip,.22,.65,.22,0x7f4924);
      }
    }
    // Bayou water tower with an elevated dock.
    {
      const {P,angle}=stage(1710,49);
      for(const x of [-8,8])for(const z of [-8,8]){
        beam(P(x,-5,z),P(x,37,z),.8,0x63362c);
        beam(P(-x,5,z),P(x,32,z),.26,0x6d4936);
      }
      ball(P(0,38,0),15,11,15,0xffe3a9);
      shape('tank',P(0,42,0),14,13,14,0xffe3a9);
      ball(P(0,48,0),15,4,15,0xb0472a);
      for(let j=0;j<28;j++)block(P(0,0,j*3),8,.7,2.8,0x865333,angle);
      const logo=canvas(768,220,g=>{
        g.fillStyle='#ffe8bc';g.fillRect(0,0,768,220);g.fillStyle='#18493b';g.font='italic 1000 139px sans-serif';g.textAlign='center';g.fillText('BAYOU',384,164,733);
      });
      const sign=mesh(new Plane(21,6),new Basic({map:logo}));sign.position.copy(P(0,42,14));sign.rotation.y=angle;
    }
    for(let j=0;j<18;j++){
      const x=2.8*Math.sin(j*2.4),z=Math.cos(j*2.4);
      const p=roadside(50+j,24+x);p.y=10.73;
      ball(p,2,.19,1.8,0x547534);ball(vec(p.x,11,p.z+z),.66,.61,.65,0xf1c5b3);
    }
    // A trophy-sized alligator with a racing cap, a huge grin and a checkered flag.
    const {P,angle}=stage(63,40);
    const oval=(a,b,c,x,y,z,color)=>ball(P(a,b,c),x,y,z,color,angle);
    shape('tank',P(0,-3,0),15,14,15,0x86362a);
    shape('tank',P(0,4,0),16,1.6,16,0xffbe36);
    oval(0,15,0,11,15,9,0x25934c);oval(0,15,5,9,12,6,0xd6dc65);
    for(let j=0;j<4;j++)oval(0,10+j*3,10,7,.35,1.2,0xa2b540);
    oval(0,29,0,14,11,12,0x2baf48);
    oval(0,24,10,14,4,11,0xa8d744);oval(0,27,11,14,4.5,11,0x541d2c);
    oval(0,30,11,15,4.5,12,0x58c337);
    for(let j=-5;j<=5;j++){
      const z=11+10*Math.sqrt(1-(j/6)**2);
      beam(P(j*2.42,26.5,z),P(j*2.42,23.6,z),1.12,0xffffde);
    }
    for(const d of [-1,1]){
      oval(d*5.6,33,18,2,1,1.8,0x17462a);
      oval(d*5.3,38,6,5.5,6,5.5,0x66bb35);
      oval(d*5.3,38,9,4.6,5.2,3.9,0xffffe9);oval(d*5.3-1,37.5,12,2.3,3.3,1.6,0x102d25);
      oval(d*5.3-1.55,38.5,13.55,.83,.83,.52,0xffffff);
      beam(P(d*8,17,1),P(d*16,24,3),3,0x45b845);
      oval(d*16,24,3,3.2,3.4,3,0x92d742);
    }
    oval(0,43,0,10,5,9,0xd82227);oval(-2,43,7,12,.86,10,0xfe3423);
    for(const side of [-1,1]){
      for(let i=0;i<5;i++)oval(side*(8+i*.92),30.3+Math.sin(i),19-i*.97,.62,.55,.47,0x328131);
      for(let i=0;i<3;i++)oval(side*(15+i),25+Math.sin(i),5,.73,1.06,1.5,0xb3ec72);
    }
    for(let i=0;i<30;i++){
      const a=i*TAU/30;
      for(let j=0;j<2;j++)block(P(15*Math.sin(a),1.1+j*1.7,15*Math.cos(a)),3.2,1.7,.45,(i+j)%2?0x142137:0xfff6d5,angle+a);
    }
    beam(P(16,17,3),P(16,54,3),.52,0xe8dfc7);
    for(let x=0;x<6;x++)for(let y=0;y<4;y++)block(P(17.5+x*3,43+y*3,3),3,3,.42,(x+y)%2?0x15152a:0xffffff,angle);
  }

  if(nv){
    const pink=0xff2691,ice=0x5cffff,amber=0xffcc43,chrome=0xc3d9ef;
    // A ring of neon hotel towers and stepped mesas.
    for(let s=0;s<length;s+=21+random()*17){
      const {P,angle}=stage(s,105+random()*95);
      const w=14+random()*25,h=25+random()*86,color=pick([pink,ice,amber,0xb777ff]);
      if(s>570&&s<1190){
        for(let i=0;i<5;i++)shape('stone',P(0,-15+i*10,0),66-i*8,20,64-i*9,pick([0x873547,0xb75343,0xdb6540]),angle);
        continue;
      }
      shape('hotel',P(0,h/2-25,0),w,h+30,29,0xffffff,angle);
      block(P(0,h-8,0),w*.7,4,23,0x2b1c37,angle);
      beam(P(0,h-7,0),P(0,h+8,0),.26,0x684b85);
      light(P(0,h+8,0),.84,1,.84,0xff335a);
      light(P(0,h-10,0),w+1,1.6,30,color,angle);
      for(const d of [-1,1]){
        light(P(-w/2,h/2-10,d*14.5),1,h,1,color);
        for(let y=0;y<h-16;y+=17){
          light(P(-w/2-.2,y,0),.5,.57,26,pick([color,0x634576,0xffc082]),angle);
          light(P(0,y,14.6*d),w-2,.57,.5,pick([color,0x573455,0xffbee9]),angle);
        }
      }
    }
    for(let s=180;s<length-35;s+=26){
      const d=pick([-1,1]);
      if(!clear(s,d)||d===1&&[410,811,1020,1492].some(a=>Math.abs(s-a)<31))continue;
      const {P}=stage(s,d*(25+random()*15)),h=12+random()*12;
      beam(P(0,-10,0),P(2,h,0),.83,0x62293d);
      for(let j=0;j<8;j++){
        const a=j*2.4,x=Math.sin(a),z=Math.cos(a),y=h+random()*6;
        frond(P(2,h,0),P(2+x*6,y,z*6),1.4,0x165344);
        frond(P(2+x*6,y,z*6),P(2+x*10,y-4,z*10),1.35,0x238058);
        for(let k=1;k<=3;k++)for(const side of [-1,1]){
          const u=1.2*k;
          frond(P(2+x*(6+u),y-u,z*(6+u)),P(2+x*(6+u)+side*z*1.75,y-u-1.7,z*(6+u)-side*x*1.75),.44,0x287d66);
        }
      }
      for(let j=0;j<7;j++)shape('bulb',P(j*.27,j*h/7,0),.94,.29,.94,j%2?pink:ice);
    }
    // Infield desert garden with sandstone outcrops and saguaro silhouettes.
    for(let s=0;s<length;s+=16){
      const {P,angle}=stage(s,-55+12*Math.sin(s));
      for(let k=0;k<5;k++)shape('stone',P(3*k,-6,3*k),7,3+4*Math.abs(Math.sin(s+k)),8,0xb95842,angle+k);
      if(s%48)continue;
      beam(P(0,-11,0),P(0,9,0),1.14,0x225549);
      for(const d of [-1,1]){
        beam(P(0,0,0),P(d*3,2+d,0),.75,0x266455);
        beam(P(d*3,2+d,0),P(d*3,6+d,0),.75,0x266455);
      }
    }
    // Keep each buttress outside the banked walls. Span the road high overhead.
    for(let s=82;s<=132;s+=10){
      const {P,angle}=stage(s,0);
      for(const d of [-1,1]){
        for(let j=0;j<6;j++)shape('stone',P(d*(37-j*.8),j*5-3,0),14+random()*2,8,13,pick([0x964131,0xb04833,0xe1763f]),angle);
        shape('stone',P(d*25,20,0),12,7,12,0xca5936,angle);
        for(let j=0;j<3;j++)shape('stone',P(d*(33+7*j),19+j*6,0),9,10+7*Math.sin(s+j),12,0xbc553b,angle+.3*j);
      }
      shape('stone',P(0,26,0),33,9+random()*2,14,0xb85337,angle);
      for(let j=-3;j<=3;j++)shape('stone',P(j*8,23+Math.cos(j)*4,7),7,7,10,j%2?0xc75b35:0x984236,angle+j);
      shape('stone',P(2,35,0),25,6,12,0xe48148,angle);
    }
    for(let s=68;s<=148;s+=10){
      const r=t.sampleAt(s),c=s%20===8?ice:pink;
      for(const d of [-1,1]){
        const a=at(r,d*16.3),b=at(r,d*16.3,9),e=at(r,d*10,13);
        beam(a,b,.34,c,true);beam(b,e,.34,c,true);beam(e,at(r,0,13),.34,c,true);
      }
    }
    const {P,angle}=stage(57,34);
    const suit=(x,y,z,w,h,d,c)=>block(P(x,y,z),w,h,d,c,angle);
    const oval=(x,y,z,w,h,d,c)=>ball(P(x,y,z),w,h,d,c,angle);
    const tube=(a,b,r,c)=>beam(P(...a),P(...b),r,c,true);
    shape('tank',P(0,-2,0),14,10,14,0x453058);
    for(let j=0;j<3;j++)shape('tube',P(0,j,0),15,.37,15,[pink,amber,ice][j]);
    for(const d of [-1,1]){
      beam(P(d*6,4,0),P(d*3.5,20,0),3.1,chrome);
      oval(d*6,5,2,4,3.1,6.7,0x53628d);
      tube([d*8,5,1],[d*5.8,19,1],.32,ice);
    }
    suit(0,26,0,14,16,9,chrome);
    suit(0,19,0,15,3,10,0x4c3451);suit(0,19,5.2,5,3.4,1,amber);
    for(const d of [-1,1]){
      tube([d*6,32,4.8],[0,28,4.8],.55,pink);
      tube([d*6.8,20,4.7],[d*6.8,32,4.7],.25,ice);
    }
    for(let j=0;j<3;j++)shape('bulb',P(0,23+2*j,4.7),.6,.6,.6,amber);
    beam(P(-6,31,0),P(-13,35,0),2.54,chrome);
    beam(P(-13,35,0),P(-14,43,1),2.3,chrome);
    oval(-14,44,1,2.7,3.6,2.7,chrome);
    beam(P(6,31,0),P(13,26,0),2.66,chrome);
    beam(P(13,26,0),P(17,32,1),2.24,chrome);
    oval(17,32,1,2.5,3,2.6,chrome);
    oval(0,38,0,6.5,7,6.5,chrome);oval(0,33,0,8,2.1,7,0xdc1943);
    oval(0,39,5,6,1.8,2.7,0x201a3d);
    tube([-5,39,7],[5,39,7],.39,ice);
    for(const d of [-1,1])oval(2*d,36.2,6,2.6,1.12,1.3,0x4f4563);
    oval(0,43,0,13,1.2,10,0xebfaff);oval(0,46,0,7,6,6,chrome);
    shape('tube',P(0,44.5,0),7.65,1.3,7.65,pink);
    // Brim piping, shirt fringe, boot stitching and a luminous star buckle.
    for(const d of [-1,1]){
      for(let i=0;i<5;i++)tube([d*(2+i),31+i*.6,4.8],[d*(2+i),29+i*.6,4.8],.14,amber);
      for(let i=0;i<4;i++)tube([d*(4.5+i),6.2,7.5],[d*(5.2+i),5.2,7.5],.15,ice);
    }
    const star=j=>[2*Math.sin(j*TAU/5),19+2*Math.cos(j*TAU/5),5.84];
    for(let j=0;j<5;j++)tube(star(j),star(j+2),.19,pink);
    const loop=a=>[20+11*Math.cos(a),43+12*Math.sin(a),1];
    for(let j=0;j<40;j++)tube(loop(TAU*j/40),loop(TAU*(j+1)/40),.36,amber);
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
  for(const {kind,list} of batches.values()){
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
    const batch=new Instances(geo,glow?new Basic({map}):new Lit({flatShading:rugged,map,alphaTest:scenery[kind]?.alphaTest??0}),list.length);
    list.forEach(([mat,c],i)=>{batch.setMatrixAt(i,mat);batch.setColorAt(i,c)});
    batch.name=kind;
    batch.castShadow=['oak','trunk','vine','box','mission','tank','canopy','stone','leaf'].includes(kind);
    batch.receiveShadow=!glow;t.group.add(batch);
  }
  trackside(T,t,id,art);
  return t;
}
