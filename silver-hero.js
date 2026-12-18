// Silver State's gateway: original authored geology, neon and cast-metal
// roadside cowboy. All dimensions in metres; the driving spline is untouched.
export function buildSilverHero({T,t,mesh,canvas,vec,at,stage,beam,block}) {
  const {Geometry,Attribute,Lit,Basic,Color,Plane}=T, TAU=Math.PI*2;
  let state=65789;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const stone=canvas(1024,1024,(g,w,h)=>{
    g.fillStyle='#be7657';g.fillRect(0,0,w,h);
    const colors=['#a66047','#d28a64','#c77b56','#da9b70','#96523f','#b46a4e','#e3a87b','#b77459','#8c5144','#d58e60','#e0a278','#b3775d'];
    const relief=x=>Math.sin(x*.009)*7+Math.sin(x*.036+.4)*3+Math.cos(x*.071)*2;
    let y=-100;
    for(let k=0;y<h+100;k++){
      const thick=12+rand()*87,edge=Array.from({length:65},(_,i)=>y+relief(i*16)+(rand()-.5)*6);
      g.beginPath();g.moveTo(0,y-35);
      for(let i=0;i<65;i++)g.lineTo(i*16,edge[i]);
      g.lineTo(w,y+thick+20);g.lineTo(0,y+thick+20);g.closePath();
      g.fillStyle=colors[k%colors.length];g.fill();
      g.beginPath();for(let i=0;i<65;i++)i?g.lineTo(i*16,edge[i]):g.moveTo(0,edge[i]);
      g.strokeStyle='#622d2b85';g.lineWidth=2+rand()*4;g.stroke();
      g.beginPath();for(let i=0;i<65;i++)i?g.lineTo(i*16,edge[i]+4.5):g.moveTo(0,edge[i]+4.5);
      g.strokeStyle='#edb6898a';g.lineWidth=2;g.stroke();
      for(let j=0;j<12;j++){
        const x=rand()*w,yy=y+8+rand()*thick;
        g.beginPath();g.moveTo(x,yy);g.bezierCurveTo(x+25,yy+2,x+38,yy-1,x+45+rand()*65,yy+1+rand()*4);
        g.strokeStyle=j%2?'#81423155':'#f4c49466';g.lineWidth=.8+rand()*2;g.stroke();
      }
      y+=thick;
    }
    for(let i=0;i<3100;i++){
      const x=rand()*w,y=rand()*h;
      g.fillStyle=i%2?'#f5c09322':'#63363527';g.fillRect(x,y,1+rand()*16,1+rand()*2);
    }
    // Local warm mineral stains and light weathered patches interrupt the
    // uniform beds. The large relief is modeled below, not painted flat.
    for(let i=0;i<64;i++){
      const x=rand()*w,y=rand()*h,r=18+rand()*109;
      const a=g.createRadialGradient(x,y,0,x,y,r);
      a.addColorStop(0,i%3?'#e4ae7e32':'#6338304d');a.addColorStop(1,'#7c473c00');
      g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<54;i++){
      const x=rand()*w,y=rand()*h,k=8+rand()*45;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+5,y+k*.4);g.lineTo(x-3,y+k*.65);g.lineTo(x-5,y+k);
      g.strokeStyle='#6239318e';g.lineWidth=.9+rand()*2.2;g.stroke();
    }
  });
  stone.wrapS=stone.wrapT=T.repeat;
  const archMat=new Lit({map:stone,vertexColors:true,side:T.double});
  const inner=[[-26,-8],[-25,1],[-24,7],[-22,12],[-18,16.5],[-12,19],[-6,20.8],[0,21.3],[6,20.7],[12,18.9],[18,16.1],[22,12],[24,7],[25,1],[26,-8]];
  const outer=[[-49,-8],[-47,1],[-44,10],[-39,24],[-34,32],[-23,35],[-10,32],[0,33.5],[10,37],[21,31],[33,28],[39,18],[43,10],[48,1],[51,-8]];
  function local(s,x,y){
    const r=t.sampleAt(s),right=vec(r.right.x,0,r.right.z).normalize(),p=r.pos.clone().addScaledVector(right,x);
    p.y=y<-5?3.95:r.pos.y+y;
    return p;
  }
  const archXYZ=[],archUV=[],archColor=[],archIndex=[],rows=25,M=inner.length;
  const tubeS=[84,92,100,108,116,124,131];
  function coord(s,j,outside){
    const profile=outside?outer:inner,[xx,yy]=profile[j],edge=Math.abs(j-7)/7;
    const angle=j*.77;
    const flare=outside?Math.pow(Math.abs((s-107)/25),2)*(1.5+edge*2.8):0;
    const warp=outside?Math.sin(s*.23+angle)*2.7+Math.cos(s*.47-angle)*1.25:Math.sin(s*.31+angle)*.36;
    let x=xx+(outside?Math.sign(xx)*flare:0)+warp;
    let y=yy+(outside?Math.sin(angle*1.7+s*.21)*2.4+Math.sin(s*.52+angle)*1.35:Math.sin(angle+s*.35)*.36);
    // The toe of the arch, including the front and rear caps, reaches the
    // actual desert floor rather than beginning above the banked verge.
    if(j===0||j===M-1)y=-9;
    return local(s,x,y);
  }
  for(let side=0;side<2;side++)for(let i=0;i<rows;i++){
    const s=82+i*50/(rows-1),outside=side===1;
    const proximity=Math.max(...tubeS.map(q=>Math.exp(-(((q-s)/2.5)**2))));
    const nearest=tubeS.reduce((a,b)=>Math.abs(a-s)<Math.abs(b-s)?a:b);
    const pink=tubeS.indexOf(nearest)%2===0;
    for(let j=0;j<M;j++){
      const p=coord(s,j,outside);archXYZ.push(p.x,p.y,p.z);
      archUV.push((p.x+p.z*.54)*.039,p.y*.043);
      const tone=outside?.76+.16*Math.sin(j*.7+i*.21)+.1*rand():.48+.18*Math.abs(j-7)/7+.045*rand();
      archColor.push(tone+(outside?.14:proximity*(pink?.42:.05)),tone+(outside?.035:proximity*(pink?.04:.36)),tone+(outside?0:proximity*(pink?.34:.48)));
      if(i&&j){
        const n=side*rows*M+i*M+j;archIndex.push(n-M-1,n-M,n,n-M-1,n,n-1);
      }
    }
  }
  // Eroded portal faces are sculpted in six radial rings. Deep fissures,
  // protruding ribs and asymmetric buttresses break up the planar facade.
  // Keep the opening exactly tied to the original inner contour.
  for(const i of [0,rows-1]){
    const s=82+i*50/(rows-1),front=i===0?-1:1,R=8,offset=archXYZ.length/3;
    const lobes=[.68,.34,.88,.55,1,.41,.67,.88,.3,.96,.52,1,.37,.78,.66];
    for(let k=0;k<=R;k++){
      const u=k/R,wave=Math.sin(u*Math.PI);
      for(let j=0;j<M;j++){
        const a=coord(s,j,false),b=coord(s,j,true),p=a.clone().lerp(b,u),r=t.sampleAt(s);
        const depth=wave*(1.8+7.7*lobes[j]+1.9*Math.sin(j*1.5+k*.81));
        p.addScaledVector(r.tangent,front*depth);
        if(j!==0&&j!==M-1)p.y+=wave*(1.45*Math.sin(j*.93+k*1.48)+1.2*Math.cos(j*1.36));
        archXYZ.push(p.x,p.y,p.z);archUV.push((p.x+p.z*.54)*.03,(p.y+.47*Math.sin(j*.66+k*.56)+.35*Math.sin(p.z*.12))*.043);
        const n=.73+.17*lobes[j]+.09*Math.sin(k*1.2-j*.75)-.13*Math.cos(j*2.56)*wave;
        archColor.push(n+.085,n-.015,n-.045);
        if(k&&j){const q=offset+k*M+j;archIndex.push(q-M-1,q-M,q,q-M-1,q,q-1);}
      }
    }
  }
  for(const j of [0,M-1])for(let i=1;i<rows;i++){
    const a=i*M+j,b=rows*M+a;
    archIndex.push(a-M,a,b,a-M,b,b-M);
  }
  const archGeo=new Geometry();archGeo.setAttribute('position',new Attribute(archXYZ,3));archGeo.setAttribute('uv',new Attribute(archUV,2));archGeo.setAttribute('color',new Attribute(archColor,3));archGeo.setIndex(archIndex);archGeo.computeVertexNormals();
  const arch=mesh(archGeo,archMat);arch.name='Silver sandstone hero arch';arch.userData.silverArchSolid=true;
  arch.castShadow=true;arch.receiveShadow=true;
  // Layered, freestanding erosion spurs at the mouth and exit, seamlessly
  // blending into the tunnel body. They are tall natural formations with
  // clefts and ledges rather than piles of identical boulders.
  function spur(s,x,w,d,h,seed){
    const xyz=[],uv=[],colors=[],ind=[],n=17,R=12,levels=[0,.08,.15,.23,.32,.43,.46,.55,.64,.71,.83,.93,1];
    const radius=[1,.96,.89,.92,.76,.83,.69,.73,.59,.63,.46,.33,.04];
    for(let k=0;k<=R;k++)for(let j=0;j<=n;j++){
      const a=j/n*TAU,ledge=radius[k],rib=.86+.18*Math.sin(a*4+seed)+.16*Math.sin(a*7-1+seed),z= d*Math.sin(a)*ledge*rib;
      const xx=x+w*Math.cos(a)*ledge*rib+w*.16*Math.sin(k*.47+seed);
      const p=local(s+z,xx,k===0?-9:-4.9+h*levels[k]+Math.sin(a*3+k*.52)*(.4+.73*levels[k]));
      xyz.push(p.x,p.y,p.z);uv.push((p.x+p.z*.54)*.034,(p.y+.7*Math.sin(a*3+seed))*.043);
      const c=.68+.21*(.5+.5*Math.cos(a+1.3))+.12*Math.sin(k*1.55+.7)-.085*Math.sin(a*7);
      colors.push(c+.12,c+.035,c-.025);
      if(k&&j){const q=k*(n+1)+j;ind.push(q-n-2,q-n-1,q,q-n-2,q,q-1);}
    }
    const geo=new Geometry();geo.setAttribute('position',new Attribute(xyz,3));geo.setAttribute('uv',new Attribute(uv,2));geo.setAttribute('color',new Attribute(colors,3));geo.setIndex(ind);geo.computeVertexNormals();
    const m=mesh(geo,archMat);m.name='Silver sandstone erosion spur';m.userData.silverHeroSolid=true;m.castShadow=true;m.receiveShadow=true;
  }
  spur(83,-42,11,11,31,1.4);spur(94,-49,10,12,25,5.2);
  spur(91,45,9,11,25,4.1);spur(121,48,12,12,32,2.7);
  spur(129,-43,7,8,20,3.7);
  // Trace the natural opening inside the rock. The insulated mount and
  // brilliant core have independent radii; neither enters the five-metre
  // envelope across the driving surface.
  const pink=0xff349a,ice=0x68f8ff;
  function tubePoint(s,j){
    const p=coord(s,j,false),r=t.sampleAt(s);
    p.addScaledVector(vec(r.right.x,0,r.right.z).normalize(),-.43*Math.sign(inner[j][0]));
    if(j>2&&j<M-3)p.y-=.58;
    return p;
  }
  for(let i=0;i<tubeS.length;i++){
    const s=tubeS[i],c=i%2?ice:pink;
    for(let j=1;j<M;j++){
      const a=tubePoint(s,j-1),b=tubePoint(s,j);
      beam(a,b,.39,0x412a50);
      const a2=a.clone().addScaledVector(t.sampleAt(s).tangent,-.25),b2=b.clone().addScaledVector(t.sampleAt(s).tangent,-.25);
      beam(a2,b2,.21,c,true);
    }
  }
  // Translucent painted irradiance on the asphalt, sampled continuously in
  // the actual banked frame. Soft edges and alternating hues suggest
  // reflected tubes instead of extra lane or brake markers.
  const spill=canvas(256,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    for(let i=0;i<tubeS.length;i++){
      const cy=h*(1-(tubeS[i]-77)/59);
      for(const ux of [.04,.96]){
        g.save();g.translate(w*ux,cy);g.scale(1,.43);
        const fade=g.createRadialGradient(0,0,0,0,0,155);
        fade.addColorStop(0,i%2?'#42eaf9c0':'#ff438fbd');fade.addColorStop(.33,i%2?'#4bc7ee77':'#ff488f77');fade.addColorStop(1,'#ffffff00');
        g.fillStyle=fade;g.fillRect(-155,-155,310,310);g.restore();
      }
    }
  });
  const rpos=[],ruv=[],ri=[];
  for(let j=0;j<=90;j++){
    const s=77+59*j/90,r=t.sampleAt(s);
    for(const d of [-1,1]){
      const p=at(r,d*t.roadHalfWidth,.046);rpos.push(p.x,p.y,p.z);ruv.push((d+1)/2,j/90);
    }
    if(j){const n=j*2;ri.push(n-2,n-1,n+1,n-2,n+1,n);}
  }
  const rg=new Geometry();rg.setAttribute('position',new Attribute(rpos,3));rg.setAttribute('uv',new Attribute(ruv,2));rg.setIndex(ri);rg.computeVertexNormals();
  const roadGlow=mesh(rg,new Basic({map:spill,transparent:true,opacity:.61,depthWrite:false,side:T.double}));
  roadGlow.name='Silver neon pavement irradiance';roadGlow.renderOrder=2;
  roadGlow.userData.silverNeonReceivingSurface=true;

  // Cast-metal cowboy. Contemporary exaggerated, hand-sculpted roadside
  // attraction, with curved anatomy, sculpted boots, creased hat, vest,
  // bandanna, articulated hands and a real raised lariat silhouette.
  const st=stage(64,43),baseY=st.P(0,0,0).y,yaw=-.39,cs=Math.cos(yaw),sn=Math.sin(yaw),figureScale=.78;
  const P=(x,y,z)=>st.P((x*cs+z*sn)*figureScale,4-baseY+y*figureScale,(-x*sn+z*cs)*figureScale);
  const brushed=canvas(512,512,(g,w,h)=>{
    const a=g.createLinearGradient(0,0,w,0);
    for(const [x,c] of [[0,'#687e9d'],[.14,'#b5c9db'],[.29,'#ecf6fc'],[.45,'#a3b8ce'],[.61,'#dae6ee'],[.8,'#718aa8'],[1,'#687e9d']])a.addColorStop(x,c);
    g.fillStyle=a;g.fillRect(0,0,w,h);
    for(let i=0;i<1600;i++){g.fillStyle=i%2?'#efffff18':'#39465d1b';g.fillRect(rand()*w,rand()*h,2+rand()*48,.5+rand()*1.3);}
    for(let i=0;i<60;i++){const x=rand()*w,y=rand()*h;g.fillStyle='#4e577019';g.fillRect(x,y,1,4+rand()*18);}
  });
  const materials={
    silver:new Lit({map:brushed,color:0xffffff,vertexColors:true,side:T.double}),
    gunmetal:new Lit({map:brushed,color:0x687f9d,vertexColors:true,side:T.double}),
    pale:new Lit({map:brushed,color:0xf1effa,vertexColors:true,side:T.double}),
    dark:new Lit({color:0x28334c,vertexColors:true,side:T.double}),
    red:new Lit({color:0xd32c56,vertexColors:true,side:T.double}),
    bronze:new Lit({color:0xc3a065,vertexColors:true,side:T.double}),
    rope:new Lit({color:0xf5d89b,vertexColors:true,side:T.double}),
    plaza:new Lit({map:stone,color:0x9f8d80,vertexColors:true,side:T.double}),
    cactus:new Lit({color:0x3f7a64,vertexColors:true,side:T.double})
  };
  const groups={};
  function batch(key){return groups[key]??=( {positions:[],uv:[],index:[],colors:[]} );}
  function rings(key,section,radial=20){
    const b=batch(key),offset=b.positions.length/3;
    for(let i=0;i<section.length;i++)for(let j=0;j<=radial;j++){
      const a=TAU*j/radial,[x,y,z]=section[i](a),p=P(x,y,z);
      b.positions.push(p.x,p.y,p.z);b.uv.push(j/radial,i/(section.length-1));
      const n=.67+.28*(.5+.5*Math.cos(a+.7))+.045*Math.sin(i*1.24+a*3);
      b.colors.push(n,n,Math.min(1,n*1.055));
      if(i&&j){const q=offset+i*(radial+1)+j;b.index.push(q-radial-2,q-radial-1,q,q-radial-2,q,q-1);}
    }
  }
  function profile(key,list,n=24){
    rings(key,list.map(([x,y,z,rx,rz,warp=0])=>a=>[x+Math.cos(a)*rx,y+warp*Math.cos(a*2),z+Math.sin(a)*rz]),n);
  }
  function oval(key,x,y,z,rx,ry,rz,n=22){
    const list=[];
    for(let j=0;j<=12;j++){const a=-Math.PI/2+j*Math.PI/12;list.push([x,y+ry*Math.sin(a),z,Math.max(.008,rx*Math.cos(a)),Math.max(.008,rz*Math.cos(a))]);}
    profile(key,list,n);
  }
  function limb(key,points,n=18){
    rings(key,points.map(([x,y,z,r,rr=r],i)=>{
      const start=points[Math.max(0,i-1)],end=points[Math.min(points.length-1,i+1)],v=vec(end[0]-start[0],end[1]-start[1],end[2]-start[2]).normalize();
      const a=vec(0,0,1).cross(v).normalize(),b=v.clone().cross(a).normalize();
      return q=>[x+a.x*r*Math.cos(q)+b.x*rr*Math.sin(q),y+a.y*r*Math.cos(q)+b.y*rr*Math.sin(q),z+a.z*r*Math.cos(q)+b.z*rr*Math.sin(q)];
    }),n);
  }
  // Sandstone and concrete stepped spectator plaza. The monumental base
  // rises out of the desert, with darker plinth course and illuminated rim.
  // Sand-finished visitor courtyard and low stone raised desert beds at
  // the perimeter. Context surrounds the statue without concealing it.
  profile('plaza',[[0,.05,0,18.4,14.8],[0,.27,0,18.2,14.6],[0,.3,0,.01,.01]],44);
  profile('dark',[[0,.08,0,15,13],[0,.5,0,15,13],[0,1,0,13.7,11.9],[0,1.1,0,.01,.01]],36);
  profile('gunmetal',[[0,1,0,12.2,10.5],[0,1.35,0,12.2,10.5],[0,3.9,0,11.6,9.9],[0,4.15,0,11.75,10],[0,4.3,0,.01,.01]],40);
  profile('pale',[[0,3.8,0,12.0,10.2],[0,4,0,12.25,10.4],[0,4.35,0,11.85,10.1],[0,4.55,0,.01,.01]],40);
  for(const d of [-1,1]){
    profile('plaza',[[d*15,.18,3.1,3.15,4.8],[d*15,.72,3.1,3.0,4.65],[d*15,.84,3.1,.01,.01]],24);
    for(let i=0;i<3;i++){
      const x=d*(13.8+i*.7),z=5.6-2.6*i,h=3.7+Math.sin(d+i*2)*1.1;
      profile('cactus',[[x,.69,z,.22,.22],[x,1.45,z,.39,.35],[x,h-.3,z,.35,.31],[x,h,z,.19,.17],[x,h+.17,z,.035,.035]],14);
      for(const side of [-1,1]){
        const zz=z+side*.13,branchH=h*.47+side*.22;
        limb('cactus',[[x,branchH,zz,.2],[x+side*.63,branchH+.17,zz,.23],[x+side*.72,branchH+.74,zz,.21],[x+side*.72,branchH+1.05,zz,.075]],12);
      }
      oval('plaza',x+.53,.8,z+.8,.51,.38,.62,14);
    }
  }
  for(const d of [-1,1]){
    // Thick pointed toe, separate sole, tapered calf and knee break.
    profile('dark',[[d*4.15,4.52,1.4,2.45,3.2],[d*4.15,4.7,1.4,2.53,3.4],[d*4.1,5.15,1.3,2.4,3.25],[d*4,5.42,.8,2,2.55]],24);
    profile('gunmetal',[[d*4.15,5,1.3,2.34,3.12],[d*4.12,5.5,1.32,2.19,2.9],[d*4,6.05,.35,1.98,1.9],[d*3.95,7.5,0,1.71,1.53],[d*3.9,9,0,1.95,1.66],[d*3.9,9.8,0,2.22,1.86]],24);
    profile('silver',[[d*3.9,9.2,0,1.85,1.66],[d*3.85,10.5,.08,2.19,1.9],[d*3.6,13.1,.1,2.08,1.82],[d*3.48,14.8,.1,2.42,2],[d*3.04,17.5,0,2.82,2.23],[d*2.7,18.7,0,2.9,2.34]],24);
    // Chaps edge and scalloped calf seam raised above the brushed metal.
    limb('gunmetal',[[d*5.41,10.1,1,.18],[d*5.65,12.4,1.14,.25],[d*5.8,15,1.24,.26],[d*5.43,17.1,1.48,.32]],10);
    limb('pale',[[d*3.16,6,2.26,.11],[d*4.53,6.8,1.88,.13],[d*4.94,8.64,1.44,.11]],8);
  }
  profile('silver',[[0,17,0,5.2,2.65],[0,18.8,0,5.4,2.6],[0,20.8,0,4.82,2.53],[0,23.6,.05,5.05,2.97],[0,26.5,0,6.14,3.27],[0,27.7,-.1,5.98,2.93],[0,28.8,-.1,3.56,2.2],[0,29.2,-.1,1.5,1.6]],30);
  profile('dark',[[0,18.45,0,5.48,2.75],[0,18.75,0,5.55,2.8],[0,19.62,0,5.36,2.74],[0,19.78,0,5.25,2.68]],32);
  oval('bronze',0,19.2,2.94,1.64,.91,.31);
  oval('gunmetal',0,19.21,3.2,1.02,.52,.11);
  // Two jacket lapels with raised stitched yoke and brass sheriff star.
  for(const d of [-1,1]){
    limb('gunmetal',[[d*4.87,20,1.2,.12],[d*4.93,23.7,1.85,.45],[d*4.86,27.6,1.53,.55]],12);
    limb('pale',[[d*5.22,26.3,1.78,.17],[d*3.78,27,2.53,.24],[d*2.25,25.6,3,.2],[d*.6,26.5,3.28,.18]],12);
    for(let j=0;j<5;j++)limb('gunmetal',[[d*(2.75+j*.47),26.2+j*.1,2.82-j*.1,.07],[d*(2.78+j*.47),25.45+j*.12,2.86-j*.1,.065]],8);
  }
  for(let j=0;j<4;j++)oval('bronze',0,21.1+j*1.28,2.9+(j*.09),.25,.25,.16,12);
  const star=(x,y,z,r)=>{
    const b=batch('bronze'),o=b.positions.length/3;
    for(let j=0;j<10;j++){const a=TAU*j/10,q=j%2?r*.44:r,p=P(x+Math.sin(a)*q,y+Math.cos(a)*q,z);b.positions.push(p.x,p.y,p.z);b.colors.push(.9,.88,.7);b.uv.push(.5+Math.sin(a)*.45,.5+Math.cos(a)*.45);}
    const p=P(x,y,z+.18);b.positions.push(p.x,p.y,p.z);b.colors.push(1,1,.94);b.uv.push(.5,.5);
    for(let j=0;j<10;j++)b.index.push(o+10,o+j,o+(j+1)%10);
  };
  star(2.9,25.2,3.03,1.13);
  // Bent left arm at waist, raised right glove, both sleeves sculpted
  // with smooth muscular transitions instead of toy cylinders.
  limb('silver',[[-5.2,27.6,0,2.0],[-6.9,26,0,2.07],[-7.8,23.6,.25,1.76],[-7.52,22.1,1,1.54],[-6,22.0,2.2,1.4],[-4.75,22.3,2.84,1.2]],24);
  oval('pale',-4.15,22.35,3.05,1.38,1.05,1.09);
  for(let j=0;j<3;j++)oval('silver',-3.53-j*.43,22.47,3.89,.29,.58,.34,12);
  limb('silver',[[5.25,27.4,0,2.1],[6.9,26.9,0,2.2],[8.7,28.25,.1,1.82],[9.2,29.75,.38,1.69],[9.5,32.1,.78,1.46],[9.43,33.2,.85,1.21]],24);
  limb('gunmetal',[[9.43,32.8,.85,1.46],[9.43,33.18,.85,1.38],[9.42,33.4,.9,1.21]],18);
  oval('pale',9.43,34.15,.92,1.21,1.48,.91);
  for(let j=0;j<4;j++)oval('silver',8.73+j*.47,34.74,1.52,.35,.66,.43,12);
  oval('pale',10.32,33.98,1.46,.48,.9,.45,14);
  // Neck, bandanna and face: angular jaw, chin, cheekbones, nose,
  // carved eyes under the brim, smile and broad western moustache.
  profile('silver',[[0,28.7,0,1.65,1.6],[0,30.5,0,1.57,1.51]],24);
  profile('red',[[0,28.55,0,2.3,2.05],[0,29.2,0,2.55,2.12,.16],[0,30.12,0,2.52,2.07],[0,30.48,0,2.12,1.93]],30);
  limb('red',[[-1.4,29.95,-1.6,.58],[-2.5,29.55,-2.4,.66],[-3.4,28.7,-3.05,.1]],12);
  limb('red',[[-1.4,29.92,-1.6,.46],[-2.52,29.8,-2.45,.57],[-3.95,29.4,-3,.1]],12);
  profile('silver',[[0,30,0,.8,.96],[0,30.65,.45,1.78,1.48],[0,31.5,.36,2.56,1.92],[0,32.5,.15,2.83,2.35],[0,33.8,.1,2.87,2.31],[0,34.8,-.02,2.69,2.3],[0,36,-.17,2.55,2.05],[0,36.75,-.16,1.6,1.5]],32);
  for(const d of [-1,1]){
    oval('silver',d*2.8,33.2,.15,.6,1.22,.78);
    oval('gunmetal',d*3.11,33.2,.65,.23,.61,.3);
    oval('pale',d*1.56,33.4,1.99,1.0,.85,.62);
    oval('dark',d*1.17,34.45,2.2,.86,.39,.34);
    oval('pale',d*1.17,34.48,2.43,.66,.27,.18);
    oval('dark',d*1.08,34.47,2.59,.23,.26,.12);
    limb('gunmetal',[[d*.48,35.02,2.35,.19],[d*1.21,35.13,2.35,.25],[d*2.02,34.96,2.03,.16]],12);
    limb('gunmetal',[[d*.07,32.56,2.6,.25],[d*.68,32.58,2.6,.36],[d*1.5,32.42,2.45,.22],[d*1.93,32.63,2.26,.065]],14);
  }
  oval('pale',0,33.57,2.34,.68,1.05,.61);
  oval('silver',0,32.98,2.73,.82,.59,.54);
  oval('dark',0,31.79,2.22,1.18,.33,.24);
  oval('pale',0,31.85,2.4,1.0,.17,.11);
  oval('pale',0,31,1.82,1.26,.48,.58);
  // Swept cowboy brim curled upward at the sides, broad front dip; crown
  // has pinched sides, two indentations and a substantial hat band.
  rings('gunmetal',[
    a=>[3.0*Math.cos(a),36.35,2.5*Math.sin(a)],
    a=>[4.65*Math.cos(a),36.45+.83*Math.cos(a)**4-.19*Math.sin(a),3.54*Math.sin(a)],
    a=>[5.5*Math.cos(a),36.52+1.13*Math.cos(a)**4-.35*Math.sin(a),3.91*Math.sin(a)],
    a=>[5.5*Math.cos(a),36.83+1.13*Math.cos(a)**4-.35*Math.sin(a),3.91*Math.sin(a)],
    a=>[4.65*Math.cos(a),36.83+.83*Math.cos(a)**4-.19*Math.sin(a),3.54*Math.sin(a)],
    a=>[2.72*Math.cos(a),36.82,2.36*Math.sin(a)]
  ],44);
  rings('pale',[
    a=>[2.87*Math.cos(a),36.75,2.44*Math.sin(a)],
    a=>[2.94*Math.cos(a),37.72,2.45*Math.sin(a)],
    a=>[(2.65-.22*Math.sin(a*2)**2)*Math.cos(a),39.03,2.24*Math.sin(a)],
    a=>[2.28*Math.cos(a),39.91-.45*Math.cos(a)**2,1.95*Math.sin(a)],
    a=>[1.54*Math.cos(a),40.06-.26*Math.cos(a*2),1.36*Math.sin(a)],
    a=>[.64*Math.cos(a),39.63-.17*Math.cos(a*2),.61*Math.sin(a)],
    a=>[.02*Math.cos(a),39.54,.02*Math.sin(a)]
  ],40);
  profile('red',[[0,36.91,0,2.94,2.46],[0,37.16,0,2.96,2.47],[0,37.44,0,2.91,2.44]],36);
  oval('bronze',0,37.2,2.51,.63,.36,.16,16);
  // Cast rope is swept through a true oval above the raised glove.
  const rope=[[9.45,34.72,1.35,.22],[10.3,36.8,1,.24],[12,39,.75,.24]];
  for(let i=0;i<=56;i++){const a=-2.24+TAU*i/56;rope.push([12+5.5*Math.cos(a),44+5.6*Math.sin(a),1.4+.64*Math.sin(a),.22+.02*Math.sin(a*14)]);}
  limb('rope',rope,12);
  for(const [key,b] of Object.entries(groups)){
    const geo=new Geometry();geo.setAttribute('position',new Attribute(b.positions,3));geo.setAttribute('uv',new Attribute(b.uv,2));geo.setAttribute('color',new Attribute(b.colors,3));geo.setIndex(b.index);geo.computeVertexNormals();
    const obj=mesh(geo,materials[key]);obj.name='Silver hero cowboy '+key;obj.userData.silverHeroSolid=true;obj.castShadow=true;obj.receiveShadow=true;
  }
  // The monument's integral identity plaque is painted original artwork,
  // not a commercial billboard. Mounted above the plinth front course.
  const plaque=canvas(1024,256,(g,w,h)=>{
    g.fillStyle='#231d39';g.fillRect(0,0,w,h);
    g.strokeStyle='#b5c9dc';g.lineWidth=13;g.strokeRect(16,15,w-32,h-30);
    g.strokeStyle='#d72d73';g.lineWidth=4;g.strokeRect(31,29,w-62,h-58);
    g.textAlign='center';g.textBaseline='middle';
    g.font='bold 94px Georgia, serif';g.fillStyle='#f9e4b1';g.fillText('SILVER STATE',w/2,91);
    g.font='bold 44px Georgia, serif';g.fillStyle='#d2f7fd';g.fillText('SADDLE UP, SPEEDWAY!',w/2,191);
  });
  const board=mesh(new Plane(13*figureScale,2.9*figureScale),new Lit({map:plaque,side:T.double}));
  board.position.copy(P(0,2.67,10.05));board.rotation.y=st.angle+yaw;
  board.name='Silver hero western monument plaque';
  for(const d of [-1,1]){
    const loc=P(d*7.1,1.75,10.1);block(loc,.63,2.25,.62,0x544b64,st.angle+yaw);
    beam(P(d*7.1,2.75,10.1),P(d*7.1,3.7,10.1),.21,d===1?ice:pink,true);
  }
  t.silverHero={archEntry:82,archExit:132,archSections:rows,archName:arch.name,neonRings:tubeS,cowboyStation:64,cowboyOffset:43,cowboyHeight:49.6*figureScale,materials:Object.keys(materials),source:'Original runtime geometry and hand-authored Canvas art, silver-hero.js'};
}
