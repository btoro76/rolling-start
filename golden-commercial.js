// Golden State only. Thirteen original owner-pack 1024 x 384 WebPs preserve
// the native 8:3 artwork aspect; ten existing physical mounts and three new.
// Independent of the random scenery stream and of the racing/collision code.
import {coastX} from './golden-coast.js';

// These immutable reservation anchors are Rev10c scenery geometry inputs.
// DO NOT derive them from the current sponsor list: that would regenerate approved oaks.
const originalSceneryReservations=[[595,-1],[693,+1],[975,-1],[1125,-1]];
export const commercialReserve=(s,side)=>originalSceneryReservations.some(([q,d],i)=>d===side&&Math.abs(q-s)<(i===0?55:45));
export const commercialSites=[
  [595,-1,'FRESHWAY MARKET'],
  [693,+1,'SEABREEZE SURF SHOP'],
  [975,-1,'BLUEBIRD TWO-WAY'],
  [765,-1,'BUBBLE RIOT'],
  [1054,+1,'ROCKET BURGER'],
  [2324,-1,"ROOSTER'S CHICKEN"]
];
// First three installations retain the exact tested Rev10c physical mounting
// dimensions, positions and structures; only their owner-pack faces change.
const specifications=[
  {file:'freshway-market.webp',width:24,d:16,look:106,finish:0x45382e,edge:0xe4c48a,steel:0x615547},
  {file:'seabreeze-surf-shop.webp',width:24,d:20,finish:0x243f44,edge:0xe7d0a1,steel:0x4b6262},
  {file:'bluebird-two-way.webp',width:24,d:16,look:106,finish:0x56322b,edge:0xd8b382,steel:0x554a3e},
  {file:'bubble-riot.webp',width:24,d:16,look:106,finish:0x304b52,edge:0xdde4cf,steel:0x516364},
  {file:'rocket-burger.webp',width:24,d:18,look:95,finish:0x542b25,edge:0xf0d29a,steel:0x67594c},
  {file:'roosters-chicken.webp',width:25.6,d:18,look:95,finish:0x5d3930,edge:0xe4c48a,steel:0x68574b}
];

// Owner-supplied pack: keep all six physical board poses, with V02–V06 fixed.
// Face loading and genuine source residency must be verified in actual gameplay.
// ArtReady selects the supplied pack, not a visual readability acceptance.
export const vineyardCommercialSlotsReady=true;
export const vineyardCommercialArtReady=true;
export const vineyardCommercialLegacy=new Set(['BRAKE FOR PIE','UDDER CHAOS']);
export const vineyardCommercialSites=[
  [1258,+1,'COUNTRY BELL BISCUITS'],
  [1461,-1,'GRAPE EXPECTATIONS'],
  [1683,+1,'GASKET FARMS'],
  [1805,+1,'BRAKE FOR PIE'],
  [2010,+1,'UDDER CHAOS'],
  [2178,+1,'SLICK CITRUS']
];
const vineyardSpecs=[
  {file:'country-bell-biscuits.webp',width:28,d:18,look:115,finish:0x4b3026,edge:0xe7c591,steel:0x614a3b,frameStyle:'diner'},
  {file:'grape-expectations.webp',width:28,d:18,look:95,finish:0x523c56,edge:0xe1c88b,steel:0x5b5450,frameStyle:'ranch'},
  {file:'gasket-farms.webp',width:28,d:18,look:95,finish:0x305249,edge:0xe6d3a8,steel:0x4f5148,frameStyle:'ranch'},
  {file:'brake-for-pie.webp',width:25.6,d:16,look:95,finish:0x4c3330,edge:0xe6d3a0,steel:0x655c53,frameStyle:'diner'},
  {file:'udder-chaos.webp',width:25.6,d:16,look:95,finish:0x314d62,edge:0xe5d4b1,steel:0x51616a,frameStyle:'farm'},
  {file:'slick-citrus.webp',width:28,d:18,look:95,finish:0x3a6b6c,edge:0xe6cb7b,steel:0x626459,frameStyle:'farm'}
];
export function sponsorTexture(T,canvas,file,diagnosticOnly=false,slotId=null,label=null){
  // A diagnostic failure image (not alternate sponsor art). Geometry tests
  // without a DOM Image implementation can construct the exact same meshes.
  const texture=canvas(128,48,(g,w,h)=>{
    g.fillStyle=diagnosticOnly?'#606362':'#532839';g.fillRect(0,0,w,h);
    g.fillStyle=diagnosticOnly?'#f6f6f1':'#ffecbd';g.font='bold 10px sans-serif';g.textAlign='center';
    g.fillText(diagnosticOnly?slotId+' NOT LOADED':'ART NOT LOADED',w/2,h/2+4);
  });
  texture.wrapS=texture.wrapT=1001; // Clamp the unaltered owner artwork.
  texture.anisotropy=8;texture.name='Golden sponsor: '+file;
  texture.userData={authored:false,asset:'assets/sponsors/'+file,loaded:false};
  if(slotId)Object.assign(texture.userData,{slotId,placeholder:diagnosticOnly,loaded:false,slotLabel:label});
  if(typeof Image!=='undefined'){
    const artwork=new Image();
    artwork.onload=()=>{
      if(artwork.naturalWidth!==1024||artwork.naturalHeight!==384){console.error("Unexpected Golden sponsor dimensions:",file);return;}
      // Replace immutable GPU source after fallback use; prewarm upon decode.
      texture.dispose?.();
      texture.source=new texture.source.constructor(artwork);
      texture.needsUpdate=true;
      // Loading a neutral diagnostic file is not source-art acceptance.
      texture.userData.authored=!diagnosticOnly;
      texture.userData.loaded=true;
      texture.dispatchEvent({type:"golden-art-ready"});
    };
    artwork.onerror=()=>console.error('Golden sponsor artwork failed to load:',file);
    artwork.src=new URL('./assets/sponsors/'+file,import.meta.url).href;
  }
  return texture;
}

// Sample the exact triangle positions of the three Golden verge ribbons. Their
// visible steep sections can lie above the coarse terrain; using a formula
// evaluated at the post center would leave visible floating foundations.
export function makeGround(t,roadside,vergeHeight,surfaceHeight){
  const bands=[0,8,35,67],triangles=[];
  for(const side of [-1,1]){
    const verts=t.samples.map(r=>bands.map(d=>{
      const p=roadside(r.s,side*(t.wallOffset+d));
      p.y+=vergeHeight(r.s,side,d);return p;
    }));
    for(let i=0;i<verts.length;i++){
      const a=verts[i],b=verts[(i+1)%verts.length];
      for(let j=0;j<bands.length-1;j++){
        const pair=side<0?[a[j+1],a[j],b[j+1],b[j]]:[a[j],a[j+1],b[j],b[j+1]];
        for(const [A,B,C] of [[pair[0],pair[1],pair[2]],[pair[1],pair[3],pair[2]]]){
          const ux=B.x-A.x,uz=B.z-A.z,vx=C.x-A.x,vz=C.z-A.z,den=ux*vz-uz*vx;
          if(Math.abs(den)<.000001)continue;
          triangles.push({A,B,C,ux,uz,vx,vz,den,minx:Math.min(A.x,B.x,C.x),maxx:Math.max(A.x,B.x,C.x),
            minz:Math.min(A.z,B.z,C.z),maxz:Math.max(A.z,B.z,C.z)});
        }
      }
    }
  }
  return (x,z)=>{
    let y=surfaceHeight(x,z);
    for(const r of triangles){
      if(x<r.minx||x>r.maxx||z<r.minz||z>r.maxz)continue;
      const dx=x-r.A.x,dz=z-r.A.z,u=(dx*r.vz-dz*r.vx)/r.den,v=(r.ux*dz-r.uz*dx)/r.den;
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1+1e-6)y=Math.max(y,r.A.y+(r.B.y-r.A.y)*u+(r.C.y-r.A.y)*v);
    }
    return y;
  };
}

// Distance from the exact route samples to an oriented footprint, not a
// center-only clearance assertion. Subtract half the largest sample spacing
// to cover the entire route interpolation between sample stations.
function footprint(t,center,yaw,halfX,halfZ){
  const c=Math.cos(yaw),s=Math.sin(yaw);let min=Infinity,step=0;
  for(let i=0;i<t.samples.length;i++){
    const p=t.samples[i].pos,q=t.samples[(i+1)%t.samples.length].pos;
    step=Math.max(step,Math.hypot(p.x-q.x,p.z-q.z));
    const dx=p.x-center.x,dz=p.z-center.z;
    min=Math.min(min,Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-halfX),Math.max(0,Math.abs(dx*s+dz*c)-halfZ)));
  }
  return min-step*.5-t.wallOffset;
}

// The original four installations use their original source and mesh sequence.
// Vineyard preview calls append independently, avoiding duplicate legacy boards.
export function commercialSigns(args){
  args.t.commercialSigns=[];
  return constructCommercialSigns(args,commercialSites,specifications,false);
}
export function vineyardCommercialSigns(args,{preview=false,includeLegacyPrototypes=false}={}){
  if(!vineyardCommercialSlotsReady&&!preview&&!includeLegacyPrototypes)return [];
  const sites=[],specs=[];
  for(let i=0;i<vineyardCommercialSites.length;i++){
    if(!vineyardCommercialSlotsReady&&!includeLegacyPrototypes&&vineyardCommercialLegacy.has(vineyardCommercialSites[i][2]))continue;
    sites.push(vineyardCommercialSites[i]);specs.push({...vineyardSpecs[i],slotId:'V'+String(i+1).padStart(2,'0')});
  }
  return constructCommercialSigns(args,sites,specs,!vineyardCommercialArtReady);
}
// Pose/whole-footprint reserve helper uses the exact same route loop as the
// builder, not a broad station window. Only active vineyard boards reserve
// geometry; preview is explicitly opt-in and excludes protected legacy sites.
const vineyardPoseCache=new WeakMap();
function vineyardSitePose(t,roadside,index){
  let list=vineyardPoseCache.get(t);if(!list){list=[];vineyardPoseCache.set(t,list)}
  if(list[index])return list[index];
  const [s,side,label]=vineyardCommercialSites[index],spec=vineyardSpecs[index],w=spec.width;
  const target=t.sampleAt(s-(spec.look??86)).pos,hx=w*.5+.48,hz=2.25;
  let d=spec.d,center,yaw,clearance,shoreDistance;
  const locate=()=>{center=roadside(s,side*(t.wallOffset+d));yaw=Math.atan2(target.x-center.x,target.z-center.z);clearance=footprint(t,center,yaw,hx,hz);const c=Math.cos(yaw),ss=Math.sin(yaw);shoreDistance=Infinity;for(const x of [-hx,0,hx])for(const z of [-hz,0,hz]){const wx=center.x+x*c+z*ss,wz=center.z-x*ss+z*c;shoreDistance=Math.min(shoreDistance,wz-coastX(wx))}};
  locate();while(clearance<1.5&&d<39){d+=.5;locate()}
  return list[index]={s,side,label,center,yaw,hx,hz,d,clearance,shoreDistance,valid:clearance>=1.5&&shoreDistance>=4};
}
export function vineyardCommercialFootprintReserve(t,roadside,x,z,radius=0,preview=false){
  if(!vineyardCommercialSlotsReady&&!preview)return false;
  for(let i=0;i<vineyardCommercialSites.length;i++){
    if(!vineyardCommercialSlotsReady&&vineyardCommercialLegacy.has(vineyardCommercialSites[i][2]))continue;
    const p=vineyardSitePose(t,roadside,i);if(!p.valid)continue;
    const dx=x-p.center.x,dz=z-p.center.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw),lx=dx*c-dz*s,lz=dx*s+dz*c;
    if(Math.hypot(Math.max(0,Math.abs(lx)-p.hx),Math.max(0,Math.abs(lz)-p.hz))<=Math.max(0,radius)+.35)return true;
  }
  return false;
}
function constructCommercialSigns({T,t,roadside,mesh,canvas,vec,surfaceHeight,vergeHeight},sites,specs,diagnosticOnly){
  const {Box,Plane,Basic,Lit,Node,Instances,Color}=T;
  const ground=makeGround(t,roadside,vergeHeight,surfaceHeight);
  const geometry=new Box(1,1,1),structureMaterial=new Lit({color:0xffffff});
  t.commercialSigns??=[];
  const added=[];
  for(let i=0;i<sites.length;i++){
    const [s,side,label]=sites[i],spec=specs[i],w=spec.width,h=w*3/8;
    // Rev8b: keep the coastal defining scene and move the two HUD-obscured
    // inner boards to useful approach windows; face the earlier race line.
    const target=t.sampleAt(s-(spec.look??86)).pos;
    const hx=w*.5+.48,hz=2.25;
    let d=spec.d,center,yaw,clearance,shoreDistance;
    const locate=()=>{
      center=roadside(s,side*(t.wallOffset+d));
      yaw=Math.atan2(target.x-center.x,target.z-center.z);
      clearance=footprint(t,center,yaw,hx,hz);
      const c=Math.cos(yaw),ss=Math.sin(yaw);
      shoreDistance=Infinity;
      for(const x of [-hx,0,hx])for(const z of [-hz,0,hz]){
        const wx=center.x+x*c+z*ss,wz=center.z-x*ss+z*c;
        shoreDistance=Math.min(shoreDistance,wz-coastX(wx));
      }
    };
    locate();
    // Only move the panel farther from the route if its actual full footprint
    // requires it. The center station and approved side remain fixed.
    while(clearance<1.5&&d<39){d+=.5;locate()}
    if(clearance<1.5||shoreDistance<4){
      console.error('Golden sponsor site fails route/shore clearance:',label,clearance,shoreDistance);
      continue;
    }
    const c=Math.cos(yaw),ss=Math.sin(yaw);
    const p=(x,y,z)=>vec(center.x+x*c+z*ss,y,center.z-x*ss+z*c);
    const land=(x,z)=>{const q=p(x,0,z);return ground(q.x,q.z)};
    let high=-Infinity;
    for(let x=-w/2;x<=w/2+.01;x+=w/8)for(const z of [-1.3,0,.9])high=Math.max(high,land(x,z));
    const bottom=high+(spec.rise??4.9),top=bottom+h,middle=(bottom+top)*.5;
    const art=sponsorTexture(T,canvas,spec.file,diagnosticOnly,spec.slotId,label);
    const panel=mesh(new Plane(w,h),new Basic({map:art}));
    panel.position.copy(p(0,middle,.35));panel.rotation.y=yaw;
    // Name remains the exact sponsor name, as with the untouched existing
    // boards. One Holy Guac is provided here; its old panel is skipped by tour.
    panel.name=label;
    panel.userData={goldenCommercial:true,asset:spec.file,station:s,side,offset:d};
    if(spec.slotId)Object.assign(panel.userData,{slotId:spec.slotId,placeholder:diagnosticOnly});

    const pieces=[];
    const box=(x,y,z,X,Y,Z,color)=>{
      const n=new Node();n.position.copy(p(x,y,z));n.rotation.y=yaw;
      n.scale.set(X,Y,Z);n.updateMatrix();pieces.push([n.matrix.clone(),color]);
    };
    const beam=(a,b,w,depth,color)=>{
      const n=new Node(),v=b.clone().sub(a);
      n.position.copy(a).add(b).multiplyScalar(.5);
      n.quaternion.setFromUnitVectors(vec(0,1,0),v.clone().normalize());
      n.scale.set(w,v.length(),depth);n.updateMatrix();pieces.push([n.matrix.clone(),color]);
    };
    // Complete face housing: thick dark enamel steel back, bright outer
    // edge, miter-like corner caps and exposed rear horizontal stiffeners.
    box(0,middle,-.12,w+.68,h+.58,.74,spec.finish);
    for(const y of [bottom-.14,top+.14])box(0,y,.31,w+.65,.28,.22,spec.edge);
    for(const x of [-w*.5-.16,w*.5+.16])box(x,middle,.31,.28,h+.55,.22,spec.edge);
    for(const y of [bottom+.8,middle,top-.85])box(0,y,-.64,w-.25,.24,.42,spec.steel);
    const ranch=spec.frameStyle==="ranch",farm=spec.frameStyle==="farm",diner=spec.frameStyle==="diner";
    const posts=[-w*.31,w*.31],footing=[];
    for(const x of posts){
      let lo=Infinity,hi=-Infinity;
      for(const dx of [-.85,0,.85])for(const dz of [-.90,0,.90]){
        const y=land(x+dx,-.85+dz);lo=Math.min(lo,y);hi=Math.max(hi,y);
      }
      // Footing is buried at its lowest corner, above the highest ground edge,
      // with a separate tapered-looking raised cap and steel bearing plate.
      const padTop=hi+.25,padBottom=lo-.4;
      box(x,(padTop+padBottom)/2,-.85,1.7,padTop-padBottom,1.8,0x979083);
      box(x,padTop+.14,-.85,1.34,.28,1.42,0xb6aa93);
      box(x,padTop+.34,-.85,.86,.12,.86,0x3d3b36);
      const root=padTop+.4;
      box(x,(root+top-.55)/2,-.85,ranch?.82:.60,top-.55-root,ranch?.65:.52,spec.steel);
      // The contrasting flange and grounded steel base give readable depth.
      box(x,(root+bottom-.18)/2,-.55,.74,bottom-.18-root,.10,spec.finish);
      for(const dx of [-.32,.32])for(const dz of [-.30,.30])
        box(x+dx,padTop+.43,-.85+dz,.12,.10,.12,0xb7b0a0);
      footing.push({x:p(x,0,-.85).x,z:p(x,0,-.85).z,minGround:lo,maxGround:hi,padBottom,padTop});
      beam(p(x,root+.3,-.85),p(x,bottom-.12,-1.65),.19,.22,spec.finish);
    }
    for(const flip of [-1,1])beam(p(flip*posts[1],bottom-2.9,-1.10),p(-flip*posts[1],bottom+.22,-1.10),.22,.24,spec.steel);
    // Vintage hooded floodlights, not emissive floating dots.
    for(const x of (ranch?[-w*.31,w*.31]:[-w*.36,0,w*.36])){
      beam(p(x,top-.60,-.30),p(x,top+.50,.95),.13,.16,spec.finish);
      box(x,top+.48,.95,diner?1.04:.90,.26,.58,spec.finish);
      box(x,top+.34,1.01,.73,.07,.41,0xf1dbc0);
    }
        // Varied vineyard structure facings within the same surveyed footprint:
    // timber-like ranch battens; agricultural panel steel reinforcement;
    // rounded visual diner frame represented by layered enamel trim bands.
    if(ranch)for(const y of [bottom+.36,top-.36])box(0,y,.38,w-.34,.13,.15,spec.finish);
    if(farm)for(const x of [-w*.22,w*.22])box(x,middle,-.76,.22,h-.35,.22,spec.finish);
    if(diner)for(const y of [bottom+.38,top-.38])box(0,y,.32,w-.4,.11,.15,spec.finish);
    const frame=new Instances(geometry,structureMaterial,pieces.length);
    pieces.forEach(([m,color],index)=>{frame.setMatrixAt(index,m);frame.setColorAt(index,new Color(color))});
    frame.instanceMatrix.needsUpdate=true;if(frame.instanceColor)frame.instanceColor.needsUpdate=true;
    frame.castShadow=true;frame.receiveShadow=true;
    frame.name='Golden sponsor structure: '+label;t.group.add(frame);
    const entry={label,s,side,offset:d,width:w,height:h,clearance,shoreDistance,yaw,
      center:{x:center.x,y:middle,z:center.z},footing,asset:spec.file,structureInstances:pieces.length};
    if(spec.frameStyle){entry.artStatus=diagnosticOnly?"NEUTRAL PLACEHOLDER - FINAL ART PENDING":"authored source requested";entry.frameStyle=spec.frameStyle;entry.slotId=spec.slotId;entry.mountTargetStation=s-(spec.look??86);entry.panelCenter={x:panel.position.x,y:panel.position.y,z:panel.position.z};entry.placeholder=diagnosticOnly}
    t.commercialSigns.push(entry);added.push(entry);
  }
  return added;
}





