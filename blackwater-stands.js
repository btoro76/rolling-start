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
  const map=art.texture('blackwater-original-crowd',4,4,({g,w,h})=>g.clearRect(0,0,w,h));
  if(map.userData?.asset)return map;
  map.name='Blackwater: original 16-figure spectator atlas';
  // One shared texture and lit depth-writing material; no blended layers.
  map.wrapS=map.wrapT=1001; // ClampToEdgeWrapping; all cells have alpha gutters.
  map.anisotropy=4;
  map.userData={authored:false,asset:'assets/golden-finish/crowd-atlas.webp',cells:16};
  if(typeof Image!=='undefined'){
    const im=new Image();
    im.onload=()=>{map.dispose?.();map.source=new map.source.constructor(im);map.needsUpdate=true;map.userData.authored=true;map.dispatchEvent({type:"iron-art-ready"});};
    im.onerror=()=>console.error('Blackwater original crowd atlas failed to load');
    im.src=new URL('./assets/golden-finish/crowd-atlas.webp',import.meta.url).href;
  }
  return map;
}

// Surface-specific baked weathering; meter-scale UV repetition, no painted
// people. The shade is generated once and is deliberately restrained so that
// it reads as material rather than another decorative grid.
export function blackwaterStandMaterials(T,art){
  const concrete=art.texture('blackwater-weathered-concrete',256,128,({g,w,h,rect,rand})=>{
    rect(0,0,w,h,'#c6bba1');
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
  const seat=art.texture('blackwater-enamel-seat',256,64,({w,h,rect,rand,gradient})=>{
    rect(0,0,w,h,gradient([[0,'#769b91'],[.14,'#4a8173'],[.72,'#345a4e'],[1,'#243f37']]));
    for(let i=0;i<540;i++)rect(rand()*w,rand()*h,.6+rand()*7,.3+rand()*1.5,rand()<.68?'#dce6cd1e':'#162f2321');
    rect(0,1,w,1.2,'#d5eee08f');rect(0,h-2,w,1.7,'#1b392eb0');
  });
  const paving=art.texture('blackwater-worn-apron-gravel',256,256,({w,h,rect,rand})=>{
    rect(0,0,w,h,'#aa987d');
    for(let i=0;i<5400;i++){
      const x=rand()*w,y=rand()*h,s=.5+rand()*2.2;
      rect(x,y,s,s*.7,rand()<.5?'#e1d3b548':'#5d524448');
    }
    for(let i=0;i<120;i++)rect(rand()*w,rand()*h,3+rand()*14,1+rand()*4,'#70675a20');
  });
  return {
    deck:new T.Lit({map:concrete,color:0xf4ead5}),face:new T.Lit({map:concrete,color:0xb4ae8e}),
    nosing:new T.Lit({map:concrete,color:0xffecd4}),seat:new T.Lit({map:seat,color:0xe8f1d9,side:T.double}),
    seatShadow:new T.Lit({map:seat,color:0x44665b,side:T.double}),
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

function populateStand({T,t,art,a,b,row,step,rise,materials,ground}){
  const aisles=[];for(let s=a+12;s<b-4;s+=28)aisles.push(s);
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
  for(const [body,name,mat] of [[tops,'Blackwater tier seats',materials.seat],[backs,'Blackwater seat backs',materials.seat],[supports,'Blackwater seat supports',materials.seatShadow],[stairs,'Blackwater aisle treads',materials.nosing],[risers,'Blackwater aisle risers',materials.face]]){
    mat.side=T.double;body.add(name,t,mat);
  }

  const atlas=crowdAtlas(T,art),crowdMat=new T.Lit({map:atlas,color:0xffffff,side:T.double,alphaTest:.42});
  // The actual pilot resolved the original anatomies, but the roof shade and
  // catch fence dimmed the garments. Lift only this lit material in linear
  // color; preserve the roof shadow and normal shadow receiving.
  crowdMat.color.multiplyScalar(1.30);
  const cells=new Map(),people=[],r=randGen((7398561+Math.round(a*13))>>>0),stepSeat=.91;
  let seated=0,standing=0;
  for(let j=0;j<ROWS;j++){
    const x=6+j*step,y=2.7+j*rise;
    for(let bay=0;bay<spans.length;bay++){
      const [lo,hi]=spans[bay];
      // Pilot: first full bay after the leading access aisle. The 2500-2570
      // approach sees the true silhouette and nearest rows in normal Chase Cam.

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
  for(const [cell,geo] of cells)geo.add('Blackwater crowd cell '+a+':'+cell,t,crowdMat);
  (t.blackwaterCrowdStats??=[]).push({a,b,atlas:ATLAS,variants:16,aisles,aisleWidth:AISLE_WIDTH,spans,seatInterval:stepSeat,seated,standing,people,batches:cells.size,triangles:people.length*2});


}
// Genuine stadium geometry at the two existing Blackwater ranges. Use the
// unchanged original 2048px spectator atlas already in the baseline.
export function buildBlackwaterStand({T,t,art,a,b,row,strip,beam,steel,white,hot}){
  const materials=blackwaterStandMaterials(T,art),{deck,face,nosing}=materials;
  const step=22/ROWS,rise=13.1/ROWS;
  for(let j=0;j<ROWS;j++){
    const x=6+j*step,y=2.7+j*rise;
    strip(j===0?'Grandstand':'Blackwater bleacher tread',a,b,s=>[row(s,x,y),row(s,x+step,y)],(b-a)/4,deck);
    strip('Blackwater bleacher riser',a,b,s=>[row(s,x+step,y),row(s,x+step,y+rise)],(b-a)/4,face);
    strip('Blackwater step nosing',a,b,s=>[row(s,x+.08,y+.018),row(s,x+.16,y+.018)],(b-a)/4,nosing);
  }
  populateStand({T,t,art,a,b,row,step,rise,materials,ground:null});
  for(let s=a+12;s<b-4;s+=28)for(const o of [-.65,.65]){
    beam(row(s+o,6,3.75),row(s+o,28,16.85),.085,white);
    for(let j=0;j<=ROWS;j+=2)beam(row(s+o,6+j*step,2.7+j*rise),row(s+o,6+j*step,3.75+j*rise),.12,steel);
  }
  for(let s=a;s<b;s+=9){
    const q=Math.min(b,s+9);
    beam(row(s,28,16.85),row(q,28,16.85),.12,white);
    beam(row(s,28,15.8),row(s,28,16.85),.13,steel);
  }
}
