// Distance along the lap (m), offset from centre (m, positive to the right).
// Open the entry, touch the inside, then unwind toward the next corner.
// Each bend records turn-in, release, and advisory speed at 0/100% realism.
const routes={
  parkway:{
    line:[[0,1],[143,5],[300,-4],[690,-5],[855,-3],[1100,6],[1170,5],[1395,-6],[1460,-5],[1520,0]],
    bends:[[1175,1460,84,75]]
  },
  iron:{
    line:[[0,4],[85,5],[175,0],[275,-4],[365,-2],[465,4],[608,5],[698,0],[798,-4],[888,-2],[988,4]],
    bends:[[98,395,82,75],[621,918,82,75]]
  },
  golden:{
    line:[[0,-3],[165,3],[246,5],[346,-5.5],[400,-2],[495,-5],[571,-3],[665,5],[744,2],[842,-5],
      [1035,-3],[1230,-3],[1340,-5],[1434,5],[1555,4],[1690,-5],[1910,-2],[2070,1],[2390,-5],[2540,2]],
    bends:[[278,513,81,72],[619,697,84,78],[785,883,84,78],[1367,1463,83,77],[1604,1769,83,76]]
  },
  silver:{
    line:[[0,3],[175,5],[354,-4],[446,0],[576,-5],[740,3],[995,3],[1140,6],[1255,-4],[1350,2],[1492,-5.5],[1618,4]],
    bends:[[277,624,87,83],[1196,1315,84,79],[1405,1536,82,74]]
  },
  black:{
    line:[[0,-2],[335,4],[660,-5],[854,1],[1063,-6],[1320,4],[1970,4],[2295,-6],[2510,1],[2750,-5],[3070,4]],
    // Broad, banked sweepers. Hold the throttle in clean air.
    bends:[[430,794,91,90,false],[947,1201,90,89,false],[2164,2410,90,89,false],[2580,2940,91,90,false]]
  }
};
const clamp=x=>Math.max(0,Math.min(1,x));
const wrap=(s,n)=>((s%n)+n)%n;
const route=t=>t.guide||routes[t.ironworks?'iron':t.id||'parkway'];

export function offset(t,s){
  const {line}=route(t),length=t.totalLength;
  s=wrap(s,length);
  const i=line.findIndex(p=>p[0]>s);
  const [a,x]=line[i<0?line.length-1:i-1], [b,y]=i<0?[length,line[0][1]]:line[i];
  const u=(s-a)/(b-a);
  return x+(y-x)*u*u*(3-2*u);
}

export const cues={
  gas:['Accelerate',0x20f582],lift:['Lift',0xffc122],brake:['Brake',0xff313b],
  start:['Start drift',0x39dcff],hold:['Hold drift',0x39dcff],exit:['End drift',0xd790ff]
};
// Estimate braking distance from current speed, anticipating the sharper
// second apex of linked bends. Never request a slide when crawling.
export function action(t,s,speed,level,wear=0){
  const n=t.totalLength;
  s=wrap(s,n);
  let cue='gas';
  for(const [entry,end,low,high,drift=true] of route(t).bends){
    const target=(low+(high-low)*level)*(1-.045*wear);
    const ahead=wrap(entry-s,n),past=wrap(s-entry,n);
    const loss=speed-target;
    const braking=Math.max(0,(speed*speed-target*target)/(2*(14+level*5)));
    if(ahead>0&&ahead<Math.min(161,braking+speed*.42)&&loss>1)
      return loss>4&&ahead<braking+10?'brake':'lift';
    if(past<end-entry){
      if(!drift)return loss>2?'lift':'gas';
      if(speed<target*.79)return 'gas';
      if(end-entry-past<=32)return 'exit';
      if(past<32)return 'start';
      cue='hold';
    }
  }
  return cue;
}

// A single dynamic mesh follows the actual banked road surface. Submit
// only the section ahead of the car, including the wrap at start/finish.
export function racingLine(T,t){
  const count=Math.ceil(t.totalLength/1.5),step=t.totalLength/count;
  const samples=Array.from({length:count},(_,i)=>{
    const s=i*step,r=t.sampleAt(s);
    return {s,p:r.pos.clone().addScaledVector(r.right,offset(t,s)).addScaledVector(r.up,.084),right:r.right};
  });
  const sections=Math.ceil(218/step),geo=new T.Geometry();
  const position=new T.Attribute(new Float32Array(sections*12*3),3);
  const color=new T.Attribute(new Float32Array(sections*12*4),4);
  geo.setAttribute('position',position);geo.setAttribute('color',color);
  const mat=new T.Basic({transparent:true,vertexColors:true,depthWrite:false,side:T.double,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,forceSinglePass:true});
  const mesh=new T.Mesh(geo,mat);mesh.name='Racing line';mesh.frustumCulled=false;
  const colors=Object.fromEntries(Object.entries(cues).map(([k,v])=>[k,new T.Color(v[1])]));
  const white=new T.Color(0xffffff);
  let v,alpha;
  function point({p,right},x,c,a){
    position.setXYZ(v,p.x+x*right.x,p.y+x*right.y,p.z+x*right.z);
    color.setXYZW(v++,c.r,c.g,c.b,a*alpha);
  }
  function draw(player,level){
    const {s,speed}=player,wear=player.raceWear?.wear||0;
    const start=Math.floor(wrap(s,t.totalLength)/step)-5;
    v=0;
    for(let i=0;i<sections;i++){
      const j=wrap(start+i,count),a=samples[j],b=samples[(j+1)%count];
      alpha=clamp((sections-i)/32)*clamp(i/4);
      const c=colors[action(t,a.s,speed,level,wear)];
      point(a,-1.14,c,.49);point(a,1.14,c,.49);point(b,-1.14,c,.49);
      point(b,-1.14,c,.49);point(a,1.14,c,.49);point(b,1.14,c,.49);
      if(j%7===0){
        // Forward-pointing notches remain legible on light concrete.
        for(const side of [-1,1]){
          point(a,.98*side,white,.92);point(b,0,white,.92);point(a,.39*side,white,.92);
        }
      }
    }
    geo.setDrawRange(0,v);position.needsUpdate=color.needsUpdate=true;
    const now=action(t,s,speed,level,wear);
    return now==='start'&&player.isDrifting?'hold':now;
  }
  return {mesh,draw,dispose(){mesh.removeFromParent();geo.dispose();mat.dispose()}};
}
