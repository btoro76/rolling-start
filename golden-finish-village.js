// Golden State's fan plaza: open-air ticket/concession pavilion, shaded
// courtyard and landscaped walk to the finish. Only the finish sector.
// All opaque surfaces sample the *resident* winery material atlas; existing
// illuminated lithographic billboard and race marquee are not altered.
import {atlasRect,coastX} from './golden-coast.js';
const siteSpec=Object.freeze({station:2520,side:-1,offset:24,lookBack:115,bounds:{xmin:-15,xmax:15,zmin:-12,zmax:12}});
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const length=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mIndex={plaster:0,stone:1,tile:2,timber:3,door:4,barrel:5,metal:6,gravel:7};
function uvAtlas(k,u,v){const q=mIndex[k],x=q%4*512,y=Math.floor(q/4)*512;return [(x+18+476*clamp(u,0,1))/2048,1-(y+18+476*(1-clamp(v,0,1)))/1024]}
const cache=new WeakMap();
function plan(t,roadside){
  if(cache.has(t))return cache.get(t);
  const {station,side,offset,lookBack,bounds}=siteSpec,center=roadside(station,side*(t.wallOffset+offset)),approach=t.sampleAt(station-lookBack).pos;
  const yaw=Math.atan2(approach.x-center.x,approach.z-center.z),c=Math.cos(yaw),s=Math.sin(yaw);
  function world(x,y,z){return [center.x+x*c+z*s,y,center.z-x*s+z*c]}
  function local(x,z){const dx=x-center.x,dz=z-center.z;return [dx*c-dz*s,dx*s+dz*c]}
  // Fan walk meanders around the *existing* timing board (2611m, offset
  // 13.5m); no post, footing, rail or light alteration. Kept below the horizon.
  const walkD=q=>23-12*Math.exp(-(((q-2567)/24)**2))-2*Math.exp(-(((q-2634)/15)**2));
  const route=[];for(let q=2535;q<2635;q+=2)route.push(roadside(q,-(t.wallOffset+walkD(q))));
  route.push(roadside(2635,-(t.wallOffset+walkD(2635))));
  const out={center,yaw,bounds,world,local,route,walkD};cache.set(t,out);return out;
}
function distSegment(x,z,a,b){const X=b.x-a.x,Z=b.z-a.z,u=clamp(((x-a.x)*X+(z-a.z)*Z)/Math.max(1e-8,X*X+Z*Z),0,1);return Math.hypot(x-a.x-u*X,z-a.z-u*Z)}
export function finishVillageReserve(t,roadside,x,z,pad=0){
  const {bounds,local,route}=plan(t,roadside),[u,v]=local(x,z),r=1.3+pad;
  if(u>=bounds.xmin-r&&u<=bounds.xmax+r&&v>=bounds.zmin-r&&v<=bounds.zmax+r)return true;
  for(let i=1;i<route.length;i++)if(distSegment(x,z,route[i-1],route[i])<=4.3+pad)return true;
  return false;
}
// Compact tri-builder with flat coherent normals and per-face materials.
// World-space texture repeats are genuine physical subdivisions, not one
// stretched image across the roof or broad courtyard.
function builder(T,world,uvMap=uvAtlas){
  const p=[],n=[],uv=[],col=[];
  function quad(a,b,c,d,k,tint=1,normalHint=null,tex=[[0,0],[1,0],[1,1],[0,1]]){
    const corners=[a,b,c,d].map(v=>world(...v));let nn=cross(sub(corners[1],corners[0]),sub(corners[2],corners[0]));const mag=length(nn);if(mag<.000001)return;
    nn=nn.map(v=>v/mag);let ids=[0,1,2,0,2,3];
    if(normalHint){const o=world(0,0,0),h=sub(world(...normalHint),o);if(dot(nn,h)<0){ids=[0,2,1,0,3,2];nn=nn.map(v=>-v)}}
    const rgb=typeof tint==='number'?[tint,tint,tint]:tint;
    for(const j of ids){p.push(...corners[j]);n.push(...nn);uv.push(...uvMap(k,...tex[j]));col.push(...rgb)}
  }
  function tiled(a,b,c,d,k,tint=1,h=null,repeat=2.7){
    const nx=Math.max(1,Math.ceil(Math.max(length(sub(a,b)),length(sub(d,c)))/repeat)),ny=Math.max(1,Math.ceil(Math.max(length(sub(a,d)),length(sub(b,c)))/repeat));
    const at=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v);
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)quad(at(x/nx,y/ny),at((x+1)/nx,y/ny),at((x+1)/nx,(y+1)/ny),at(x/nx,(y+1)/ny),k,tint,h);
  }
  function box(x,y,z,w,h,d,k,tint=1,tile=false){
    if(w<.001||h<.001||d<.001)return;
    const A=[x-w/2,y-h/2,z-d/2],B=[x+w/2,y-h/2,z-d/2],C=[x+w/2,y+h/2,z-d/2],D=[x-w/2,y+h/2,z-d/2],E=[x-w/2,y-h/2,z+d/2],F=[x+w/2,y-h/2,z+d/2],G=[x+w/2,y+h/2,z+d/2],H=[x-w/2,y+h/2,z+d/2],emit=tile?tiled:quad;
    emit(E,F,G,H,k,tint,[0,0,1]);emit(B,A,D,C,k,tint,[0,0,-1]);emit(A,E,H,D,k,tint,[-1,0,0]);emit(F,B,C,G,k,tint,[1,0,0]);emit(H,G,C,D,k,tint,[0,1,0]);emit(A,B,F,E,k,tint,[0,-1,0]);
  }
  function beam(a,b,w,k,tint){
    const d=sub(b,a),v=d.map(x=>x/length(d)),x=cross(v,Math.abs(v[1])>.8?[1,0,0]:[0,1,0]),u=x.map(y=>y/length(x)),q=cross(v,u);
    const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p.map((z,k)=>z+u[k]*i*w/2+q[k]*j*w/2));const A=ring(a),B=ring(b);
    for(let j=0;j<4;j++){const i=(j+1)%4;quad(A[j],A[i],B[i],B[j],k,tint,sub(mix(A[j],A[i],.5),a))}
    quad(...A,k,tint,v.map(x=>-x));quad(...B,k,tint,v);
  }
  function geometry(){
    const g=new T.Geometry();g.setAttribute('position',new T.Attribute(new Float32Array(p),3));g.setAttribute('normal',new T.Attribute(new Float32Array(n),3));g.setAttribute('uv',new T.Attribute(new Float32Array(uv),2));g.setAttribute('color',new T.Attribute(new Float32Array(col),3));g.computeBoundingSphere();g.computeBoundingBox();return g;
  }
  return {box,quad,tiled,beam,geometry};
}
export function finishVillage({T,t,roadside,nearest,artGround,vec,mesh,canvas,scenery,botanicalMap}){
  const {center,yaw,world,bounds,route,walkD}=plan(t,roadside),{station,side,offset}=siteSpec;
  const co=Math.cos(yaw),si=Math.sin(yaw);
  let clearance=Infinity,step=0;
  for(let i=0;i<t.samples.length;i++){
    const p=t.samples[i].pos,q=t.samples[(i+1)%t.samples.length].pos,dx=p.x-center.x,dz=p.z-center.z,x=dx*co-dz*si,z=dx*si+dz*co;
    clearance=Math.min(clearance,Math.hypot(Math.max(0,bounds.xmin-x,x-bounds.xmax),Math.max(0,bounds.zmin-z,z-bounds.zmax)));step=Math.max(step,Math.hypot(p.x-q.x,p.z-q.z))
  }
  clearance-=t.wallOffset+step/2;
  if(clearance<3){console.error('Finish village corridor failed',clearance);return null}
  const atlas=t.group.children.find(m=>m.userData?.wineryGeometry&&m.material?.map?.name?.includes('material-atlas'))?.material.map;
  // The parent winery loader is the sole owner of the material image.
  if(!atlas){console.error('Finish village missing resident authored material atlas');return null}
  const a=builder(T,world),w=builder(T,(...x)=>x),leaves=builder(T,(...x)=>x,(i,u,v)=>{const [l,b,r,h]=atlasRect(i);return [lerp(l,r,u),lerp(b,h,v)]});
  const {box,quad,tiled,beam}=a,feet=[],plants=[];
  const land=(x,z)=>{const [X,,Z]=world(x,0,z);return artGround(X,Z)};
  const foot=(x,z,y,type)=>{const [X,Y,Z]=world(x,y,z);feet.push({position:[X,Y,Z],terrain:land(x,z),type})};
  const tan=[1.27,1.23,1.10],tile=[1.19,1.05,.98],wood=[1.07,1.07,.91],dark=[.57,.58,.48],green=[.45,.94,.73],steel=[.57,.85,.77],cream=[1.28,1.25,1.15];
  // A split-cell masonry plaza: side foundations descend to actually sampled
  // terrain rather than a uniform raised box.
  function platform(x0,x1,z0,z1,topK='stone'){
    let hi=-Infinity;for(let x=x0;x<=x1+.01;x+=.9)for(let z=z0;z<=z1+.01;z+=.9)hi=Math.max(hi,land(Math.min(x,x1),Math.min(z,z1)));
    for(const x of [x0,x1])for(const z of [z0,z1])hi=Math.max(hi,land(x,z));
    const y=hi+.17;function edge(p,q,h){
      let n=Math.ceil(length(sub(p,q))/1.0);
      for(let i=0;i<n;i++){const [x,,z]=mix(p,q,i/n),[X,,Z]=mix(p,q,(i+1)/n),b=land(x,z)-.18,B=land(X,Z)-.18;
        quad([x,b,z],[X,B,Z],[X,y,Z],[x,y,z],'stone',.90,h);foot(x,z,b,'terrace-edge')}
    }
    edge([x0,0,z1],[x1,0,z1],[0,0,1]);edge([x1,0,z0],[x0,0,z0],[0,0,-1]);edge([x1,0,z1],[x1,0,z0],[1,0,0]);edge([x0,0,z0],[x0,0,z1],[-1,0,0]);
    tiled([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],topK,1.08,[0,1,0],1.75);return y;
  }
  const base=platform(-13.15,13.15,-9.9,8.65);
  // Central open pavilion: hipped terracotta roof, extended eaves with
  // visible underside, six columns and knee braces, shaded service counters.
  const cx=-4.05,cz=-1.0,x0=cx-7.6,x1=cx+7.6,z0=cz-5.8,z1=cz+5.8;
  const ey=base+4.45,ry=ey+2.95;
  for(const x of [x0+.6,cx,x1-.6])for(const z of [z0+.65,z1-.65]){
    box(x,base+.43,z,1.1,.86,1.03,'stone',1.03);box(x,base+2.28,z,.55,3.16,.55,'plaster',cream);
    box(x,ey-.25,z,.86,.48,.86,'stone',tan);
    const towards=x<cx?1:-1;beam([x,ey-.95,z],[x+towards*.85,ey-.08,z],.19,'timber',wood);
    const zdir=z<cz?1:-1;beam([x,ey-.95,z],[x,ey-.08,z+zdir*.8],.19,'timber',wood);
  }
  for(const z of [z0+.65,z1-.65])box(cx,ey-.04,z,x1-x0,.48,.53,'timber',wood,true);
  for(const x of [x0+.6,x1-.6])box(x,ey-.04,cz,.51,.48,z1-z0,'timber',wood,true);
  const A=[x0-.45,ey,z0-.42],B=[x1+.45,ey,z0-.42],C=[x1+.45,ey,z1+.42],D=[x0-.45,ey,z1+.42],E=[cx-4.05,ry,cz],F=[cx+4.05,ry,cz];
  tiled(D,C,F,E,'tile',tile,[0,1,1],2.3);tiled(B,A,E,F,'tile',tile,[0,1,-1],2.3);
  // The two angled hip ends use a genuine sloping roof, not faÃ§ade paint.
  tiled(A,D,E,mix(A,E,.985),'tile',[1.16,1.04,.94],[-1,1,0],2.0);
  tiled(C,B,F,mix(C,F,.985),'tile',[1.16,1.04,.94],[1,1,0],2.0);
  beam(E,F,.35,'tile',[1.28,1.08,.9]);
  for(const [p,q] of [[A,B],[B,C],[C,D],[D,A]])beam(p,q,.28,'tile',tile);
  for(const x of [x0+1.1,cx,x1-1.1])for(const z of [z0+.8,z1-.8])beam([x,ey-.07,z],[x,ey-.07,cz],.18,'timber',dark);
  // Full depth rear service galley; dark inset counter windows, divided
  // mullions, weathered door. Front remains an open gathering pavilion.
  box(cx,base+1.37,cz-3.8,11.8,2.72,1.4,'plaster',tan,true);
  for(let i=0;i<3;i++){
    const x=cx-3.9+i*3.9;box(x,base+1.72,cz-3.06,2.68,1.75,.12,'door',dark);
    box(x,base+.81,cz-2.68,3.1,.23,.87,'timber',wood);
    box(x,base+2.58,cz-2.93,2.9,.17,.24,'timber',wood);
    for(const j of [-1,1])box(x+j*1.36,base+1.72,cz-2.97,.15,1.78,.23,'timber',wood);
    box(x,base+1.76,cz-2.96,.12,1.73,.14,'timber',wood);
  }
  // Separate small ticket house: pitched roof, front service openings
  // receding into the actual building, green sunshade and stone plinth.
  const tx=8.0,tz=-3.4,tw=7.3,td=8.0,ty=base+3.53,zf=tz+td/2;
  box(tx,base+.31,tz,tw,.62,td,'stone',1.0,true);
  box(tx,base+2.03,tz-td/2+.24,tw,3.1,.48,'plaster',tan,true);
  for(const i of [-1,1])box(tx+i*(tw/2-.24),base+2.03,tz,.48,3.1,td,'plaster',tan,true);
  // Front genuine gaps + sills and roofed counter. Gaps are backed by
  // dark textured timber and separate side reveals, not a blank black box.
  for(const i of [-1,1])box(tx+i*(tw/2-.40),base+2.04,zf-.23,.8,3.1,.46,'plaster',cream,true);
  box(tx,base+1.0,zf-.23,tw-1.5,.95,.46,'plaster',tan,true);
  box(tx,base+3.29,zf-.23,tw-1.5,.47,.46,'plaster',tan,true);
  box(tx,base+2.25,zf-.78,tw-1.48,2.07,.16,'door',dark,true);
  for(let i=-1;i<=1;i++)box(tx+i*1.85,base+2.13,zf-.13,.22,1.94,.50,'timber',wood);
  box(tx,base+1.46,zf+.14,tw-.61,.22,1.01,'timber',wood,true);
  const xL=tx-tw/2-.4,xR=tx+tw/2+.4,zL=tz-td/2-.33,zR=tz+td/2+.33,rY=ty+1.75;
  tiled([xL,ty,zR],[xR,ty,zR],[xR,rY,tz],[xL,rY,tz],'tile',tile,[0,1,1],2);
  tiled([xR,ty,zL],[xL,ty,zL],[xL,rY,tz],[xR,rY,tz],'tile',tile,[0,1,-1],2);
  beam([xL,rY,tz],[xR,rY,tz],.29,'tile',tile);
  for(const x of [xL,xR])quad([x,ty,zL],[x,ty,zR],[x,rY,tz],[x,ty+.01,tz],'plaster',tan,[x<tx?-1:1,0,0]);
  // Green-and-cream ridge-pole shade, with scalloped edge and bracing.
  for(let i=0;i<10;i++){
    const x=tx-3.48+i*.696,X=x+.696,shade=i%2?cream:green;
    quad([x,base+3.19,zf],[X,base+3.19,zf],[X,base+2.72,zf+1.92],[x,base+2.72,zf+1.92],'plaster',shade,[0,1,0]);
    quad([x,base+2.72,zf+1.92],[X,base+2.72,zf+1.92],[X,base+2.46,zf+1.92],[x,base+2.37,zf+1.92],'plaster',shade,[0,0,1]);
  }
  for(const x of [tx-3.55,tx+3.55]){beam([x,base+3.11,zf],[x,base+2.72,zf+1.92],.14,'metal',steel);beam([x,base+2.30,zf],[x,base+2.72,zf+1.92],.10,'metal',steel)}
  // Furniture gives the site a purpose. Benches and tables have visible
  // timber slats, grounded legs and real separation under the seat.
  function table(x,z,y){
    for(const dx of [-.82,.82])for(const dz of [-.41,.41])beam([x+dx,y,z+dz],[x+dx*.94,y+1,z+dz*.80],.14,'timber',wood);
    for(let j=0;j<4;j++)box(x,y+1.05,z-.53+j*.34,2.23,.13,.31,'timber',wood);
    for(const i of [-1,1]){for(const dx of [-.82,.82])beam([x+dx,y,z+i*.91],[x+dx,y+.59,z+i*.94],.13,'timber',wood);box(x,y+.64,z+i*.98,2.27,.14,.37,'timber',wood)}
  }
  table(-9.4,3.55,base);table(-3.4,3.7,base);table(1.5,4.1,base);
  // Edge steps run down to a connected road-side gravel entrance.
  for(let j=0;j<4;j++){const top=base-j*.24;let z=8.65+j*.58,low=Infinity;for(const x of [3.4,6.6,10.9])low=Math.min(low,land(x,z)-.15);
    if(top>low+.1){box(7.1,(top+low)*.5,z,7.6,top-low,.62,'stone',1.10,true);foot(7.1,z,low,'entry-step')}}
  function leaf(x,y,z,index,wid,h,angle,groundFollow=false){
    for(let j=0;j<2;j++){
      const q=angle+j*1.36,dx=Math.cos(q)*wid*.5,dz=Math.sin(q)*wid*.5;
      const A=groundFollow?artGround(x-dx,z-dz)-.04:y,B=groundFollow?artGround(x+dx,z+dz)-.04:y;
      leaves.quad([x-dx,A,z-dz],[x+dx,B,z+dz],[x+dx,B+h,z+dz],[x-dx,A+h,z-dz],index,1);
    }plants.push({x,y,z,index});
  }
  // Stone troughs contain individually illustrated native grasses and flowering
  // sage from the resident original atlas. No procedural square vegetation.
  function sitePlanter(x,z,L){
    const y=base+.40;box(x,y-.19,z,L,.40,1.35,'stone',1.05,true);box(x,y+.05,z,L-.3,.14,1.06,'gravel',.62,true);
    for(let j=0;j<Math.ceil(L/0.62);j++){
      const [X,Y,Z]=world(x-L*.43+j*.62,y+.12,z+.14*Math.sin(j*3.03)),i=(j%3===0?2:4);
      leaf(X,Y,Z,i,1.1+.26*Math.sin(j*4),.9+.19*Math.cos(j*3),j*1.27);
    }
  }
  sitePlanter(-9.5,7.6,5.8);sitePlanter(-1.8,7.6,4.8);sitePlanter(10.5,7.6,3.8);
  // The fan walk is sampled against actual terrain every 1m and has a rough
  // stone border. Avoid hidden unsupported ribbons and terrain z-fighting.
  function groundPoint(q,d,h=.09){const p=roadside(q,-(t.wallOffset+d));return [p.x,artGround(p.x,p.z)+h,p.z]}
  function surface(q,Q,d0,d1,k,tint,y=.09){
    for(let j=0;j<3;j++){const f=j/3,F=(j+1)/3,a=d0[0]+(d0[1]-d0[0])*f,b=d0[0]+(d0[1]-d0[0])*F,c=d1[0]+(d1[1]-d1[0])*F,d=d1[0]+(d1[1]-d1[0])*f;
      w.quad(groundPoint(q,a,y),groundPoint(q,b,y),groundPoint(Q,c,y),groundPoint(Q,d,y),k,tint,[0,1,0]);
    }
  }
  // Cooler and clearer crushed-stone walk. Widen only away from the older
  // marquee's post envelope; preserve the surveyed bypass near the board.
  const walkHalf=q=>1.9+.70*clamp((Math.abs(q-2611)-24)/11,0,1);
  for(let q=2535;q<2635;q+=1){
    const Q=q+1,d=walkD(q),D=walkD(Q),h=walkHalf(q),H=walkHalf(Q);
    surface(q,Q,[d-h,d+h],[D-H,D+H],'gravel',[1.36,1.41,1.44],.14);
    for(const s of [-1,1]){
      const a=d+s*h,b=D+s*H;
      surface(q,Q,[a-.20,a+.20],[b-.20,b+.20],'stone',1.22,.23);
      w.quad(groundPoint(q,a+s*.20,-.055),groundPoint(Q,b+s*.20,-.055),groundPoint(Q,b+s*.20,.23),groundPoint(q,a+s*.20,.23),'stone',1.07);
    }
  }
  // Spaced low planting beds bordered with irregular split-stone. They
  // break up the formerly uninterrupted ochre ground beneath mature oaks.
  // Timing board at ~2611m stays vacant on road side, and path bends behind.
  for(const [q,dOff,L] of [[2545,-3.0,6.1],[2558,3.05,5.2],[2576,-3.15,7.4],[2589,3.15,4.6],[2600,3.2,4.7],[2628,3.1,4.8]]){
    const d=walkD(q)+dOff+Math.sign(dOff)*(walkHalf(q)-1.9),p=groundPoint(q,d,.02),rr=t.sampleAt(q),axis=[rr.tangent.x,0,rr.tangent.z],mag=length(axis),along=axis.map(v=>v/mag),out=cross([0,1,0],along);
    const P=(x,z,y=0)=>{const X=p[0]+x*along[0]+z*out[0],Z=p[2]+x*along[2]+z*out[2];return [X,artGround(X,Z)+y,Z]};
    for(let j=0;j<Math.ceil(L/.9);j++){
      const x=-L*.5+j*.9,X=Math.min(L*.5,x+.9);if(X<=x)continue;
      w.quad(P(x,-.94,.13),P(X,-.94,.13),P(X,.94,.13),P(x,.94,.13),'gravel',.66,[0,1,0]);
      for(const s of [-1,1]){w.quad(P(x,s*.95,-.06),P(X,s*.95,-.06),P(X,s*.95,.34),P(x,s*.95,.34),'stone',.97,out.map(v=>v*s));w.quad(P(x,s*.95,.34),P(X,s*.95,.34),P(X,s*.73,.34),P(x,s*.73,.34),'stone',1.1,[0,1,0])}
      const v=P(x+.39,.11*Math.sin(j*4),.14);leaf(v[0],v[1],v[2],j%4===0?2:4,1.14+.3*Math.sin(j*7),.78+.2*Math.cos(j*5),q+j*1.4);
    }
    for(const s of [-1,1])w.quad(P(s*L*.5,-.95,-.06),P(s*L*.5,.95,-.06),P(s*L*.5,.95,.34),P(s*L*.5,-.95,.34),'stone',.93,along.map(v=>v*s));
  }
  // Native raycast from the actual 2500/2535/2570/2590/2610 Chase frames
  // located the bare swath between stations 2532 and 2642, left of the
  // road at d=13–34m. Treat it as a coherent landscaped oak park, with
  // grouped silvery sage, dark chaparral, orange poppies and straw grasses.
  // The tree roots and board's structural zone are deliberately unobstructed.
  const groveGroups=[
    {s:2543,d:19,rs:13,rd:8,count:44},
    {s:2558,d:29,rs:12,rd:10,count:48},
    {s:2571,d:20,rs:13,rd:9,count:52},
    {s:2586,d:31,rs:14,rd:11,count:55},
    {s:2600,d:20,rs:12,rd:9,count:46},
    {s:2613,d:32,rs:13,rd:10,count:48},
    {s:2627,d:20,rs:11,rd:9,count:47},
    {s:2634,d:31,rs:8,rd:9,count:31}
  ];
  let seed=69125139,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const planted=[],oakRoots=t.vineyardOakExclusions??[];
  const nearestSample=(x,z)=>{let best=null,dd=Infinity;for(const r of t.samples){const X=x-r.pos.x,Z=z-r.pos.z,s=X*X+Z*Z;if(s<dd){best=r;dd=s}}return {s:best.s,d:Math.sqrt(dd)-t.wallOffset,left:(x-best.pos.x)*best.right.x+(z-best.pos.z)*best.right.z<0}};
  for(const group of groveGroups){
    let made=0;
    for(let attempt=0;attempt<group.count*12&&made<group.count;attempt++){
      const phi=rand()*TAU,rad=Math.sqrt(rand()),s=group.s+Math.cos(phi)*rad*group.rs,d=group.d+Math.sin(phi)*rad*group.rd;
      if(s<2534||s>2638||d<9||d>43||Math.abs(d-walkD(s))<walkHalf(s)+1.4)continue;
      // Do not crowd the timing-board/light-tree approach, low centerline
      // sightline or late coastal crest. Preserve clear footing at the oaks.
      if(s>2598&&s<2621&&d<19)continue;
      const p=groundPoint(s,d,-.035),near=nearestSample(p[0],p[2]);
      if(!near.left||near.s<2534||near.s>2639||near.d<8||p[2]<coastX(p[0])+7)continue;
      if(oakRoots.some(o=>Math.hypot(p[0]-o.x,p[2]-o.z)<4.9))continue;
      // Distinct clustered silhouette and height bands, not uniform rows.
      const edge=rad>.75,low=d<14||s>2630||edge,kind=rand(),i=kind<.34?6+Math.floor(rand()*2):kind<.56?1:kind<.72?2:kind<.84?0:kind<.93?3:5;
      const bush=i<3,width=bush?(low?1.75+rand()*.65:2.55+rand()*1.15):1.35+rand()*1.20,
        height=bush?(low?.75+rand()*.55:1.18+rand()*.95):.67+rand()*.78;
      if(planted.some(a=>Math.hypot(p[0]-a[0],p[2]-a[1])<(width+a[2])*.28))continue;
      planted.push([p[0],p[2],width]);leaf(p[0],p[1],p[2],i,width,height,rand()*TAU,true);made++;
    }
  }
  // Rough low wall sections retain a few plant islands under the large oaks
  // while letting their irregular flower/sage crowns project above the stone.
  // Breaks at both ends provide natural access from the walk.
  for(const [s0,s1,d0] of [[2546,2557,25],[2573,2587,30],[2621,2628,28]]){
    const edging=(q,offset,h)=>groundPoint(q,d0+1.12*Math.sin((q-s0)/(s1-s0)*Math.PI)+offset,h);
    for(let s=s0;s<s1;s+=.85){const Q=Math.min(s+.85,s1),y=.34+.09*Math.sin(s*2.1);
      w.quad(edging(s,-.18,-.1),edging(Q,-.18,-.1),edging(Q,-.18,y),edging(s,-.18,y),'stone',.97);
      w.quad(edging(s,-.18,y),edging(Q,-.18,y),edging(Q,.22,y),edging(s,.22,y),'stone',1.15,[0,1,0]);
      w.quad(edging(s,.22,-.1),edging(Q,.22,-.1),edging(Q,.22,y),edging(s,.22,y),'stone',.94);
    }
  }
  // One shared texture and one mesh per genuinely separate spatial family.
  function put(b,name,material){const g=b.geometry(),o=mesh(g,material);o.name=name;o.castShadow=false;o.receiveShadow=true;o.userData.finishVillageGeometry=true;return o}
  const lit=new T.Lit({map:atlas,vertexColors:true}),main=put(a,'Golden finish village - pavilion, ticket booth and courtyard',lit),
    path=put(w,'Golden finish village - landscaped fan walk and stone beds',lit);
  const foliage=botanicalMap&&plants.length?put(leaves,'Golden finish village - authored planter foliage',new T.Lit({map:botanicalMap,vertexColors:true,alphaTest:.38,side:T.double})):null;
  const data={station,side,offset,center:center.toArray(),yaw,footprint:bounds,clearance,
    path:{stationRange:[2535,2635],route:route.map(p=>p.toArray()),width:[3.8,5.2],material:'shared authored gravel+stone'},feet,plants,nativeGroveCount:planted.length,
    assets:[atlas.userData,botanicalMap?.userData],triangles:[main,path,foliage].filter(Boolean).reduce((s,o)=>s+o.geometry.attributes.position.count/3,0),drawBatches:foliage?3:2};
  main.userData.finishVillagePlacement=data;t.finishVillage=data;return data;
}

