// Golden State only. The 111 m grandstand has real tier seats and aisles;
// the audience uses individually authored original cutout artwork (not dots
// or a full-row print). The pilot must be inspected in normal Chase Cam before
// activation of all bays. No road/physics/UI state or shared rendering edits.
export const GOLDEN_CROWD_PILOT=false;
const ATLAS=2048,CELL=512,ROWS=10;
// [alpha left,top,right,bottom] in each 512 cell, with feet bottom datum.
// Exact authored frames supplied by the original artwork layout below.
const ART_BOUNDS=[[121,48,391,464],[144,48,367,464],[123,48,388,464],[114,48,397,464],
  [135,48,377,464],[109,48,403,464],[126,48,386,464],[118,48,393,464],
  [113,48,399,464],[135,48,377,464],[122,48,390,464],[127,48,385,464],
  [168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]];
const HIP=[.39,.39,.40,.41,.40,.37,.40,.40,.39,.39,.38,.40,.49,.52,.49,.51];
const AISLE_WIDTH=1.70;
const randGen=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

function crowdAtlas(T,art){
  const map=art.texture('finish-original-crowd',4,4,({g,w,h})=>g.clearRect(0,0,w,h));
  map.name='Golden finish: original seated spectator atlas';
  // One shared texture and lit depth-writing material; no blended layers.
  map.wrapS=map.wrapT=1001; // ClampToEdgeWrapping; all cells have alpha gutters.
  map.anisotropy=4;
  map.userData={authored:false,asset:'assets/golden-finish/crowd-atlas.webp',cells:16};
  if(typeof Image!=='undefined'){
    const im=new Image();
    im.onload=()=>{map.dispose?.();map.source=new map.source.constructor(im);map.needsUpdate=true;map.userData.authored=true;map.dispatchEvent({type:"golden-art-ready"});};
    im.onerror=()=>console.error('Golden original crowd atlas failed to load');
    im.src=new URL('./assets/golden-finish/crowd-atlas.webp',import.meta.url).href;
  }
  return map;
}

// Surface-specific baked weathering; meter-scale UV repetition, no painted
// people. The shade is generated once and is deliberately restrained so that
// it reads as material rather than another decorative grid.
export function goldenStandMaterials(T,art){
  const concrete=art.texture('finish-weathered-concrete',256,128,({g,w,h,rect,rand})=>{
    rect(0,0,w,h,'#b6b0a2');
    for(let i=0;i<4800;i++){
      const x=rand()*w,y=rand()*h,r=.35+rand()*1.15;
      const col=rand()<.58?'rgba(63,59,50,.15)':'rgba(247,244,226,.25)';
      rect(x,y,r,r*.75,col);
    }
    for(let i=0;i<100;i++){
      const x=rand()*w,y=rand()*h,wide=4+rand()*30,tall=.5+rand()*6;
      rect(x,y,wide,tall,'rgba(85,77,60,.055)');
    }
    // Fine worn aggregate and one subtle expansion joint per four metres.
    rect(0,0,1.5,h,'#8b877b');rect(2,0,.7,h,'#d1cbbd');
    for(let i=0;i<250;i++)rect(rand()*w,rand()*h,rand()*7,.5,'#77736622');
  });
  const seat=art.texture('finish-enamel-seat',256,64,({w,h,rect,rand,gradient})=>{
    rect(0,0,w,h,gradient([[0,'#7ca38c'],[.14,'#608e78'],[.72,'#477861'],[1,'#365947']]));
    for(let i=0;i<540;i++)rect(rand()*w,rand()*h,.6+rand()*7,.3+rand()*1.5,rand()<.68?'#dce6cd1e':'#162f2321');
    rect(0,1,w,1.2,'#c3d6b85f');rect(0,h-2,w,1.7,'#213b32a0');
  });
  const paving=art.texture('finish-worn-apron-gravel',256,256,({w,h,rect,rand})=>{
    rect(0,0,w,h,'#aa987d');
    for(let i=0;i<5400;i++){
      const x=rand()*w,y=rand()*h,s=.5+rand()*2.2;
      rect(x,y,s,s*.7,rand()<.5?'#e1d3b548':'#5d524448');
    }
    for(let i=0;i<120;i++)rect(rand()*w,rand()*h,3+rand()*14,1+rand()*4,'#70675a20');
  });
  return {
    deck:new T.Lit({map:concrete,color:0xe4dfd2}),face:new T.Lit({map:concrete,color:0xb8b8b0}),
    nosing:new T.Lit({map:concrete,color:0xf2ebd8}),seat:new T.Lit({map:seat,color:0xeaece5,side:T.double}),
    seatShadow:new T.Lit({map:seat,color:0x537968,side:T.double}),
    apron:new T.Lit({map:paving,color:0xe0d7c6,side:T.double,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
    footing:new T.Lit({map:concrete,color:0xc5c1b6,side:T.double})
  };
}

function builder(T){
  const xyz=[],uv=[],idx=[];
  function quad(a,b,c,d,coords=[[0,0],[0,1],[1,1],[1,0]]){
    const k=xyz.length/3;for(const p of [a,b,c,d])xyz.push(...p.toArray());
    uv.push(...coords.flat());idx.push(k,k+1,k+2,k,k+2,k+3);
  }
  function add(name,t,mat){
    if(!idx.length)return null;
    const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(xyz,3));
    geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    const m=new T.Mesh(geo,mat);m.name=name;m.receiveShadow=true;m.castShadow=false;t.group.add(m);return m;
  }
  return {quad,add,triangles:()=>idx.length/3};
}

export function finishStand({T,t,art,a,b,row,step,rise,materials,ground}){
  const aisles=[];for(let s=a+12;s<b;s+=28)aisles.push(s);
  const spans=[];let stop=a+.45;
  for(const s of aisles){spans.push([stop,s-AISLE_WIDTH/2]);stop=s+AISLE_WIDTH/2;}
  if(stop<b-.45)spans.push([stop,b-.45]);
  const tops=builder(T),backs=builder(T),supports=builder(T),stairs=builder(T),risers=builder(T);
  const coords=(a,b,scale=4)=>[[a/scale,0],[a/scale,1],[b/scale,1],[b/scale,0]];
  for(let j=0;j<ROWS;j++){
    const x=6+j*step,y=2.7+j*rise;
    // Continuous areas seat real people, but every staircase is genuinely
    // open across each tier; the backs no longer pass through the aisle.
    for(const [lo,hi] of spans){
      const n=Math.ceil((hi-lo)/1.5);
      for(let k=0;k<n;k++){
        const s=lo+(hi-lo)*k/n,q=lo+(hi-lo)*(k+1)/n,u=coords(s,q,2.4);
        tops.quad(row(s,x+step*.31,y+.49),row(s,x+step*.73,y+.49),row(q,x+step*.73,y+.49),row(q,x+step*.31,y+.49),u);
        backs.quad(row(s,x+step*.74,y+.49),row(s,x+step*.74,y+.83),row(q,x+step*.74,y+.83),row(q,x+step*.74,y+.49),u);
        supports.quad(row(s,x+step*.64,y+.05),row(s,x+step*.64,y+.49),row(q,x+step*.64,y+.49),row(q,x+step*.64,y+.05),u);
      }
    }
    // Each 1.31 m stadium tier is traversed in four actual substeps; seating
    // gaps align exactly to these central circulation stairs and existing rails.
    for(const s of aisles){
      const p=s-AISLE_WIDTH/2,q=s+AISLE_WIDTH/2;
      for(let k=0;k<4;k++){
        const x0=x+k*step/4,x1=x+(k+1)*step/4,z=y+k*rise/4,z1=z+rise/4;
        stairs.quad(row(p,x0,z1+.018),row(p,x1,z1+.018),row(q,x1,z1+.018),row(q,x0,z1+.018));
        risers.quad(row(p,x0,z),row(p,x0,z1),row(q,x0,z1),row(q,x0,z));
      }
    }
  }
  for(const [body,name,mat] of [[tops,'Golden finish tier seats',materials.seat],[backs,'Golden finish seat backs',materials.seat],[supports,'Golden finish seat supports',materials.seatShadow],[stairs,'Golden finish aisle treads',materials.nosing],[risers,'Golden finish aisle risers',materials.face]]){
    mat.side=T.double;body.add(name,t,mat);
  }

  const atlas=crowdAtlas(T,art),crowdMat=new T.Lit({map:atlas,color:0xffffff,side:T.double,alphaTest:.42});
  // The actual pilot resolved the original anatomies, but the roof shade and
  // catch fence dimmed the garments. Lift only this lit material in linear
  // color; preserve the roof shadow and normal shadow receiving.
  crowdMat.color.multiplyScalar(1.30);
  const cells=new Map(),people=[],r=randGen(5519581),stepSeat=.91;
  let seated=0,standing=0;
  for(let j=0;j<ROWS;j++){
    const x=6+j*step,y=2.7+j*rise;
    for(let bay=0;bay<spans.length;bay++){
      const [lo,hi]=spans[bay];
      // Pilot: first full bay after the leading access aisle. The 2500-2570
      // approach sees the true silhouette and nearest rows in normal Chase Cam.
      if(GOLDEN_CROWD_PILOT&&bay!==1)continue;
      let occupancy=.79+r()*.12;
      for(let k=0,s=lo+.67;s<hi-.62;k++,s=lo+.67+k*stepSeat){
        if(k%7===0)occupancy=.66+r()*.25;
        if(r()>occupancy)continue;
        const isStanding=r()<.055,variant=isStanding?12+Math.floor(r()*4):Math.floor(r()*12);
        const [L,U,R,D]=ART_BOUNDS[variant],pixH=D-U;
        const u0=Math.max(8,L-6),u1=Math.min(CELL-8,R+6),v0=U-6,v1=D+6;
        const h=(isStanding?1.64:1.18)+r()*(isStanding?.18:.12),ratio=h/pixH;
        const half=(u1-u0)*ratio*.5,width=half*2,cardH=(v1-v0)*ratio;
        const anchor=s+(r()-.5)*.095;
        const foot=isStanding?.028:clamp(.49-h*HIP[variant],.016,.075);
        const p=row(anchor,x+step*(isStanding?.25:.515)+(r()-.5)*.11,y+foot-(v1-D)*ratio);
        const rf=t.sampleAt(anchor),side=rf.right.clone();side.y=0;side.normalize();
        const axis=rf.tangent.clone();axis.y=0;axis.normalize();
        // One camera-readable 3/4 silhouette at each actual seat. Tilt only
        // horizontally toward the arrival direction, not perpetual billboarding.
        const angle=.68+(r()-.5)*.30;
        axis.multiplyScalar(Math.cos(angle)).addScaledVector(side,-Math.sin(angle));
        const left=p.clone().addScaledVector(axis,-half),right=p.clone().addScaledVector(axis,half);
        const topL=left.clone(),topR=right.clone();topL.y+=cardH;topR.y+=cardH;
        const col=variant%4,rr=Math.floor(variant/4),U0=(col*CELL+u0)/ATLAS,U1=(col*CELL+u1)/ATLAS,V0=1-(rr*CELL+v1)/ATLAS,V1=1-(rr*CELL+v0)/ATLAS;
        const cell=Math.floor((anchor-a)/23);
        if(!cells.has(cell))cells.set(cell,builder(T));
        // UV orientation preserves the original clothed anatomy at normal
        // aspect, rather than stretching a repeated crowd strip.
        cells.get(cell).quad(left,topL,topR,right,[[U0,V0],[U0,V1],[U1,V1],[U1,V0]]);
        if(isStanding)standing++;else seated++;
        const feetY=p.y+(v1-D)*ratio;
        people.push({row:j,bay,station:anchor,variant,standing:isStanding,width,height:h,base:[p.x,p.y,p.z],uv:[U0,V0,U1,V1],seatY:row(anchor,x+step*.515,y+.49).y,feetY,hipY:feetY+h*HIP[variant]});
      }
    }
  }
  for(const [cell,geo] of cells)geo.add('Golden finish crowd cell '+cell,t,crowdMat);
  t.goldenCrowdStats={pilot:GOLDEN_CROWD_PILOT,atlas:ATLAS,variants:16,aisles,aisleWidth:AISLE_WIDTH,spans,seatInterval:stepSeat,seated,standing,people,batches:cells.size,triangles:people.length*2};

  // Ground-contact paving and concrete collar bases: use the same actual
  // triangulated land sampler as the commercial and vineyard foundations.
  if(!ground){t.goldenStandStats={ground:false};return;}
  const apron=builder(T),feet=builder(T),fcontacts=[];
  function gp(s,x,raise=.045){const p=row(s,x,0);p.y=ground(p.x,p.z)+raise;return p;}
  // A narrow circulation access to front columns, and full gravel apron under
  // existing steel. A one metre taper into its leading edge removes the hard
  // rectangle at turn-in. The wall/shoulder remains untouched.
  const n=Math.ceil((b-a)/1.25),grid=[];
  const edgeAt=p=>1.8+Math.max(0,1-Math.min(p-a,b-p)/3)*3.6;
  const outerAt=p=>33.2-Math.max(0,1-Math.min(p-a,b-p)/3)*2.8;
  for(let i=0;i<=n;i++){
    const s=a+(b-a)*i/n;
    grid.push(Array.from({length:26},(_,j)=>{
      const x=edgeAt(s)+(outerAt(s)-edgeAt(s))*j/25;
      return {x,p:gp(s,x)};
    }));
  }
  for(let i=0;i<n;i++){
    const s=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n;
    for(let j=0;j<25;j++){
      const [v1,v2,v3,v4]=[grid[i][j],grid[i][j+1],grid[i+1][j+1],grid[i+1][j]];
      apron.quad(v1.p,v2.p,v3.p,v4.p,[[s/3,v1.x/3],[s/3,v2.x/3],[q/3,v3.x/3],[q/3,v4.x/3]]);
    }
  }
  apron.add('Golden finish access apron',t,materials.apron);
  // Footings at all actual rear columns plus leading/trailing end frames.
  function plinth(s,x){
    const off=.77,halfAlong=.77;
    const p=gp(s-halfAlong,x-off,0),q=gp(s-halfAlong,x+off,0),r=gp(s+halfAlong,x+off,0),u=gp(s+halfAlong,x-off,0),base=[p,q,r,u];
    const high=Math.max(...base.map(p=>p.y))+.27;
    const top=base.map(p=>{const q=p.clone();q.y=high;return q});
    const bottom=base.map(p=>{const q=p.clone();q.y-=.21;return q});
    feet.quad(...top);
    for(let j=0;j<4;j++){const k=(j+1)%4;feet.quad(bottom[j],top[j],top[k],bottom[k]);}
    fcontacts.push({station:s,offset:x,top:high,bottom:bottom.map(p=>p.y),ground:base.map(p=>p.y)});
  }
  for(let s=a;s<=b;s+=11)plinth(s,28);
  for(const s of [a,b])for(let j=0;j<5;j++)plinth(s,6+j*4.4);
  feet.add('Golden finish support footings',t,materials.footing);
  t.goldenStandStats={ground:true,apronTriangles:apron.triangles(),footingTriangles:feet.triangles(),footings:fcontacts};
}
