import {coat,atlasRect} from './golden-coast.js';
import {vineyardRows,vineyardTexture,vineyardTerraces} from './golden-vineyard.js';
// Golden State's authored California countryside. All distances are in metres.
// The spline, sampled track frames and racing physics are deliberately unchanged.
const tau=2*Math.PI;
const plots=[
  {side:1,start:1270,end:1660},
  {side:-1,start:1555,end:1770},
  {side:-1,start:1790,end:2035},
  {side:-1,start:2050,end:2440},
  {side:1,start:2210,end:2520}
];
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
function rise(s,side){
  const field=plots.find(p=>p.side===side&&s>=p.start&&s<=p.end);
  return field?16*smooth((s-field.start)/45)*smooth((field.end-s)/45):0;
}
// Ground and plantings use the same terraced cross section.
export function vergeHeight(s,side,d){
  const sea=side>0?smooth((1080-s)/85)*smooth(s/60):0;
  const terraces=rise(s,side);
  // Stabilize the landward verge near the coastal proof sector. The ocean
  // must not seep through a depression behind the course as a turquoise insert.
  // Taper to the original surveyed verge after the defining section.
  const coastal=side>0?smooth(s/60)*smooth((440-s)/44):0;
  const shoulder=2-15*sea+terraces+4.7*coastal;
  if(d<=8)return -.18*d/8;
  if(d<=35)return -.18+(shoulder+.18)*(d-8)/27;
  return shoulder+(terraces*.27-2+1.65*coastal)*(d-35)/12;
}

// Tawny hills, with individual dry blades over the broader grass colour.
export function meadow(T,canvas){
  let seed=132;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const texture=canvas(768,768,(g,w,h)=>{
    g.fillStyle='#eed8a1';g.fillRect(0,0,w,h);
    for(let i=0;i<725;i++){
      const x=rand()*w,y=rand()*h,r=7+rand()*44;
      g.fillStyle=['#fff0b746','#9d78382d','#c4a15b42','#a08d4b35'][i%4];
      g.beginPath();g.ellipse(x,y,r,r*.52,rand()*Math.PI,0,tau);g.fill();
    }
    for(let i=0;i<14000;i++){
      const x=rand()*w,y=rand()*h,hair=1+rand()*9;
      g.strokeStyle=['#fdf1c370','#87643639','#af925a63','#f4df9f85'][i%4];
      g.lineWidth=.55+rand()*.85;g.beginPath();g.moveTo(x,y);g.lineTo(x+hair*(rand()-.5),y-hair);g.stroke();
    }
  });
  texture.wrapS=texture.wrapT=T.repeat;
  return texture;
}

export function countryside({T,t,roadside,shape,block,canvas,random,pick,clear,vec,botanicalMap,mesh,artGround,nearest,soilMap,siteReserve}){
  const {Geometry,Attribute,Sphere}=T;
  const above=(p,h)=>vec(p.x,p.y+h,p.z);
  const scenery={};
  const road=t.samples.filter((_,i)=>i%3===0).map(r=>r.pos);
  // All objects, including those set back from a bend, respect the nearest piece of road.
  function roadDistanceSq(p){
    let min=Infinity;
    for(const r of road){const d=(p.x-r.x)**2+(p.z-r.z)**2;if(d<min)min=d;}
    return min;
  }
  const safe=(p,r=1)=>roadDistanceSq(p)>(t.wallOffset+r+.95)**2;
  function ground(s,side,d){
    const p=roadside(s,side*(t.wallOffset+d));
    return above(p,vergeHeight(s,side,d));
  }
  function worldGround(x,z){return vec(x,t.landscapeHeight?.(x,z)??(103+12*Math.sin(x*.011)),z);}
  const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Explicit mesh builder: bark tubes and layered leaf surfaces, rather than ball trees.
  function builder(){
    const positions=[],uv=[],idx=[];
    const vert=(p,u,v)=>{const i=positions.length/3;positions.push(p.x,p.y,p.z);uv.push(u,v);return i;};
    const tri=(a,b,c)=>idx.push(a,b,c);
    function card(a,b,c,d,uvScale=1){
      // Opposite faces have independent normals, so cards illuminate naturally from either side.
      let i=vert(a,0,0);vert(b,uvScale,0);vert(c,uvScale,1);vert(d,0,1);tri(i,i+1,i+2);tri(i,i+2,i+3);
      i=vert(a,0,0);vert(b,uvScale,0);vert(c,uvScale,1);vert(d,0,1);tri(i,i+2,i+1);tri(i,i+3,i+2);
    }
    function tube(points,radii,seed,segments=10){
      const first=positions.length/3;let distance=0;
      for(let k=0;k<points.length;k++){
        const p=points[k],prev=points[Math.max(0,k-1)],next=points[Math.min(points.length-1,k+1)];
        if(k)distance+=p.distanceTo(prev);
        const axis=next.clone().sub(prev).normalize();
        const u=axis.clone().cross(Math.abs(axis.y)>.8?vec(0,0,1):vec(0,1,0)).normalize();
        const v=axis.clone().cross(u).normalize();
        for(let j=0;j<=segments;j++){
          const a=j/segments*tau,rough=1+.09*Math.sin(a*3+seed+k*.55)+.06*Math.cos(a*5+seed*.6),r=radii[k]*rough;
          vert(p.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r),j/segments,distance*.32);
          if(k&&j){const q=first+k*(segments+1)+j,back=q-segments-1;tri(back-1,back,q-1);tri(back,q,q-1);}
        }
      }
    }
    function geometry(){const g=new Geometry();g.setAttribute('position',new Attribute(positions,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
    return {vert,tri,card,tube,geometry};
  }
  // Blackened ridged bark, flecks of pale lichen and longitudinal crevices.
  const barkMap=canvas(512,768,(g,w,h)=>{
    const rand=rng(7261);
    g.fillStyle='#8a785f';g.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){
      let x=rand()*w,y=-20-rand()*60,d=1+rand()*5;
      g.strokeStyle=['#332b216f','#543c2aaa','#b7a18b9c','#6d59418c'][i%4];g.lineWidth=d;g.beginPath();g.moveTo(x,y);
      while(y<h+40){y+=18+rand()*65;x+=(rand()-.5)*11;g.lineTo(x,y);}g.stroke();
    }
    for(let i=0;i<890;i++){
      const x=rand()*w,y=rand()*h,r=1+rand()*4;
      g.fillStyle=i%3?'#c1b09138':'#41473c55';g.beginPath();g.ellipse(x,y,r*.7,r*1.6,rand(),0,tau);g.fill();
    }
  });
  barkMap.wrapS=barkMap.wrapT=T.repeat;
  // An alpha-cutout leaf cluster painted from thousands of individually sized foliage marks.
  // Irregular lobes and holes give the illuminated canopy a recognisable live-oak edge.
  const leafMap=canvas(512,512,(g,w,h)=>{
    const rand=rng(90731),lobes=[];
    for(let i=0;i<12;i++){
      const a=i*2.4,r=rand()*.62;
      lobes.push([256+205*Math.cos(a)*r,252+175*Math.sin(a)*r,64+rand()*66,46+rand()*75]);
    }
    for(let i=0;i<3300;i++){
      const [cx,cy,rx,ry]=lobes[Math.floor(rand()*lobes.length)],th=rand()*tau,rad=Math.sqrt(rand());
      const x=cx+rx*Math.cos(th)*rad,y=cy+ry*Math.sin(th)*rad;
      if(x<12||x>w-12||y<12||y>h-12)continue;
      const sunny=1-y/h;
      const colors=sunny>.5?['#758647','#899851','#9da95e','#526a35','#677c40']:['#354e2c','#405d33','#506a34','#617640','#7d8b43'];
      g.fillStyle=colors[Math.floor(rand()*colors.length)];g.beginPath();
      g.ellipse(x,y,3+rand()*9,1.6+rand()*5,rand()*tau,0,tau);g.fill();
    }
  });
  // Original authored artwork (see assets/golden-coast/FOLIAGE-ASSETS.md).
  // The proof uses the established volumetric oak branch geometry, with the
  // new painted/photographic leaf silhouette variants and bark texture only
  // on the three early heroes. Other oaks and vineyard artwork are unchanged.
  const heroBark=coat(barkMap.clone(),'oak-bark.png');
  heroBark.wrapS=heroBark.wrapT=T.repeat;
  const heroLeaves=[coat(leafMap.clone(),'oak-foliage-01.png'),coat(leafMap.clone(),'oak-foliage-02.png')];
  const treeSizes=[];
  for(let variant=0;variant<3;variant++){
    const rand=rng(8321+variant*193),wood=builder(),leaf=builder();
    const points=[vec(0,-1.3,0),vec(.12,0,0),vec(-.24,2.4,.4),vec(.6,4.6,.8),vec(.6,6.3,.5),vec(-.4,8.15,.2),vec(-1.1,10.3,-.5)];
    wood.tube(points,[1.18,1.54,.96,.77,.62,.44,.1],variant,14);
    // Flared, surface-rooted base, with long sweeping branches and small crooked forks.
    for(let j=0;j<6;j++){
      const a=j*tau/6+variant*.54,c=Math.cos(a),s=Math.sin(a);
      wood.tube([vec(c*.5,1.3,s*.5),vec(c*1.3,.44,s*1.3),vec(c*(2.3+rand()*.8),-.05,s*(2.3+rand()*.8)),vec(c*3.2,-.8,s*3.2)],[.5,.42,.21,.015],j,8);
    }
    function foliage(p,w,h,j){
      // Several vertical/oblique leaf screens plus a high canopy screen, each with real depth
      // and an entirely cutout outline; avoids the repeated solid sphere silhouette.
      for(let k=0;k<4;k++){
        const a=j*2.4+k*Math.PI/3+rand()*.32,angle=.15+(rand()-.5)*.7;
        const right=vec(Math.cos(a),.08*Math.sin(j+k),Math.sin(a)).normalize();
        const up=vec(-Math.sin(a)*angle,1,Math.cos(a)*angle).normalize();
        const center=p.clone().add(vec((rand()-.5)*.65,rand()*.42,(rand()-.5)*.65));
        const rx=w*(.78+rand()*.28),ry=h*(.78+rand()*.32);
        leaf.card(center.clone().addScaledVector(right,-rx).addScaledVector(up,-ry),center.clone().addScaledVector(right,rx).addScaledVector(up,-ry),center.clone().addScaledVector(right,rx).addScaledVector(up,ry),center.clone().addScaledVector(right,-rx).addScaledVector(up,ry));
      }
      const a=rand()*tau,right=vec(Math.cos(a),.12,Math.sin(a)),up=vec(-Math.sin(a),.42,Math.cos(a));
      leaf.card(p.clone().addScaledVector(right,-w).addScaledVector(up,-w*.76),p.clone().addScaledVector(right,w).addScaledVector(up,-w*.76),p.clone().addScaledVector(right,w).addScaledVector(up,w*.76),p.clone().addScaledVector(right,-w).addScaledVector(up,w*.76));
    }
    for(let j=0;j<7;j++){
      const a=j*tau/7+variant*.6+(rand()-.5)*.63,c=Math.cos(a),s=Math.sin(a);
      const bend=vec(c*3,5.2+rand()*1.8,s*3),arm=vec(c*6.1,6.5+rand()*2,s*6.1),r=8.4+rand()*2.3;
      const tip=vec(c*r,8.5+rand()*2.5,s*r);
      wood.tube([points[2+(j%3)],bend,arm,tip],[.6+rand()*.28,.56,.28,.06],j+variant,10);
      for(let k=-1;k<=1;k++){
        const b=a+k*(.35+rand()*.27),d=r*(.86+rand()*.3);
        const fork=vec(Math.cos(b)*d*.88,tip.y+.56+rand(),Math.sin(b)*d*.88);
        const twig=vec(Math.cos(b)*d,tip.y+1.2+rand()*2.3,Math.sin(b)*d);
        wood.tube([arm,fork,twig],[.24,.13,.03],j+k+41,8);
        foliage(twig,3.8+rand()*.8,2.05+rand()*.85,j*3+k);
        // Smaller edge sprays separate nearby limbs without a perfectly rounded crown.
        const end=twig.clone().add(vec(Math.cos(b+.5)*1.6,.8+rand(),Math.sin(b+.5)*1.6));
        wood.tube([fork,twig,end],[.12,.065,.012],j+k+70,6);
        foliage(end,1.95+rand()*.7,1.3+rand()*.55,j+k+15);
      }
    }
    for(let k=0;k<5;k++){
      const a=k*2.4+variant,p=vec(Math.cos(a)*(1.5+rand()*2),11.3+rand()*2.8,Math.sin(a)*(1.5+rand()*2));
      wood.tube([points[4],points[6],p],[.25,.14,.012],k,8);foliage(p,3.5+rand(),2.3+rand()*.55,k+44);
    }
    const woodGeo=wood.geometry(),leafGeo=leaf.geometry();
    leafGeo.computeBoundingBox();
    const {min,max}=leafGeo.boundingBox;
    treeSizes.push(Math.hypot(Math.max(Math.abs(min.x),Math.abs(max.x)),Math.max(Math.abs(min.z),Math.abs(max.z))));
    scenery['oakWood'+variant]={geo:woodGeo,map:barkMap};
    scenery['oakLeaf'+variant]={geo:leafGeo,map:leafMap,alphaTest:.42};
    scenery['oakWoodHero'+variant]={geo:woodGeo,map:heroBark};
    scenery['oakLeafHero'+variant]={geo:leafGeo,map:heroLeaves[variant%2],alphaTest:.43};
  }
  const placedOaks=[];
  function oak(s,side,k,hero=false){
    if(!clear(s,side)||rise(s,side)>0)return;
    const v=hero?0:Math.floor(random()*3),radius=treeSizes[v]*k;
    const offset=Math.min(65,Math.max(18,radius+3+random()*5)),p=ground(s,side,offset);
    if(!safe(p,radius)||placedOaks.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<(radius+q.r)*.72))return;
    const angle=random()*tau;
    const woodColor=pick([0xc5b5a1,0x9c9380,0xd0c0a5]);
    const leafColor=pick([0xefeac4,0xd5e2bd,0xb5c69d,0xfff6cd]);
    const featured=hero&&s<=400;
    const inland=hero&&s>=480&&s<1240;
    const iv=featured?(s===92?0:s===166?1:2):inland?(s<1000?1:2):v;
    const sy=s===92&&featured?k*1.28:k;
    shape((featured||inland?'oakWoodHero':'oakWood')+iv,p,k,sy,k,featured||inland?0xf3e9d9:woodColor,angle);
    shape((featured||inland?'oakLeafHero':'oakLeaf')+iv,p,k,sy,k,featured||inland?0xe6f2cb:leafColor,angle);
    placedOaks.push({x:p.x,z:p.z,r:radius});
  }
  // Hero live oaks frame the early coastal descent and the entry to wine country.
  // Their tree-line is deliberately broken up, never a curtain across the Pacific view.
  for(const [s,side,k] of [[92,1,1.34],[166,-1,1.24],[329,-1,1.12],[790,-1,1.18],[1195,1,1.48],[1390,-1,1.28],[2380,1,1.14]])oak(s,side,k,true);
  for(const side of [-1,1])for(let s=40;s<t.totalLength;s+=58+random()*38){
    if(side===1&&s<1100)continue;
    oak(s,side,.72+random()*.59);
  }
  // Distant groves break up the golden ridgelines. These lower-detail mesh
  // variants have the same branch structure and cutout oak leaf edges as the
  // roadside trees, but fewer cards and rings for inexpensive distant LOD.
  {
    const wood=builder(),leaf=builder(),rand=rng(9637);
    wood.tube([vec(0,-1,0),vec(.38,2.3,-.4),vec(-.3,4.7,.1),vec(.5,7.4,0),vec(.15,9.8,-.5)],[1.1,.8,.55,.39,.03],2,8);
    for(let j=0;j<7;j++){
      const a=j*tau/7+.4,c=Math.cos(a),s=Math.sin(a),r=6.4+rand()*3.6;
      const p=vec(c*r,7.8+rand()*4.4,s*r);
      wood.tube([vec(-.2,3.1+j*.31,0),vec(c*3.5,6.4,s*3.5),p],[.5,.21,.035],j,7);
      for(let k=0;k<3;k++){
        const b=a+k*tau/6,w=3.5+rand(),h=2.6+rand();
        const right=vec(Math.cos(b),.02,Math.sin(b)),up=vec(-Math.sin(b)*.4,1,Math.cos(b)*.4);
        leaf.card(p.clone().addScaledVector(right,-w).addScaledVector(up,-h),p.clone().addScaledVector(right,w).addScaledVector(up,-h),p.clone().addScaledVector(right,w).addScaledVector(up,h),p.clone().addScaledVector(right,-w).addScaledVector(up,h));
      }
    }
    scenery.oakFarWood={geo:wood.geometry(),map:barkMap};
    scenery.oakFarLeaf={geo:leaf.geometry(),map:leafMap,alphaTest:.42};
    for(const [x,z] of [[-545,-240],[-575,5],[-510,240],[-470,580],[-210,655],[130,680],[470,540],[545,245],[590,-40],[540,-220]]){
      for(let j=0;j<6;j++){
        const a=j*2.4+rand()*.6,r=18+rand()*44,p=worldGround(x+r*Math.cos(a),z+r*Math.sin(a));
        if(p.y<30||!safe(p,100))continue;
        const k=.68+rand()*.63,yaw=rand()*tau;
        shape('oakFarWood',p,k,k,k,0xad9d83,yaw);shape('oakFarLeaf',p,k,k,k,pick([0xd2d5a0,0xc3d2a5,0xe8e5b9]),yaw);
      }
    }
  }
  // Trellises: spaced, elevated leafy vine canopies instead of rectangular hedges.
  const vine=builder();
  for(let j=0;j<5;j++){
    const z=-.42+j*.21,a=vec(-.5,-.36,z-.13),b=vec(.5,-.36,z+.13),c=vec(.48,.5,z+.12),d=vec(-.48,.5,z-.12);
    vine.card(a,b,c,d);
    vine.card(vec(-.28,-.40,z-.14),vec(.21,-.38,z+.14),vec(.11,.46,z+.14),vec(-.35,.47,z-.14));
    vine.card(vec(-.52,-.37,z-.13),vec(-.52,-.39,z+.13),vec(-.31,.48,z+.13),vec(-.31,.49,z-.13));
    vine.card(vec(.52,-.4,z+.13),vec(.52,-.39,z-.13),vec(.26,.45,z-.13),vec(.26,.43,z+.13));
  }
  vine.card(vec(-.49,.06,-.5),vec(.49,.06,-.5),vec(.44,.49,.5),vec(-.44,.49,.5));
  scenery.vine={geo:vine.geometry(),map:leafMap,alphaTest:.42};
  function rail(a,b,width,height,color,kind='box'){
    const d=b.clone().sub(a),p=a.clone().lerp(b,.5);
    const yaw=Math.atan2(d.x,d.z),pitch=-Math.atan2(d.y,Math.hypot(d.x,d.z));
    shape(kind,p,width,height,d.length()+.06,color,yaw,pitch);
  }
  const vineyard=vineyardRows({T,t,scenery,shape,vec,mesh,artGround,nearest,
    woodMap:heroBark,canopyMap:vineyardTexture(canvas,heroLeaves[0]),soilMap,siteReserve});
  function section(a,b,color,near,context={infield:true,s:null}){
    if(!safe(a,1.2)||!safe(b,1.2))return;
    if(vineyard.canReplace(a,b,context.s)){
      // Original RNG consumption is retained precisely, including the old
      // near-section grape color draw. New designs use an independent local RNG.
      if(near)pick([0x473759,0x59405c,0x4b3b5d]);
      vineyard.addSection(a,b,color,near,context);return;
    }
    if(vineyard.canReplaceFinish(a,b,context.s)){
      // Keep legacy near-grape RNG draws, even where the new finish village
      // occupies the original row's actual footprint.
      if(near)pick([0x473759,0x59405c,0x4b3b5d]);
      vineyard.addSection(a,b,color,near,{...context,finish:true});return;
    }
    // Exposed ochre soil/furrow below each vine row, posts/wires and visible foliage gaps.
    rail(above(a,.07),above(b,.07),1.95,.14,0x9b784a);
    block(above(a,1.15),.16,2.5,.16,0x67543a);
    rail(above(a,.97),above(b,.97),.075,.075,0x51483a);
    rail(above(a,2.01),above(b,2.01),.08,.08,0xb39b77);
    rail(above(a,1.62),above(b,1.62),1.85,1.63,color,'vine');
    if(near){
      const d=b.clone().sub(a).normalize(),p=a.clone().lerp(b,.48).addScaledVector(vec(-d.z,0,d.x),.68);
      shape('grape',above(p,1.03),.23,.43,.23,pick([0x473759,0x59405c,0x4b3b5d]));
    }
  }
  scenery.grape={geo:new T.Cylinder(1,.3,1,7)};
  const vineColors=[0xe4edb0,0xc4d397,0xd0d7a0,0xffeca8];
  for(const {side,start,end} of plots){
    for(let s=start+23;s<end-32;s+=8.8){
      const point=d=>ground(s+(d-5)*.21,side,d),color=pick(vineColors);
      for(let d=10.3;d<=60;d+=5.5)section(point(d),point(d-5.5),color,d<23,{s,side,d,infield:false});
    }
  }
  // A planted infield hillside replaces the former mission. World-space fields
  // follow the actual terrain, and an open strip separates them from roadside rows.
  const a=-.32,c=Math.cos(a),sn=Math.sin(a);
  const farm=(x,z)=>worldGround(-84+x*c+z*sn,395-x*sn+z*c);
  const farmSafe=p=>roadDistanceSq(p)>(t.wallOffset+62)**2;
  for(let x=-105;x<=105;x+=9.2){
    const color=pick(vineColors);
    for(let z=-88;z<=90;z+=6.1){
      const p=farm(x,z),q=farm(x,z+6.1);
      if(farmSafe(p)&&farmSafe(q))section(p,q,color,false);
    }
  }
  vineyardTerraces({t,roadside,nearest,safe,addSection:vineyard.addSection,oaks:placedOaks});
  vineyard.finish();t.vineyardOakExclusions=placedOaks.map(o=>({...o}));
  // A split-rail ranch fence, post caps, and warm weathered wood run along the
  // vineyard verges and the scenic rural bends, with deliberate entry gaps.
  const fences=plots.map(({side,start,end})=>({side,start:start+4,end:end-9}));
  fences.push({side:-1,start:68,end:292},{side:-1,start:733,end:995},{side:1,start:1132,end:1240});
  for(const {side,start,end} of fences)for(let s=start;s<end-4;s+=4.4){
    if(Math.floor((s-start)/4.4)%32===30||!clear(s,side))continue;
    const p=ground(s,side,3.25),q=ground(s+4.4,side,3.25);
    if(!safe(p,.35)||!safe(q,.35))continue;
    block(above(p,.83),.33,1.88,.34,0x8c7659);block(above(p,1.78),.37,.12,.37,0xa78f68);
    for(const h of [.57,1.24])rail(above(p,h),above(q,h),.16,.25,pick([0x9c805a,0xb1956a,0x887258]));
  }
  // Native sandstone outcrops have broad weathered surfaces and exposed seams.
  const stone=new Sphere(1,18,12);const verts=stone.attributes.position;
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i),r=1+.16*Math.sin(7*x+3*z)*Math.cos(8*y-4*z);
    verts.setXYZ(i,x*r,Math.max(.02,(y+.77)*.61*r),z*r);
  }
  stone.computeVertexNormals();
  const stoneMap=canvas(512,512,(g,w,h)=>{
    const rand=rng(471);g.fillStyle='#d7c2a0';g.fillRect(0,0,w,h);
    for(let i=0;i<3600;i++){
      const x=rand()*w,y=rand()*h;
      g.fillStyle=pick(['#a48e7744','#594f3c25','#efe1bd55','#87756048']);g.fillRect(x,y,1+rand()*9,1+rand()*4);
    }
    for(let j=0;j<14;j++){
      let y=rand()*h;g.strokeStyle=j%3?'#836e553d':'#faf0cd55';g.lineWidth=1+rand()*3;g.beginPath();g.moveTo(0,y);
      for(let x=0;x<=w;x+=18){y+=(rand()-.49)*9;g.lineTo(x,y);}g.stroke();
    }
  });
  scenery.goldenRock={geo:stone,map:stoneMap};
  // Low roadside weathered fragments are carved irregular slabs with a
  // broad buried foot, fractured shoulders and non-concentric top contour.
  // Surface map is shared with the new defining headland material.
  const fragment=new Sphere(1,22,15),fp=fragment.attributes.position;
  for(let i=0;i<fp.count;i++){
    const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i);
    const ridge=.16*Math.cos(x*7.8+y*3.3-z*2.4)+.08*Math.sin(z*9.7+x*3.8+y*8.2);
    const toe=Math.max(-.32,(y+.40)*.69),crest=Math.pow(Math.max(0,y),1.6)*.17*Math.sin(x*6+z*5);
    fp.setXYZ(i,x*(1+ridge)+.22*toe,toe+crest+.11*Math.sin(z*7+x*4),z*(1+ridge)-.33*toe);
  }
  fragment.computeVertexNormals();
  const fragmentMap=coat(stoneMap.clone(),'rock-weathered.webp');fragmentMap.wrapS=fragmentMap.wrapT=T.repeat;
  scenery.goldenRockCoastal={geo:fragment,map:fragmentMap};
  // Grass meshes use actual tapered, bent blades rather than low vegetation balls.
  const grass=builder(),gr=rng(3289);
  for(let i=0;i<12;i++){
    const a=gr()*tau,x=(gr()-.5)*.65,z=(gr()-.5)*.65,h=.55+gr(),w=.022+gr()*.04;
    const r=vec(Math.cos(a),0,Math.sin(a)),d=vec(-Math.sin(a)*.5,0,Math.cos(a)*.5),base=vec(x,-.03,z),mid=base.clone().addScaledVector(d,.3).add(vec(0,h*.62,0)),tip=base.clone().addScaledVector(d,.93).add(vec(0,h,0));
    grass.card(base.clone().addScaledVector(r,-w),base.clone().addScaledVector(r,w),mid.clone().addScaledVector(r,w*.8),mid.clone().addScaledVector(r,-w*.8));
    grass.card(mid.clone().addScaledVector(r,-w*.8),mid.clone().addScaledVector(r,w*.8),tip.clone().addScaledVector(r,.003),tip.clone().addScaledVector(r,-.003));
  }
  scenery.goldenGrass={geo:grass.geometry()};
  // California poppies: three separately cupped four-petal blossoms with slim
  // stems and foliage. The clustered orange is readable at racing speed.
  const poppy=builder(),stems=builder();
  for(let j=0;j<3;j++){
    const a=j*2.4,center=vec(Math.cos(a)*.24,.58+j*.08,Math.sin(a)*.24);
    stems.tube([vec(0,-.03,0),center.clone().multiplyScalar(.41),center],[.026,.016,.008],j,5);
    for(let i=0;i<2;i++){
      const q=center.clone().multiplyScalar(.38+i*.14),b=vec(Math.cos(a+i*1.4),0,Math.sin(a+i*1.4));
      stems.card(q.clone().addScaledVector(b,-.035),q.clone().addScaledVector(b,.035),q.clone().addScaledVector(b,.16).add(vec(0,.12,0)),q.clone().addScaledVector(b,-.2).add(vec(0,.16,0)));
    }
    for(let k=0;k<4;k++){
      const theta=a+k*tau/4,rad=.18+j*.008;
      for(let m=0;m<7;m++){
        const angle=theta-.93+m*.31,b=angle+.31;
        const petal=(u,r,h)=>center.clone().add(vec(Math.cos(u)*r,h,Math.sin(u)*r));
        const h=.075+.07*Math.cos((m-3)*.31),h2=.075+.07*Math.cos((m-2)*.31);
        poppy.card(petal(angle,.035,.015),petal(b,.035,.015),petal(b,rad*(.83+.17*Math.sin((m+1)*.45)),h2),petal(angle,rad*(.83+.17*Math.sin(m*.45)),h));
      }
    }
  }
  scenery.goldenPoppy={geo:poppy.geometry()};scenery.goldenPoppyStem={geo:stems.geometry()};
  // Close-up botanical art: two genuinely different bunchgrasses and two
  // authored multi-blossom poppy patches with lobed leaves, buds, stems and
  // shaded petals. Crossed and slightly leaning cards retain a visible full
  // floral form as the camera passes across the bank, without cup geometry.
  for(let variant=0;variant<4;variant++){
    const cards=builder(),ix=variant+4,[u,v,U,V]=atlasRect(ix);
    const w=variant<2?.64:.74,h=variant<2?1.07:1.39;
    const angles=[0,1.18,2.46];
    for(let j=0;j<angles.length;j++){
      const a=angles[j]+variant*.17,dx=Math.cos(a)*w,dz=Math.sin(a)*w,
        tilt=(j===0?.1:-.09),offx=-Math.sin(a)*tilt,offz=Math.cos(a)*tilt;
      const aa=cards.vert(vec(-dx,-.06,-dz),u,v),bb=cards.vert(vec(dx,-.06,dz),U,v),
        cc=cards.vert(vec(dx+offx,h,dz+offz),U,V),dd=cards.vert(vec(-dx+offx,h,-dz+offz),u,V);
      cards.tri(aa,bb,cc);cards.tri(aa,cc,dd);
    }
    scenery['goldenBotanical'+variant]={geo:cards.geometry(),map:botanicalMap,alphaTest:.36};
  }
  for(const side of [-1,1]){
    for(let s=36;s<t.totalLength;s+=36+random()*41){
      if(rise(s,side)>0||!clear(s,side))continue;
      const d=9+random()*10;
      for(let j=0;j<3+Math.floor(random()*4);j++){
        const p=ground(s+random()*11,side,d+random()*6),k=.55+random()*.8;
        if(safe(p,3.8*k)){
          const tint=pick([0xffe2be,0xdcbb98,0xe8cca7]),angle=random()*tau;
          if(s<400||s>490&&s<1210){p.y-=.21*k;shape('goldenRockCoastal',p,2.3*k,1.8*k,2.0*k,0xd5c7b4,angle);}
          else shape('goldenRock',p,2.8*k,1.8*k,2.1*k,tint,angle);
        }
      }
    }
    for(let s=18;s<t.totalLength;s+=21+random()*30){
      if(!clear(s,side))continue;
      const d=1.8+random()*4.9;
      for(let j=0;j<15+Math.floor(random()*14);j++){
        const p=ground(s+(random()-.5)*17,side,d+random()*6.5),k=.62+random()*.72;
        if(!safe(p,1.05))continue;
        const yaw=random()*tau;
        if(j%4===0||rise(s,side)>0){
          const grassTint=pick([0xe1ba67,0xc7ab62,0xe9cb80,0xa9a365]);
          if(s<400||s>490&&s<1210)shape('goldenBotanical'+(j%2),p,k,k,k,0xf3ead0,yaw);
          else shape('goldenGrass',p,k,k,k,grassTint,yaw);
          continue;
        }
        const tint=pick([0xff9c14,0xff7c08,0xffb128,0xf98a10]),v=Math.min(2,Math.floor(yaw/tau*3));
        if(s<400||s>490&&s<1210){shape('goldenBotanical'+(2+v%2),p,k*.98,k,k*.98,0xffedd3,yaw);}
        else{shape('goldenPoppyStem',p,k,k,k,0x526b35,yaw);shape('goldenPoppy',p,k,k,k,tint,yaw);}
      }
    }
  }
  // Poppies form irregular drifts around the grassy verge, concentrated in
  // visible flower banks, not a repeated series of identical prop groups.
  const patch=rng(30793);
  for(const [s,side,d,w] of [[58,-1,6,22],[102,1,5,24],[136,-1,7,24],[181,1,6,30],[236,-1,5.6,26],[274,1,6,27],[322,-1,6,33],[371,1,5,28]]){
    for(let j=0;j<58;j++){
      const a=patch()*tau,r=Math.sqrt(patch()),along=s+Math.cos(a)*r*w*.59+2.8*Math.sin(j*2.1),offset=d+Math.sin(a)*r*4.7,k=.54+Math.pow(patch(),1.5)*.91;
      if(along<0||along>400||offset<2||!clear(along,side))continue;
      const p=ground(along,side,offset);if(!safe(p,1.05))continue;
      const angle=patch()*tau,v=Math.floor(patch()*3),tint=[0xffb130,0xf78122,0xef5720,0xffaa29,0xf56820][Math.floor(patch()*5)];
      if(j%5===0){
        const grassVariant=Math.floor(patch()*3);
        shape('goldenBotanical'+(grassVariant%2),p,k*.91,k,k*.91,0xf4eacf,angle);continue;
      }
      shape('goldenBotanical'+(2+v%2),p,k*.95,k,k*.95,0xffefdf,angle);
    }
  }
  return scenery;
}
