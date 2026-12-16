// Landscape for Golden State Raceway. Distances along the lap are in metres.
// The road, minimap and physics stay on the original circuit samples.
const tau=2*Math.PI;
const plots=[
  {side:1,start:1270,end:1660},
  {side:-1,start:1555,end:1770},
  {side:-1,start:2050,end:2440},
  {side:1,start:2210,end:2520}
];
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
function rise(s,side){
  const field=plots.find(p=>p.side===side&&s>=p.start&&s<=p.end);
  return field?16*smooth((s-field.start)/45)*smooth((field.end-s)/45):0;
}
// Use the same terraced cross section for the ground, vines, posts and fences.
export function vergeHeight(s,side,d){
  const sea=side>0?smooth((1080-s)/85)*smooth(s/60):0;
  const terraces=rise(s,side);
  const shoulder=2-15*sea+terraces;
  if(d<=8)return -.18*d/8;
  if(d<=35)return -.18+(shoulder+.18)*(d-8)/27;
  return shoulder+(terraces*.27-2)*(d-35)/12;
}

// Separate seed so changing grass detail never moves a landmark.
export function meadow(T,canvas){
  let seed=132;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const texture=canvas(512,512,(g,w,h)=>{
    g.fillStyle='#f8eacc';g.fillRect(0,0,w,h);
    for(let i=0;i<11000;i++){
      const x=rand()*w,y=rand()*h,r=i<900?8+rand()*24:1+rand()*3;
      g.fillStyle=i%2?'#fffdd93a':'#624d271c';
      g.beginPath();g.ellipse(x,y,r,r*.45,rand()*Math.PI,0,tau);g.fill();
    }
  });
  texture.wrapS=texture.wrapT=T.repeat;
  return texture;
}

export function countryside({T,t,roadside,shape,block,beam,ball,canvas,random,pick,clear,vec}){
  const {Box,Sphere}=T;
  const tauStep=tau/7;
  const above=(p,h)=>vec(p.x,p.y+h,p.z);
  function ground(s,side,d){
    const p=roadside(s,side*(t.wallOffset+d));
    return above(p,vergeHeight(s,side,d));
  }
  // Rough trunk and small-leaf textures break up large flat faces at speed.
  function leaves(){
    const map=canvas(512,512,(g,w,h)=>{
      g.fillStyle='#b9b9a6';g.fillRect(0,0,w,h);
      for(let i=0;i<2200;i++){
        const x=random()*w,y=random()*h,b=4+random()*12;
        g.fillStyle=pick(['#ffffff55','#faffca44','#70834355','#17271455','#fdfed380']);
        g.beginPath();g.ellipse(x,y,b,b*.55,random()*tau,0,tau);g.fill();
      }
    });
    map.wrapS=map.wrapT=T.repeat;
    return map;
  }
  function foliage(){
    // Flatten the lower canopy and break its outline into irregular lobes.
    const geo=new Sphere(1,9,6);
    const a=geo.attributes.position;
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const q=1+.16*Math.sin(14*x+9*y)*Math.cos(13*z-8*y)+.08*Math.sin(18*z+5*y);
      a.setXYZ(i,x*q,y*(y<0?.7:1)*q+.12*Math.cos(7*x+13*z),z*q);
    }
    geo.computeVertexNormals();return geo;
  }
  function oak(p,k,angle){
    const P=(x,y,z)=>vec(p.x+k*x,p.y+k*y,p.z+k*z);
    const bark=pick([0x55352a,0x66432f,0x423129]);
    const wood=(a,b,r)=>beam(a,b,k*r,bark);
    const bend=P(Math.cos(angle)*1.2,4.7,Math.sin(angle)*1.2),fork=P(-.8,7,1);
    wood(P(0,-3,0),bend,2.1);wood(bend,fork,1.64);
    for(let i=0;i<7;i++){
      const a=angle+i*tauStep+random()*.37,c=Math.cos(a),s=Math.sin(a);
      const reach=8+random()*7,h=8+random()*6;
      const joint=P(c*5,6+random()*3,s*5);
      const elbow=P(c*reach*.8,h-3,s*reach*.8);
      wood(P(.4,1.65,.2),P(c*4,-.5,s*4),1.02);
      wood(i%2?bend:fork,joint,1.08);wood(joint,elbow,.78);
      for(const side of [-1,1]){
        const r=side===1?reach:reach*.73,b=side===1?h:h+3;
        const x=c*r+side*s*2.45,z=s*r-side*c*2.45;
        const end=P(x,b,z);
        wood(elbow,end,.54);
        const f=k*(.73+.42*random());
        shape('oak',end,5.8*f,3.65*f,5.1*f,pick([0x3a6024,0x4b671e,0x354c1c,0x5b7628]),a);
        for(let j=0;j<3;j++){
          const u=a+2.1*j;
          shape('oak',P(x+Math.cos(u)*3,b+1+random()*2,z+Math.sin(u)*3),3.5*f,2.5*f,3.2*f,
            pick([0x739035,0x94a036,0x63812e,0x526f22]),u);
        }
      }
    }
    shape('oak',P(0,15,0),8*k,4*k,7*k,0x819031,angle);
  }
  function cypress(p,h){
    beam(above(p,-3),above(p,h*.76),.5,0x4b362d);
    shape('oak',above(p,h*.47),h*.12,h*.54,h*.12,0x153d27,random()*tau);
    shape('oak',above(p,h*.75),h*.077,h*.34,h*.076,0x345c28,random()*tau);
  }
  for(const side of [-1,1]){
    for(let s=28;s<t.totalLength;s+=46+random()*36){
      if(!clear(s,side)||side===1&&s<1100||side===-1&&s>1770&&s<2070||rise(s,side)>0)continue;
      // Keep trunks rooted in the verge and the overhanging branches off the pavement.
      const k=.82+random()*.56;
      oak(ground(s,side,17*k+3+random()*7),k,random()*tau);
    }
  }
  // Plant across the slope. Diagonal furrows with visible gaps separate the rows.
  function rail(a,b,width,height,color,kind='box'){
    const d=b.clone().sub(a),p=a.clone().lerp(b,.5);
    const yaw=Math.atan2(d.x,d.z),pitch=-Math.atan2(d.y,Math.hypot(d.x,d.z));
    shape(kind,p,width,height,d.length()+.06,color,yaw,pitch);
  }
  for(const {side,start,end} of plots){
    for(let s=start+26;s<end-42;s+=8.2){
      const point=d=>ground(s+(d-5)*.38,side,d);
      const color=pick([0x638628,0x779428,0x568227,0x81972a]);
      for(let j=0;j<=7;j++){
        const d=5+j*5.8,a=point(d);
        block(above(a,1.5),.31,3.75,.31,0x795135);
        block(above(a,3.33),.34,.14,.34,0xd8b77b);
        if(!j)continue;
        const b=point(d-5.8);
        rail(above(a,1.18),above(b,1.18),.13,.13,0x4c3e2a);
        rail(above(a,2.32),above(b,2.32),1.85,1.53,color,'vine');
        rail(above(a,2.99),above(b,2.99),1.43,.5,0x96b73f,'vine');
        // Grape bunches hang below the leaf line on the nearest trellises.
        if(j<=3)for(let i=0;i<3;i++){
          const q=a.clone().lerp(b,.16+i*.29);
          q.addScaledVector(t.sampleAt(s).tangent,-1.06);
          shape('grape',above(q,1.45),.33,.64,.34,pick([0x54254d,0x462051,0x70447a]));
        }
      }
    }
    for(let s=start+46;s<end-40;s+=31)cypress(ground(s,side,45),11+random()*9);
    // Double timber ranch fence along the road.
    for(let s=start+8;s<end-13;s+=5){
      const p=ground(s,side,2.9),q=ground(s+5,side,2.9);
      block(above(p,.94),.28,2.14,.28,0x764f34);
      for(const y of [.84,1.64])rail(above(p,y),above(q,y),.18,.24,0xb78150);
    }
  }

  // A fixed hillside courtyard. Local X runs along the facade, local +Z faces
  // the approaching bend. The whole building is behind the inside barrier.
  const yaw=-.32,c=Math.cos(yaw),sn=Math.sin(yaw);
  const P=(x,y,z)=>vec(-84+x*c+z*sn,96+y,395-x*sn+z*c);
  const part=(x,y,z,w,h,d,color)=>shape('mission',P(x,y,z),w,h,d,color,yaw);
  const clay=0xaf4825,cream=0xffe8bb,ochre=0xe4b477,wood=0x66372a,shade=0x422821;
  part(0,-8,0,117,16,41,0xc39260);
  part(0,.1,0,118,.6,42,ochre);
  for(let j=0;j<6;j++)part(0,-.15-j*.46,21+j*.63,13+j*.74,.5,.86,cream);
  for(const side of [-1,1])for(let i=0;i<9;i++){
    part(side*(10+i*5.8),.63,20,1.2,1.24,1.2,cream);
    part(side*(10+i*5.8),1.31,20,1.44,.22,1.44,clay);
  }
  for(const x of [-31,31]){
    part(x,5,-2,46,10,13,cream);
    part(x,4.55,4.6,45,8.1,.3,shade);
    // Recessed arches framed by pillars and voussoirs, with a shaded walkway.
    for(let j=-3;j<=3;j++){
      const center=x+j*6.4;
      part(center,3.35,4.84,4.25,6,.35,wood);
      for(const side of [-1,1]){
        const a=center+3.2*side;
        part(a,3.04,9,.84,5.6,1.45,cream);
        for(const y of [.84,5.69])part(a,y,9,1.2,.63,1.8,ochre);
      }
      for(let i=0;i<13;i++){
        const dx=(i-6)*.5,base=5.8+Math.sqrt(Math.max(0,2.83**2-dx*dx));
        part(center+dx,(base+10.4)/2,9,.51,10.4-base,1.48,cream);
      }
    }
    part(x,10.3,0,48,.6,22,wood);
    for(const dir of [-1,1]){
      shape('mission',P(x,12,dir*5.6),49,.68,12,clay,yaw,dir*.27);
      for(let i=-24;i<=24;i++)beam(P(x+i,13.9,0),P(x+i,10.7,dir*11.55),.23,0xe37537);
    }
    rail(P(x-25,13.95,0),P(x+25,13.95,0),.69,.63,0xcd5225);
  }
  part(0,9,0,18,18,21,cream);
  part(0,18.2,0,19,1.1,22,ochre);
  part(0,21.8,0,13,7.1,13,cream);
  for(const d of [-1,1])part(5.1*d,26,0,2.8,9,13,cream);
  part(0,31,0,13,2.7,13,cream);
  part(0,32.6,0,14,1,14,ochre);
  ball(P(0,33,0),7,6,7,clay);beam(P(0,38,0),P(0,41,0),.24,wood);
  part(0,40,0,2.5,.37,.37,wood);
  beam(P(0,30,5),P(0,27.4,5),.23,wood);
  shape('trunk',P(0,27.5,5),1.8,3,1.8,0xe9a932);
  shape('tank',P(0,26.15,5),2.13,.42,2.13,0xffc958);
  ball(P(0,25.7,5),.53,.65,.53,0x693d22);
  for(const [w,z,col] of [[4.7,10.51,ochre],[3.85,10.74,shade],[3.4,10.97,wood]]){
    part(0,3.3,z,w*2,6,.28,col);ball(P(0,6.3,z),w,w,.14,col,yaw);
  }
  part(0,5,11.21,.18,9.3,.21,shade);
  for(const y of [2,5,8])part(0,y,11.2,6.1,.24,.16,shade);
  for(const d of [-1,1]){
    cypress(P(d*60,-3,12),24);
    cypress(P(d*65,-3,8),18);
    for(let j=0;j<18;j++){
      const p=P(d*(6+j*2.8),1,12+Math.sin(j));
      shape('oak',p,2.4,1.45,1.6,0x43712c);
      shape('oak',above(p,1),1.6,.93,1.26,pick([0xd32b4a,0xd92170,0xfc5a72]));
    }
  }
  // Small outcrops and sage anchor the isolated trees on the inland side.
  for(let s=42;s<t.totalLength;s+=17+random()*27){
    const side=s<1130?-1:pick([-1,1]);
    if(rise(s,side)>0||!clear(s,side)||(side<0&&s>1780&&s<2050))continue;
    const d=10+random()*8;
    for(let i=0;i<5;i++){
      const p=ground(s+random()*9,side,d+random()*4);
      if(i<2)shape('stone',p,2.3,1.1+random()*1.7,2.1,pick([0xc39267,0x96775b,0xa07b64]),s+i);
      else shape('oak',p,1.6,1.07,1.8,pick([0x68834d,0x7c8e55,0x898531]));
    }
  }
  // Group the wildflowers into patches with open grass between them.
  for(let s=0;s<t.totalLength;s+=6){
    const side=pick([-1,1]);
    if(rise(s,side)>0||random()<.42)continue;
    for(let i=0;i<6;i++){
      const p=ground(s+random()*6,side,2+random()*5);
      ball(p,1.04,.49,.88,pick([0x83943d,0x949b35,0x759042]));
      for(let j=0;j<3;j++){
        const a=j*tau/3+s;
        shape('petals',vec(p.x+.46*Math.sin(a),p.y+.51+random()*.31,p.z+.48*Math.cos(a)),.28,.32,.28,pick([0xff630c,0xff8c00,0xffbf00]),a);
      }
    }
  }

  // Custom instanced shapes are shared by the whole circuit.
  const vine=new Box(1,1,1,1,1,5),a=vine.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
    a.setXYZ(i,x*(1+.23*Math.sin(22*z+4*y)),y+.14*Math.sin(28*z+3*x),z);
  }
  vine.computeVertexNormals();
  return {
    oak:{geo:foliage(),map:leaves()},vine:{geo:vine,map:leaves()},
    grape:{geo:new T.Cylinder(1,.2,1,6)},mission:{geo:new Box(1,1,1)}
  };
}
