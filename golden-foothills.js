// Golden State inland foothill pilot (400-1240m); authored botanical raster
// plus shared terrain/plant mask. This file has no race logic or global RNG.
import {coat,coastX} from './golden-coast.js';
const tau=2*Math.PI,clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{const f=clamp(v);return f*f*(3-2*f)};
export const foothillTaper=s=>ease((s-465)/96)*ease((1240-s)/100);
// Continental dry hill ecology: broad irregular, sloping brush bands, oak
// associations in draws, and open grass swales between them. The bands follow
// the large hill faces and deliberately interleave rather than uniformly fill.
const associations=[
 // inward slopes along the approach (low / mid)
 [82,-297,76,25,-.66,.87],[10,-291,85,26,-.55,.96],[-75,-287,79,30,-.31,.96],
 [-153,-292,106,33,-.57,.93],[-225,-255,91,30,.46,.98],[-170,-177,80,32,-.45,.8],
 [-283,-174,84,35,-.57,.98],[-365,-122,102,32,-.57,.91],[-383,-22,117,41,.42,.83],
 // west mountain front and three staggered escarpments; no flat tan wall
 [-322,-410,105,29,.55,.95],[-420,-378,132,45,.47,.89],[-460,-266,131,49,.45,.98],
 [-533,-369,160,51,.40,.97],[-570,-195,172,52,.49,.96],[-601,-90,146,50,.45,.83],
 [-648,-312,153,58,.47,.98],[-718,-454,153,54,.32,.86],[-729,-175,178,57,.55,.94],
 [-828,-327,191,52,.44,.96],[-864,-105,175,60,.61,.93],[-938,-470,176,62,.28,.88],
 [-1001,-300,188,63,.48,.97],[-1070,-120,210,58,.55,.97],[-1130,-435,185,62,.30,.94],
 [-1252,-257,210,68,.58,.98],[-1370,-85,180,62,.48,.83],[-1400,-410,158,56,.28,.81],
 // sparse coastal facing knolls, beyond the approved coastal bend
 [-96,-489,97,31,.24,.87],[-255,-481,110,38,.46,.88],[-359,-495,112,38,.38,.85],
 [-502,-527,143,42,.35,.82],[-676,-554,158,44,.37,.91],[-915,-601,181,56,.24,.81],
 // close ascent banks, broken alluvial groups, not a clipped green wall
 [-214,-308,66,25,.71,.83],[-290,-289,76,26,.86,.98],[-376,-223,75,25,1.11,.96],
 [-232,-129,82,25,-1.22,.96],[-410,-158,82,26,.91,.85],[-414,-61,82,35,.91,.83],
 [-206,-76,78,32,.71,.74],[-468,39,101,38,.77,.82]
].map(([cx,cz,rx,rz,a,v])=>({cx,cz,rx,rz,c:Math.cos(a),s:Math.sin(a),v}));
function density(x,z){
  let v=0;
  for(const b of associations){
    const dx=x-b.cx,dz=z-b.cz;
    if(Math.abs(dx)>b.rx*1.5||Math.abs(dz)>b.rx*1.5)continue;
    const u=(dx*b.c+dz*b.s)/b.rx,w=(dz*b.c-dx*b.s)/b.rz;
    const edge=u*u+w*w+.19*Math.sin(x*.073+z*.117)+.17*Math.sin(x*.036-z*.087);
    v=Math.max(v,b.v*ease((1.18-edge)/.89));
  }
  return clamp(v*(.87+.13*Math.sin(x*.041-z*.052)));
}
// Same exact domain at both terrain vertices and new scenery anchors.
export function foothillField(s,d,x,z){
  const t=foothillTaper(s);
  if(!t||d<1||x>185||z<coastX(x)+14)return [0,0];
  const weight=t*ease((185-x)/95)*ease((z-coastX(x)-14)/27)*ease(d/8);
  if(weight<.001)return [0,0];
  const brush=density(x,z);
  return [weight,brush];
}
export function foothillDetail({T,t,nearest,surfaceHeight,roadside,vergeHeight,artGround,vec,shape,scenery,canvas,commercialReserve}){
  const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rand=rng(735901);
  const {Geometry,Attribute}=T,atlas=coat(canvas(6,4,(g,w,h)=>g.clearRect(0,0,w,h)),'foothill-botanical-atlas.png');
  // Source cells are square, not coastal 4x2. Retain each original silhouette
  // aspect and ground artwork baseline y=500 (12px transparent lower padding).
  const rect=i=>{const x=i%3,y=Math.floor(i/3),g=1.5/512;return [(x+g)/3,(1-y+g)/2,(x+1-g)/3,(2-y-g)/2]};
  for(let i=0;i<6;i++){
    const [u,v,U,V]=rect(i),positions=[],uvs=[],indices=[];
    // Two intersecting oblique faces, not a wall of camera-facing rectangles.
    // Extra third close card avoided on this stage due to Rev7b's cost flag.
    for(let j=0;j<2;j++){
      const a=i*.31+j*1.48,c=Math.cos(a)*.5,s=Math.sin(a)*.5,tilt=(j===0?.054:-.065),dx=Math.sin(a)*tilt,dz=-Math.cos(a)*tilt;
      const k=positions.length/3;
      positions.push(-c,-.031,-s,c,-.031,s,c+dx,.965,s+dz,-c+dx,.965,-s+dz);
      uvs.push(u,v,U,v,U,V,u,V);indices.push(k,k+1,k+2,k,k+2,k+3);
    }
    const geo=new Geometry();geo.setAttribute('position',new Attribute(positions,3));geo.setAttribute('uv',new Attribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
    scenery['goldenFoothillPlant'+i]={geo,map:atlas,alphaTest:.38};
  }
  // Actual low-cost branch mesh + authored oak bark and foliage art. Geometry
  // reused without mutating the frozen coast materials or prior oak descriptors.
  scenery.oakFoothillWood={geo:scenery.oakFarWood.geo,map:scenery.oakWoodHero0.map};
  for(let i=0;i<2;i++)scenery['oakFoothillLeaf'+i]={geo:scenery.oakFarLeaf.geo,map:scenery['oakLeafHero'+i].map,alphaTest:.43};
  function anchor(x,z,q){
    if(q.d>=67)return surfaceHeight(x,z);
    return artGround(x,z);
  }
  // Freeze Rev8's deterministic placement stream. A relocation must not
  // re-randomize thousands of approved hillside plants; only the current
  // reserve suppresses their final draw. The original four reserve sites
  // remain a sampling constraint, not live billboard positions.
  const originalReserve=(s,side)=>[[464,-1,55],[693,1,45],[952,-1,45],[1125,-1,45]].some(([a,b,w])=>side===b&&Math.abs(s-a)<w);
  const currentReserve=q=>q.d<=42&&commercialReserve(q.r.s,q.side);
  const eligible=(x,z,q,minD=9)=>q.d>=minD&&q.r.s>465&&q.r.s<1240&&
    (q.d>42||!originalReserve(q.r.s,q.side))&&z>coastX(x)+18;
  const pickVariant=(v,close)=>{const f=rand();return v>.55?(f<.23?0:f<.48?1:f<.78?2:3):(f<.25?2:f<.50?4:f<.85?5:0)};
  const plantColors=[0xe8e6d5,0xf3ecd3,0xe2ebd7,0xf3edd9,0xf1ebd0,0xf5ecd5];
  const tally={cards:0,oaks:0,rocks:0};
  function plant(x,z,q,weight,brush,width,setting=false){
    const variant=pickVariant(brush,q.d<65),yaw=rand()*tau;
    const y=anchor(x,z,q);if(!Number.isFinite(y)||y<1.4)return;
    const size=width*(.74+.46*rand())*Math.sqrt(weight);
    if(size<.5)return;
    const scaleY=size*(variant===2?.79:variant===5?.81:1)*(.84+.29*rand());
    if(!setting&&currentReserve(q))return;
    shape('goldenFoothillPlant'+variant,vec(x,y-.07,z),size,scaleY,size,plantColors[variant],yaw);tally.cards++;
  }
  // Three distinct density rings. Near field gets small grounded brush plus
  // meadow islands; mid-distance uses clustered 3-7m drift envelopes; far
  // field uses sparse cheap clumps backed by continuous texture-masked ground.
  // Spatial cell culling is handled by tour's existing instance batches.
  for(let gx=-1500;gx<=170;gx+=13.6)for(let gz=-690;gz<=230;gz+=13.6){
    const x=gx+(rand()-.5)*12,z=gz+(rand()-.5)*12,q=nearest(x,z);
    if(!eligible(x,z,q,31))continue;
    const [w,b]=foothillField(q.r.s,q.d,x,z);if(!w)continue;
    const far=q.d>235,mid=q.d>85;
    const chance=w*(.08+.94*b)*(far?.95:1.12);if(rand()>chance)continue;
    plant(x,z,q,w,b,far?9.5+rand()*6.5:mid?5.2+rand()*3.4:3.1+rand()*2.2);
    if(b>.62&&!far&&rand()>.37){
      const xx=x+2.4+rand()*4.8,zz=z-3+rand()*6,qq=nearest(xx,zz);if(eligible(xx,zz,qq,30))plant(xx,zz,qq,w,b,3.3+rand()*3.2);
    }
  }
  // Deliberately close, broken groups on the two verge shoulders. These vary
  // with the same association field but have small natural meadow clearings.
  for(const side of [-1,1])for(let s=489;s<1225;s+=7.5){
    const ss=s+rand()*4,d=8+rand()*26,p=roadside(ss,side*(t.wallOffset+d)),q=nearest(p.x,p.z);
    if(!eligible(p.x,p.z,q,7))continue;
    const [w,b]=foothillField(ss,d,p.x,p.z);if(rand()>w*(.38+.73*b))continue;
    for(let k=0;k<(b>.55?4:2);k++){
      const x=p.x+(rand()-.5)*5.8,z=p.z+(rand()-.5)*6.5,qq=nearest(x,z);
      if(eligible(x,z,qq,7))plant(x,z,qq,w,b,1.4+rand()*2.0);
    }
  }
  // Oaks gather in several wooded draws, not a single repeated-row grove.
  // Anchor trees on triangulated relief and preserve road clearance even where
  // another surveyed bend passes behind the planting. Near oaks retain full
  // authored branch structure; middle/far use existing economical real branches.
  const groves=[[-105,-248,55,31],[-205,-234,57,34],[-350,-317,45,35],[-425,-240,61,42],[-495,-110,58,42],[-583,-267,81,34],[-695,-137,66,45],[-844,-288,85,48],[-977,-107,81,50],[-1066,-353,83,56],[-1251,-222,77,43],[-394,-77,55,35],[-248,-82,40,22],[-458,42,65,36],[-180,-477,53,27],[-510,-488,61,35]];
  const used=[];
  for(const [cx,cz,rx,rz] of groves)for(let j=0;j<9;j++){
    const a=rand()*tau,r=Math.sqrt(rand()),x=cx+Math.cos(a)*r*rx,z=cz+Math.sin(a)*r*rz,q=nearest(x,z),[w,b]=foothillField(q.r.s,q.d,x,z);
    if(!eligible(x,z,q,30)||w<.25||rand()>.55+.4*b)continue;
    const k=(.70+rand()*.64)*Math.sqrt(w),yaw=rand()*tau,variant=Math.floor(rand()*3),near=q.d<110;
    if(used.some(a=>Math.hypot(a.x-x,a.z-z)<10*(k+a.k))||q.d<19*k+11)continue;
    const y=anchor(x,z,q);if(y<4)continue;const p=vec(x,y-.22,z);
    if(!currentReserve(q)){
      if(near){shape('oakWoodHero'+variant,p,k,k,k,0xe9ddc6,yaw);shape('oakLeafHero'+variant,p,k,k,k,0xe1edc0,yaw);}
      else {shape('oakFoothillWood',p,k*1.19,k*1.36,k*1.19,0xe4d4b5,yaw);shape('oakFoothillLeaf'+(variant%2),p,k*1.19,k*1.36,k*1.19,0xdbe6b7,yaw);}
      tally.oaks++;
    }
    used.push({x,z,k});
  }
  // Broken weathered bedrock ribs and angular talus at three hill elevations.
  // Texture and carved silhouette are shared with the authored weathered
  // fragment, but directional scaling/grouping gives distinct geological spurs.
  const spurs=[[-211,-319,51,-.6,5.8],[-410,-333,59,.47,7.1],[-569,-208,83,.52,9.3],[-685,-440,72,.32,10.4],[-832,-211,99,.48,13.2],[-1029,-337,102,.45,16.4],[-1211,-174,124,.53,17.8],[-407,-224,28,1.17,4.6],[-241,-148,36,-.95,4.2],[-371,-94,27,.8,4.1]];
  scenery.goldenFoothillRock={geo:scenery.goldenRockCoastal.geo,map:scenery.goldenRockCoastal.map};
  for(const [cx,cz,len,a,k] of spurs)for(let j=0;j<6;j++){
    const u=(j/5-.5)*len,x=cx+u*Math.cos(a)+(rand()-.5)*k*.8,z=cz+u*Math.sin(a)+(rand()-.5)*k*.8,q=nearest(x,z),[w,b]=foothillField(q.r.s,q.d,x,z);
    if(w<.22||!eligible(x,z,q,k*2+7))continue;
    const size=k*(.57+.61*rand())*Math.sqrt(w),height=size*(.44+.29*rand()),y=anchor(x,z,q);
    if(y<3)continue;
    const angle=a+.25*(rand()-.5),pitch=-.13+rand()*.22;
    if(!currentReserve(q)){shape('goldenFoothillRock',vec(x,y-height*.41,z),size*1.26,height,size*.66,[0xc3b69c,0xd0bea2,0xbcae97,0xc9b9a2][j%4],angle,pitch);tally.rocks++;}
  }
  // Street-side sponsor setting: restore the Guac site's contextual low
  // scrub, without obscuring the face or sitting on the physical footings.
  // Small warm meadow islands alternate with green and silver brush; spacing
  // follows the graded shoulder, not a symmetric border or clipping plane.
  const guac=t.commercialSigns.find(v=>v.label==='HOLY GUAC!')??{s:1125,side:-1,footing:[{x:-284.53915468399765,z:-199.7595684205384},{x:-300.1781005593869,z:-197.04963190714054}]}; // Retain exact Rev10c vegetation anchor when retiring billboard.
  if(guac){
    const setting=rng(58417),base=guac.s;
    const drifts=[[-27,19,9,7],[-19,27,8,8],[-6,10,9,3],[1,32,10,7],[14,18,8,5],[26,28,9,8]];
    for(const [ds,d,rx,rz] of drifts)for(let i=0;i<10;i++){
      const a=setting()*tau,r=Math.sqrt(setting()),s=base+ds+Math.cos(a)*r*rx,off=d+Math.sin(a)*r*rz;
      const p=roadside(s,guac.side*(t.wallOffset+off)),q=nearest(p.x,p.z);
      if(q.d<7||q.d>43||q.r.s<1080||q.r.s>1190||q.side!==guac.side)continue;
      if(guac.footing.some(f=>Math.hypot(p.x-f.x,p.z-f.z)<2.7))continue;
      plant(p.x,p.z,q,.88,.78,1.25+setting()*1.45,true);
    }
  }
  t.foothillArtTally=tally;
}
