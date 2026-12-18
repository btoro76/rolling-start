/* Blackwater water: authored continuous, world-space wave field with shallow
 * marsh colors, sunset Fresnel and moving broken reflection streaks.
 * No render-to-texture or extra camera pass. */
export function blackwaterWater(T,canvas){
  const mat=new T.Basic({color:0xffffff}),clock={value:0};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.blackwaterTime=clock;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      varying vec3 vBayouWorld;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vBayouWorld=(modelMatrix*vec4(position,1.0)).xyz;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vBayouWorld;
      uniform float blackwaterTime;
      float bayHash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453123);}
      float bayNoise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
        return mix(mix(bayHash(i),bayHash(i+vec2(1.,0.)),f.x),mix(bayHash(i+vec2(0.,1.)),bayHash(i+vec2(1.,1.)),f.x),f.y);
      }
      float bayFbm(vec2 p){return bayNoise(p)*.58+bayNoise(p*2.07+8.)*.29+bayNoise(p*4.13+3.)*.13;}
    `).replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=vBayouWorld.xz;
      float time=blackwaterTime;
      float field=bayFbm(p*.009);
      float shoal=bayFbm(p*.031+vec2(11.7,5.9));
      float warp=bayFbm(p*.092)*10.8+bayNoise(p*.21)*1.9;
      float w1=sin(p.x*.21+p.y*.125+time*.52+warp);
      float w2=sin(p.x*.066-p.y*.29-time*.72+warp*.75);
      float w3=sin(p.x*.36+p.y*.41+time*.24+warp);
      float micro=bayFbm(p*.65+vec2(time*.08,0.));
      float ripple=w1*.29+w2*.26+w3*.25+(micro-.5)*.40;
      vec3 deep=vec3(.016,.093,.094),teal=vec3(.045,.195,.17),mud=vec3(.097,.147,.093);
      vec3 water=mix(deep,teal,smoothstep(.15,.81,field));
      water=mix(water,mud,smoothstep(.61,.88,shoal)*.38);
      water*=.94+.16*ripple+(micro-.5)*.14;
      vec3 view=normalize(cameraPosition-vBayouWorld);
      float fresnel=pow(1.-max(0.,view.y),3.);
      float sunFacing=pow(max(0.,dot(normalize(-view.xz+vec2(.0001)),normalize(vec2(.88,-.48)))),4.);
      vec3 horizon=mix(vec3(.29,.38,.29),vec3(.73,.39,.14),sunFacing);
      float waveShadow=smoothstep(-.9,.2,ripple);
      water=mix(water,horizon,fresnel*(.12+.23*waveShadow));
      float waveGlint=smoothstep(.18,.64,ripple)*smoothstep(.25,.7,shoal)*smoothstep(.28,.79,micro);
      float thinGlint=smoothstep(.91,.99,(.5+.5*sin(p.x*.49-p.y*.17+warp+time*.47)))*waveGlint;
      water+=mix(vec3(.055,.10,.09),vec3(.63,.30,.07),sunFacing)*thinGlint*(.35+.65*fresnel);
      water+=vec3(.04,.062,.049)*waveGlint;
      diffuseColor.rgb=water;
    `);
  };
  mat.customProgramCacheKey=()=> 'Blackwater-worldspace-twilight-v1';
  mat.userData.advanceWetland=dt=>{clock.value=(clock.value+Math.max(0,Number(dt)||0))%7200;};
  return mat;
}

// Low-reflection pools below selected dockside lamps are real, textured world
// surfaces (not HUD overlays), in addition to the sky-facing moving wave field.
export function blackwaterGlow({T,t,canvas,mesh,roadside}){
  const map=canvas(128,256,(g,w,h)=>{
    const rng=(()=>{let seed=98231;return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})();
    for(let i=0;i<85;i++){
      const y=rng()*h,a=Math.sin(Math.PI*y/h),width=(.08+.65*rng())*w*a;
      const x=w*.5+(rng()-.5)*w*.34;
      const c=g.createLinearGradient(x-width/2,y,x+width/2,y);
      c.addColorStop(0,'#ffd88500');c.addColorStop(.5,`rgba(255,185,74,${a*(.17+.31*rng())})`);c.addColorStop(1,'#ffd88500');
      g.fillStyle=c;g.fillRect(x-width/2,y,width,1.8+rng()*3.5);
    }
  });
  const m=new T.Basic({map,transparent:true,depthWrite:false,color:0xffe5ad,opacity:.72,side:T.double});
  for(const [s,d] of [[307,-1],[683,-1],[1220,-1],[1710,1],[1840,1],[2455,-1],[3020,-1]]){
    const p=roadside(s,d*49),r=t.sampleAt(s),o=mesh(new T.Plane(6,19),m);
    p.y=10.632;o.position.copy(p);o.rotation.set(-Math.PI/2,0,Math.atan2(r.tangent.x,-r.tangent.z));o.name='Dock twilight reflection';
  }
}
/* Visible steel joint surfaces at existing bridge nodes; preserve exact truss
 * and roadway geometry. Reusable authored weathered plate, modeled backing. */
export function blackwaterBridgeDetail(api){
  const {T,t,canvas,mesh,at}=api;
  const map=canvas(256,192,(g,w,h)=>{
    const base=g.createLinearGradient(0,0,w,h);base.addColorStop(0,'#779084');base.addColorStop(.42,'#426a60');base.addColorStop(1,'#233e3c');
    g.fillStyle=base;g.fillRect(0,0,w,h);g.strokeStyle='#b4b8a5';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);
    let seed=31832;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<1650;i++){let x=r()*w,y=r()*h;g.fillStyle=r()>.5?'#d8c19b14':'#3d21172e';g.fillRect(x,y,1+r()*5,1+r()*3)}
    for(let i=0;i<8;i++){let x=i%4*68+25,y=i<4?25:h-25;
      g.fillStyle='#162826b0';g.beginPath();g.arc(x+1,y+2,13,0,Math.PI*2);g.fill();
      const c=g.createRadialGradient(x-3,y-4,1,x,y,11);c.addColorStop(0,'#d6c9a7');c.addColorStop(.48,'#8f9385');c.addColorStop(1,'#394b43');
      g.fillStyle=c;g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.fill();
    }
  });
  const mat=new T.Lit({map,side:T.double});
  for(let j=0;j<=8;j++){
    const s=1379+j*16,r=t.sampleAt(s);
    for(const d of [-1,1])for(const h of [2.1,14.45]){
      const p=at(r,d*20.91,h),yaw=Math.atan2(-d*r.right.x,-d*r.right.z);
      const face=mesh(new T.Plane(1.38,1.27),mat);face.name='Bayou steel riveted gusset';face.position.copy(p);face.rotation.y=yaw;
    }
  }
  bridgeCrown(api);
}

/* Original retro riverboat club marquee, bolted into the first crossbeam of
 * the Bayou Crossing truss. Sculpted wheel with paddle slats, open stacks,
 * dimensional enamel sign and amber perimeter bulbs. All meshes are static,
 * world-space and batched by material; no change to roadway or crossbeams. */
function bridgeCrown({T,t,canvas,mesh,at}){
  const {Geometry,Attribute,Lit,Basic}=T,r=t.sampleAt(1378),tau=Math.PI*2;
  // Exactly the same banked frame as the bridge's original top crossbeam.
  // Positive z faces approaching cars, negative z faces departing traffic.
  const P=(x,y,z)=>at(r,x,y).addScaledVector(r.tangent,-z);
  const map=canvas(1024,256,(g,w,h)=>{
    const paint=g.createLinearGradient(0,0,0,h);
    paint.addColorStop(0,'#217e78');paint.addColorStop(.32,'#185d5d');
    paint.addColorStop(.75,'#123f45');paint.addColorStop(1,'#102d38');
    g.fillStyle=paint;g.fillRect(0,0,w,h);
    // Fine enamel scuffs and panel joints, kept behind the large headline.
    let seed=71503;let rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<1150;i++){
      g.fillStyle=rand()>.52?'#fbe1a321':'#10282a35';g.fillRect(rand()*w,rand()*h,1+rand()*8,.7+rand()*2);
    }
    for(const x of [205,815]){
      g.fillStyle='#122f37a0';g.fillRect(x,0,2,h);g.fillStyle='#e3c08055';g.fillRect(x+2,0,1,h);
    }
    // A very large period enamel wordmark, readable from turn approach.
    const gold=g.createLinearGradient(0,32,0,160);
    gold.addColorStop(0,'#fff2ad');gold.addColorStop(.52,'#ffcf67');gold.addColorStop(1,'#ec9b43');
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.font='900 100px Impact, Arial Black, sans-serif';
    g.strokeStyle='#331718';g.lineWidth=14;g.strokeText('PADDLE & PISTON',w/2,107,850);
    g.strokeStyle='#c34025';g.lineWidth=7;g.strokeText('PADDLE & PISTON',w/2,102,850);
    g.fillStyle=gold;g.fillText('PADDLE & PISTON',w/2,102,850);
    g.font='italic 900 32px Arial, sans-serif';g.fillStyle='#f9e6ad';g.fillText('RIVERBOAT MOTOR CLUB',w/2,186,680);
    for(const d of [-1,1]){
      const a=d>0?921:103;
      g.fillStyle='#cf4d2b';g.beginPath();g.moveTo(a,150);g.lineTo(a+25,186);g.lineTo(a,223);g.lineTo(a-25,186);g.closePath();g.fill();
      g.strokeStyle='#f5cc76';g.lineWidth=3;g.stroke();
      g.fillStyle='#f6d97b';g.beginPath();g.moveTo(a,169);g.lineTo(a+9,186);g.lineTo(a,203);g.lineTo(a-9,186);g.closePath();g.fill();
    }
  });
  map.name='Paddle & Piston authored enamel artwork';map.userData={...map.userData,asset:'blackwater-water.js bridgeCrown original 1024x256 artwork'};
  const mats={
    face:new Lit({map,side:T.double,emissive:0x256455,emissiveIntensity:.12}),
    red:new Lit({color:0xb8442e,side:T.double,emissive:0x532316,emissiveIntensity:.09}),
    brass:new Lit({color:0xdfad57,side:T.double,emissive:0xac7132,emissiveIntensity:.12}),
    teal:new Lit({color:0x235f5b,side:T.double}),
    dark:new Lit({color:0x283b3c,side:T.double}),
    cream:new Lit({color:0xffdda0,side:T.double}),
    bulbs:new Basic({color:0xffd991,side:T.double})
  };
  const batches={};
  function tri(k,a,b,c,au=[0,0],bu=[1,0],cu=[1,1]){
    const m=batches[k]??={pos:[],uv:[]};
    for(const [p,q] of [[a,au],[b,bu],[c,cu]]){const v=P(...p);m.pos.push(v.x,v.y,v.z);m.uv.push(...q);}
  }
  function quad(k,a,b,c,d){tri(k,a,b,c);tri(k,a,c,d,[0,0],[1,1],[0,1]);}
  function face(k,poly,z,front=true,art=false){
    const center=poly.reduce((p,q)=>[p[0]+q[0]/poly.length,p[1]+q[1]/poly.length],[0,0]);
    const v=p=>[...p,z],uv=([x,y])=>art?[.5+(front?x:-x)/34,(y-16.6)/6.2]:[0,0];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      if(front)tri(k,v(center),v(a),v(b),uv(center),uv(a),uv(b));
      else tri(k,v(center),v(b),v(a),uv(center),uv(b),uv(a));
    }
  }
  function prism(k,poly,z0,z1){
    face(k,poly,z1,true);face(k,poly,z0,false);
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      quad(k,[...a,z0],[...b,z0],[...b,z1],[...a,z1]);
    }
  }
  const rect=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
  const profile=[[-15.45,16.6],[15.45,16.6],[17,17.8],[17,21.55],[15.45,22.8],[-15.45,22.8],[-17,21.55],[-17,17.8]];
  const inset=(m)=>profile.map(([x,y])=>[x*m,19.7+(y-19.7)*m]);
  // Recessed enamel face on a substantially thick cast housing, bordered by
  // red sidewalls, brass bevel and small lamp sockets instead of a flat plane.
  const outside=inset(1),inner=inset(.9),edge=inset(.96);
  for(let i=0;i<outside.length;i++){
    const j=(i+1)%outside.length,a=outside[i],b=outside[j],c=edge[i],d=edge[j],e=inner[i],f=inner[j];
    quad('red',[...a,-.75],[...b,-.75],[...b,.75],[...a,.75]);
    for(const side of [-1,1]){
      quad('brass',[...a,.75*side],[...b,.75*side],[...d,1*side],[...c,1*side]);
      quad('red',[...c,1*side],[...d,1*side],[...f,.84*side],[...e,.84*side]);
    }
  }
  face('face',inner,.84,true,true);face('face',inner,-.84,false,true);
  // Authentic contact: feet land on the original portal's 15m-high beam,
  // with gussets back to the support beam and rear braces to the sign frame.
  for(const x of [-12,0,12]){
    prism('dark',rect(x,15.18,2.35,.6),-1.42,1.42);
    prism('teal',rect(x,16.0,.72,2),-.65,.65);
    for(const d of [-1,1])prism('brass',[[x,15.42],[x+d*1.12,15.42],[x,16.35]],-.65,.65);
  }
  const disc=(k,x,y,r,z0,z1,n=20)=>prism(k,Array.from({length:n},(_,j)=>[x+r*Math.cos(j*tau/n),y+r*Math.sin(j*tau/n)]),z0,z1);
  // Literal paddlewheel above the sign, not an advertisement painted like
  // one: heavy red rim, twelve paddle boards and individual radial spokes.
  const cy=25.05;
  const polar=(rad,a,z=0)=>[rad*Math.cos(a),cy+rad*Math.sin(a),z];
  for(let i=0;i<56;i++){
    const a=i*tau/56,b=(i+1)*tau/56;
    const inR=3.78,outR=4.68;
    for(const d of [-1,1])quad('red',polar(inR,a,.5*d),polar(outR,a,.5*d),polar(outR,b,.5*d),polar(inR,b,.5*d));
    quad('red',polar(outR,a,-.5),polar(outR,b,-.5),polar(outR,b,.5),polar(outR,a,.5));
    quad('teal',polar(inR,a,.5),polar(inR,b,.5),polar(inR,b,-.5),polar(inR,a,-.5));
    for(const d of [-1,1])quad('brass',polar(4.06,a,.54*d),polar(4.18,a,.54*d),polar(4.18,b,.54*d),polar(4.06,b,.54*d));
  }
  for(let j=0;j<12;j++){
    const a=j*tau/12,c=Math.cos(a),s=Math.sin(a),p=(rr,ww)=>[rr*c-ww*s,cy+rr*s+ww*c];
    prism('brass',[p(.86,-.23),p(4.1,-.39),p(4.1,.39),p(.86,.23)],-.31,.31);
    prism('red',[p(4.48,-.67),p(5.45,-.8),p(5.45,.8),p(4.48,.67)],-.86,.86);
    prism('brass',[p(5.3,-.8),p(5.49,-.8),p(5.49,.8),p(5.3,.8)],-.89,.89);
  }
  disc('teal',0,cy,1.2,-.82,.82,40);disc('brass',0,cy,.87,-1.04,1.04,40);disc('red',0,cy,.42,-1.17,1.17,24);
  for(let j=0;j<8;j++){
    const a=j*tau/8,x=.64*Math.cos(a),y=cy+.64*Math.sin(a);
    for(const side of [-1,1])disc('cream',x,y,.1,Math.min(side*1.04,side*1.12),Math.max(side*1.04,side*1.12),8);
  }
  // Two modeled, flared steamboat stacks with a hollow-looking dark bore,
  // white pinstripe collars and red enamel lower trunks.
  for(const x of [-11.35,11.35]){
    const rings=[[21.9,.85],[22.65,.85],[23,.61],[25.58,.61],[25.86,.79],[26.45,1.12],[26.7,1.12]];
    const Y=(yy,rad,a)=>[x+rad*Math.cos(a),yy,rad*Math.sin(a)];
    for(let j=1;j<rings.length;j++)for(let i=0;i<22;i++){
      const a=i*tau/22,b=(i+1)*tau/22,[y0,r0]=rings[j-1],[y1,r1]=rings[j];
      quad(j===1?'brass':j===3?'red':'teal',Y(y0,r0,a),Y(y0,r0,b),Y(y1,r1,b),Y(y1,r1,a));
      if(j===rings.length-1){
        quad('brass',Y(y1,r1,a),Y(y1,r1,b),Y(y1,r1-.20,b),Y(y1,r1-.20,a));
        quad('dark',Y(y1,r1-.20,a),Y(y1,r1-.20,b),Y(y1-.34,r1-.20,b),Y(y1-.34,r1-.20,a));
        tri('dark',[x,y1-.34,0],Y(y1-.34,r1-.20,a),Y(y1-.34,r1-.20,b));
      }
    }
  }
  // Individual recessed bulb sockets and warm, non-glary luminous centers
  // along both faces of the cast frame, stitched into just two draw groups.
  const lamps=inset(.936);
  for(let i=0;i<lamps.length;i++){
    const a=lamps[i],b=lamps[(i+1)%lamps.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.07);
    for(let j=0;j<n;j++){
      const f=(j+.5)/n,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
      for(const side of [-1,1]){
        const z0=.98*side,z1=1.13*side,z2=1.22*side;
        disc('brass',x,y,.225,Math.min(z0,z1),Math.max(z0,z1),8);
        disc('bulbs',x,y,.139,Math.min(z1,z2),Math.max(z1,z2),8);
      }
    }
  }
  for(const [k,b] of Object.entries(batches)){
    const geo=new Geometry();geo.setAttribute('position',new Attribute(b.pos,3));geo.setAttribute('uv',new Attribute(b.uv,2));geo.computeVertexNormals();
    const m=mesh(geo,mats[k]);m.name='Paddle & Piston bridge crown '+k;m.receiveShadow=k!=='bulbs';
  }
}


// Multi-octave painted twilight cloud deck. Irregular coherent cloud masses
// and shaded undersides replace discrete overlapping oval stamps.
export function paintBlackwaterClouds(g,w,h){
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const q=c.getContext('2d'),im=q.createImageData?.(1024,256);
  if(!im?.data)return; // headless mesh-construction fixture
  const hash=(x,y)=>{const z=Math.sin(x*127.1+y*311.7)*43758.5453123;return z-Math.floor(z)};
  const noise=(x,y)=>{
    const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
    return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;
  };
  const n=(x,y)=>noise(x,y)*.51+noise(x*2.13+3,y*2.21+11)*.28+noise(x*4.1,y*4.3)*.14+noise(x*8.4,y*8.9)*.07;
  const smooth=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
  for(let y=0;y<256;y++)for(let x=0;x<1024;x++){
    const u=x/1024,v=y/256;
    // Wind-sheared, billowing cloud groups with an open golden horizon.
    const warp=n(u*8,v*10);
    const band=Math.exp(-Math.pow((v-.35-.10*Math.sin(u*Math.PI*4))/ .24,2));
    const f=n(u*20+warp*3,v*16+warp*2),low=n(u*6+3,v*7);
    const density=smooth(.47,.71,f*.8+low*.2)*band*smooth(.84,.54,v);
    const highlight=smooth(.48,.76,n(u*20+warp*3,v*16+warp*2-.35));
    const lit=highlight*.65+v*.26;
    const i=(y*1024+x)*4;
    im.data[i]=Math.round(126+111*lit);im.data[i+1]=Math.round(107+95*lit);
    im.data[i+2]=Math.round(127+58*lit);im.data[i+3]=Math.round(density*204);
  }
  q.putImageData(im,0,0);g.drawImage(c,0,0,w,h);
}
