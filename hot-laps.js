// Local solo prototypes only. Use the approved centerlines from Quick Race.
// Height knots use lap fraction and metres. Bank zones give roll-in, hold,
// release, level and signed degrees (positive raises the right edge).
import {artwork} from './surfaces.js?v=1';

const profiles={
  'Moonshine Run':{
    key:'moonshine',short:'MOONSHINE',color:0x057e84,
    heights:[[0,0],[.105,1],[.235,27],[.38,68],[.46,79],[.54,70],[.67,86],[.76,61],[.85,34],[.955,3],[1,0]],
    banks:[[.103,.164,.235,.28,8],[.339,.385,.425,.456,7],[.463,.501,.547,.583,-6],
      [.59,.638,.68,.709,5],[.71,.745,.79,.822,8],[.827,.85,.895,.917,-5],[.923,.948,.966,.996,4]],
    drifts:[]
  },
  'Motor City Mile':{
    key:'motor',short:'MOTOR CITY',color:0x1b54ad,heights:[[0,0],[1,0]],banks:[],drifts:[242,1047]
  },
  'Stampede Speedway':{
    key:'stampede',short:'STAMPEDE',color:0xb83227,
    heights:[[0,0],[.08,1],[.155,1],[.23,6],[.32,6],[.415,0],[.585,0],[.68,6],[.77,6],[.845,1],[.92,1],[1,0]],
    banks:[[.046,.071,.093,.121,9],[.158,.223,.335,.394,28],[.606,.665,.777,.842,28],[.879,.907,.929,.954,9]],
    drifts:[186,467,1545,2206]
  },
  'Three Pines Raceway':{
    key:'pines',short:'THREE PINES',color:0x137655,
    heights:[[0,0],[.115,0],[.23,8],[.385,3],[.54,13],[.69,4],[.785,8],[.924,0],[1,0]],
    banks:[[.14,.19,.247,.293,14],[.485,.532,.57,.613,9],[.7,.75,.824,.87,7]],
    drifts:[653]
  },
  'Coconut Beach Speedway':{
    key:'beach',short:'COCONUT BEACH',color:0x007e9c,
    heights:[[0,1.8],[.12,1.5],[.21,7],[.35,7],[.428,0],[.572,0],[.65,7],[.79,7],[.88,1.5],[1,1.8]],
    banks:[[.125,.199,.351,.415,30],[.585,.649,.801,.875,30]],apron:9,drifts:[]
  },
  'Red Rock Canyon':{
    key:'redrock',short:'RED ROCK',color:0xb14623,
    heights:[[0,0],[.085,0],[.2,7],[.315,10],[.47,19],[.637,9],[.735,11],[.93,0],[1,0]],
    banks:[[.09,.15,.294,.358,18],[.426,.464,.484,.53,10],[.64,.706,.835,.895,20]],
    drifts:[249,934,1360]
  },
  'Port Liberty Circuit':{
    key:'liberty',short:'PORT LIBERTY',color:0x233f93,
    heights:[[0,0],[.095,0],[.18,2],[.28,1],[.361,6],[.424,5],[.535,1],[.65,0],[.713,2],[.79,0],[.89,1],[1,0]],
    banks:[[.12,.16,.206,.261,3],[.306,.36,.384,.405,2],[.424,.435,.446,.464,2],
      [.478,.497,.535,.559,-3],[.564,.581,.6,.616,2],[.641,.67,.7,.731,3],
      [.745,.77,.8,.818,3],[.826,.836,.849,.873,-3],[.891,.916,.935,.953,3]],
    drifts:[419,1040,1353,1540,2055,2385,2636,2850]
  },
  'Carolina Crown Speedway':{
    key:'crown',short:'CAROLINA CROWN',color:0x66318b,
    heights:[[0,0],[.065,0],[.17,5],[.35,5],[.481,0],[.61,0],[.72,6],[.813,6],[.94,0],[1,0]],
    banks:[[.078,.153,.372,.443,22],[.627,.71,.835,.907,26]],drifts:[1475]
  },
  'Glacier Raceway':{
    key:'glacier',short:'GLACIER',color:0x006391,
    heights:[[0,3],[.09,5],[.14,1],[.22,4],[.29,0],[.34,9],[.43,47],[.46,52],[.53,88],
      [.59,110],[.63,105],[.72,66],[.78,45],[.83,37],[.89,12],[.95,4],[1,3]],
    drifts:[410,986,1514,2472,3133,3735,4155]
  }
};
export function localCourses(plans){
  const courses={};
  for(const plan of plans){
    const profile=profiles[plan.name];
    if(!profile)continue;
    const key='hot-'+profile.key;
    courses[key]={...plan,...profile,key,laps:8};
  }
  return courses;
}
function smooth(x){
  x=Math.max(0,Math.min(1,x));
  return x*x*(3-2*x);
}
function bankAt(course,f){
  if(course.bankAt)return course.bankAt(f);
  const base=course.apron ? course.apron*(1-smooth((Math.min(f,1-f)-.097)/.079)) : 0;
  for(const [start,full,release,end,angle] of course.banks){
    if(f>=start&&f<=end)return base+(angle-base)*smooth(Math.min((f-start)/(full-start),(end-f)/(end-release)));
  }
  return base;
}
// Monotone cubic interpolation preserves the authored crests without a kink.
function heightAt(points,f){
  const j=points.findIndex(([x])=>x>f);
  if(j<1)return points[0][1];
  const slope=i=>(points[i+1][1]-points[i][1])/(points[i+1][0]-points[i][0]);
  function tangent(i){
    if(!i||i===points.length-1)return 0;
    const a=slope(i-1),b=slope(i);
    return a*b>0?2*a*b/(a+b):0;
  }
  const [x,h]=points[j-1],[y,k]=points[j],v=(f-x)/(y-x);
  return h+(k-h)*smooth(v)+(y-x)*v*(1-v)*((1-v)*tangent(j-1)-v*tangent(j));
}
// Sample the actual C, Q, L, H, V and circular A commands of the nine drawings.
// Local +X is screen down. Local -Z is screen right, as on the game's minimap.
function planPoints(T,path){
  const tokens=path.split(/\s+/),points=[];
  const pair=()=>[+tokens.shift(),+tokens.shift()];
  let a;
  while(tokens.length){
    const e=tokens.shift(),x=+e.slice(1),op=e[0];
    if(op==='Z')break;
    if(op==='M'){a=[x,+tokens.shift()];continue}
    let at,d;
    if(op==='A'){
      const [ry,rot,large,sweep]=tokens.splice(0,4).map(Number);
      d=pair();
      if(ry!==x||rot||large||sweep||d[0]!==a[0]||Math.abs(d[1]-a[1])!==2*x)throw Error('Expected a semicircle');
      const cy=(a[1]+d[1])/2,angle=a[1]>cy?Math.PI/2:-Math.PI/2;
      at=t=>[a[0]+x*Math.cos(angle-Math.PI*t),cy+x*Math.sin(angle-Math.PI*t)];
    }else{
      const b=op==='V'?[a[0],x]:[x,op==='H'?a[1]:+tokens.shift()];
      if(op==='C'){
        const c=pair();d=pair();
        at=t=>{const v=1-t;return a.map((p,i)=>v**3*p+3*t*v*v*b[i]+3*t*t*v*c[i]+t**3*d[i])};
      }else if(op==='Q'){
        d=pair();at=t=>a.map((p,i)=>(1-t)**2*p+2*(1-t)*t*b[i]+t*t*d[i]);
      }else if('LHV'.includes(op)){
        d=b;at=t=>a.map((p,i)=>p+t*(d[i]-p));
      }else throw Error('Unknown route command '+op);
    }
    for(let j=0;j<400;j++){
      const [p,q]=at(j/400);
      points.push(new T.Vec(q,0,-p));
    }
    a=d;
  }
  if(points[0].x!==a[1]||points[0].z!==-a[0])throw Error('Open course');
  return points;
}
function resample(raw,n){
  const distances=[0];
  for(let i=0;i<raw.length;i++)distances.push(distances[i]+raw[i].distanceTo(raw[(i+1)%raw.length]));
  let k=0;
  return Array.from({length:n},(_,i)=>{
    const s=distances.at(-1)*i/n;
    while(distances[k+1]<=s)k++;
    return raw[k].clone().lerp(raw[(k+1)%raw.length],(s-distances[k])/(distances[k+1]-distances[k]));
  });
}
export function geometry(T,prototype,course){
  const target=course.miles*1609.344,N=Math.ceil(target/1.35);
  const track=Object.assign(Object.create(prototype),{
    id:course.key,group:new T.Group(),roadHalfWidth:11.75,curbWidth:2,wallOffset:13.75,
    minimapPoints:[],bounds:{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity},
    tunnelEntry:-2,tunnelExit:-1,tunnelShade:()=>0,shutter:{value:0},tide:{value:0},
    surfaceLight:()=>[1,1,1],updateScenery(){}
  });
  const raw=resample(planPoints(T,course.path),N),origin=raw[0];
  // Smooth tangent steps at path joins over a few metres, including the seam.
  const positions=raw.map((p,i)=>{
    const q=p.clone().multiplyScalar(6);
    for(let j=1;j<=5;j++)q.addScaledVector(raw[(i+j)%N],6-j).addScaledVector(raw[(i-j+N)%N],6-j);
    return q.multiplyScalar(1/36).sub(origin);
  });
  const next=i=>positions[(i+N)%N],measure=()=>positions.reduce((n,p,i)=>n+p.distanceTo(next(i+1)),0);
  const scale=target/measure();
  positions.forEach((p,i)=>{p.multiplyScalar(scale);p.y=heightAt(course.heights,i/N)});
  const fix=target/measure();
  positions.forEach(p=>p.multiplyScalar(fix));
  let distance=0;
  const up=new T.Vec(0,1,0);
  track.samples=positions.map((pos,i)=>{
    const a=pos.clone().sub(next(i-1)),b=next(i+1).clone().sub(pos);
    a.y=b.y=0;
    const curvature=(a.x*b.z-a.z*b.x)/(a.length()*b.length()*(a.length()+b.length())*.5);
    const tangent=next(i+1).clone().sub(next(i-1)).normalize();
    const bank=bankAt(course,i/N)*Math.PI/180;
    const right=tangent.clone().cross(up).normalize();
    const normal=right.clone().cross(tangent).normalize();
    right.multiplyScalar(Math.cos(bank)).addScaledVector(normal,Math.sin(bank)).normalize();
    const row={s:distance,pos,bank,tangent,right,up:right.clone().cross(tangent).normalize(),curvature};
    distance+=pos.distanceTo(next(i+1));
    if(i%5===0)track.minimapPoints.push(pos);
    const bb=track.bounds;
    bb.minX=Math.min(bb.minX,pos.x);bb.maxX=Math.max(bb.maxX,pos.x);
    bb.minZ=Math.min(bb.minZ,pos.z);bb.maxZ=Math.max(bb.maxZ,pos.z);
    return row;
  });
  track.totalLength=distance;track.checkpointS=distance/2;
  const line=[[0,0]];
  for(let s=25;s<target-25;s+=25){
    const bend=track.sampleAt(s+8).curvature;
    line.push([s,Math.max(-4,Math.min(4,bend*530))]);
  }
  track.guide={line,bends:course.drifts.map((s,i)=>[s,Math.min(s+190,(course.drifts[i+1]??target)-10),88,72])};
  return track;
}

// Test surface: stock asphalt, painted edges, safety walls and a timing stripe.
// Both edges use exactly the same banked coordinate frame as the player's wheels.
function buildRoad(T,track,course){
  const rows=track.samples,N=rows.length,total=track.totalLength;
  const at=(r,x,h=0)=>r.pos.clone().addScaledVector(r.right,x).addScaledVector(r.up,h);
  const mesh=(geometry,material)=>{
    material.side=T.double;
    const obj=new T.Mesh(geometry,material);
    obj.receiveShadow=!!material.isMeshLambertMaterial;
    track.group.add(obj);
    return obj;
  };
  function strip(samples,pair,material,uv=(f,side)=>[side,f]){
    const xyz=[],coords=[],indices=[];
    samples.forEach((r,i)=>{
      const [left,right]=pair(r);
      xyz.push(...left.toArray(),...right.toArray());
      const f=i===samples.length-1?1:r.s/total;
      coords.push(...uv(f,0,i),...uv(f,1,i));
      const j=i*2;
      if(i)indices.push(j-2,j-1,j,j-1,j+1,j);
    });
    const geo=new T.Geometry();
    geo.setAttribute('position',new T.Attribute(xyz,3));
    geo.setAttribute('uv',new T.Attribute(coords,2));
    geo.setIndex(indices);geo.computeVertexNormals();
    mesh(geo,material);
  }
  function texture(w,h,paint){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
    const tex=new T.Texture(c);tex.colorSpace=T.srgb;
    tex.wrapS=tex.wrapT=T.repeat;tex.anisotropy=4;tex.needsUpdate=true;
    return tex;
  }
  const wall=track.wallOffset,art=artwork(T,course.key);
  const pavement=new T.Lit({map:art.pavement()});
  const ring=[...rows,rows[0]],tiles=Math.round(total/31);
  track.motionSurface(pavement,total/tiles);
  strip(ring,r=>[at(r,-wall),at(r,wall)],pavement,(f,u)=>[u,f*tiles]);
  const boundary=texture(1024,96,(ctx,w,h)=>{
    const shade=ctx.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#fdfdf4');shade.addColorStop(.68,'#d8d6d1');shade.addColorStop(1,'#85878c');
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#'+course.color.toString(16).padStart(6,'0');
    ctx.fillRect(0,0,w,18);ctx.fillRect(0,73,w,15);
    for(let j=0;j<w;j+=256){
      ctx.fillStyle='#2c344860';ctx.fillRect(j,0,2,h);
      ctx.fillStyle='#686a74';for(const y of [28,63])ctx.fillRect(j+9,y,5,4);
    }
    ctx.fillStyle='#ffd52e';ctx.fillRect(0,0,80,18);
  });
  const curb=new T.Lit({map:boundary}),cap=new T.Lit({color:course.color}),support=new T.Lit({color:0x808b91});
  const markers=new T.Basic({color:0xffcb1d});
  const ink=new T.Basic({color:0x122043});
  const repeats=Math.round(total/17);
  const floorY=-10;
  for(const side of [-1,1]){
    const x=side*wall,top=1.08;
    strip(ring,r=>[at(r,x),at(r,x,top)],curb,(f,y)=>[f*repeats,y]);
    strip(ring,r=>[at(r,x,top),at(r,x+side*.36,top)],cap);
    strip(ring,r=>{
      const p=at(r,x+side*.36,top),q=p.clone();q.y=floorY;
      return [p,q]
    },support);
    // Low, track-mounted chevrons on the outside of the changing radius.
    const arrows=[],backs=[];
    for(let i=0;i<N;i+=10){
      const r=rows[i],start=r.s;
      if(side*track.sampleAt(start+10).curvature>-.0036)continue;
      const pos=(s,h,depth)=>at(track.sampleAt(start+s),x-side*depth,h).toArray();
      const quad=(list,a,b,c,d)=>list.push(...a,...b,...c,...a,...c,...d);
      quad(backs,pos(-1.8,.08,.14),pos(1.8,.08,.14),pos(1.8,1.06,.14),pos(-1.8,1.06,.14));
      for(const u of [-1.55,-.55,.45]){
        for(const y of [.16,.98])quad(arrows,pos(u,y,.19),pos(u+.49,y,.19),pos(u+1.01,.57,.19),pos(u+.52,.57,.19));
      }
    }
    for(const [positions,material] of [[arrows,markers],[backs,ink]]){
      if(!positions.length)continue;
      const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(positions,3));mesh(geo,material);
    }
  }
  const usa=course.key==='hot-liberty';
  const stripe=texture(usa?1900:1024,usa?1000:128,(ctx,w,h)=>{
    ctx.fillStyle='#fffef3';ctx.fillRect(0,0,w,h);
    if(!usa){
      ctx.fillStyle='#081226';
      for(let y=0;y<4;y++)for(let x=y%2;x<32;x+=2)ctx.fillRect(x*32,y*32,32,32);
      return;
    }
    ctx.fillStyle='#cc2339';
    for(let y=0;y<13;y+=2)ctx.fillRect(0,y*h/13,w,h/13);
    ctx.fillStyle='#112969';ctx.fillRect(0,0,w*.4,7*h/13);ctx.fillStyle='white';
    for(let y=0;y<9;y++)for(let x=0;x<6-y%2;x++){
      const cx=(x+.5+(y%2)/2)*w/15,cy=(y+1)*7*h/130;
      ctx.beginPath();
      for(let k=0;k<10;k++){
        const t=k*Math.PI/5,r=k%2?9:24;ctx.lineTo(cx+Math.sin(t)*r,cy-Math.cos(t)*r);
      }
      ctx.fill()
    }
  });
  const span=usa?12.4:3;
  strip(Array.from({length:17},(_,i)=>track.sampleAt(span*(i/16-.5))),
    r=>[at(r,-11.75,.025),at(r,11.75,.025)],
    new T.Basic({map:stripe,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),(f,x,i)=>[x,i/16]);
  const ground=mesh(new T.Plane(8000,8000),new T.Lit({color:0x789663}));
  ground.rotation.x=-Math.PI/2;ground.position.y=floorY;
}

export function wrapSelector(game,T,select,courses){
  const prototype=Object.getPrototypeOf(game.track);
  let current=null;
  function release(){
    if(!current)return;
    const resources=new Set();
    current.group.traverse(obj=>{
      if(!obj.isMesh)return;
      resources.add(obj.geometry);resources.add(obj.material);
      if(obj.material.map)resources.add(obj.material.map);
    });
    for(const resource of resources)resource.dispose();
    current=null;
  }
  return choice=>{
    const course=courses[choice];
    if(!course){
      select(choice);release();return;
    }
    if(current?.id===choice)return;
    const next=geometry(T,prototype,course);
    buildRoad(T,next,course);
    select(false);release();
    game.scene.remove(game.track.group);
    game.track=current=next;
    game.scene.add(next.group);
    game.scene.background=new T.Color(0xb4d9ed);
    game.scene.fog=new T.Fog(0xb4d9ed,235,970);
    document.title='Stock Car Fever — '+course.name;
  };
}
