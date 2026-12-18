// Golden State only — original vineyard cellar and working forecourt.
// Dedicated opaque material atlas, stepped masonry foundations and a real open
// tapered corkscrew helix. No road, camera, timing or legacy-art dependencies.
import {makeGround} from './golden-commercial.js';
import {coastX} from './golden-coast.js';

const TAU=Math.PI*2,materials={plaster:0,stone:1,tile:2,timber:3,door:4,barrel:5,metal:6,gravel:7};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,f)=>a.map(v=>v*f);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),len=a=>Math.sqrt(dot(a,a));
const norm=a=>mul(a,1/Math.max(1e-12,len(a)));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dist=(a,b)=>len(sub(a,b));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function atlasUV(k,u,v){
  const q=materials[k],x=q%4*512,y=Math.floor(q/4)*512;
  // 16px edge-extruded gutter, with 2 texel inset for filtering.
  return [(x+18+476*clamp(u,0,1))/2048,1-(y+18+476*(1-clamp(v,0,1)))/1024];
}
function loadMap(canvas,file,aspect,label){
  const texture=canvas(aspect*32,32,(g,w,h)=>{
    g.fillStyle='#986d54'; g.fillRect(0,0,w,h);
    g.fillStyle='#2f3138'; g.font='7px sans-serif'; g.fillText('WINERY ART PENDING',2,h/2);
  });
  texture.name='Golden winery authored: '+file; texture.anisotropy=8;
  texture.userData={authored:false,asset:file};
  if(typeof Image!=='undefined'){
    const source=new Image();
    source.onload=()=>{texture.dispose?.();texture.source=new texture.source.constructor(source);texture.needsUpdate=true;texture.userData.authored=true;texture.dispatchEvent({type:"golden-art-ready"});};
    source.onerror=()=>console.error('Golden winery artwork failed to load:',label,file);
    source.src=new URL('./assets/golden-winery/'+file,import.meta.url).href;
  }
  return texture;
}

// Single opaque batch plus plaque batch. Tile atlas cells within metres of
// real surface footprint rather than UV-stretching one swatch over a wall.
// World-position batches are static and deterministic; no new light/shadow
// passes. Normals on tube/curved surfaces are genuinely radial.
function meshBuilder(T,world,yaw,labels=false){
  const pos=[],uv=[],color=[],normal=[],c=Math.cos(yaw),s=Math.sin(yaw);
  function push(p,n,tex,col){
    pos.push(...world(p));normal.push(n[0]*c+n[2]*s,n[1],-n[0]*s+n[2]*c);uv.push(...tex);
    color.push(...col);
  }
  function tri(a,b,d,k,tex,shade,normals=null){
    const n=norm(cross(sub(b,a),sub(d,a)));
    if(len(cross(sub(b,a),sub(d,a)))<1e-8)return;
    const coi=Array.isArray(shade)?shade:[shade,shade,shade];
    // Warm Californian sun-facing plaster/masonry and terracotta retain visible
    // material detail instead of sinking into the shaded hill. These are
    // opaque Lambert vertex tints, not emissive screens or extra lights.
    const brightness=labels?1.24:k==='plaster'?1.23:k==='stone'?1.15:k==='tile'?1.16:k==='timber'?1.11:1;
    const litTint=coi.map(v=>v*brightness);
    [a,b,d].forEach((p,i)=>push(p,normals?.[i]??n,labels?tex[i]:atlasUV(k,...tex[i]),litTint));
  }
  // Face normal follows caller's outward normal hint rather than implicit winding.
  function quad(a,b,d,e,k,shade=1,hint=null,coords=[[0,0],[1,0],[1,1],[0,1]],smooth=null){
    // Generated weathered timber swatch has horizontal grain. Orient its
    // U axis along the longest physical edge (e.g. beam/post length).
    if(k==='timber'&&dist(a,b)<dist(a,e))coords=coords.map(([u,v])=>[v,1-u]);
    if(hint&&dot(cross(sub(b,a),sub(d,a)),hint)<0){
      [b,e]=[e,b];coords=[coords[0],coords[3],coords[2],coords[1]];if(smooth)smooth=[smooth[0],smooth[3],smooth[2],smooth[1]];
    }
    tri(a,b,d,k,[coords[0],coords[1],coords[2]],shade,smooth&&[smooth[0],smooth[1],smooth[2]]);
    tri(a,d,e,k,[coords[0],coords[2],coords[3]],shade,smooth&&[smooth[0],smooth[2],smooth[3]]);
  }
  function tiled(a,b,d,e,k,shade=1,hint=null,m=2.6,n=m){
    const nx=Math.max(1,Math.ceil(Math.max(dist(a,b),dist(e,d))/m)),ny=Math.max(1,Math.ceil(Math.max(dist(a,e),dist(b,d))/n));
    const at=(u,v)=>mix(mix(a,b,u),mix(e,d,u),v);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)
      quad(at(i/nx,j/ny),at((i+1)/nx,j/ny),at((i+1)/nx,(j+1)/ny),at(i/nx,(j+1)/ny),k,shade,hint,k==='tile'&&hint&&hint[1]>.7?[[0,1],[1,1],[1,0],[0,0]]:undefined);
  }
  function poly(a,k,shade,hint=null){
    const minx=Math.min(...a.map(p=>p[0])),maxx=Math.max(...a.map(p=>p[0])),miny=Math.min(...a.map(p=>p[1])),maxy=Math.max(...a.map(p=>p[1])),minz=Math.min(...a.map(p=>p[2])),maxz=Math.max(...a.map(p=>p[2]));
    let pts=a;if(hint&&dot(cross(sub(a[1],a[0]),sub(a[2],a[0])),hint)<0)pts=[...a].reverse();
    const u=p=>maxx-minx>maxz-minz?(p[0]-minx)/Math.max(.001,maxx-minx):(p[2]-minz)/Math.max(.001,maxz-minz);
    const v=p=>maxy-miny>.001?(p[1]-miny)/(maxy-miny):(p[2]-minz)/Math.max(.001,maxz-minz);
    for(let i=1;i<pts.length-1;i++)tri(pts[0],pts[i],pts[i+1],k,[pts[0],pts[i],pts[i+1]].map(p=>[u(p),v(p)]),shade);
  }
  function box(x,y,z,w,h,d,k,shade=1,tile=false){
    if(w<=.001||h<=.001||d<=.001)return;
    const A=[x-w/2,y-h/2,z-d/2],B=[x+w/2,y-h/2,z-d/2],C=[x+w/2,y+h/2,z-d/2],D=[x-w/2,y+h/2,z-d/2],E=[x-w/2,y-h/2,z+d/2],F=[x+w/2,y-h/2,z+d/2],G=[x+w/2,y+h/2,z+d/2],H=[x-w/2,y+h/2,z+d/2];
    const emit=tile?tiled:quad;
    emit(E,F,G,H,k,shade,[0,0,1]);emit(B,A,D,C,k,shade*.86,[0,0,-1]);emit(A,E,H,D,k,shade*.91,[-1,0,0]);emit(F,B,C,G,k,shade*.94,[1,0,0]);emit(H,G,C,D,k,shade,[0,1,0]);emit(A,B,F,E,k,shade*.6,[0,-1,0]);
  }
  // Rectangular member along two actual endpoints, for purlins/frames/braces.
  function beam(a,b,w,d,k,shade=1){
    const axis=norm(sub(b,a)),axis2=norm(cross(axis,Math.abs(axis[1])>.9?[0,0,1]:[0,1,0])),axis3=cross(axis,axis2);
    const ring=p=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>add(add(p,mul(axis2,u)),mul(axis3,v)));
    const p=ring(a),q=ring(b);
    for(let i=0;i<4;i++){const j=(i+1)%4,rad=sub(mix(p[i],p[j],.5),a);quad(p[i],p[j],q[j],q[i],k,shade,rad);}
    quad(...p,k,shade*.82,mul(axis,-1));quad(...q,k,shade,axis);
  }
  // Smooth actual round cross-section tube: open helix, not a flat decal or cylinder.
  function tube(points,radii,k,shade=1,sides=10){
    const rings=[],norms=[];
    for(let i=0;i<points.length;i++){
      const tangent=norm(sub(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)])),
        A=norm(cross(tangent,Math.abs(tangent[1])>.94?[1,0,0]:[0,1,0])),
        B=cross(tangent,A),r=radii(i,points.length-1);
      rings.push([]);norms.push([]);
      for(let j=0;j<sides;j++){
        const v=add(mul(A,Math.cos(j/sides*TAU)),mul(B,Math.sin(j/sides*TAU)));
        rings[i].push(add(points[i],mul(v,r)));norms[i].push(v);
      }
    }
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){
      const next=(j+1)%sides,frac=Math.floor(i/7),v0=(i%7)/7,v1=v0+1/7;
      const n=[norms[i][j],norms[i][next],norms[i+1][next],norms[i+1][j]];
      quad(rings[i][j],rings[i][next],rings[i+1][next],rings[i+1][j],k,Array.isArray(shade)?(k==='metal'&&Math.max(...shade)>2?shade.map(v=>v*(.84+.32*Math.max(0,Math.cos(j/sides*TAU-.45))**5)):shade):shade*(.94+.06*Math.cos(j/sides*TAU)),n[0],[[j/sides,v0],[(j+1)/sides,v0],[(j+1)/sides,v1],[j/sides,v1]],n);
    }
    for(let i of [0,rings.length-1])for(let j=0;j<sides;j++){
      const next=(j+1)%sides;let corners=[points[i],rings[i][j],rings[i][next]];if(i===0)corners=[points[i],rings[i][next],rings[i][j]];
      tri(...corners,k,[[.5,.5],[.2,.2],[.8,.2]],shade);
    }
  }
  function build(){
    const g=new T.Geometry();
    g.setAttribute('position',new T.Attribute(new Float32Array(pos),3));
    g.setAttribute('normal',new T.Attribute(new Float32Array(normal),3));
    g.setAttribute('uv',new T.Attribute(new Float32Array(uv),2));
    g.setAttribute('color',new T.Attribute(new Float32Array(color),3));
    g.computeBoundingSphere();g.computeBoundingBox();
    return g;
  }
  return {quad,tiled,poly,box,beam,tube,build,triangleCount:()=>pos.length/9};
}
export const winerySiteSpec=Object.freeze({station:1958,side:1,offset:53,scale:1.42,lookBack:120,bounds:Object.freeze({xmin:-23,xmax:23,zmin:-14,zmax:19})});
export function wineryCompound({T,t,roadside,mesh,canvas,vec,surfaceHeight,vergeHeight,artGround}){
  const {station,side,offset,scale,lookBack,bounds}=winerySiteSpec;
  const center=roadside(station,t.wallOffset+offset),approach=t.sampleAt(station-lookBack).pos;
  const yaw=Math.atan2(approach.x-center.x,approach.z-center.z),c=Math.cos(yaw),s=Math.sin(yaw);
  const world=([x,y,z])=>[center.x+scale*(x*c+z*s),y*scale,center.z+scale*(-x*s+z*c)];
  const ground=artGround??makeGround(t,roadside,vergeHeight,surfaceHeight);
  const land=(x,z)=>{const w=world([x,0,z]);return ground(w[0],w[2])/scale};
  // Whole oriented footprint includes yard, access path, sculpture T grip
  // and roof eaves; subtract half sample gap for unsampled interpolation.
  let corridor=Infinity,step=0,shore=Infinity;
  for(let i=0;i<t.samples.length;i++){
    const p=t.samples[i].pos,q=t.samples[(i+1)%t.samples.length].pos,dx=p.x-center.x,dz=p.z-center.z,x=dx*c-dz*s,z=dx*s+dz*c;
    corridor=Math.min(corridor,Math.hypot(Math.max(0,bounds.xmin*scale-x,x-bounds.xmax*scale),Math.max(0,bounds.zmin*scale-z,z-bounds.zmax*scale)));
    step=Math.max(step,Math.hypot(p.x-q.x,p.z-q.z));
  }
  corridor-=t.wallOffset+step/2;
  for(let x of [bounds.xmin,bounds.xmax])for(let z of [bounds.zmin,bounds.zmax]){const [wx,y,wz]=world([x,0,z]);shore=Math.min(shore,wz-coastX(wx));}
  if(corridor<3||shore<5){console.error('Golden winery site not safe',corridor,shore);return null;}

  const b=meshBuilder(T,world,yaw),l=meshBuilder(T,world,yaw,true);
  const {box,beam,quad,tiled,poly,tube}=b;
  const footing=[],buildingBases=[];
  // Each building independently steps down the actual crossfall. Vertical
  // split stone plinth edges follow sampled terrain — not a floating slab.
  function masonry(x0,x1,z0,z1){
    let high=-Infinity,low=Infinity;
    for(let x=x0;x<x1+.01;x+=.8)for(let z=z0;z<z1+.01;z+=.8){const h=land(Math.min(x,x1),Math.min(z,z1));high=Math.max(high,h);low=Math.min(low,h);}
    for(let x of [x0,x1])for(let z of [z0,z1]){const h=land(x,z);high=Math.max(high,h);low=Math.min(low,h);}
    const base=high+.25;
    function edge(a,d,normal){const n=Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])/.9);
      for(let j=0;j<n;j++){
        const i=mix(a,d,j/n),k=mix(a,d,(j+1)/n),yi=land(...i)-.16,yk=land(...k)-.16;
        tiled([i[0],yi,i[1]],[k[0],yk,k[1]],[k[0],base,k[1]],[i[0],base,i[1]],'stone',.90,normal,2.5,2.0);
        footing.push({x:i[0],z:i[1],terrain:yi+.16,bottom:yi});
      }
    }
    edge([x0,z1],[x1,z1],[0,0,1]);edge([x1,z0],[x0,z0],[0,0,-1]);edge([x1,z1],[x1,z0],[1,0,0]);edge([x0,z0],[x0,z1],[-1,0,0]);
    tiled([x0,base,z0],[x0,base,z1],[x1,base,z1],[x1,base,z0],'stone',.93,[0,1,0],3,3);
    buildingBases.push({rect:[x0,x1,z0,z1],base,low,high});return base;
  }
  function facade(x0,x1,z,base,h,openings,dir=1){
    // Real façade gaps; frame interior is set behind wall plane.
    let xcuts=[x0,x1],ycuts=[0,h];for(const o of openings){xcuts.push(o.x-o.w/2,o.x+o.w/2);ycuts.push(o.y,o.y+o.h);}
    xcuts=[...new Set(xcuts)].sort((a,b)=>a-b);ycuts=[...new Set(ycuts)].sort((a,b)=>a-b);
    for(let i=0;i<xcuts.length-1;i++)for(let j=0;j<ycuts.length-1;j++){
      const a=xcuts[i],d=xcuts[i+1],u=ycuts[j],v=ycuts[j+1],mx=(a+d)/2,my=(u+v)/2;
      if(openings.some(o=>Math.abs(mx-o.x)<o.w/2&&my>o.y&&my<o.y+o.h))continue;
      tiled([a,base+u,z],[d,base+u,z],[d,base+v,z],[a,base+v,z],'plaster',.99,[0,0,dir],3.5,3.5);
    }
    for(const o of openings){
      const a=o.x-o.w/2,d=o.x+o.w/2,y=base+o.y,top=y+o.h,back=z-dir*.28;
      // Reveal materials mark side-wall depth, sill and lintel.
      quad([a,y,z],[a,y,back],[a,top,back],[a,top,z],'stone',.71,[1,0,0]);
      quad([d,y,back],[d,y,z],[d,top,z],[d,top,back],'stone',.7,[-1,0,0]);
      quad([a,top,z],[a,top,back],[d,top,back],[d,top,z],'timber',.52,[0,-1,0]);
      quad([a,y,back],[a,y,z],[d,y,z],[d,y,back],'stone',.83,[0,1,0]);
      if(o.kind==='door'){
        quad([a,y+.07,back],[d,y+.07,back],[d,top-.06,back],[a,top-.06,back],'door',.75,[0,0,dir]);
        box(o.x-.04,(top+y)/2,back+dir*.018,.08,o.h-.12,.055,'timber',.58);
        for(let v of [y+.25,top-.25]){box(o.x,v,back+dir*.035,o.w-.20,.12,.08,'metal',.77);}
        for(let u of [a+.44,d-.44])box(u,y+o.h*.5,back+dir*.08,.15,.26,.1,'metal',1.12);
      }else{
        // Blue/steel glass in shaded inset; cross-piece and mullions, not painted squares.
        quad([a+.08,y+.08,back],[d-.08,y+.08,back],[d-.08,top-.08,back],[a+.08,top-.08,back],'metal',[.39,.53,.58],[0,0,dir]);
        box(o.x,y+o.h/2,back+dir*.05,.09,o.h-.15,.12,'timber',.93);
        box(o.x,y+o.h/2,back+dir*.05,o.w-.15,.09,.12,'timber',.93);
        for(const u of [a+.05,d-.05])box(u,y+o.h/2,z,.13,o.h+.13,.16,'timber',.97);
        box(o.x,y-.025,z+dir*.12,o.w+.34,.18,.45,'stone',1.08);
      }
      box(o.x,top+.04,z+dir*.015,o.w+.31,.24,.20,'timber',.84);
      for(const u of [a-.03,d+.03])box(u,y+o.h/2,z+dir*.015,.14,o.h+.17,.19,'stone',1.03);
    }
  }
  function sideWall(x,z0,z1,base,h,dir,window=false){
    if(!window){tiled([x,base,z1],[x,base,z0],[x,base+h,z0],[x,base+h,z1],'plaster',.94,[dir,0,0],3.4,3.2);return;}
    const zmid=(z0+z1)/2,open=[zmid-1.08,zmid+1.08],y0=base+1.35,y1=base+3.10;
    const q=(a,d,lo,hi)=>tiled([x,lo,a],[x,lo,d],[x,hi,d],[x,hi,a],'plaster',.95,[dir,0,0],3.1,3.0);
    q(z0,open[0],base,base+h);q(open[1],z1,base,base+h);q(open[0],open[1],base,y0);q(open[0],open[1],y1,base+h);
    const back=x-dir*.26;
    quad([back,y0,open[0]],[back,y0,open[1]],[back,y1,open[1]],[back,y1,open[0]],'metal',[.38,.5,.53],[dir,0,0]);
    for(let z of open){
      quad([x,y0,z],[back,y0,z],[back,y1,z],[x,y1,z],'stone',.70,[0,0,z<zmid?1:-1]);
      box(x,y0+.9,z,.18,1.88,.14,'timber',.93);
    }
    for(let y of [y0,y1])quad([x,y,open[0]],[x,y,open[1]],[back,y,open[1]],[back,y,open[0]],'timber',.72,[0,y===y0?1:-1,0]);
    box(back+dir*.08,(y1+y0)/2,zmid,.14,.095,2.1,'timber',.95);
    box(back+dir*.08,(y1+y0)/2,zmid,.14,1.75,.10,'timber',.95);
    box(x+dir*.10,y0,zmid,.40,.17,2.48,'stone',1.05);
  }
  // Main cellar: taller front gable, stepped stone basement, inset windows,
  // articulated wooden vaulted-looking loading doors, supported overhang.
  const m={x0:-17,x1:0,z0:-11,z1:1.2,h:4.75,ridge:3.50};
  m.base=masonry(m.x0,m.x1,m.z0,m.z1);const my=m.base+m.h,mx=(m.x0+m.x1)/2,mt=my+m.ridge;
  facade(m.x0,m.x1,m.z1,m.base,m.h,[{x:-13.4,w:2.1,y:1.5,h:1.8},{x:-8.5,w:4.0,y:0,h:3.30,kind:'door'},{x:-3.5,w:2.1,y:1.5,h:1.8}],1);
  facade(m.x0,m.x1,m.z0,m.base,m.h,[{x:-11.5,w:2,y:1.55,h:1.65},{x:-5.5,w:2,y:1.55,h:1.65}],-1);
  sideWall(m.x0,m.z0,m.z1,m.base,m.h,-1,true);sideWall(m.x1,m.z0,m.z1,m.base,m.h,1,true);
  for(const z of [m.z0,m.z1]){
    poly([[m.x0,my,z],[m.x1,my,z],[mx,mt,z]],'plaster',.99,[0,0,z===m.z1?1:-1]);
    const front=z===m.z1?1:-1;
    beam([m.x0,my+.04,z+front*.08],[mx,mt,z+front*.08],.24,.18,'timber',.86);
    beam([m.x1,my+.04,z+front*.08],[mx,mt,z+front*.08],.24,.18,'timber',.86);
    beam([m.x0,my,z+front*.10],[m.x1,my,z+front*.10],.27,.21,'timber',.91);
  }
  for(const side of [-1,1]){
    const ex=mx+side*(8.5+.66),ey=my-.22,z0=m.z0-.66,z1=m.z1+.66;
    tiled([mx,mt+.14,z0],[mx,mt+.14,z1],[ex,ey+.14,z1],[ex,ey+.14,z0],'tile',1,[side*.45,1,0],2.5,2.15);
    tiled([mx,mt-.08,z1],[mx,mt-.08,z0],[ex,ey-.055,z0],[ex,ey-.055,z1],'timber',.62,[0,-1,0],2.5,2.2);
    for(let z of [z0,z1]){
      beam([mx,mt+.03,z],[ex,ey+.03,z],.26,.24,'timber',.92);
      beam([mx,mt+.16,z],[ex,ey+.16,z],.23,.22,'tile',.93);
    }
    beam([ex,ey,z0],[ex,ey,z1],.27,.25,'timber',.95);
    for(let z=m.z0-.35;z<=m.z1+.4;z+=1.45)beam([mx+side*7.9,my+.20,z],[ex,ey-.18,z],.18,.24,'timber',.77);
  }
  tube([[mx,mt+.16,m.z0-.76],[mx,mt+.16,m.z1+.76]],()=>.16,'tile',1.04,8);
  // Separate branded fascia, non-emissive painted wood with inset border.
  const plaque={w:10.4,h:2.60,y:my-.20,z:m.z1+.21};
  box(mx,plaque.y+.15,m.z1+.12,plaque.w+.22,plaque.h+.21,.30,'timber',.83);
  l.quad([mx-plaque.w/2,plaque.y-plaque.h/2+.15,plaque.z+.08],[mx+plaque.w/2,plaque.y-plaque.h/2+.15,plaque.z+.08],[mx+plaque.w/2,plaque.y+plaque.h/2+.15,plaque.z+.08],[mx-plaque.w/2,plaque.y+plaque.h/2+.15,plaque.z+.08],null,1,[0,0,1]);
  // Building corners carry stone trim and shut gabled cellar vents.
  for(const x of [m.x0+.07,m.x1-.07])for(const z of [m.z0+.08,m.z1-.08])box(x,m.base+m.h/2,z,.44,m.h,.44,'stone',1.04,true);
  // Raised winery tasting/receiving terrace: masonry sides descend to the
  // exact terrain, broad sunlit stone landing at cellar threshold, open
  // timber pergola frames the shaded door without hiding the branded gable.
  const patio={x0:m.x0+.20,x1:m.x1-.20,z0:m.z1,z1:m.z1+3.4,top:m.base-.12};
  function retainingEdge(a,d,topFn,normal,cap=.16){
    const n=Math.max(1,Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])/1.1));
    for(let i=0;i<n;i++){
      const q=mix(a,d,i/n),r=mix(a,d,(i+1)/n),aY=land(...q)-.15,bY=land(...r)-.15,
        aT=Math.max(topFn(...q),aY+.06),bT=Math.max(topFn(...r),bY+.06);
      quad([q[0],aY,q[1]],[r[0],bY,r[1]],[r[0],bT,r[1]],[q[0],aT,q[1]],'stone',1.08,normal);
      // coping projects a small real edge to distinguish the stepped terrace.
      const outward=[normal[0]*cap,0,normal[2]*cap],qa=[q[0],aT,q[1]],ra=[r[0],bT,r[1]];
      quad(qa,ra,add(ra,outward),add(qa,outward),'stone',1.21,[0,1,0]);
    }
  }
  retainingEdge([patio.x0,patio.z0],[patio.x0,patio.z1],()=>patio.top,[-1,0,0]);
  retainingEdge([patio.x1,patio.z1],[patio.x1,patio.z0],()=>patio.top,[1,0,0]);
  retainingEdge([patio.x0,patio.z1],[mx-2.45,patio.z1],()=>patio.top,[0,0,1]);
  retainingEdge([mx+2.45,patio.z1],[patio.x1,patio.z1],()=>patio.top,[0,0,1]);
  tiled([patio.x0,patio.top,patio.z0],[patio.x0,patio.top,patio.z1],[patio.x1,patio.top,patio.z1],[patio.x1,patio.top,patio.z0],'stone',1.15,[0,1,0],2.3,2.2);
  // Four sculptural square timbers with real stone feet, diagonal knee braces
  // and clearly separated rafters. Central door remains free.
  const pergolaY=patio.top+3.42,frontZ=patio.z1-.22;
  const columns=[patio.x0+.45,-11.65,-5.30,patio.x1-.45];
  for(const x of columns){
    box(x,patio.top+.16,frontZ,.72,.32,.70,'stone',1.08);
    box(x,(patio.top+.31+pergolaY-.12)/2,frontZ,.34,pergolaY-.12-patio.top-.31,.36,'timber',1.08);
    for(const dir of [-1,1])if(x+dir*.61>patio.x0&&x+dir*.61<patio.x1)beam([x,pergolaY-.79,frontZ],[x+dir*.61,pergolaY-.11,frontZ],.18,.22,'timber',1.0);
    beam([x,pergolaY-.79,frontZ],[x,pergolaY-.12,frontZ-.68],.18,.22,'timber',.96);
  }
  beam([patio.x0-.1,pergolaY,frontZ],[patio.x1+.1,pergolaY,frontZ],.28,.32,'timber',1.12);
  beam([patio.x0-.1,pergolaY,patio.z0+.12],[patio.x1+.1,pergolaY,patio.z0+.12],.24,.26,'timber',1.03);
  for(let x=patio.x0+.15;x<patio.x1;x+=.78)beam([x,pergolaY+.10,patio.z0],[x,pergolaY+.10,patio.z1+.14],.18,.19,'timber',1.04);
  // Terrace steps have measured ground contact and meet a continuous drive.
  const sx=mx,sz=patio.z1+.04,run=3.05,stepWidth=4.75;
  const bottomStep=Math.max(land(sx-stepWidth/2,sz+run),land(sx+stepWidth/2,sz+run))+.06;
  const nSteps=Math.max(2,Math.min(12,Math.ceil((patio.top-bottomStep)/.21)));
  for(let i=0;i<nSteps;i++){
    const z=sz+(i+.5)*run/nSteps,stepTop=patio.top-(i+1)*Math.max(.05,patio.top-bottomStep)/nSteps;
    let bottom=Infinity;for(let x of [sx-stepWidth/2,sx+stepWidth/2])for(let q of [z-run/nSteps/2,z+run/nSteps/2])bottom=Math.min(bottom,land(x,q)-.12);
    if(stepTop>bottom)box(sx,(stepTop+bottom)/2,z,stepWidth,stepTop-bottom,run/nSteps+.02,'stone',1.08,true);
  }
  // Real low tasting-terrace stone side walls with gaps at entrance and coping.
  for(const x of [patio.x0+.14,patio.x1-.14]){
    box(x,patio.top+.24,(patio.z0+patio.z1)/2,.27,.48,patio.z1-patio.z0,'stone',1.08);
    box(x,patio.top+.50,(patio.z0+patio.z1)/2,.36,.10,patio.z1-patio.z0+.10,'stone',1.17);
  }

  // Lower crush/receiving shed, distinct long roof axis and a genuine shaded
  // canopy with columns, purlins and braces over the grape-load doors.
  const shed={x0:.35,x1:15.4,z0:-10.8,z1:-1.1,h:4.35,ridge:1.85};
  shed.base=masonry(shed.x0,shed.x1,shed.z0,shed.z1);const sy=shed.base+shed.h,szmid=(shed.z0+shed.z1)/2,sTop=sy+shed.ridge;
  facade(shed.x0,shed.x1,shed.z1,shed.base,shed.h,[{x:3.6,w:4.1,y:0,h:3.05,kind:'door'},{x:11.6,w:4.4,y:0,h:3.05,kind:'door'}],1);
  facade(shed.x0,shed.x1,shed.z0,shed.base,shed.h,[{x:4,w:1.8,y:1.48,h:1.50},{x:11,w:1.8,y:1.48,h:1.50}],-1);
  for(const x of [shed.x0,shed.x1]){
    const sign=x===shed.x0?-1:1;sideWall(x,shed.z0,shed.z1,shed.base,shed.h,sign,true);
    poly([[x,sy,shed.z0],[x,sy,shed.z1],[x,sTop,szmid]],'plaster',.96,[sign,0,0]);
  }
  for(const sgn of [-1,1]){
    const z=szmid+sgn*(4.85+.70),ey=sy-.2,x0=shed.x0-.55,x1=shed.x1+.55;
    tiled([x0,sTop+.15,szmid],[x1,sTop+.15,szmid],[x1,ey+.15,z],[x0,ey+.15,z],'tile',.95,[0,1,sgn*.4],2.35,2.25);
    tiled([x0,sTop-.11,szmid],[x1,sTop-.11,szmid],[x1,ey-.12,z],[x0,ey-.12,z],'timber',.57,[0,-1,0],2.5,2.25);
    beam([x0,ey,z],[x1,ey,z],.24,.27,'timber',.88);
    for(const x of [x0,x1])beam([x,sTop+.03,szmid],[x,ey+.03,z],.20,.25,'tile',.91);
  }
  tube([[shed.x0-.57,sTop+.17,szmid],[shed.x1+.57,sTop+.17,szmid]],()=>.15,'tile',1,8);
  // Receiving canopy pitched modestly. Open negative space and columns instead
  // of a flat block; structural contact via stone pad and diagonal knee braces.
  const canopyZ=shed.z1+3.9,canopyY=sy-1.0,x0=shed.x0-.12,x1=shed.x1+.16;
  tiled([x0,sy-.02,shed.z1],[x1,sy-.02,shed.z1],[x1,canopyY+.10,canopyZ],[x0,canopyY+.10,canopyZ],'tile',.94,[0,1,.2],2.22,2.16);
  tiled([x0,sy-.20,shed.z1],[x1,sy-.20,shed.z1],[x1,canopyY-.17,canopyZ],[x0,canopyY-.17,canopyZ],'timber',.53,[0,-1,0],2.22,2.16);
  beam([x0,canopyY-.07,canopyZ],[x1,canopyY-.07,canopyZ],.29,.33,'timber',.83);
  for(const x of [x0+.33,7.95,x1-.31]){
    const h=land(x,canopyZ),padTop=h+.22,padBottom=h-.22;
    box(x,(padTop+padBottom)/2,canopyZ,.84,padTop-padBottom,.85,'stone',.92);
    box(x,(padTop+canopyY-.09)/2,canopyZ,.31,canopyY-.09-padTop,.34,'timber',.91);
    for(const dir of [-1,1])if(x+dir*.65>x0&&x+dir*.65<x1)beam([x,canopyY-.88,canopyZ],[x+dir*.65,canopyY-.13,canopyZ],.16,.20,'timber',.83);
    beam([x,canopyY-.60,canopyZ],[x,canopyY-.12,canopyZ-.62],.16,.20,'timber',.79);
    footing.push({x,z:canopyZ,terrain:h,bottom:padBottom});
  }
  for(let x=x0+.2;x<x1;x+=1.35)beam([x,sy-.21,shed.z1],[x,canopyY-.17,canopyZ],.16,.18,'timber',.74);

  // Bright limestone/gravel farm approach, continuous cross-ribbon with
  // joined edges and discernible low stone coping. Relief sampled at each
  // vertex; no wholesale cut/fill. Keep the preserved boulder cluster on
  // forecourt's far left, not under terrace or road.
  function gravelStrip(centers,width,edges=true,shade=null){
    const rows=[];
    for(let i=0;i<centers.length-1;i++){
      const a=centers[i],d=centers[i+1],L=Math.hypot(d[0]-a[0],d[1]-a[1]),N=Math.max(1,Math.ceil(L/1.05));
      for(let j=0;j<N;j++)rows.push(mix(a,d,j/N));
    }
    rows.push(centers.at(-1));
    const nu=Math.ceil(width/1.15),L=rows.length;
    const row=(i,u)=>{const p=rows[i],a=rows[Math.max(0,i-1)],d=rows[Math.min(L-1,i+1)],v=norm([d[0]-a[0],0,d[1]-a[1]]),side=[-v[2],v[0]],x=p[0]+side[0]*(u-.5)*width,z=p[1]+side[1]*(u-.5)*width;return [x,land(x,z)+.29,z]};
    const tint=shade??[2.03,2.15,2.35];
    for(let j=0;j<L-1;j++){
      for(let i=0;i<nu;i++)quad(row(j,i/nu),row(j,(i+1)/nu),row(j+1,(i+1)/nu),row(j+1,i/nu),'gravel',tint,[0,1,0]);
      if(edges)for(const side of [0,1]){
        const a=row(j,side),d=row(j+1,side),e=row(j,side===0?-.036:1.036),f=row(j+1,side===0?-.036:1.036);
        const A=add(a,[0,.28,0]),D=add(d,[0,.28,0]),E=add(e,[0,.28,0]),F=add(f,[0,.28,0]);
        quad(A,D,F,E,'stone',1.22,[0,1,0]);
        quad(a,d,D,A,'stone',1.04);
      }
    }
  }
  // Light curved drive skirts rocks and joins steps/receiving apron.
  gravelStrip([[-10.3,18.1],[-9.9,15.1],[-8.0,12.4],[-7.0,9.8],[-7.0,7.4]],5.3);
  // Wider single forecourt surface, not discrete tan strips; real machinery
  // sits at its edges and path to loading ramps reads uninterrupted.
  gravelStrip([[-10.8,8.0],[-4.4,7.3],[2.0,7.5],[9.2,7.7],[17.8,7.7]],8.0,false,[1.92,2.05,2.20]);
  gravelStrip([[1.6,5.0],[9.0,4.8],[16.0,5.0]],3.4,false,[1.88,2.02,2.16]);
  gravelStrip([[13.0,11.4],[14.3,13.0],[17.8,13.0]],3.25,true,[1.96,2.08,2.26]);
  // Forecourt terrace low retaining stone band at right, broad directionally
  // lit face. Offset avoids previous rocks and leaves the hero clear.
  for(let i=0;i<6;i++){
    const a=[18.45,2.6+i*1.85],d=[18.45,2.6+(i+1)*1.85];
    retainingEdge(a,d,(x,z)=>land(x,z)+.58,[1,0,0]);
  }
  // Dry-stone entry enclosure at front perimeter, left gate clear. Real
  // depth/coping and segmented masonry descend to the surveyed grade.
  function yardWall(x0,x1,z,h=.95){
    const n=Math.ceil((x1-x0)/1.5);
    for(let i=0;i<n;i++){
      const a=x0+(x1-x0)*i/n,d=x0+(x1-x0)*(i+1)/n;
      const lo=Math.min(land(a,z-.31),land(a,z+.31),land(d,z-.31),land(d,z+.31))-.20;
      const hi=Math.max(land(a,z-.31),land(a,z+.31),land(d,z-.31),land(d,z+.31))+h;
      box((a+d)*.5,(lo+hi)*.5,z,d-a,hi-lo,.62,'stone',1.29,true);
      box((a+d)*.5,hi+.06,z,d-a+.035,.13,.83,'stone',1.47);
    }
  }
  yardWall(-15.9,-13.2,17.55,.84);
  yardWall(-6.8,5.0,17.8,.91);
  yardWall(6.1,16.8,17.8,.91);
  // Two conspicuous post caps announce the entrance without a new billboard.
  for(const x of [-13.10,-6.82]){
    const z=17.6,lo=land(x,z)-.20,hi=land(x,z)+1.53;
    box(x,(lo+hi)*.5,z,.79,hi-lo,.82,'stone',1.26,true);
    box(x,hi+.09,z,.99,.18,1.02,'stone',1.49);
  }
  // Loading ramps from apron to each shed threshold without floating slabs.
  for(let x of [3.6,11.6]){
    const front=shed.z1+.07,end=4.55,half=2.23;
    const p=(x,z)=>[x,mix([shed.base+.03],[land(x,z)+.06],(z-front)/(end-front))[0],z];
    const n=7;
    for(let j=0;j<n;j++){const a=front+(end-front)*j/n,d=front+(end-front)*(j+1)/n;quad(p(x-half,a),p(x+half,a),p(x+half,d),p(x-half,d),'stone',.98,[0,1,0]);}
    for(let side of [-1,1])for(let j=0;j<n;j++){
      const u=x+half*side,a=front+(end-front)*j/n,d=front+(end-front)*(j+1)/n,topA=p(u,a),topB=p(u,d);
      quad([u,land(u,a)-.14,a],[u,land(u,d)-.14,d],topB,topA,'stone',.9,[side,0,0]);
    }
  }

  // Staved barrels (giant and working examples) with curved bulging profile,
  // contrasted individual staves, actual hoop rings, and separate wood end caps.
  function barrel(x,z,base,r,height,hero=false){
    const sides=hero?28:10,ringHeights=hero?[0,.09,.27,.5,.73,.91,1]:[0,.14,.50,.86,1],rads=hero?[.79,.89,.96,1,.96,.89,.79]:[.79,.92,1,.92,.79];
    const p=(a,index,extra=0)=>[x+Math.cos(a)*(r*rads[index]+extra),base+ringHeights[index]*height,z+Math.sin(a)*(r*rads[index]+extra)];
    for(let j=0;j<sides;j++){
      // Variation across real stave panels, tiny dark joint inset by value only.
      const a=j/sides*TAU,A=(j+1)/sides*TAU,shade=.90+.10*Math.sin(j*2.37)+.06*Math.cos(j*1.71);
      for(let k=0;k<ringHeights.length-1;k++){
        const p0=p(a,k),p1=p(A,k),p2=p(A,k+1),p3=p(a,k+1),rad=[Math.cos((a+A)/2),0,Math.sin((a+A)/2)];
        quad(p0,p1,p2,p3,'barrel',shade,rad,[[.20,ringHeights[k]],[.65,ringHeights[k]],[.65,ringHeights[k+1]],[.2,ringHeights[k+1]]]);
        if(hero)quad(p(a,k,.012),p(a+.023,k,.012),p(a+.023,k+1,.012),p(a,k+1,.012),'door',.54,rad);
      }
    }
    for(let k of (hero?[1,2,4,5]:[1,3])){
      const y=base+ringHeights[k]*height,rad=r*rads[k]+(hero?.045:.018),band=height*(hero?.068:.065);
      for(let j=0;j<sides;j++){
        const a=j/sides*TAU,A=(j+1)/sides*TAU,pt=(q,Y,R)=>[x+Math.cos(q)*R,Y,z+Math.sin(q)*R],n=[Math.cos((a+A)/2),0,Math.sin((a+A)/2)];
        quad(pt(a,y-band/2,rad),pt(A,y-band/2,rad),pt(A,y+band/2,rad),pt(a,y+band/2,rad),'metal',.96,n);
        quad(pt(a,y+band/2,rad*.99),pt(A,y+band/2,rad*.99),pt(A,y+band/2,rad),pt(a,y+band/2,rad),'metal',1.19,[0,1,0]);
      }
      if(hero)for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
        // forged rivet heads raised above hoops
        const px=x+Math.cos(a)*(rad+.01),pz=z+Math.sin(a)*(rad+.01);
        tube([[px,y,pz],[px+.10*Math.cos(a),y,pz+.10*Math.sin(a)]],()=>.115,'metal',1.24,7);
      }
    }
    // Distinct fitted end-cap lip and wood grain, not an empty bore.
    for(let j=0;j<sides;j++){
      const a=j/sides*TAU,A=(j+1)/sides*TAU,rad=r*.79,pt=(q,Y,R)=>[x+Math.cos(q)*R,Y,z+Math.sin(q)*R];
      quad(pt(a,base+height-.12,rad+.025),pt(A,base+height-.12,rad+.025),pt(A,base+height+.045,rad+.025),pt(a,base+height+.045,rad+.025),'timber',.93,[Math.cos((a+A)/2),0,Math.sin((a+A)/2)]);
      b.poly([[x,base+height-.035,z],pt(a,base+height-.035,rad),pt(A,base+height-.035,rad)],'barrel',.98,[0,1,0]);
    }
    if(hero){
      // Curved forecourt label follows actual barrel front across seven staves.
      const a0=Math.PI*.23,a1=Math.PI*.77;let uSegments=12;
      const y0=base+height*.37,y1=base+height*.62;const R0=Y=>{const f=(Y-base)/height,i=ringHeights.findIndex(v=>v>=f)-1;return r*(rads[i]+(rads[i+1]-rads[i])*(f-ringHeights[i])/(ringHeights[i+1]-ringHeights[i]))+.035};
      for(let j=0;j<uSegments;j++){
        const a=a0+(a1-a0)*j/uSegments,A=a0+(a1-a0)*(j+1)/uSegments,pt=(q,Y)=>[x+Math.cos(q)*R0(Y),Y,z+Math.sin(q)*R0(Y)];
        l.quad(pt(A,y0),pt(a,y0),pt(a,y1),pt(A,y1),null,.98,[Math.cos((a+A)/2),0,Math.sin((a+A)/2)],[[1-(j+1)/uSegments,0],[1-j/uSegments,0],[1-j/uSegments,1],[1-(j+1)/uSegments,1]]);
      }
    }
  }
  function workingBarrel(x,z,r,h){
    const base=Math.max(land(x-r,z),land(x+r,z),land(x,z-r),land(x,z+r))+.09;
    for(let dx of [-r*.62,r*.62]){
      const lo=Math.min(land(x+dx,z-r),land(x+dx,z+r))-.12;
      box(x+dx,(lo+base)/2,z,.22,base-lo,r*2.1,'timber',.94);
    }
    barrel(x,z,base,r,h);
  }
  // Actual crush-yard group, two produce crates, varied aged barrel stock and
  // a modest press-rack mechanical frame under the canopy.
  for(let [x,z,r,h] of [[1.6,2.75,.69,1.55],[3.05,2.75,.63,1.45],[4.42,2.8,.72,1.68],[12.7,2.65,.71,1.55],[14.05,2.68,.60,1.43]])workingBarrel(x,z,r,h);
  // Large aging casks stored on the timber receiving rack now occupy the
  // old sculpture position. These have individually curved staves and hoops.
  for(const [x,z,r,h] of [[8.7,10.4,1.12,2.35],[11.5,10.7,1.23,2.56],[14.5,10.55,1.08,2.30]])workingBarrel(x,z,r,h);
  // Visibly raised low timber rail under the working yard, supported by posts.
  for(const x of [7.1,11.7,16.1]){
    const z=12.75,y=land(x,z);
    box(x,y+.57,z,.27,1.42,.28,'timber',1.13);
  }
  for(const [a,d] of [[7.1,11.7],[11.7,16.1]])for(const h of [.47,1.03]){
    beam([a,land(a,12.75)+h,12.75],[d,land(d,12.75)+h,12.75],.18,.20,'timber',1.14);
  }
  function crate(x,z,w,d,h,stack=0){
    const floor=Math.max(land(x-w/2,z-d/2),land(x+w/2,z+d/2),land(x+w/2,z-d/2),land(x-w/2,z+d/2))+.08,
      base=floor+stack*h;
    if(!stack)for(let dx of [-w*.32,w*.32]){
      let bottom=Math.min(land(x+dx,z-d/2),land(x+dx,z+d/2))-.15;box(x+dx,(bottom+base)/2,z,.19,base-bottom,d,'timber',.94);
    }
    box(x,base+h*.5,z,w-.14,h-.08,d-.14,'door',.59);
    for(let k=0;k<3;k++){
      const y=base+h*(.16+.31*k);
      for(let f of [-1,1]){box(x,y,z+f*d/2,w,.25*h,.09,'timber',.98);box(x+f*w/2,y,z,.09,.25*h,d,'timber',.92);}
    }
    for(let dx of [-w*.43,w*.43])for(let dz of [-d*.43,d*.43])box(x+dx,base+h/2,z+dz,.15,h+.04,.16,'timber',.94);
    for(let t=0;t<4;t++)box(x+(t/3-.5)*(w-.19),base+h,z,.21,.09,d,'timber',.96);
  }
  crate(5.2,3.65,1.55,1.2,1.1);crate(6.92,3.65,1.52,1.22,1.13);crate(6.92,3.65,1.43,1.17,1.10,1);
  const press={x:8.8,z:.40,base:Math.max(land(8.2,.40),land(9.4,.40))+.1};
  box(press.x,press.base+.20,press.z,1.8,.40,1.55,'stone',.91);
  for(let x of [press.x-.65,press.x+.65])box(x,press.base+1.42,press.z,.22,2.4,.21,'timber',.93);
  box(press.x,press.base+2.65,press.z,1.62,.28,.37,'timber',.91);
  tube([[press.x,press.base+.75,press.z],[press.x,press.base+2.88,press.z]],()=>.12,'metal',1.2,9);
  box(press.x,press.base+2.89,press.z,1.21,.16,.18,'timber',1.03);

  // Signature attraction: grounded stone masonry and timber cradles hold
  // an oversized staved barrel and cork, supporting a tall OPEN forged helix.
  const hero={x:-1.75,z:12.6,r:3.65,h:5.30};
  let hi=-Infinity;
  for(let dx of [-4.15,0,4.15])for(let dz of [-4.15,0,4.15])hi=Math.max(hi,land(hero.x+dx,hero.z+dz));
  hero.base=hi+.24;
  for(let dx of [-2.25,2.25]){
    let bottom=Infinity,top=hero.base;
    for(let dz of [-4.2,0,4.2])bottom=Math.min(bottom,land(hero.x+dx,hero.z+dz)-.21);
    box(hero.x+dx,(bottom+top)/2,hero.z,1.48,top-bottom,8.40,'stone',1.12,true);
    box(hero.x+dx,top+.21,hero.z,1.53,.47,8.65,'timber',1.06,true);
    footing.push({x:hero.x+dx,z:hero.z,terrain:bottom+.21,bottom});
  }
  hero.base+=.43;
  barrel(hero.x,hero.z,hero.base,hero.r,hero.h,true);
  const cy=hero.base+hero.h-.035;
  tube([[hero.x,cy-.03,hero.z],[hero.x,cy+.14,hero.z]],()=>1.25,'metal',[1.38,1.14,.79],20);
  tube([[hero.x,cy+.12,hero.z],[hero.x,cy+1.26,hero.z],[hero.x,cy+1.65,hero.z],[hero.x,cy+1.78,hero.z]],i=>[1.12,1.08,1.28,1.17][i],'stone',[1.23,1.05,.74],20);
  const coils=3.30,samples=96,points=[];
  for(let i=0;i<=samples;i++){
    const f=i/samples,a=-Math.PI/2+TAU*coils*f,rad=1.63*clamp(f*7.5,.055,1),rise=8.90*f;
    points.push([hero.x+Math.cos(a)*rad+f*.34,cy+1.22+rise,hero.z+Math.sin(a)*rad-f*.18]);
  }
  tube(points,i=>.44*clamp(i/8,.10,1),'metal',[2.75,1.94,1.26],12);
  const end=points.at(-1),hub=[hero.x+.34,cy+10.72,hero.z-.18];
  tube([end,hub],()=>.44,'metal',[2.80,2.00,1.32],12);
  // Turned silhouette: brass caps, swollen oak grips and forged collar.
  const handleY=hub[1]+.23,hx=hub[0],hz=hub[2];
  tube([[hx-3.72,handleY,hz],[hx-3.52,handleY,hz],[hx-3.08,handleY,hz],[hx-2.24,handleY,hz],[hx-1.06,handleY,hz],[hx-.61,handleY,hz],[hx+.61,handleY,hz],[hx+1.06,handleY,hz],[hx+2.24,handleY,hz],[hx+3.08,handleY,hz],[hx+3.52,handleY,hz],[hx+3.72,handleY,hz]],i=>[.24,.47,.56,.66,.51,.39,.39,.51,.66,.56,.47,.24][i],'barrel',[1.39,1.19,.91],16);
  tube([[hx-.54,handleY,hz],[hx+.54,handleY,hz]],()=>.59,'metal',[2.70,1.87,1.17],16);
  for(const s of [-1,1]){
    tube([[hx+s*3.49,handleY,hz],[hx+s*3.66,handleY,hz],[hx+s*3.76,handleY,hz]],i=>[.49,.43,.26][i],'metal',[2.68,1.86,1.20],16);
  }

  const main=b.build(),label=l.build(),atlas=loadMap(canvas,'winery-material-atlas.webp',2,'material atlas'),plaqueMap=loadMap(canvas,'winery-label.webp',4,'winery badge');
  const solid=mesh(main,new T.Lit({map:atlas,vertexColors:true})),badge=mesh(label,new T.Lit({map:plaqueMap,vertexColors:true}));
  solid.name="Golden winery cellar, press yard and World's Biggest Corkscrew";
  badge.name='Golden winery signed cellar and curved barrel plaque';
  for(const o of [solid,badge]){o.castShadow=false;o.receiveShadow=true;}
  const data={station,side,offset,scale,center:center.toArray(),yaw,logicalFootprint:bounds,footprint:{xmin:bounds.xmin*scale,xmax:bounds.xmax*scale,zmin:bounds.zmin*scale,zmax:bounds.zmax*scale},corridor,shore,buildingBases,footing,hero:{...hero,handleY,coils,samples,helixTriangles:samples*24},triangles:main.attributes.position.count/3+label.attributes.position.count/3,drawBatches:2,assets:[atlas.userData,plaqueMap.userData]};
  solid.userData.wineryGeometry=true;solid.userData.wineryPlacement=data;badge.userData.wineryGeometry=true;
  t.wineryCompound=data;return data;
}



