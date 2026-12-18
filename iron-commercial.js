// Ironworks-only physical roadside advertising inventory.
// The owner supplied the finished original sponsor pack; mount unchanged
// 1024x384 WebPs as separate faces, retaining fallback only during loading.
// Legacy HOT STEEL / BRAKE PADS panels are separately preserved by landmarks.js.
const sites = [
  // ID, station, side, metres beyond corresponding wall, face width,
  // lower edge rise (outside measured wall height; inside absolute y),
  // facing lookback, structural type. All faces are unchanged 8:3 ratio.
  ['IW-01', 45, 1,13,26,14.0,22,'roof'],
  ['IW-02',106, 1,13,19,14.0,50,'roof'],
  ['IW-03',178, 1,13,29,14.0,15,'roof'],
  ['IW-04',252, 1,19,27,14.0,0,'roof'],
  ['IW-05',321, 1,16,20,14.0,8,'roof'],
  ['IW-06',394, 1,16,20,14.0,15,'roof'],
  ['IW-07',488,-1,26,15,7.0,95,'twin'],
  ['IW-08',544,-1,28,22,5.3,75,'truss'],
  ['IW-09',667, 1,13,23,14.0,22,'roof'],
  ['IW-10',708, 1,13,29,14.0,15,'roof'],
  ['IW-11',775, 1,19,29,14.0,0,'roof'],
  ['IW-12',855, 1,16,20,14.0,8,'roof'],
  ['IW-13',978, 1,13,20,14.0,35,'roof']
];

// Exact owner pack runtime paths. Shared sponsors use the same common
// folder and filenames across circuit modules; no duplicated images.
export const IRON_COMMERCIAL_ART = Object.freeze(Object.fromEntries([
  'foundry-shift-diner','powerhouse-batteries','rivet-row-workwear',
  'wax-n-dash','yellow-dog-salvage','gasket-farms','cinder-crane-service',
  'american-forge','towline-supply','bluebird-two-way','summit-ridge-tires',
  'boltway-tools','midnight-video'
].map((stem,i)=>['IW-'+String(i+1).padStart(2,'0'),'./assets/sponsors/'+stem+'.webp'])));

export function buildIronCommercial(T,t,api){
  const {Vec,Plane,Box,Lit,Basic}=T;
  const {outer,texture,mesh,block,beam,pipe,steel,rust,oxide,cream}=api;
  const V=(x,y,z)=>new Vec(x,y,z);
  const frames=[0x3b4245,0x4a4340,0x5b4d46,0x494e52];
  const bolts=0xaa9b84,lightBody=0x282b2e;
  // Shared weathered corrugation for the backs, physically distinct from
  // the replaceable printed/painted advertising panels.
  const backing=texture(256,128,(g,w,h)=>{
    const base=g.createLinearGradient(0,0,0,h);base.addColorStop(0,'#666b6a');base.addColorStop(.42,'#4b5253');base.addColorStop(1,'#4b4843');
    g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){
      g.fillStyle='#252e31a8';g.fillRect(x,0,3,h);
      g.fillStyle='#a6a5a15d';g.fillRect(x+3,0,2,h);
      g.fillStyle='#a9682438';g.fillRect(x+5,(x*17)%34,2,h*.64);
      for(const y of [8,68,119]){g.fillStyle='#353b3d';g.fillRect(x+8,y,3,3);g.fillStyle='#b9b5a5';g.fillRect(x+8,y,1,1)}
    }
  });
  const backMaterial=new Lit({map:backing,color:0xb2b1a8});
  const distanceToRoad=(q,a,n,w,depth)=>{
    let closest=Infinity,step=0;
    for(let i=0;i<t.samples.length;i++){
      const p=t.samples[i].pos,prev=t.samples[(i+1)%t.samples.length].pos;
      step=Math.max(step,Math.hypot(prev.x-p.x,prev.z-p.z));
      const dx=p.x-q.x,dz=p.z-q.z;
      const u=Math.max(0,Math.abs(dx*a.x+dz*a.z)-w*.5-.5);
      const v=Math.max(0,Math.abs(dx*n.x+dz*n.z)-depth);
      closest=Math.min(closest,Math.hypot(u,v));
    }
    return closest-step*.5-t.wallOffset;
  };
  const neutralMap=id=>texture(512,192,(g,w,h)=>{
    // Utility label only: muted neutral face, not an advertisement, signal
    // direction marker, or fictional brand.
    const tone=g.createLinearGradient(0,0,0,h);
    tone.addColorStop(0,'#717c78');tone.addColorStop(1,'#505a58');
    g.fillStyle=tone;g.fillRect(0,0,w,h);
    g.fillStyle='#a5aaa2';g.fillRect(5,5,w-10,2);g.fillRect(5,h-7,w-10,2);
    g.fillRect(5,5,2,h-10);g.fillRect(w-7,5,2,h-10);
    g.font='bold 87px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e4e6df';g.fillText(id,w/2,79);
    g.font='bold 19px Arial, sans-serif';g.fillStyle='#d2d6ce';g.fillText('AD ART PENDING',w/2,147);
  });
  const artMap=id=>{
    const fallback=neutralMap(id),url=IRON_COMMERCIAL_ART[id];
    fallback.name='Ironworks sponsor '+id;
    fallback.wrapS=fallback.wrapT=1001;  // Clamp exact picture; mip edges never wrap.
    fallback.anisotropy=8;
    fallback.userData={authored:false,asset:url?.replace(/^\.\//,''),commercialSlot:id};
    // Keep CPU-only scene construction deterministic; browser requests
    // only an explicitly assigned owner-supplied file.
    if(!url||typeof Image==='undefined')return fallback;
    const image=new Image();
    image.onload=()=>{
      if(image.naturalWidth!==1024||image.naturalHeight!==384){
        console.error('Unexpected Ironworks sponsor artwork dimensions '+id);return;
      }
      // Asynchronous exact raster after renderer may have allocated the
      // fallback canvas as immutable GPU storage: dispose, replace SOURCE
      // rather than mutating its dimensions, then independently prewarm.
      fallback.dispose?.();
      fallback.source=new fallback.source.constructor(image);
      fallback.needsUpdate=true;
      fallback.userData.authored=true;
      fallback.dispatchEvent({type:'iron-art-ready'});
    };
    image.onerror=()=>console.error('Ironworks sponsor asset failed to load '+id+': '+url);
    image.src=new URL(url,import.meta.url).href;
    return fallback;
  };
  const inventory=[];
  const nearest=q=>{
    let j=t.samples[0],d=Infinity;
    for(const r of t.samples){const a=(r.pos.x-q.x)**2+(r.pos.z-q.z)**2;if(a<d){j=r;d=a;}}
    return j;
  };
  for(let i=0;i<sites.length;i++){
    const [id,s,side,offset,w,rise,look,kind]=sites[i],r=t.sampleAt(s);
    const flat=V(r.right.x,0,r.right.z).normalize();
    const wall=r.pos.clone().addScaledVector(r.right,side*t.wallOffset);
    const center=wall.clone().addScaledVector(flat,side*offset);
    const target=t.sampleAt(s-look).pos;
    const n=V(target.x-center.x,0,target.z-center.z).normalize(),a=V(n.z,0,-n.x);
    const yaw=Math.atan2(n.x,n.z),h=w*3/8,roofMount=kind==='roof';
    // Rev4 tall rear towers were physically hidden by the canopy. Put
    // the face entirely on its road-facing side on short steel brackets.
    // Allow a fascia sign to sit partly below roof height, but require
    // the entire lower edge to clear the actual banked crowd envelope.
    let lower=side>0?wall.y+rise:rise;
    const roofBounds=[];
    if(roofMount){
      for(let j=0;j<=8;j++)for(const z of [-.55,.57]){
        const p=center.clone().addScaledVector(a,(-.5+j/8)*(w+1.0)).addScaledVector(n,z),q=nearest(p);
        const wallAt=q.pos.clone().addScaledVector(q.right,t.wallOffset),hor=V(q.right.x,0,q.right.z).normalize();
        const offsetAt=p.clone().sub(wallAt).dot(hor),row=Math.max(0,Math.min(9,Math.floor((offsetAt-5)/2.7)));
        // max standing spectator 1.82m; .65 clearance includes lower rail,
        // projection station interpolation, and safe geometry separation.
        lower=Math.max(lower,wallAt.y+2+row*1.7+1.84+.65);
        roofBounds.push(offsetAt);
      }
      if(Math.max(...roofBounds)>22.15)throw Error('Iron fascia face behind roof edge '+id);
    }
    const upper=lower+h,mid=(lower+upper)/2;
    const ground=-.18,footTop=.25,frame=frames[i%frames.length],brace=i%3===1?oxide:steel;
    // Intentional uniform horizontal transform. Every support is anchored
    // to the actual planar Ironworks earth, NOT to the banked wall height.
    const R=(x,y,z)=>V(center.x+a.x*x+n.x*z,y,center.z+a.z*x+n.z*z);
    const B=(x,y,z,dx,dy,dz,col=frame,k='box')=>{
      const p=R(x,y,z);block(p.x,p.y,p.z,dx,dy,dz,col,yaw,k);
    };
    const line=(x,y,z,xx,yy,zz,thick,col=frame)=>beam(R(x,y,z),R(xx,yy,zz),thick,col);
    const footing=(x,z,sz=1.75)=>{
      B(x,(ground+footTop)/2,z,sz,footTop-ground+.18,1.6,0x9e9180);
      B(x,footTop+.10,z,sz*.66,.18,1.0,steel);
      for(const dx of [-1,1])for(const dz of [-1,1])B(x+dx*sz*.28,footTop+.23,z+dz*.34,.14,.10,.14,bolts);
    };
    // Fascia face/fixture envelope depth 1.4m: attachments run exclusively
    // farther from the track toward actual roof; other structures depth 2m.
    const clearance=distanceToRoad(center,a,n,w,roofMount?1.4:2.0);
    // No position changes in gameplay; invalid placements are programming
    // errors detected before any geometry is emitted.
    if(clearance<2)throw Error('Iron billboard outside corridor reserve: '+id+' '+clearance.toFixed(2));
    const attachments=[];
    if(roofMount){
      // Two real compact cantilever frames tied to the preserved
      // fascia/roof-edge steel: no ground poles through spectators,
      // no towering backside lattice hidden behind the canopy.
      for(const x of [-w*.30,w*.30]){
        const backPoint=R(x,upper-.64,-.42),q=nearest(backPoint);
        const roofEdge=outer(q,22,23),fascia=outer(q,22,22.65);
        const lowerBack=R(x,Math.max(lower+1.2,upper-2.4),-.42);
        // Mount plates deliberately contact actual roof-front fascia;
        // all brackets run toward the face, above the crowd tiers.
        const rad=V(q.right.x,0,q.right.z).normalize(),angle=Math.atan2(-rad.z,rad.x);
        block(roofEdge.x,roofEdge.y-.10,roofEdge.z,.30,.54,.62,steel,angle);
        beam(roofEdge,backPoint,.39,steel);
        beam(fascia,lowerBack,.31,oxide);
        beam(backPoint,lowerBack,.34,steel);
        B(x,mid,-.42,.23,h*.86,.27,steel);
        attachments.push({station:q.s,roof:roofEdge.toArray(),face:backPoint.toArray()});
      }
      B(0,upper-.64,-.42,w*.68,.29,.32,steel);
    } else if(kind==='monopole'){
      footing(0,-.8,2.8);
      const p=R(0,(footTop+lower)/2,-.8);
      pipe(p.x,p.y,p.z,.82,lower-footTop,steel);
      for(const y of [footTop+1,lower-1.2]){
        const q=R(0,y,-.8);pipe(q.x,q.y,q.z,1.04,.26,oxide);
      }
      line(0,lower-2.2,-.8,-w*.28,lower+.08,-.15,.5,steel);
      line(0,lower-2.2,-.8,w*.28,lower+.08,-.15,.5,steel);
    } else {
      const halfPost=w*(kind==='lattice'?.30:.31),z=kind==='lattice'?-1.20:-.6;
      for(const x of [-halfPost,halfPost]){
        footing(x,z,side>0?1.95:1.48);
        const postW=side>0?.57:.46;
        B(x,(footTop+lower)/2,z,postW,lower-footTop,postW,frame);
        // Visible flanges on the uprights, rather than painted plain slabs.
        B(x,(footTop+lower)/2,z-.30,postW+.28,lower-footTop,.11,brace);
        B(x,(footTop+lower)/2,z+.30,postW+.28,lower-footTop,.11,brace);
        if(kind==='lattice'){
          footing(x,z+1.25,1.48);
          B(x,(footTop+lower)/2,z+1.25,.40,lower-footTop,.40,steel);
          const nBay=Math.ceil((lower-footTop)/5.5);
          for(let j=0;j<nBay;j++){
            const y=footTop+(lower-footTop)*j/nBay,yn=footTop+(lower-footTop)*(j+1)/nBay;
            line(x,y,z,x,yn,z+1.25,.25,steel);
            line(x,y,z+1.25,x,yn,z,.20,brace);
            line(x,yn,z,x,yn,z+1.25,.17,steel);
          }
        }
        if(kind==='truss'){
          line(x,lower-2.7,z,x*.55,lower+.1,-.05,.39,steel);
          line(x,lower-2.7,z,x*1.36,lower+.1,-.05,.34,brace);
        }
        B(x,lower+.13,-.3,1.44,.31,1.4,steel);
      }
      const bays=Math.ceil((lower-footTop)/(kind==='lattice'?7:11));
      for(let j=0;j<bays;j++){
        const y=footTop+(lower-footTop)*j/bays,yn=footTop+(lower-footTop)*(j+1)/bays;
        if(kind==='lattice'||kind==='truss'){
          line(-halfPost,y,z,halfPost,yn,z,side>0?.30:.22,brace);
          line(halfPost,y,z,-halfPost,yn,z,side>0?.28:.20,steel);
        }else if(j===bays-1){
          line(-halfPost,y,z,halfPost,yn,z,.31,steel);
        }
        line(-halfPost,yn,z,halfPost,yn,z,.33,frame);
      }
    }
    // Actual thick corrugated structural panel. Its surface/rail details
    // remain when the removable face map is exchanged.
    const back=mesh(new Box(w+.65,h+.65,.48),backMaterial,false);
    back.name='Iron billboard backing '+id;back.position.copy(R(0,mid,-.08));back.rotation.y=yaw;
    for(const y of [lower-.23,upper+.23])B(0,y,.21,w+.92,.34,.63,frame);
    for(const x of [-w*.5-.24,w*.5+.24])B(x,mid,.21,.34,h+.75,.63,frame);
    for(const z of [-.39]){
      B(0,mid-h*.29,z,w+.42,.23,.34,steel);
      B(0,mid+h*.29,z,w+.42,.23,.34,steel);
      for(let j=-1;j<=1;j++)B(w*j*.28,mid,z,.18,h,.36,steel);
    }
    const face=mesh(new Plane(w,h),new Basic({map:artMap(id)}),false);
    face.name='Iron billboard face '+id;face.position.copy(R(0,mid,.285));face.rotation.y=yaw;
    face.userData={...face.userData,commercialSlot:id,advertisingPending:!IRON_COMMERCIAL_ART[id],
      asset:IRON_COMMERCIAL_ART[id]?.replace(/^\.\//,'')};
    // Catwalk/railing and individual bolted fixtures, authentic dimensions.
    if(!roofMount&&i%3!==1){
      B(0,lower-.78,.66,w*.82,.15,.90,steel);
      for(const x of [-w*.39,0,w*.39])line(x,lower-.79,1.11,x,lower-.01,1.11,.10,steel);
      line(-w*.40,lower-.03,1.11,w*.40,lower-.03,1.11,.095,steel);
    }
    for(const x of [-w*.36,0,w*.36]){
      line(x,upper+.33,.12,x,upper+.75,1.05,.14,frame);
      B(x,upper+.70,1.02,.63,.27,.50,lightBody);
      B(x,upper+.55,1.04,.49,.055,.38,0xffe6b9,'light');
    }
    for(const x of [-w*.5-.24,w*.5+.24])for(const y of [lower+.5,mid,upper-.5])
      B(x,y,.56,.095,.095,.07,bolts);
    inventory.push({id,station:s,side,offset,faceWidth:w,faceHeight:h,lower,upper,
      worldCenter:R(0,mid,.285).toArray(),yaw,structuralType:kind,ground,clearance,
      roofMount,roofFrontOffsets:roofMount?[Math.min(...roofBounds),Math.max(...roofBounds)]:null,attachments,
      artPath:IRON_COMMERCIAL_ART[id]||null,pending:!IRON_COMMERCIAL_ART[id]});
  }
  t.ironCommercialInventory=inventory;
  return inventory;
}
