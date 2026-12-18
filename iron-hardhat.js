// Ironworks visitor landmark: a shaped oversize hardhat supported by a
// steel training-yard display. Original geometries & painted materials.
// No race/route, advertising, cars, UI or other circuit dependencies.
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,f)=>a+(b-a)*f;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},len=a=>Math.hypot(...a);
const colors={concrete:0,brick:1,steel:2,corrugated:3,rubber:4,hazard:5,wood:6,paving:7};
export const ironHardhatSite=Object.freeze({center:[33,-159.65],bounds:{xmin:5,xmax:48,zmin:-169,zmax:-150.8},height:24.2});
function builder(T,atlas,transform=(...v)=>v){
  const p=[],n=[],uv=[],c=[];
  const origin=transform(0,0,0),direction=v=>norm(sub(transform(...v),origin));
  const tex=(k,u,v)=>{if(!atlas)return [u,v];let k0=colors[k],x=k0%4,y=Math.floor(k0/4);return [(512*x+10+492*u)/2048,1-(512*y+10+492*(1-v))/1024]};
  function quad(a,b,d,e,k,tint=1,hint=null,coords=[[0,0],[1,0],[1,1],[0,1]],smooth=null){
    const q=[a,b,d,e].map(x=>transform(...x)),cr=cross(sub(q[1],q[0]),sub(q[2],q[0]));if(len(cr)<1e-7)return;
    let nn=norm(cr),ids=[0,1,2,0,2,3];if(hint&&dot(nn,direction(hint))<0){nn=nn.map(v=>-v);ids=[0,2,1,0,3,2]}
    const rgb=typeof tint==='number'?[tint,tint,tint]:tint;
    for(let i of ids){p.push(...q[i]);n.push(...(smooth?direction(smooth[i]):nn));uv.push(...tex(k,...coords[i]));c.push(...rgb)}
  }
  function tile(a,b,d,e,k,tint=1,hint=null,repeat=3){
    const nx=Math.max(1,Math.ceil(Math.max(len(sub(a,b)),len(sub(e,d)))/repeat)),ny=Math.max(1,Math.ceil(Math.max(len(sub(a,e)),len(sub(b,d)))/repeat));
    const at=(u,v)=>a.map((x,i)=>mix(mix(x,b[i],u),mix(e[i],d[i],u),v));
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)quad(at(i/nx,j/ny),at((i+1)/nx,j/ny),at((i+1)/nx,(j+1)/ny),at(i/nx,(j+1)/ny),k,tint,hint);
  }
  function box(x,y,z,w,h,dep,k,tint=1,tiled=false){
    if(w<=0||h<=0||dep<=0)return;
    let a=[x-w/2,y-h/2,z-dep/2],b=[x+w/2,y-h/2,z-dep/2],d=[x+w/2,y+h/2,z-dep/2],e=[x-w/2,y+h/2,z-dep/2],f=[x-w/2,y-h/2,z+dep/2],g=[x+w/2,y-h/2,z+dep/2],h0=[x+w/2,y+h/2,z+dep/2],j=[x-w/2,y+h/2,z+dep/2],emit=tiled?tile:quad;
    emit(a,f,j,e,k,tint,[-1,0,0]);emit(g,b,d,h0,k,tint,[1,0,0]);emit(f,g,h0,j,k,tint,[0,0,1]);emit(b,a,e,d,k,tint,[0,0,-1]);emit(j,h0,d,e,k,tint,[0,1,0]);emit(a,b,g,f,k,tint,[0,-1,0]);
  }
  function beam(a,b,w,d,k,tint=1){
    const v=norm(sub(b,a)),u=norm(cross(v,Math.abs(v[1])>.92?[1,0,0]:[0,1,0])),q=cross(v,u),ring=p=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([i,j])=>p.map((v0,l)=>v0+i*u[l]+j*q[l]));
    const A=ring(a),B=ring(b);
    for(let i=0;i<4;i++){let j=(i+1)%4;quad(A[i],A[j],B[j],B[i],k,tint,sub(A[i].map((v,l)=>(v+A[j][l])/2),a))}
    quad(...A,k,tint,v.map(v=>-v));quad(...B,k,tint,v);
  }
  function cylinder(x,z,y0,y1,r0,r1,k,tint=1,N=24){
    const ring=(a,r,y)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)];
    for(let i=0;i<N;i++){
      const a=i/N*TAU,b=(i+1)/N*TAU,A=ring(a,r0,y0),B=ring(b,r0,y0),D=ring(b,r1,y1),E=ring(a,r1,y1),n0=norm([Math.sin(a),(r0-r1)/(y1-y0),Math.cos(a)]),n1=norm([Math.sin(b),(r0-r1)/(y1-y0),Math.cos(b)]);
      quad(A,B,D,E,k,tint,n0,[[i/N,0],[(i+1)/N,0],[(i+1)/N,1],[i/N,1]],[n0,n1,n1,n0]);
      quad([x,y1,z],E,D,[x+(E[0]-x)*.0001,y1,z],k,tint,[0,1,0]);
    }
  }
  function geometry(){const g=new T.Geometry();g.setAttribute('position',new T.Attribute(new Float32Array(p),3));g.setAttribute('normal',new T.Attribute(new Float32Array(n),3));g.setAttribute('uv',new T.Attribute(new Float32Array(uv),2));g.setAttribute('color',new T.Attribute(new Float32Array(c),3));g.computeBoundingBox();g.computeBoundingSphere();return g}
  return {quad,tile,beam,box,cylinder,geometry};
}
function paintAssets(api){
  let seed=339170,random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // Purpose-authored material cells: real brick/mortar, weathered paint,
  // corrugation, grime in concrete and hazard bands. Dense detail is kept
  // subordinate to the broad value separation at normal Chase distance.
  const materials=api.texture(2048,1024,(g,w,h)=>{
    const fill=(x,y,W,H,v)=>{g.fillStyle=v;g.fillRect(x,y,W,H)};
    function cell(i,painter){let X=(i%4)*512,Y=Math.floor(i/4)*512;g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,512,512);g.clip();painter();g.restore()}
    const grit=(n,lo=4,hi=18)=>{for(let k=0;k<n;k++){let x=random()*512,y=random()*512,r=.4+random()*1.9,a=(lo+random()*hi)/100;fill(x,y,r,r*(.35+random()),random()<.5?'rgba(29,18,16,'+a+')':'rgba(255,238,204,'+a+')')}};
    cell(0,()=>{fill(0,0,512,512,'#a49580');for(let i=0;i<85;i++){let x=random()*512,y=random()*512,r=6+random()*49,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%2?'rgba(66,63,58,.26)':'rgba(230,213,177,.25)');gr.addColorStop(1,'rgba(122,110,99,0)');fill(x-r,y-r,r*2,r*2,gr)}grit(10500);for(let j=0;j<13;j++){g.beginPath();let x=random()*512,y=random()*512;g.moveTo(x,y);for(let k=0;k<9;k++){x+=(random()-.4)*13;y+=random()*14;g.lineTo(x,y)}g.strokeStyle='#514d4764';g.lineWidth=.8+random();g.stroke()}});
    cell(1,()=>{fill(0,0,512,512,'#b8987e');const bw=95,bh=41;for(let y=0;y<512;y+=bh)for(let x=-95;x<512;x+=bw){let X=x+(Math.floor(y/bh)%2)*bw*.5,v=150+Math.floor(random()*35);fill(X+2,y+3,bw-4,bh-5,'rgb('+v+','+Math.floor(v*.53)+','+Math.floor(v*.34)+')');fill(X+3,y+3,bw-6,3,'#e6aa7c85');fill(X+2,y+bh-5,bw-4,3,'#453027aa');for(let k=0;k<105;k++)fill(X+6+random()*(bw-12),y+7+random()*(bh-12),1.5+random()*3,.8+random()*2,random()<.5?'#41282344':'#eac5a044')}});
    cell(2,()=>{let gr=g.createLinearGradient(0,0,512,512);gr.addColorStop(0,'#4c5b62');gr.addColorStop(.46,'#303a43');gr.addColorStop(1,'#647075');fill(0,0,512,512,gr);for(let i=0;i<100;i++){let x=random()*512,y=random()*512,r=3+random()*27,G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'#ad502c7d');G.addColorStop(.55,'#6b35244a');G.addColorStop(1,'#55220d00');fill(x-r,y-r,2*r,2*r,G)}grit(9600);for(let j=0;j<130;j++)fill(random()*512,random()*512,2+random()*22,.5+random(),'#e6d7c84f')});
    cell(3,()=>{fill(0,0,512,512,'#857776');for(let x=0;x<512;x+=32){let G=g.createLinearGradient(x,0,x+32,0);G.addColorStop(0,'#474954');G.addColorStop(.14,'#716c69');G.addColorStop(.31,'#c2b1a0');G.addColorStop(.40,'#a08d80');G.addColorStop(.61,'#6c6565');G.addColorStop(1,'#514b4d');fill(x,0,32,512,G);for(let y=14;y<512;y+=119){fill(x+8,y,5,5,'#4d4542');fill(x+9,y,3,1,'#d8ba90')}}grit(8800);for(let j=0;j<44;j++)fill(random()*512,random()*512,1,5+random()*52,'#60382c70')});
    cell(4,()=>{fill(0,0,512,512,'#29282a');for(let y=0;y<512;y+=15)fill(0,y,512,2,'#575052');grit(4500,2,9)});
    cell(5,()=>{fill(0,0,512,512,'#eeb337');g.save();g.translate(256,256);g.rotate(-Math.PI/4);for(let x=-768;x<768;x+=160)fill(x,-768,76,1536,'#333331');g.restore();grit(5200);for(let i=0;i<55;i++)fill(random()*512,random()*512,2+random()*17,1+random()*3,'#8e775c80')});
    cell(6,()=>{fill(0,0,512,512,'#836044');for(let y=0;y<512;y+=73){let G=g.createLinearGradient(0,y,0,y+73);G.addColorStop(0,'#30251c');G.addColorStop(.09,'#b48860');G.addColorStop(.46,'#89613d');G.addColorStop(.93,'#694b34');G.addColorStop(1,'#47311c');fill(0,y,512,73,G)}for(let i=0;i<1900;i++)fill(random()*512,random()*512,3+random()*86,.5+random(),'#36251743');grit(1600)});
    cell(7,()=>{fill(0,0,512,512,'#777169');for(let j=0;j<540;j++){let x=random()*512,y=random()*512,r=2+random()*22,G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,iColor(j));G.addColorStop(1,'#67544200');fill(x-r,y-r,r*2,r*2,G)}grit(14000,5,24)});
    function iColor(i){return i%3?'#302c2948':'#beaf983d'}
  });
  materials.name='Ironworks authored workshop materials (eight cells)';
  const shell=api.texture(1024,512,(g,w,h)=>{
    let G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#ffe065');G.addColorStop(.30,'#ffd24a');G.addColorStop(.8,'#edab1e');G.addColorStop(1,'#d08a11');g.fillStyle=G;g.fillRect(0,0,w,h);
    // Subtle moulded plastic scuffs and paint grime, most evident below the
    // lower crown and lip; no labels or large random stains on the crown.
    for(let i=0;i<950;i++){let x=random()*w,y=random()*h,r=1+random()*4;g.fillStyle=random()<.5?'#fff8c723':'#8b581b1c';g.fillRect(x,y,r,r*.47)}
    for(let i=0;i<90;i++){let x=random()*w,y=h*(.48+.52*random());g.strokeStyle=i%3?'#8b591e32':'#fff9c959';g.lineWidth=.5+random();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y+4,x+7+30*random(),y+5+random()*8);g.stroke()}
    // Broad but restrained edge sheen and a manufactured rim value band.
    G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#fff4bb30');G.addColorStop(.2,'#fff5b800');G.addColorStop(.64,'#fff4b500');G.addColorStop(.90,'#ad620e10');G.addColorStop(1,'#70400c32');g.fillStyle=G;g.fillRect(0,0,w,h);
  });shell.name='Ironworks hardhat moulded yellow shell & abrasion';
  const plaque=api.texture(1024,256,(g,w,h)=>{
    g.fillStyle='#323c3d';g.fillRect(0,0,w,h);g.strokeStyle='#a89a7e';g.lineWidth=13;g.strokeRect(9,9,w-18,h-18);g.fillStyle='#dab14c';
    for(let x=15;x<w-20;x+=64){g.beginPath();g.moveTo(x,16);g.lineTo(x+34,16);g.lineTo(x+51,38);g.lineTo(x+17,38);g.fill()}
    g.fillStyle='#f4e5c3';g.textAlign='center';g.font='bold 105px Arial Black, sans-serif';g.fillText('THE HARD HAT',w/2,145,w-54);
    g.font='bold 31px Arial, sans-serif';g.fillStyle='#e0b64b';g.fillText('IRONWORKS  •  SAFETY YARD',w/2,220,w-70);
    for(let x of [22,w-22])for(let y of [23,h-23]){g.fillStyle='#77736c';g.beginPath();g.arc(x,y,5.5,0,TAU);g.fill()}
  });plaque.name='Ironworks landmark identity plate (not advertising)';
  return {materials,shell,plaque};
}
export function buildIronHardhat(T,t,api){
  const {xmin,xmax,zmin,zmax}=ironHardhatSite.bounds;
  let nearest=Infinity,step=0;for(let i=0;i<t.samples.length;i++){const p=t.samples[i].pos,q=t.samples[(i+1)%t.samples.length].pos;nearest=Math.min(nearest,Math.hypot(Math.max(0,xmin-p.x,p.x-xmax),Math.max(0,zmin-p.z,p.z-zmax)));step=Math.max(step,Math.hypot(p.x-q.x,p.z-q.z))}
  const clearance=nearest-t.wallOffset-step/2;if(clearance<3){console.error('Iron hardhat site failed full rectangle clearance:',clearance);return null}
  // The first gameplay proof showed pit canopies swallowing the rim and
  // foundations. Turn the helmet bill towards the track, and lift its
  // entire geometry above the surveyed canopies on a working tower.
  const lift=10,Hworld=(x,y,z)=>[33+z,y+lift,-159.65-x];
  const {materials,shell,plaque}=paintAssets(api),yard=builder(T,true),hat=builder(T,false,Hworld),label=builder(T,false);
  const {box,tile,quad,beam,cylinder}=yard,brick=[1.20,1.06,.96],metal=[1.04,1.10,1.14],cream=[1.22,1.19,1.12],hazard=[1.24,1.19,1.05],dark=[.66,.72,.72],pale=[1.21,1.19,1.16];
  // Base abuts the original north parking area, with actual embedded
  // concrete foundation and discernible walkway / industrial display pad.
  box(26.5,-.03,-160,43,.33,18,'paving',1.04,true);
  for(const z of [-168.72,-151.28])box(26.5,.16,z,43,.25,.54,'concrete',1.07,true);
  for(const x of [5.28,47.72])box(x,.16,-160,.54,.25,17,'concrete',1.07,true);
  // Stained masonry plinth chamfered at the corners, true steel cradles.
  const baseY=.20,bx0=23.3,bx1=46.3,bz0=-166.0,bz1=-152.2;
  const ring=[[bx0+1.3,bz0],[bx1-1.3,bz0],[bx1,bz0+1.3],[bx1,bz1-1.3],[bx1-1.3,bz1],[bx0+1.3,bz1],[bx0,bz1-1.3],[bx0,bz0+1.3]];
  for(let i=0;i<8;i++){let [x,z]=ring[i],[X,Z]=ring[(i+1)%8];tile([x,-.22,z],[X,-.22,Z],[X,1.52,Z],[x,1.52,z],'brick',brick,null,3.1);tile([x,1.51,z],[X,1.51,Z],[X,1.79,Z],[x,1.79,z],'concrete',cream)}
  // Top masonry slabs with worn seams, supporting four real heavy
  // I-section posts, diagonal lattice trusses and open access platform.
  // The architecture reaches above the baseline pit roof silhouette.
  tile([bx0+1.2,1.79,bz1-1.2],[bx1-1.2,1.79,bz1-1.2],[bx1-1.2,1.79,bz0+1.2],[bx0+1.2,1.79,bz0+1.2],'concrete',cream,[0,1,0]);
  const postsX=[26.4,40.8],postsZ=[-164.0,-155.3],floor=9.5,deck=11.18;
  for(const x of postsX)for(const z of postsZ){
    box(x,1.91,z,2.05,.25,1.88,'steel',metal,true);
    // I-section webs and two longitudinal flanges; visibly separated
    // surfaces catch light rather than a featureless rectangular post.
    box(x,6.45,z,.42,9.13,.93,'steel',metal,true);
    for(const q of [-1,1])box(x+q*.49,6.45,z,.25,9.13,1.26,'steel',metal,true);
    for(const q of [-1,1])for(const k of [-1,1])cylinder(x+q*.74,z+k*.68,1.98,2.12,.14,.14,'hazard',cream,9);
    box(x,10.82,z,1.7,.43,1.57,'steel',metal);
    for(const z0 of [-.52,.52])box(x,9.34,z+z0,1.25,.28,.18,'hazard',hazard);
  }
  for(const z of postsZ){
    // Long front and rear lattice, exposed double cross bracing.
    for(const y of [3.3,6.7,10.65])box(33.6,y,z,15.2,.48,.59,'steel',metal,true);
    for(const [A,B] of [[2.18,6.65],[6.67,10.71]]){
      beam([postsX[0],A,z],[postsX[1],B,z],.37,.43,'steel',metal);
      beam([postsX[1],A,z],[postsX[0],B,z],.31,.39,'steel',[1.21,.98,.79]);
    }
    // Upper hazard-marked guard beam gives the whole structure an obvious
    // safety-demo identity at actual gameplay distance.
    box(33.6,10.42,z+(z===postsZ[1]?.41:-.41),14.9,.53,.18,'hazard',hazard,true);
  }
  for(const x of postsX){
    for(const y of [3.3,6.7,10.65])box(x,y,-159.65,.60,.49,9.45,'steel',metal,true);
    for(const [A,B] of [[2.18,6.65],[6.67,10.71]]){
      beam([x,A,postsZ[0]],[x,B,postsZ[1]],.36,.42,'steel',metal);
      beam([x,A,postsZ[1]],[x,B,postsZ[0]],.29,.37,'steel',[1.19,.99,.84]);
    }
  }
  // Elevated maintenance platform and two steel saddle cradles, aligned
  // beneath the turned hardhat, with actual space under the projecting visor.
  box(33.6,10.91,-159.65,17.0,.39,10.45,'corrugated',1.08,true);
  for(const x of [27.7,39.6]){
    box(x,11.28,-159.65,2.75,.42,7.9,'steel',metal,true);
    for(const z of [-162.6,-156.7])beam([x-.82,10.98,z],[x+.76,11.51,z],.34,.35,'steel',cream);
  }
  // The actual underside suspension ring at x=33±9.154 is y=12.36.
  // Sloped saddle struts meet those points; no hovering helmet silhouette.
  for(const d of [-1,1]){
    const x=33+d*9.154;
    for(const z of [-160.22,-159.08])beam([33+d*6.3,11.16,z],[x,12.37,z],.42,.55,'steel',metal);
    box(x,12.32,-159.65,1.28,.18,1.78,'rubber',.92);
    box(x,12.17,-159.65,1.35,.19,1.90,'steel',cream);
  }
  // Ladder with actual open rung spacing and side rail. Accessible viewing
  // catwalk and clipped safety rails, not a detached floating stand.
  for(const z of [-164.18,-162.92])box(24.92,6.25,z,.15,8.6,.15,'steel',cream);
  for(let y=2.22;y<10.5;y+=.45)beam([24.92,y,-164.18],[24.92,y,-162.92],.13,.14,'steel',cream);
  for(const x of [25.5,29.5,33.5,37.5,41.2]){
    box(x,10.02,-153.9,.13,1.36,.16,'steel',metal);
    box(x,10.02,-165.4,.13,1.36,.16,'steel',metal);
  }
  for(const z of [-153.9,-165.4])for(const y of [9.65,10.52])beam([25.5,y,z],[41.2,y,z],.14,.14,'steel',cream);
  // Large elevated *venue identity* panel on the truss fascia, still
  // visible when the pits hide the lower brick plinth and yard.
  box(33.6,8.77,-154.85,15.9,2.75,.32,'steel',metal);
  label.quad([25.85,7.51,-154.67],[41.35,7.51,-154.67],[41.35,10.02,-154.67],[25.85,10.02,-154.67],null,1,[0,0,1]);
  for(const x of [25.48,41.72])box(x,8.77,-154.66,.38,2.75,.11,'hazard',hazard);
  // Face label identity integrated with the plinth, not floating artwork.
  box(35,.90,bz1+.025,12.8,1.53,.17,'steel',metal);
  label.quad([28.7,.23,bz1+.118],[41.3,.23,bz1+.118],[41.3,1.56,bz1+.118],[28.7,1.56,bz1+.118],null,1,[0,0,1]);
  for(const x of [25.1,44.8])box(x,.87,bz1+.02,2.2,1.40,.13,'hazard',hazard);

  // Hardhat shape: 22.7 x 15.1m rolled visor, 10.6m ellipsoidal crown,
  // true raised longitudinal reinforcement mouldings, rear rim/suspension
  // and side accessory slots. The whole item is engineered as geometry,
  // not a sphere, decal or plain dome.
  const rx=7.7,rz=9.95,y0=3.00,H=10.2,N=96,R=36;
  const crownPoint=(a,v)=>{const lat=v*Math.PI/2,f=Math.cos(lat),s=Math.sin(lat),r=f**.90;return [rx*r*Math.sin(a),y0+H*s,rz*r*Math.cos(a)]};
  const cn=(a,v)=>norm([Math.cos(v*Math.PI/2)*Math.sin(a)/rx,Math.sin(v*Math.PI/2)/H,Math.cos(v*Math.PI/2)*Math.cos(a)/rz]);
  for(let j=0;j<R;j++)for(let i=0;i<N;i++){
    const u=i/N,U=(i+1)/N,v=j/R,V=(j+1)/R,a=u*TAU,b=U*TAU;
    const A=crownPoint(a,v),B=crownPoint(b,v),D=crownPoint(b,V),E=crownPoint(a,V);
    const normals=[cn(a,v),cn(b,v),cn(b,V),cn(a,V)];
    const sheen=1.04+.22*Math.pow(Math.max(0,Math.cos((a+b)*.5-.48)),7)*Math.sin((v+V)*Math.PI*.5)+.12*Math.sin((v+V)*Math.PI*.25);
    hat.quad(A,B,D,E,null,[sheen,sheen*.995,sheen*.96],normals[0],[[u,v],[U,v],[U,V],[u,V]],normals);
  }
  // Real extended front bill: width/depth follow a moulded profile, with
  // flared side tabs and rounded outward lip rather than a flat yellow disc.
  function rim(a,level){
    const front=Math.max(0,Math.cos(a)),side=Math.abs(Math.sin(a));
    // Correct hardhat proportions: a longer front-back crown and a genuinely
    // projecting peak, with a flattened lowered front bill and short rear lip.
    const oX=8.40+.24*Math.exp(-(((side-.86)*4)**2)),oZ=(10.48+front*2.86)*Math.cos(a),oY=2.54-.49*front+.13*side;
    const i=[rx*Math.sin(a),y0+.03,rz*Math.cos(a)],o=[oX*Math.sin(a),oY,oZ];
    return level===0?i:level===1?o.map((v,j)=>mix(i[j],v,.88)):level===2?o:level===3?[o[0]+.06*Math.sin(a),o[1]-.25,o[2]+.06*Math.cos(a)]:level===4?[o[0]*.977,o[1]-.43,o[2]*.975]:[i[0]*.91,y0-.59,i[2]*.91];
  }
  for(let i=0;i<N;i++){
    const a=i/N*TAU,b=(i+1)/N*TAU;
    for(let r=0;r<5;r++){
      const A=rim(a,r),B=rim(b,r),D=rim(b,r+1),E=rim(a,r+1),shade=[1.20,1.23,1.12,.91,.68][r];
      hat.quad(A,B,D,E,null,[shade,shade*.99,shade*.96],r<2?[0,1,0]:r<4?[Math.sin((a+b)/2),0,Math.cos((a+b)/2)]:[0,-1,0],[[i/N,.17-r*.025],[(i+1)/N,.17-r*.025],[(i+1)/N,.12-r*.018],[i/N,.12-r*.018]]);
    }
  }
  // Longitudinal main ridge and side reinforcing ridges are raised volumes.
  // Each follows the actual convex crown with tapered ends and a shaped lip.
  function rib(xc,w0,h0){
    const A=Math.sqrt(1-(xc/rx)**2),zmax=rz*A*.969;
    const row=(v,i)=>{const z=zmax*Math.cos(v*Math.PI),f=.34+.66*Math.sin(Math.PI*v)**.5,offset=[-1,-.67,.67,1][i]*w0*f/2,x=xc+offset;
      const U=clamp((x/rx)**2+(z/rz)**2,0,.999),y=y0+H*Math.sqrt(1-Math.pow(U,1/.90)),rise=[.035,h0*Math.sin(Math.PI*v)**.35,h0*Math.sin(Math.PI*v)**.35,.035][i];
      return [x,y+rise,z]};
    for(let k=0;k<42;k++)for(let j=0;j<3;j++){
      const v=k/42,V=(k+1)/42,A=row(v,j),B=row(v,j+1),D=row(V,j+1),E=row(V,j);hat.quad(A,B,D,E,null,[.88,1.25,1.05][j],[0,1,0],[[.45,v],[.55,v],[.55,V],[.45,V]]);
    }
  }
  rib(0,1.80,.83);rib(-3.35,.98,.49);rib(3.35,.98,.49);
  // Genuine dark inner sweatband and ear-slot rails sit under the rim.
  for(let i=0;i<N;i++){
    const a=i/N*TAU,b=(i+1)/N*TAU,p=(ang,r,y)=>Hworld(rx*r*Math.sin(ang),y,rz*r*Math.cos(ang));
    quad(p(a,.92,2.36),p(b,.92,2.36),p(b,.92,2.71),p(a,.92,2.71),'rubber',.86,[Math.cos((a+b)/2),0,-Math.sin((a+b)/2)]);
  }
  for(let side of [-1,1]){
    const [x,y,z]=Hworld(side*7.78,2.99,-.6);
    box(x,y,z,3.6,1.06,.50,'hazard',1.06);
    box(x,y+.03,z-side*.27,2.08,.50,.11,'rubber',.64);
    box(x,y-.27,z-side*.27,2.49,.18,.13,'steel',metal);
    for(const dx of [-1.35,1.35])box(x+dx,y+.05,z-side*.35,.28,.31,.13,'steel',cream);
  }
  // Workshop has an open roofed frontage, textured brick return wall,
  // steel gabled trusses, reinforcing plates, workbench and safety rail.
  // Actual geometry sits west of the hero and connects to the yard.
  const sx=13.6,sz=-159.6,w=15.4,d=10.8,xL=sx-w/2,xR=sx+w/2,zL=sz-d/2,zR=sz+d/2,roofY=5.85,peak=8.06;
  box(sx,.31,sz,w,.38,d,'concrete',1.05,true);
  box(sx,2.62,zL+.24,w,4.6,.48,'brick',brick,true);
  box(xL+.24,2.52,sz,.48,4.40,d,'brick',brick,true);
  for(const x of [xL+.44,sx,xR-.4])for(const z of [zL+.44,zR-.44]){
    box(x,3.15,z,.38,5.42,.42,'steel',metal);
    box(x,.62,z,.72,.29,.72,'concrete',cream);
    box(x,5.62,z,.8,.33,.46,'steel',metal);
    for(const q of [-1,1])beam([x,roofY-.29,z],[x+q*1.2,roofY-1.13,z],.14,.19,'steel',metal);
  }
  for(const z of [zL+.42,zR-.42])box(sx,roofY-.38,z,w,.42,.46,'steel',metal,true);
  tile([xL-.35,roofY,zR+.42],[xR+.36,roofY,zR+.42],[xR+.36,peak,sz],[xL-.35,peak,sz],'corrugated',1.17,[0,1,1],2.6);
  tile([xR+.36,roofY,zL-.42],[xL-.35,roofY,zL-.42],[xL-.35,peak,sz],[xR+.36,peak,sz],'corrugated',.98,[0,1,-1],2.6);
  for(const x of [xL-.29,sx,xR+.29]){
    beam([x,roofY-.14,zL-.37],[x,peak,sz],.32,.39,'steel',metal);beam([x,peak,sz],[x,roofY-.14,zR+.37],.32,.39,'steel',metal);
    beam([x,roofY-.27,zL],[x,roofY-.27,zR],.26,.28,'steel',metal);
    beam([x,roofY-.27,sz],[x,peak,sz],.17,.23,'steel',metal);
    for(const q of [-1,1])beam([x,peak-.62,sz],[x,roofY-.26,sz+q*3.0],.16,.17,'steel',metal);
  }
  beam([xL-.42,peak+.01,sz],[xR+.42,peak+.01,sz],.36,.31,'steel',cream);
  // Working demonstration gantry: real I-section beam on posts, diagonal
  // supports, lifting trolley, chain and hanging hook; safety education.
  for(const x of [9.1,18.15]){
    box(x,3.0,sz+.22,.32,5.02,.38,'hazard',hazard);
    box(x,.50,sz+.22,1.03,.18,1.03,'steel',metal);
    beam([x,.58,sz+.22],[x+Math.sign(sx-x)*1.34,1.84,sz+.22],.18,.21,'steel',metal);
  }
  box(sx,5.58,sz+.22,10.1,.28,.74,'steel',[1.25,1.10,.96]);
  box(sx,5.16,sz+.22,10.1,.30,.74,'steel',[1.25,1.10,.96]);
  box(sx,5.36,sz+.22,9.9,.43,.23,'steel',[1.23,1.07,.95]);
  box(14.5,5.10,sz+.22,1.11,.48,.89,'hazard',hazard);
  cylinder(14.5,sz+.22,3.18,4.92,.09,.09,'steel',metal,9);
  let pts=[[14.50,3.21,sz+.22],[14.50,2.78,sz+.22],[14.79,2.57,sz+.22],[15.06,2.77,sz+.22],[15.11,3.04,sz+.22]];
  for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],.19,.20,'steel',cream);
  // Workbench and cylinders, toolbox, timber crate and fire-hose station.
  for(const dx of [-3,3])for(const dz of [-.5,.5])box(sx+dx,.99,zL+1.45+dz,.23,1.25,.22,'steel',metal);
  box(sx,1.69,zL+1.45,6.7,.25,1.5,'wood',1.15,true);
  box(sx-1.4,1.98,zL+1.45,1.7,.43,1.05,'steel',1.10);
  box(sx-1.4,2.07,zL+1.98,1.5,.12,.13,'hazard',1.07);
  for(let i=0;i<3;i++){let x=xR-1.8-i*.70;cylinder(x,zL+1.06,.52,2.32,.25,.25,'steel',[1.12,.86,.76],16);cylinder(x,zL+1.06,2.30,2.67,.16,.15,'steel',cream,12);cylinder(x,zL+1.06,2.61,2.78,.09,.09,'steel',metal,10)}
  for(const x of [8.8,10.7]){box(x,.97,zR-1.15,1.5,1.01,1.43,'wood',1.15);for(const q of [-1,1]){box(x,.98,zR-1.15+q*.73,1.5,.15,.12,'steel',metal);box(x+q*.76,.98,zR-1.15,.12,.15,1.43,'steel',metal)}}
  // Access paths and distinct hazard boundary marking, clear of the older
  // car row and track. Real low steel railing with open gates.
  tile([21.25,.15,-166.6],[22.62,.15,-166.6],[22.62,.15,-151.6],[21.25,.15,-151.6],'hazard',hazard,[0,1,0],2.1);
  for(const z of [-168.1,-151.8])for(const x of [6.1,10.9,15.7,20.5,23.8,47.1]){
    box(x,.76,z,.17,1.12,.19,'steel',metal);box(x,.26,z,.42,.18,.42,'concrete',1.03);
  }
  for(const z of [-168.1,-151.8])for(const [a,b] of [[6.1,10.9],[10.9,15.7],[15.7,20.5]]){
    beam([a,.87,z],[b,.87,z],.15,.13,'steel',cream);beam([a,.43,z],[b,.43,z],.11,.11,'steel',metal);
  }
  // Actual hero materials share maps across batches and retain static
  // shadow casters only for the two useful solid geometry batches.
  const place=(b,name,mat,cast)=>{const o=api.mesh(b.geometry(),mat,cast);o.name=name;o.userData.ironHardhatGeometry=true;o.castShadow=cast;o.receiveShadow=true;return o};
  const structures=place(yard,'Ironworks hardhat sculpture - brick cradle and working safety yard',new T.Lit({map:materials,vertexColors:true}),true);
  const hero=place(hat,'Ironworks giant moulded hardhat with rolled bill and raised crown ribs',new T.Lit({map:shell,vertexColors:true}),true);
  const panel=place(label,'Ironworks hardhat landmark identity plaque',new T.Lit({map:plaque,vertexColors:true}),false);
  const data={site:ironHardhatSite,clearance,triangles:[structures,hero,panel].reduce((s,o)=>s+o.geometry.attributes.position.count/3,0),
    batches:3,groundPlane:-.18,foundationBottom:-.22,materialTextures:[{name:materials.name,width:2048,height:1024},{name:shell.name,width:1024,height:512},{name:plaque.name,width:1024,height:256}],
    shape:{crownRadii:[rx,rz],crownHeight:H,rolledVisor:[17.28,23.94],lift,worldYawDegrees:90,longitudinalReinforcements:3,curvedCrownSegments:N,verticalRings:R}};
  structures.userData.ironHardhatPlacement=data;t.ironHardhat=data;return data;
}

