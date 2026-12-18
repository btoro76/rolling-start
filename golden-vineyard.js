// Golden 1240–2200 m agricultural scene, isolated Rev9. The original row
// paths/section endpoints and RNG order belong to countryside; this module
// supplies only their rooted materials and geometry. No racing-state edits.
// Original generated six-variant grape canopy alpha atlas (inspected artwork);
// no oak substitute or provisional geometry-view material.
export const VINE_ART_READY=true;
const plots=[
  {side:1,start:1270,end:1660},{side:-1,start:1555,end:1770},
  {side:-1,start:1790,end:2035},{side:-1,start:2050,end:2440},
  {side:1,start:2210,end:2520}
];
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const scoped=s=>s>=1240&&s<2200;
const fade=s=>smooth((s-1240)/42)*smooth((2200-s)/46);
// Real surveyed crop rows begin at start+23, not the whole broad nominal
// plot. Convert nearest route station back to each row's original skew to
// leave its actual first/last bank open for hillside planting. Row spacing,
// anchors and all legacy vines remain untouched.
function legacyPlot(s,side,d){
  const along=s-(d-5)*.21;
  return d>=3&&d<=62.5&&plots.some(p=>p.side===side&&along>=p.start+19.3&&along<=p.end-28);
}
// New upper right winery terraces have contour-aligned bands and staggered
// ends. Only their immediate parcel perimeter excludes scrub; terrain is
// still the original triangulated landscape, no route surface edits.
const terraceOffsets=[84,92,100,108,116,124];
function terraceBounds(d){return [1888+Math.max(0,(d-84)*.31),2039-Math.max(0,(d-95)*.28)]}
function terraceOffset(s,d){return d+1.45*Math.sin((s-1912)*.027+(d-84)*.016)}
function terracePlot(s,side,d,pad=0){
  if(side!==1)return false;
  return terraceOffsets.some(q=>{
    const [a,b]=terraceBounds(q);return s>=a-3-pad&&s<=b+3+pad&&Math.abs(d-terraceOffset(s,q))<3.2+pad;
  });
}
function plotAt(s,side,d){return legacyPlot(s,side,d)||terracePlot(s,side,d)}
function farmAt(x,z){
  const a=-.32,c=Math.cos(a),sn=Math.sin(a),u=x+84,v=z-395;
  return Math.abs(u*c-v*sn)<118&&Math.abs(u*sn+v*c)<101;
}
// Low bush associations belong to uncultivated banks, not the intentionally
// ordered crop furrows. Coherent patches also determine the ground material.
const drifts=[ // [station,side,offset,length,width,density]
 [1270,-1,26,28,14,.65],[1336,-1,61,43,24,.73],[1437,-1,50,47,23,.82],
 // G03 1510 actual camera-projected banks: the dry left triangle is both
 // ahead of the first rows (1530-1548, low offset) and OUTSIDE the upper
 // cropped terrace (1585-1695, offsets 69-90). Fill those slopes, not rows.
 [1518,-1,16,23,12,.88],[1540,-1,25,15,16,.94],[1515,-1,55,32,18,.78],
 // Actual Rev9 raycasts at 1510 showed 1565-1590, d23-54. It is the wedge
 // BEFORE the first surveyed plot row, not a crop strip. Fill its full height
 // with joined chaparral belts, not another thin shoulder decoration.
 [1557,-1,35,30,25,.99],[1572,-1,46,23,21,.99],
 [1581,-1,31,18,17,.94],[1549,-1,57,34,22,.91],[1573,-1,62,25,17,.97],
 [1602,-1,79,27,12,.95],[1638,-1,82,34,15,.94],[1676,-1,78,30,12,.85],
 [1674,1,54,34,26,.78],[1743,1,57,30,21,.72],
 [1815,1,42,22,16,.76],
 // Winery foreground is low sparse grass along its actual road approach;
 // behind the compound, higher terraced vines meet irregular mature scrub
 // and tree associations at the outer parcel boundaries. Leave service way.
 [1786,1,58,28,23,.88],[1817,1,92,37,31,.97],
 [1838,1,120,42,31,.96],[1833,1,159,48,33,.95],
 [1853,1,175,42,28,.90],[1862,1,84,30,25,.96],
 [1878,1,33,23,17,.88],[1888,1,64,24,20,.96],
 [1904,1,77,22,15,.90],[1930,1,77,24,11,.91],
 [1982,1,76,24,13,.96],[2018,1,69,29,19,.94],
 [1907,1,132,36,24,.96],[1958,1,137,40,21,.91],
 [2008,1,129,37,19,.95],[2040,1,110,25,22,.92],
 [2041,1,44,27,17,.70],[2091,1,69,39,24,.86],
 [2160,1,46,34,21,.90],[2163,1,31,23,18,.96],[2182,1,39,18,18,.94]
];
function brushAt(s,side,d,x,z){
  if(plotAt(s,side,d)||farmAt(x,z))return 0;
  let a=0;
  for(const [t,dir,o,l,w,k] of drifts){
    if(dir!==side)continue;
    const q=((s-t)/l)**2+((d-o)/w)**2;
    const rough=.16*Math.sin(x*.28+z*.14)+.10*Math.cos(z*.23-x*.07);
    a=Math.max(a,k*smooth((1.08-q+rough)/.78));
  }
  return a;
}
export function vineyardField(s,side,d,x,z){
  if(!scoped(s)||d<1||d>216)return [0,0];
  const crop=plotAt(s,side,d)||farmAt(x,z);
  const brush=brushAt(s,side,d,x,z),border=smooth((d-1)/7)*smooth((216-d)/42);
  // Fine sage/dry-grass texture is already in the authored terrain shader.
  // Wet-looking saturation is avoided on bare cultivated dry-earth bands.
  const k=fade(s)*border*(crop?.66:.42+.58*brush);
  const cultivated=terracePlot(s,side,d)?(.29+.12*Math.sin(x*.058-z*.056)):(.06+.06*Math.sin(x*.08-z*.13));
  return [k,crop?cultivated:brush];
}
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function seeded(a,b){return rng(((Math.imul(Math.round(a.x*71),17389)^Math.imul(Math.round(a.z*79),22817)^Math.imul(Math.round(b.z*67),32137))>>>0)||12345);}
// Exact authored alpha crop (from vineyard-generated-layout.json). Each variant
// is a broad trained canopy. 480px horizontal image extent and a tight
// vertical crop preserve the authored leaf shape, not a squeezed square card.
const VINE_CELL_BOUNDS=[[158,354],[173,339],[164,347],[167,345],[169,342],[167,344]];
const VINE_CELL_RECTS=VINE_CELL_BOUNDS.map(([top,bottom],i)=>{
  const x=i%3*512,y=Math.floor(i/3)*512;
  return [(x+16)/1536,1-(y+bottom)/1024,(x+496)/1536,1-(y+top)/1024];
});
const VINE_ASPECT=VINE_CELL_BOUNDS.map(([top,bottom])=>480/(bottom-top));
export function vineyardTexture(canvas,existing){
  if(!VINE_ART_READY)return existing;
  const tex=canvas(3,2,(g,w,h)=>g.clearRect(0,0,w,h));
  tex.name='Golden Vineyard: original grape botanical atlas';tex.anisotropy=4;
  tex.userData={authored:false,asset:'vineyard-botanical-atlas.png'};
  if(typeof Image!=='undefined'){
    const art=new Image();
    art.onload=()=>{tex.dispose?.();tex.source=new tex.source.constructor(art);tex.needsUpdate=true;tex.userData.authored=true;};
    art.onerror=()=>console.error('Golden vineyard original artwork failed to load');
    art.src=new URL('./assets/golden-vineyard/vineyard-botanical-atlas.png',import.meta.url).href;
  }
  return tex;
}

export function vineyardRows({T,scenery,shape,vec,mesh,artGround,nearest,t,woodMap,canopyMap,soilMap,siteReserve=()=>false}){
  const {Geometry,Attribute,Box,Cylinder,Sphere,Color,Lit}=T;
  const soilCells=new Map(),finishSoilCells=new Map();
  const counts={segments:0,roadside:0,infield:0,near:0,mid:0,cells:0,canopyCards:0,rootedPosts:0,grapeBunches:0,reservedSegments:0,newTerraceSegments:0,terraceCandidatesReserved:0,prototype:!VINE_ART_READY};
  // A separate family and tally preserve byte-identical pre-2200 canopy
  // cells, soil beds, and every original Rev9b instance transformation.
  const finishCounts={...counts};
  // Whole trained canopies are broad horizontal drapes, not square slices.
  // Model side-to-side plant depth and occlusion at the actual chase angle;
  // end clusters crop the horizontal alpha artwork, not squeeze all its leaves.
  for(let v=0;v<6;v++)for(const near of [false,true]){
    const vertices=[],uv=[],idx=[],r=rng(9800+127*v+17*Number(near));
    const [u,w,U,W]=VINE_CELL_RECTS[v];
    let cards=0;
    function card(a,b,c,d,flip=false,left=0,right=1){
      const k=vertices.length/3,lo=u+(U-u)*left,hi=u+(U-u)*right;
      vertices.push(...a,...b,...c,...d);
      uv.push(...(flip?[hi,w,lo,w,lo,W,hi,W]:[lo,w,hi,w,hi,W,lo,W]));
      idx.push(k,k+1,k+2,k,k+2,k+3);cards++;
    }
    // The horizontal UV axis is always the surveyed row axis on a drape.
    // Long panels have ~5.1m width, ~1.7-1.9m height; sloped shoulders
    // sample the same original art across naturally shaded/cut edges.
    for(const side of [-1,1]){
      const a=side*(.38+r()*.06),b=side*(.11+r()*.06);
      const z0=-.49+r()*.025,z1=.46+r()*.025,lo=-.43+r()*.045,hi=.44+r()*.025;
      card([a,lo,z0],[a,lo+(r()-.5)*.05,z1],[b,hi,z1-.023],[b,hi-.04,z0+.018],(v+side)%2===0);
      if(near){
        // A third-dimensional tilted leafy shoulder, with long UV direction.
        // Top/crown remains open enough for a natural canopy underside.
        const z=-.46+r()*.03,Z=.44+r()*.04;
        card([side*.46,.07,z],[side*.44,.05,Z],[-side*.27,.47,Z-.012],[-side*.30,.49,z+.016],(v+side)%2!==0);
      }
    }
    if(near){
      // Narrow off-center volume card with a partial alpha region; separate
      // silhouettes retain a leafy body on oblique ends without dense crosses.
      card([-.32,-.35,-.36],[.31,-.36,.36],[.22,.49,.33],[-.19,.46,-.34],!!(v%2),.09,.91);
    }
    for(const end of [-1,1]){
      const z=(.40+r()*.035)*end;
      // .42 of the full horizontal art corresponds to ~1.1-1.2 aspect.
      card([-.45,-.36,z],[.45,-.38,z+end*.02],[.36,.48,z-end*.03],[-.38,.45,z-end*.03],(v+end)%2===0,.29,.71);
    }
    const geo=new Geometry();geo.setAttribute('position',new Attribute(vertices,3));geo.setAttribute('uv',new Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    scenery['goldenVineCanopy'+v+(near?'N':'M')]={geo,map:canopyMap,alphaTest:.40,cards};
    scenery['goldenFinishVineCanopy'+v+(near?'N':'M')]=scenery['goldenVineCanopy'+v+(near?'N':'M')];
  }
  // Real wood cross-section, slightly chamfered top. Texture is the existing
  // originally authored bark grain, sampled on vertical grain not horizontal.
  const timber=new Cylinder(.45,.50,1,8,1,false);
  scenery.goldenVineTimber={geo:timber,map:woodMap};
  scenery.goldenVineWire={geo:new Box(1,1,1)};
  // A gnarled narrow cordon trunk, distinct from a straight fence post.
  // It has two small forks into the actual loaded canopy; no foliage balls.
  {
    const pos=[],uv=[],idx=[];
    function stem(points,radii){
      const start=pos.length/3;
      for(let i=0;i<points.length;i++){
        const p=points[i],pre=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)],axis=next.clone().sub(pre).normalize();
        const u=axis.clone().cross(Math.abs(axis.y)>.8?vec(0,0,1):vec(0,1,0)).normalize(),v=axis.clone().cross(u).normalize();
        for(let j=0;j<=5;j++){
          const a=j*Math.PI*2/5,q=p.clone().addScaledVector(u,radii[i]*Math.cos(a)).addScaledVector(v,radii[i]*Math.sin(a));
          pos.push(q.x,q.y,q.z);uv.push(j/5,p.y*.74);
          const k=start+i*6+j;if(i&&j)idx.push(k-7,k-6,k-1,k-6,k,k-1);
        }
      }
    }
    stem([vec(0,-.06,0),vec(-.05,.38,.035),vec(.095,.78,-.03),vec(.01,1.22,.04),vec(.07,1.52,.06)],[.075,.056,.043,.035,.021]);
    stem([vec(.015,1.04,.02),vec(-.13,1.32,-.27),vec(-.08,1.50,-.56)],[.032,.023,.009]);
    stem([vec(.035,1.24,.06),vec(.12,1.46,.28),vec(.11,1.58,.61)],[.028,.016,.008]);
    const g=new Geometry();g.setAttribute('position',new Attribute(pos,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    scenery.goldenVineCordon={geo:g,map:woodMap};
  }
  // Small modeled test bunch: independently shaded, overlapping berry lobes
  // with asymmetric taper and the tiny stem. Only occasional near vines use it.
  // No prior single tapered cylinder remains within the remade segment scope.
  {
    const pos=[],uv=[],idx=[],r=rng(610980),berry=new Sphere(1,7,5),a=berry.attributes.position,b=berry.attributes.uv;
    for(let j=0;j<13;j++){
      const row=j<4?0:j<8?1:j<11?2:j<13?3:4,num=[4,4,3,2,1][row],i=j-[0,4,8,11,13][row];
      const phi=i*Math.PI*2/num+row*1.01,x=Math.cos(phi)*(.12-row*.028),z=Math.sin(phi)*(.10-row*.018),y=.19-row*.095,k=.060+r()*.015;
      const start=pos.length/3;
      for(let n=0;n<a.count;n++){pos.push(x+a.getX(n)*k,y+a.getY(n)*k*1.09,z+a.getZ(n)*k);uv.push(b.getX(n),b.getY(n));}
      for(const ix of berry.index.array)idx.push(start+ix);
    }
    const g=new Geometry();g.setAttribute('position',new Attribute(pos,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(idx);g.computeVertexNormals();scenery.goldenVineFruit={geo:g};
  }
  for(const suffix of ['Timber','Wire','Cordon','Fruit'])scenery['goldenFinishVine'+suffix]=scenery['goldenVine'+suffix];
  function rail(kind,a,b,width,height,color){
    const d=b.clone().sub(a),p=a.clone().lerp(b,.5);
    shape(kind,p,width,height,d.length()+.025,color,Math.atan2(d.x,d.z),-Math.atan2(d.y,Math.hypot(d.x,d.z)));
  }
  const ground=p=>vec(p.x,artGround(p.x,p.z),p.z);
  const above=(p,h)=>vec(p.x,p.y+h,p.z);
  function canReplace(a,b,s=null){
    if(s!==null&&!scoped(s))return false;
    // World's infield can touch distant sections; constrain BOTH anchors to
    // the active sector rather than remaking a neighboring protected field.
    const q=nearest(a.x,a.z),r=nearest(b.x,b.z);
    return scoped(q.r.s)&&scoped(r.r.s);
  }
  function canReplaceFinish(a,b,s=null){
    if(s!==null&&(s<2200||s>=2520))return false;
    const q=nearest(a.x,a.z),r=nearest(b.x,b.z);
    // Straddling segments stay legacy; both anchors have to be in the new
    // domain. Wider terrain scoping is handled independently of row ownership.
    return q.r.s>=2200&&q.r.s<2520&&r.r.s>=2200&&r.r.s<2520;
  }
  function soilBed(a,b,r,context){
    const d=b.clone().sub(a),h=Math.hypot(d.x,d.z),nx=-d.z/h,nz=d.x/h;
    const center=a.clone().lerp(b,.5),cell=Math.floor((center.x+435)/290)+','+Math.floor((center.z+480)/320);
    const cells=context.finish?finishSoilCells:soilCells;
    if(!cells.has(cell))cells.set(cell,{pos:[],uv:[],colors:[],idx:[]});
    const g=cells.get(cell),start=g.pos.length/3;
    const dark=new Color(0xc7ad85),warm=new Color(0xddc29a),edge=new Color(0xf0d9a9);
    // Individual raised, irregular soil beds integrated with the triangulated
    // terrain. Every vertex samples the actual render surface, not analytic y.
    // Keep the dirt track between the crop beds readable.
    for(let j=0;j<=3;j++)for(let i=0;i<5;i++){
      const f=j/3,s=i/4-.5,width=(1.72+.26*r())*s,along=(i===0||i===4)?(r()-.5)*.08:0;
      const x=a.x+d.x*(f+along)+nx*width,z=a.z+d.z*(f+along)+nz*width;
      const crest=(1-(s*2)**2)*.075;
      const y=artGround(x,z)+.035+crest;
      const col=dark.clone().lerp(warm,.28+.32*r()+.24*Math.abs(s*2)).lerp(edge,Math.pow(Math.abs(s*2),2)*.38);
      g.pos.push(x,y,z);g.uv.push(x/3.8,z/3.8);g.colors.push(col.r,col.g,col.b);
      if(j&&i){const k=start+j*5+i;g.idx.push(k-6,k-5,k-1,k-5,k,k-1);}
    }
  }
  function addSection(a,b,color,near,context){
    const r=seeded(a,b),p=ground(a),q=ground(b),d=q.clone().sub(p).normalize(),yaw=Math.atan2(d.x,d.z);
    const stats=context.finish?finishCounts:counts,prefix=context.finish?'goldenFinishVine':'goldenVine';
    // Reserve the full actual hero footprint rather than deleting an entire
    // roadside vineyard. Until its site is proven, original sections remain.
    if(siteReserve(p,q,context)){
      if(context.terrace)stats.terraceCandidatesReserved++;
      else stats.reservedSegments++;
      return false;
    }
    stats.segments++;stats[context.infield?'infield':'roadside']++;stats[near?'near':'mid']++;if(context.terrace)stats.newTerraceSegments++;
    soilBed(p,q,r,context);
    const oldColor=new Color(color),baseColor=new Color(0xeaf0c9).lerp(oldColor,.18),v=Math.floor(r()*6);
    const height=(1.80+.16*r())*2.76/VINE_ASPECT[v]*(context.terrace?1.13:1),width=(1.92+.16*r())*(context.terrace?1.14:1),lift=1.63+.08*r()+(context.terrace?.15:0);
    const name=prefix+'Canopy'+v+(near?'N':'M');
    rail(name,above(p,lift),above(q,lift),width,height,baseColor);
    stats.canopyCards+=scenery[name].cards;
    const tone=[0x967f63,0xb6a384,0x8e8066,0x9f8c6b][Math.floor(r()*4)],postH=2.15+.13*r()+(context.terrace?.27:0);
    shape(prefix+'Timber',above(p,postH*.5-.07),.19,postH+.14,.18,tone,yaw+.08*(r()-.5));
    stats.rootedPosts++;
    for(const y of [.94,1.99].map(v=>v+(context.terrace?.12:0)))rail(prefix+'Wire',above(p,y),above(q,y),.045,.046,y>1?0x6e6658:0x544d42);
    if(near){
      // A genuine vine trunk rooted on the actual sampled bank beneath the
      // canopy, not a floating single-colour pole. Include a visible notch.
      const c=ground(p.clone().lerp(q,.46));
      shape(prefix+'Cordon',c,.68+.21*r(),1.02,.68+.16*r(),0x946e50,yaw);
      if(r()>.69){
        const side=r()<.5?-1:1,bunch=c.clone().addScaledVector(vec(-d.z,0,d.x),side*.62);
        bunch.y=c.y+1.13+.11*r();shape(prefix+'Fruit',bunch,1.00,1.05,1.0,[0x665078,0x594161,0x705b82][Math.floor(r()*3)],yaw+r()*.6);stats.grapeBunches++;
      }
    }
    return true;
  }
  function finish(){
    // Atlas/map already resident from the coast. One textured bed mesh per
    // existing spatial cell, not one draw per plant/segment.
    const mat=new Lit({map:soilMap,side:T.double,vertexColors:true});
    for(const [cell,g] of soilCells){
      const geo=new Geometry();geo.setAttribute('position',new Attribute(g.pos,3));geo.setAttribute('uv',new Attribute(g.uv,2));geo.setAttribute('color',new Attribute(g.colors,3));geo.setIndex(g.idx);geo.computeVertexNormals();
      const obj=mesh(geo,mat);obj.name='Golden vineyard soil bed cell '+cell;obj.castShadow=false;obj.receiveShadow=true;counts.cells++;
    }
    for(const [cell,g] of finishSoilCells){
      const geo=new Geometry();geo.setAttribute('position',new Attribute(g.pos,3));geo.setAttribute('uv',new Attribute(g.uv,2));geo.setAttribute('color',new Attribute(g.colors,3));geo.setIndex(g.idx);geo.computeVertexNormals();
      const obj=mesh(geo,mat);obj.name='Golden finish vineyard soil bed cell '+cell;obj.castShadow=false;obj.receiveShadow=true;finishCounts.cells++;
    }
    t.vineyardSectionStats={...counts};
    t.finishVineyardSectionStats={...finishCounts};
  }
  return {canReplace,canReplaceFinish,addSection,finish};
}

// New estate-only contour rows in previously bare hillside, backed by the
// same inspected authored grape artwork. Never rewrite the old surveyed row
// paths, consume their shared RNG, or modify a single heightfield vertex.
export function vineyardTerraces({t,roadside,nearest,safe,addSection,oaks=[]}){
  const palette=[0xe4edb0,0xd1de9e,0xc4d397,0xffeca8];
  for(let i=0;i<terraceOffsets.length;i++){
    const d=terraceOffsets[i],[a,b]=terraceBounds(d),f=s=>roadside(s,t.wallOffset+terraceOffset(s,d));
    for(let s=a;s<=b-5.9;s+=6.1){
      // Broken offset at one estate access crossing, with small staggering,
      // not an unbroken artificial rectangular stripe across the slope.
      if(s>2017+i*.8&&s<2024+i*.8)continue;
      const p=f(s),q=f(s+6.1),c=p.clone().lerp(q,.5),near=nearest(c.x,c.z);
      if(!safe(p,2)||!safe(q,2)||near.side!==1||near.d<71||!scoped(near.r.s))continue;
      if(oaks.some(o=>Math.hypot(c.x-o.x,c.z-o.z)<o.r+4))continue;
      addSection(p,q,palette[(i+Math.floor((s-a)/24))%palette.length],false,{infield:false,terrace:true,s,side:1,d});
    }
  }
}

// Use the same original authored scrub/bunchgrass art as the Bay/foothill edge,
// with clustered placements matching the material field, keeping crops clear.
export function vineyardEdges({T,t,roadside,nearest,artGround,vec,shape,scenery,reserve=()=>false,oaks=[]}){
  for(let i=0;i<6;i++)scenery['goldenVineEdgePlant'+i]=scenery['goldenFoothillPlant'+i];
  const r=rng(7382139);let total=0;
  for(const [s,side,d,L,W,k] of drifts){
    // Real mid/far slopes need larger irregular articulated plant masses.
    // Sample the union of patch associations with density and clump scale
    // tied to actual road distance, not a one-row hedge at camera edge.
    const heavy=(side<0&&s>=1540&&s<1600)||(side>0&&s>=1780&&s<=2190);
    const trials=heavy?176:k>.8?118:82;
    for(let i=0;i<trials;i++){
      const a=r()*Math.PI*2,rad=Math.sqrt(r()),along=s+Math.cos(a)*rad*L,offset=d+Math.sin(a)*rad*W;
      if(!scoped(along)||offset<8||reserve(along,side,offset))continue;
      const p=roadside(along,side*(t.wallOffset+offset)),q=nearest(p.x,p.z);
      if(!scoped(q.r.s)||q.d<6.5||plotAt(q.r.s,q.side,q.d)||farmAt(p.x,p.z))continue;
      const density=brushAt(q.r.s,q.side,q.d,p.x,p.z);if(r()>density*(heavy?.98:.88))continue;
      const v=r(),j=v<.21?0:v<.40?1:v<.57?2:v<.72?3:v<.90?4:5;
      const size=heavy&&q.d>26?1.8+Math.pow(r(),.90)*3.1:1.05+Math.pow(r(),1.15)*2.0;
      const width=size*(heavy&&q.d>25?2.05:1.65),height=size*(j===2||j===5?.71:.96);
      // Reserve canopy breadth as well as its center: mature brush belongs
      // around the new contour parcel, not through the trellis lanes.
      if(terracePlot(q.r.s,q.side,q.d,Math.min(4,width*.38)))continue;
      if(q.d<width*.62+3||oaks.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r*.6+width*.36))continue;
      p.y=artGround(p.x,p.z);
      shape('goldenVineEdgePlant'+j,p,width,height,width*(.80+.16*r()),[0xf2ebd3,0xe9e4c8,0xe9ebd5,0xe8ead8,0xe5ecdc,0xf5ecda][j],r()*Math.PI*2);total++;
    }
  }
  // Staggered young oak associations frame the bare pre-row hillside and
  // upper estate perimeter with true branches, authored bark and leaves.
  // Reserve the original large oak physical crown and winery reveal.
  scenery.goldenVineHillOakWood=scenery.oakFoothillWood;
  scenery.goldenVineHillOakLeaf0=scenery.oakFoothillLeaf0;
  scenery.goldenVineHillOakLeaf1=scenery.oakFoothillLeaf1;
  const groveRng=rng(451720),used=[];let trees=0;
  const groups=[[1554,-1,39,12,10,6],[1568,-1,53,11,8,5],[1548,-1,58,14,8,5],
    [1825,1,147,30,16,5],[1840,1,180,30,16,6],[1858,1,118,19,13,5],
    [1907,1,134,20,13,5],[1950,1,139,18,10,5],[2011,1,135,19,11,5],[2046,1,108,15,13,4]];
  for(const [s,side,d,L,W,n] of groups)for(let i=0;i<n;i++){
    const a=groveRng()*Math.PI*2,k=Math.sqrt(groveRng()),at=s+Math.cos(a)*k*L,off=d+Math.sin(a)*k*W;
    const p=roadside(at,side*(t.wallOffset+off)),q=nearest(p.x,p.z);
    if(!scoped(at)||!scoped(q.r.s)||q.d<19||reserve(at,side,off)||plotAt(q.r.s,q.side,q.d)||farmAt(p.x,p.z))continue;
    const scale=(.26+groveRng()*.23)*(side>0?1.26:1.0),radius=scale*15;
    if(q.d<radius+7||oaks.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+radius+2)||used.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+radius+2))continue;
    p.y=artGround(p.x,p.z)-.1;
    const yaw=groveRng()*Math.PI*2,variant=trees%2,sy=scale*(1.08+groveRng()*.33);
    shape('goldenVineHillOakWood',p,scale,sy,scale,0xe2d0b7,yaw);
    shape('goldenVineHillOakLeaf'+variant,p,scale,sy,scale,0xdce9be,yaw);
    used.push({x:p.x,z:p.z,r:radius});trees++;
  }
  t.vineyardEdgePlantCount=total;t.vineyardHillOakCount=trees;
}
