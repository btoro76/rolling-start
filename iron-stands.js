// Ironworks only. Retain the two original stand sectors, exact road-relative
// footprint, roof and mill opening; replace sloped crowd print with occupied
// physical steps, aged concrete/steel, open stairs and original human art.
// Geometry placement uses a private deterministic RNG; no race/legacy RNG.
const ATLAS=2048,CELL=512,ROWS=10,SEAT_STEP=1.02,AISLE_WIDTH=2.05;
const BOUNDS=[[121,48,391,464],[144,48,367,464],[123,48,388,464],[114,48,397,464],
  [135,48,377,464],[109,48,403,464],[126,48,386,464],[118,48,393,464],
  [113,48,399,464],[135,48,377,464],[122,48,390,464],[127,48,385,464],
  [168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]];
const HIP=[.39,.39,.40,.41,.40,.37,.40,.40,.39,.39,.38,.40,.49,.52,.49,.51];
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

function builder(T){
  const xyz=[],uv=[],idx=[],rgb=[];
  function q(a,b,c,d,tex=[[0,0],[0,1],[1,1],[1,0]],tint=1){
    const k=xyz.length/3;for(const p of [a,b,c,d])xyz.push(...p.toArray());
    uv.push(...tex.flat());idx.push(k,k+1,k+2,k,k+2,k+3);
    for(let j=0;j<4;j++)rgb.push(tint,tint,tint);
  }
  function add(name,mesh,mat,cast=false){
    if(!idx.length)return null;
    const g=new T.Geometry();g.setAttribute('position',new T.Attribute(xyz,3));g.setAttribute('uv',new T.Attribute(uv,2));
    if(mat.vertexColors)g.setAttribute('color',new T.Attribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();const m=mesh(g,mat,cast);m.name=name;return m;
  }
  return {q,add,tri:()=>idx.length/3};
}

function crowdAtlas(T,texture){
  const m=texture(4,4,(g,w,h)=>g.clearRect(0,0,w,h));
  m.name='Ironworks: original spectator cutout atlas';m.wrapS=m.wrapT=1001;m.anisotropy=4;
  m.userData={authored:false,asset:'assets/iron/iron-spectators.webp',cells:16,provenance:'Original approved Golden State spectator set'};
  if(typeof Image!=='undefined'){
    const im=new Image();im.onload=()=>{m.dispose?.();m.source=new m.source.constructor(im);m.needsUpdate=true;m.userData.authored=true;m.dispatchEvent({type:'iron-art-ready'});};
    im.onerror=()=>console.error('Ironworks spectator source failed to load');
    im.src=new URL('./assets/iron/iron-spectators.webp',import.meta.url).href;
  }
  return m;
}

function materials(T,art,texture){
  // Original surface-specific raster finish: period Speedway cast concrete,
  // dark blue enamel steel seating and oiled industrial corrugations.
  const concrete=art.texture('iron-stand-weathered-concrete',256,128,({w,h,rect,rand})=>{
    rect(0,0,w,h,'#beb19d');
    for(let i=0;i<5100;i++){let x=rand()*w,y=rand()*h,r=.4+rand()*1.25;rect(x,y,r,r*.75,rand()<.63?'#5f51452a':'#fff4d63b')}
    for(let i=0;i<120;i++)rect(rand()*w,rand()*h,4+rand()*30,.6+rand()*6,'#85756113');
    rect(0,0,1.7,h,'#73685a99');rect(2,0,.8,h,'#eee1c98a');
    for(let i=0;i<280;i++)rect(rand()*w,rand()*h,rand()*8,.6,'#705c4b25');
  });
  const enamel=art.texture('iron-stand-painted-steel',256,64,({w,h,rect,rand,gradient})=>{
    rect(0,0,w,h,gradient([[0,'#849099'],[.18,'#53636e'],[.72,'#3c4b55'],[1,'#2d3943']]));
    for(let i=0;i<700;i++)rect(rand()*w,rand()*h,.55+rand()*7,.3+rand()*1.4,rand()<.68?'#d9ddd12a':'#181f2430');
    for(let i=0;i<90;i++)rect(rand()*w,rand()*h,rand()*3,.8,'#9952363b');
    rect(0,1,w,1.1,'#e3d9bf69');rect(0,h-2,w,1.4,'#202b35b0');
  });
  const roof=art.texture('iron-stand-corrugated-awning',512,128,({w,h,rect,rand,gradient})=>{
    rect(0,0,w,h,gradient([[0,'#5c4d45'],[.5,'#444a50'],[1,'#353841']]));
    // Correctly oriented corrugation flutes and subtle seam/stain weather;
    // roof is dark enough to keep the sun/visible billboards legible.
    for(let x=0;x<w;x+=16){rect(x,0,2,h,'#272c30aa');rect(x+3,0,2,h,'#a1978578');rect(x+6,0,1,h,'#171c2266')}
    for(let i=0;i<360;i++)rect(rand()*w,rand()*h,1+rand()*3,9+rand()*62,'#8b4d3523');
  });
  const wall=art.texture('iron-stand-aged-masonry',256,128,({w,h,rect,rand,gradient})=>{
    rect(0,0,w,h,gradient([[0,'#a38c74'],[.18,'#bda992'],[.82,'#8d7b68'],[1,'#6a625b']]));
    for(let i=0;i<2800;i++)rect(rand()*w,rand()*h,.8+rand()*1.8,.7+rand()*1.1,rand()<.47?'#fff0d221':'#3e342c22');
    rect(0,0,1.6,h,'#51473b95');rect(2,0,.9,h,'#cabaa48c');
    for(let i=0;i<80;i++)rect(rand()*w,rand()*h,2+rand()*4,7+rand()*34,'#66544220');
  });
  const fascia=art.texture('iron-stand-oxide-fascia',256,64,({w,h,rect,rand,gradient})=>{
    rect(0,0,w,h,gradient([[0,'#d07846'],[.22,'#a84628'],[.74,'#963c24'],[1,'#723523']]));
    rect(0,0,w,2,'#e2bd8a88');rect(0,h-3,w,2,'#532719a6');
    for(let i=0;i<130;i++)rect(rand()*w,rand()*h,.65+rand()*4,.7+rand()*1.1,'#d79c5d32');
  });
  const Lit=T.Lit, mk=(map,color=0xffffff,extra={})=>new Lit({map,color,side:T.double,...extra});
  return {
    deck:mk(concrete,0xe4dfd1),riser:mk(concrete,0xb6ada5),nose:mk(concrete,0xf9e4b6),seat:mk(enamel,0xe5e3df),seatSide:mk(enamel,0x677078),
    rear:mk(fascia,0xf5dec0),roof:mk(roof,0xe1d8cd),retaining:mk(wall,0xe1d7c6),
    apron:mk(concrete,0xb7ab9d,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
    crowd:new Lit({map:crowdAtlas(T,texture),color:0xffffff,side:T.double,alphaTest:.42,vertexColors:true})
  };
}

export function buildIronStands(T,t,api){
  const {outer,mesh,beam,block,texture,steel,rust,cream,oxide,half,art}=api;
  const mat=materials(T,art,texture);
  // Use the same verified original human cutouts and modest linear lift as
  // Golden, preserving route-specific baked/sunlit material response.
  mat.crowd.color.multiplyScalar(1.30);
  const ranges=[[-114,half-110],[half+110,t.totalLength-114]];
  const step=27/ROWS,rise=17/ROWS,r=rng(8151162);
  const stats={ranges,rows:ROWS,step,rise,atlas:ATLAS,variants:16,aisleWidth:AISLE_WIDTH,aisles:[],seated:0,standing:0,people:[],cells:[],triangles:{},footings:[]};
  const at=(s,x,y)=>outer(t.sampleAt(s),x,y),ground=(s,x,y=-.15)=>{const p=at(s,x,0);p.y=y;return p;};
  const uv=(s,q,period=4)=>[[s/period,0],[s/period,1],[q/period,1],[q/period,0]];
  function line(a,b,step,pair,builder,period=4){
    const n=Math.max(1,Math.ceil((b-a)/step));
    for(let k=0;k<n;k++){
      const s=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n,[p0,p1]=pair(s),[q0,q1]=pair(q);
      builder.q(p0,p1,q1,q0,uv(s,q,period));
    }
  }
  for(let range=0;range<ranges.length;range++){
    const [a,b]=ranges[range],builders={};
    for(const k of ['deck','riser','nose','seat','seatSide','rear','roof','retaining','apron'])builders[k]=builder(T);
    const aisle=[];for(let s=a+11.8;s<b-4;s+=25.5)aisle.push(s);
    const spans=[];let first=a+.45;
    for(const s of aisle){spans.push([first,s-AISLE_WIDTH/2]);first=s+AISLE_WIDTH/2;stats.aisles.push({range,station:s,width:AISLE_WIDTH});}
    if(first<b-.45)spans.push([first,b-.45]);
    const cells=new Map();
    // Full physical treads and risers: same outside footprint and final
    // height as the previous one-piece sloped crowd slab.
    for(let j=0;j<ROWS;j++){
      const x=5+j*step,y=2+j*rise,top=.49;
      line(a,b,1.7,s=>[at(s,x,y),at(s,x+step,y)],builders.deck,4);
      line(a,b,1.7,s=>[at(s,x+step,y),at(s,x+step,y+rise)],builders.riser,4);
      line(a,b,1.7,s=>[at(s,x+.055,y+.021),at(s,x+.17,y+.021)],builders.nose,4);
      // Functional bench seats: a clear aisle in each repeating bay, no
      // face map crosses stair paths; cutout feet sit on the actual tread.
      for(let bay=0;bay<spans.length;bay++){
        const [lo,hi]=spans[bay];
        line(lo,hi,1.6,s=>[at(s,x+step*.28,y+top),at(s,x+step*.67,y+top)],builders.seat,2.5);
        line(lo,hi,1.6,s=>[at(s,x+step*.68,y+top),at(s,x+step*.68,y+.84)],builders.seat,2.5);
        line(lo,hi,1.6,s=>[at(s,x+step*.59,y+.03),at(s,x+step*.59,y+top)],builders.seatSide,2.5);
        let occupancy=.69+r()*.18,seat=0;
        // Approximate real metre-scale seat pitch along the banked outer
        // arc; smaller station increments on the large-radius outer bays.
        for(let s=lo+.67;s<hi-.62;seat++){
          const p0=at(s,x,y),p1=at(s+1,x,y),ds=clamp(SEAT_STEP/Math.max(.75,p0.distanceTo(p1)),.49,1.18);
          if(seat%8===0)occupancy=.65+r()*.27;
          if(r()<=occupancy){
            const standing=r()<.048,v=standing?12+Math.floor(r()*4):Math.floor(r()*12);
            const [L,U,R,D]=BOUNDS[v],pixH=D-U,u0=L-6,u1=R+6,v0=U-6,v1=D+6;
            const h=(standing?1.64:1.18)+r()*(standing?.18:.12),ratio=h/pixH,halfW=(u1-u0)*ratio/2;
            const anchor=s+(r()-.5)*.055,foot=standing?.028:clamp(top-h*HIP[v],.016,.075);
            const base=at(anchor,x+step*(standing?.22:.47)+(r()-.5)*.1,y+foot-(v1-D)*ratio);
            const rf=t.sampleAt(anchor),side=rf.right.clone();side.y=0;side.normalize();
            const axis=rf.tangent.clone();axis.y=0;axis.normalize();
            const angle=.57+(r()-.5)*.30;axis.multiplyScalar(Math.cos(angle)).addScaledVector(side,-Math.sin(angle));
            const left=base.clone().addScaledVector(axis,-halfW),right=base.clone().addScaledVector(axis,halfW),Ltop=left.clone(),Rtop=right.clone();
            Ltop.y+=(v1-v0)*ratio;Rtop.y+=(v1-v0)*ratio;
            const C=v%4,S=Math.floor(v/4),U0=(C*CELL+u0)/ATLAS,U1=(C*CELL+u1)/ATLAS,V0=1-(S*CELL+v1)/ATLAS,V1=1-(S*CELL+v0)/ATLAS;
            const cell=Math.floor((anchor-a)/36);if(!cells.has(cell))cells.set(cell,builder(T));
            // Subtle darker seats below the preserved canopy (rear four
            // tiers). Actual Lambert illumination still applies everywhere.
            cells.get(cell).q(left,Ltop,Rtop,right,[[U0,V0],[U0,V1],[U1,V1],[U1,V0]],j>=7?.87:1);
            if(standing)stats.standing++;else stats.seated++;
            const feetY=base.y+(v1-D)*ratio;
            stats.people.push({range,station:anchor,bay,row:j,variant:v,standing,base:[base.x,base.y,base.z],height:h,width:halfW*2,seatY:at(anchor,x+step*.47,y+top).y,feetY,hipY:feetY+h*HIP[v],uv:[U0,V0,U1,V1]});
          }
          s+=ds;
        }
      }
      // Six real steps per 1.7m tier rise. The stair treads are uninterrupted
      // from lower approach to rear deck and align to the rail posts.
      for(const s of aisle){
        const lo=s-AISLE_WIDTH/2,hi=s+AISLE_WIDTH/2;
        for(let k=0;k<6;k++){
          const x0=x+k*step/6,x1=x+(k+1)*step/6,z=y+k*rise/6,z1=y+(k+1)*rise/6;
          builders.deck.q(at(lo,x0,z1+.018),at(lo,x1,z1+.018),at(hi,x1,z1+.018),at(hi,x0,z1+.018));
          builders.riser.q(at(lo,x0,z),at(lo,x0,z1),at(hi,x0,z1),at(hi,x0,z));
          builders.nose.q(at(lo,x0+.025,z1+.036),at(lo,x0+.11,z1+.036),at(hi,x0+.11,z1+.036),at(hi,x0+.025,z1+.036));
        }
      }
    }
    // Original retaining wall, rear rim, covered stand shape and the two
    // exposed mill openings. Full roof width is the old 22-34m envelope.
    line(a,b,2,s=>[ground(s,5,-.32),at(s,5,2)],builders.retaining,4);
    line(a,b,2,s=>[at(s,32,19),at(s,32,21)],builders.rear,4);
    line(a,b,2,s=>[at(s,22,23),at(s,34,23)],builders.roof,6);
    line(a,b,2,s=>[at(s,22,22.4),at(s,22,23)],builders.rear,4);
    line(a,b,2,s=>[at(s,34,22.65),at(s,34,23)],builders.rear,4);
    // Ground plane beneath all elevated footings. Paving is outside the
    // road envelope and not a racing surface: the original ground is -.18.
    line(a,b,2,s=>[ground(s,5.15,-.135),ground(s,34.5,-.135)],builders.apron,3.4);
    for(const s of aisle){
      for(const z of [-.82,.82]){
        const q=s+z;beam(at(q,5,2.92),at(q,32,19.92),.14,cream);
        for(let j=0;j<=ROWS;j+=2){const x=5+j*step,y=2+j*rise;beam(at(q,x,y+.06),at(q,x,y+.92),.16,steel);}
      }
    }
    for(let s=a+7;s<b-3;s+=14){
      // A real structural frame supports the canopy instead of simply
      // hanging above the crowd. Existing outer-bank clearance preserved.
      const p=ground(s,31.0,-.18),q=ground(s,18.7,-.18);
      block(p.x,.05,p.z,1.45,.46,1.45,0x948678);block(q.x,.05,q.z,1.25,.46,1.25,0x948678);
      stats.footings.push({range,station:s,points:[[p.x,p.y,p.z],[q.x,q.y,q.z]]});
      beam(ground(s,31,-.34),at(s,31,23),.52,steel);beam(ground(s,18.7,-.34),at(s,18.7,10.6),.49,steel);
      beam(at(s,31,19),at(s,22,22.8),.32,steel);beam(at(s,31,22.75),at(s,34,22.75),.24,rust);
      beam(at(s,5,1.9),at(s,32,19),.25,oxide);
      if(s+14<b-3){
        beam(ground(s,31,.25),at(s+14,31,17.7),.20,oxide);beam(at(s,31,17.7),ground(s+14,31,.25),.20,oxide);
      }
    }
    for(let s=a;s<b;s+=9){
      const q=Math.min(b,s+9);beam(at(s,32,20.92),at(q,32,20.92),.14,cream);beam(at(s,32,19.92),at(s,32,20.92),.18,steel);
    }
    // Show end depth at the original open mill gap, but don't extend any
    // solid support or new people outside the original span.
    for(const s of [a+.6,b-.6]){
      beam(at(s,5,2),at(s,32,19),.46,oxide);
      beam(ground(s,31,-.34),at(s,31,22.7),.58,steel);
      beam(ground(s,18.7,-.34),at(s,18.7,10.6),.50,steel);
    }
    const labels={deck:'stepped concrete decks + aisle treads',riser:'tier and stair risers',nose:'cream step nosings',seat:'real enamel benches',seatSide:'bench support faces',rear:'oxide roof and rear fascia',roof:'corrugated canopy',retaining:'weathered retaining wall',apron:'grounded access apron'};
    for(const [k,g] of Object.entries(builders)){
      g.add('Ironworks stand '+range+' '+labels[k],mesh,mat[k]);stats.triangles[k]=(stats.triangles[k]||0)+g.tri();
    }
    for(const [cell,g] of cells){
      const m=g.add('Ironworks crowd cell '+range+'-'+cell,mesh,mat.crowd);
      stats.cells.push({range,cell,triangles:g.tri(),mesh:m?.name});
    }
  }
  stats.triangles.crowd=(stats.seated+stats.standing)*2;t.ironStandStats=stats;
}
