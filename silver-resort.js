// Silver State - original, seeded, modelled resort architecture and baked materials.
// Nothing in this module changes the track, collisions, lighting, sky or other circuits.
const T2=Math.PI*2;
const randGen=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
const K={stone:0,granite:1,bronze:2,steel:3,glass:4,amethyst:5,gold:6,dark:7,
  room:8,litroom:9,blueroom:10,pinkroom:11,paver:12,roof:13,stripes:14,door:15};
// Four venue-specific paint/cladding schemes. Window hues remain distinct
// from the surrounding surfacing so the skyline reads as an illuminated strip.
const THEMES={
  coral:{stone:['#fff0bf','#f9a359','#bc4c40'],granite:['#ed4074','#96266b','#66153d'],bronze:['#fff2a2','#efad3c','#a65924'],steel:['#ecfafa','#7bd9e2','#3579ba'],glass:['#18375c','#3a93ba','#c0effa'],amethyst:['#5d2147','#bb3e7a','#ffc3df'],gold:['#602630','#e3a44e','#ffe9a6'],frame:'#fbe2a0',light:'#ffca6b'},
  aqua:{stone:['#defbff','#77e2d9','#2788ac'],granite:['#66c8ed','#2d67b5','#293c85'],bronze:['#fff7be','#f2c564','#c38633'],steel:['#ffebfa','#ccafe7','#6d6bb4'],glass:['#082b62','#158fbf','#b9faff'],amethyst:['#3b225a','#9674db','#d9cfff'],gold:['#28365b','#cba63e','#fff3a2'],frame:'#bdf6ff',light:'#62f8fa'},
  violet:{stone:['#ffe7fa','#e88fc7','#9b3eab'],granite:['#f05ea7','#a82986','#592565'],bronze:['#fef3bf','#e2a841','#a3642d'],steel:['#e2ecff','#a49deb','#6159bd'],glass:['#17265f','#3982c9','#c2eaff'],amethyst:['#312052','#7f4cdb','#e4bbff'],gold:['#733750','#ee9975','#ffddae'],frame:'#e2caff',light:'#ff91df'},
  mint:{stone:['#edffd3','#63d3a6','#2d9d91'],granite:['#4fcdbd','#198b9e','#1d506c'],bronze:['#fff5a7','#e0b63f','#a47728'],steel:['#ebf9fc','#95e4dc','#4e9eaa'],glass:['#104758','#27adaa','#c5ffe2'],amethyst:['#392850','#8d61a9','#d9bbf4'],gold:['#64532a','#d4ad39','#fff2a9'],frame:'#b9ffdc',light:'#ffd673'}
};
function materialAtlas(canvas,theme){
  const P=THEMES[theme];
  const S=256;
  return canvas(1024,1024,(g,W,H)=>{
    const r=randGen(310135),fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    function shade(a,b,c){const p=g.createLinearGradient(0,0,0,S);p.addColorStop(0,a);p.addColorStop(.36,b);p.addColorStop(1,c);fill(0,0,S,S,p)}
    function grain(n,hi,lo){
      for(let i=0;i<n;i++)fill(r()*S,r()*S,.7+r()*2.9,.7+r()*2.1,r()<.52?hi:lo);
    }
    function glass(lo,mid,hi){
      // One glazed bay per repeat, rather than eight-by-eight micro-grid.
      // Deep sill, enamel sash, broad sunset reflection and a bright interior
      // line resolve even when a distant tower occupies only 50 pixels.
      fill(0,0,S,S,lo);fill(7,8,242,240,'#121b40');
      shade(hi,mid,lo);fill(0,0,S,9,lo);fill(0,247,S,9,lo);fill(0,0,8,S,lo);fill(248,0,8,S,lo);
      const sky=g.createLinearGradient(14,35,240,234);
      sky.addColorStop(0,'#e8fdff72');sky.addColorStop(.28,'#dbe8ff00');sky.addColorStop(.32,'#def9ff44');sky.addColorStop(.7,'#160a2b18');sky.addColorStop(1,'#1a0b3c99');
      fill(12,15,232,226,sky);fill(16,12,224,4,P.frame);fill(13,13,4,222,'#f3f8e777');
      // A second vertically held pane; wide enough to avoid aliasing.
      fill(122,12,12,228,lo);fill(124,16,3,220,P.frame);fill(12,195,232,5,'#fff2b544');
      fill(19,215,98,13,P.light);fill(136,218,100,10,'#f6f1b45e');
      fill(8,238,240,7,lo);fill(9,241,238,3,P.frame);
      grain(1150,'#f9ded719','#1c0a2417');
    }
    for(let i=0;i<16;i++){
      g.save();g.translate(i%4*S,Math.floor(i/4)*S);g.beginPath();g.rect(0,0,S,S);g.clip();
      if(i===K.stone||i===K.granite||i===K.paver){
        const is=i===K.stone, pavement=i===K.paver;
        shade(...(is?P.stone:pavement?['#c7adae','#ad929c','#716987']:P.granite));
        grain(11500,is?'#fff7dc22':'#fee3c637',is?'#46334d22':'#110e2044');
        for(let j=0;j<4;j++){fill(0,j*64,S,2,'#160f2948');fill(0,j*64+2,S,1,'#ffe5c649');
          for(let k=-1;k<4;k++){let x=k*85+(j%2)*40;fill(x,j*64,1,64,'#231d3749');fill(x+1,j*64,1,64,'#ffdcaa32')}}
        if(i===K.granite)for(let j=0;j<24;j++){const x=r()*256,y=r()*256;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+25,y-10,x-18,y+28,x+54,y+40);g.lineWidth=1+r()*2;g.strokeStyle='#f3d4ff29';g.stroke()}
      }else if(i===K.bronze||i===K.steel){
        shade(...(i===K.bronze?P.bronze:P.steel));
        grain(4600,'#fff9eb23','#1b142735');for(let x=0;x<S;x+=64){fill(x,0,2,S,'#3f2a3b77');fill(x+2,0,1,S,'#fff1ce77');for(let y=15;y<S;y+=40){fill(x+6,y,4,4,'#50405f');fill(x+7,y,2,1,'#ffe8c8')}}
      }else if(i===K.glass)glass(...P.glass);
      else if(i===K.amethyst)glass(...P.amethyst);
      else if(i===K.gold)glass(...P.gold);
      else if(i===K.dark)glass('#15152f','#4666a4','#a4d4ee');
      else if(i>=K.room&&i<=K.pinkroom){
        shade(P.stone[0],P.granite[1],P.stone[2]);
        const palette=['#487fba','#fff2a4','#89edfb','#ffb6e1'];const col=palette[i-K.room];
        const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,i===K.room?'#192e5d':'#fff3ba');q.addColorStop(.14,col);q.addColorStop(.72,col);q.addColorStop(1,'#45345f');
        fill(17,18,222,216,q);fill(17,18,222,8,'#fff5da99');
        // Individual bay: drawn curtains, sill, diagonal sky glint, lamp and furnishings.
        for(const side of [-1,1])for(let j=0;j<10;j++){
          const x=side<0?18+j*5:239-j*5;
          fill(x,31,4,191,j%2?'#47395090':'#f0bca154');
        }
        if(i!==K.room){fill(91,177,53,56,'#5c4e5e80');fill(98,153,7,81,'#473a4a');g.beginPath();g.moveTo(78,153);g.lineTo(121,153);g.lineTo(113,133);g.lineTo(87,133);g.closePath();g.fillStyle='#fff4d3';g.fill()}
        g.beginPath();g.moveTo(30,28);g.lineTo(88,28);g.lineTo(239,206);g.lineTo(239,229);g.closePath();g.fillStyle='#d5edf12b';g.fill();
        fill(124,18,8,216,'#362842');fill(126,18,2,213,'#c4bcce');fill(17,231,222,6,'#100f24');fill(0,246,256,5,'#4f3e54');grain(700,'#fff0dc25','#33233520')
      }else if(i===K.roof){shade('#777088','#4e4965','#322f47');grain(8000,'#e9caed26','#1f152d33');for(let y=0;y<S;y+=32){fill(0,y,S,1,'#1b18314d');fill(0,y+1,S,1,'#998da040')}}
      else if(i===K.stripes){shade('#f9e6d6','#e6c8b4','#a88499');for(let x=0;x<S;x+=64)fill(x,0,32,S,'#f14783bb');grain(2500,'#fff3d220','#642f6930')}
      else {shade(P.granite[0],P.glass[1],P.glass[0]);
        // The double-door/showroom bay is physically framed in the podium;
        // show interiors, handles and reflected color at useful screen scale.
        for(let j=0;j<2;j++){const x=j*128;fill(x+7,7,114,240,'#162344');
          const q=g.createLinearGradient(x,12,x+114,237);q.addColorStop(0,P.glass[2]);q.addColorStop(.42,P.glass[1]);q.addColorStop(.76,'#253959');q.addColorStop(1,P.light);
          fill(x+13,13,102,224,q);fill(x+13,13,102,5,'#d9feff99');fill(x+59,22,6,198,P.frame);fill(x+23,177,76,10,P.light);fill(x+36,152,28,5,P.frame);fill(x+13,229,102,7,P.frame)}
      }
      g.restore();
    }
  });
}
function makeSite({T,t,mesh,vec}, origin, name, map) {
  const {P,angle}=origin, correction=4-P(0,0,0).y;
  const a=[],u=[],col=[],wa=[],wu=[],wc=[],g=[],gc=[];
  const illuminated=new Set([K.glass,K.amethyst,K.gold,K.litroom,K.blueroom,K.pinkroom,K.door]);
  const convert=q=>P(q[0],q[1]+correction,q[2]).toArray();
  const coords=[[0,0],[0,1],[1,1],[1,0]];
  function quad(q,k,shade=1,uv=coords){
    const lit=illuminated.has(k),positions=lit?wa:a,uvs=lit?wu:u,colors=lit?wc:col;
    for(const j of [0,1,2,0,2,3]){
      positions.push(...convert(q[j]));uvs.push(((k%4)*256+2+252*uv[j][0])/1024,1-(Math.floor(k/4)*256+2+252*(1-uv[j][1]))/1024);
      if(typeof shade==='number')colors.push(shade,shade,shade);else colors.push(...shade)
    }
  }
  function glow(q,c){const C=new T.Color(c);for(const j of [0,1,2,0,2,3]){g.push(...convert(q[j]));gc.push(C.r,C.g,C.b)}}
  function tile(q,k,nu=1,nv=1,shade=1){
    const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
    const interp=(x,y)=>mix(mix(q[0],q[3],x),mix(q[1],q[2],x),y);
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)quad([interp(i/nu,j/nv),interp(i/nu,(j+1)/nv),interp((i+1)/nu,(j+1)/nv),interp((i+1)/nu,j/nv)],k,shade)
  }
  function faces(x,X,y,Y,z,Z,cb){
    cb([[x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z]],0);
    cb([[X,y,Z],[X,Y,Z],[X,Y,z],[X,y,z]],1);
    cb([[X,y,z],[X,Y,z],[x,Y,z],[x,y,z]],2);
    cb([[x,y,Z],[x,Y,Z],[X,Y,Z],[X,y,Z]],3);
    cb([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],4);
  }
  function box(x,X,y,Y,z,Z,k,shade=1,tiled=14){
    faces(x,X,y,Y,z,Z,(q,i)=>tile(q,k,Math.max(1,Math.ceil(Math.hypot(...q[3].map((v,j)=>v-q[0][j]))/tiled)),Math.max(1,Math.ceil(Math.hypot(...q[1].map((v,j)=>v-q[0][j]))/tiled)),shade))
  }
  // Glazed rooms/shops set inside wall reveals on selected facades. Every
  // bay has a sill, thick colored splashback/trim and actual patterned glass.
  // Existing architecture is unchanged; omit existing front glazing when present.
  function glazeBox(x,X,y,Y,z,Z,{sides=[0,1,2,3],levels=1,pitch=7,style='shops',seed=1,margin=.13}={}){
    const rand=randGen(seed),vec=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),norm=[[-1,0,0],[1,0,0],[0,0,-1],[0,0,1]];
    const choose=()=>style==='shops'?K.door:(rand()<.37?K.room:rand()<.64?K.litroom:rand()<.55?K.blueroom:K.pinkroom);
    faces(x,X,y,Y,z,Z,(q,id)=>{
      if(!sides.includes(id)||id===4)return;
      const offset=(a,d)=>a.map((v,i)=>v+norm[id][i]*d),width=Math.hypot(...q[3].map((v,i)=>v-q[0][i])),bays=Math.max(1,Math.round(width/pitch));
      const at=(u,v,d)=>offset(vec(vec(q[0],q[3],u),vec(q[1],q[2],u),v),d);
      for(let j=0;j<levels;j++)for(let i=0;i<bays;i++){
        const l=(i+margin)/bays,r=(i+1-margin)/bays,b=(j+.13)/levels,t=(j+.88)/levels;
        // Broad dark reveal plus brightly glazed interior. Strong clean frame
        // line separates adjacent bays against the decorated surface.
        quad([at(l-.022/bays,b-.02/levels,.075),at(l-.022/bays,t+.02/levels,.075),at(r+.022/bays,t+.02/levels,.075),at(r+.022/bays,b-.02/levels,.075)],K.dark,.86);
        quad([at(l,b,.104),at(l,t,.104),at(r,t,.104),at(r,b,.104)],choose());
        quad([at(l,b-.025/levels,.18),at(l,b,.18),at(r,b,.18),at(r,b-.025/levels,.18)],K.bronze);
      }
    });
  }
  function glowbox(x,X,y,Y,z,Z,c){faces(x,X,y,Y,z,Z,q=>glow(q,c))}
  function rim(cx,cz,y,Y,rx,rz,dd,k,c,segments=48){
    for(let j=0;j<segments;j++){let a=j*T2/segments,b=(j+1)*T2/segments;const p=(a,y,rx,rz)=>[cx+rx*Math.cos(a),y,cz+rz*Math.sin(a)];const q=[p(a,y,rx,rz),p(a,Y,rx,rz),p(b,Y,rx,rz),p(b,y,rx,rz)];c?glow(q,c):quad(q,k);quad([p(a,Y,rx,rz),p(a,Y,rx-dd,rz-dd),p(b,Y,rx-dd,rz-dd),p(b,Y,rx,rz)],k)}
  }
  function taper(cx,cz,y,Y,rx,rz,RX,RZ,k,n=32,tiles=8){
    const p=(a,y,rx,rz)=>[cx+Math.cos(a)*rx,y,cz+Math.sin(a)*rz];
    for(let i=0;i<n;i++){let a=i*T2/n,b=(i+1)*T2/n;tile([p(a,y,rx,rz),p(a,Y,RX,RZ),p(b,Y,RX,RZ),p(b,y,rx,rz)],k,1,tiles);
      if(RX&&RZ)quad([[cx,Y,cz],p(a,Y,RX,RZ),p(b,Y,RX,RZ),[cx,Y,cz]],K.roof)}
  }
  function sign(label,sub,x,y,z,w,h,hue){
    const tx=origin.canvas(768,256,(ctx,W,H)=>{
      const r=randGen(label.length*678),grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#332137');grad.addColorStop(.47,'#181731');grad.addColorStop(1,'#4b2945');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      ctx.strokeStyle=hue;ctx.lineWidth=12;ctx.strokeRect(10,10,W-20,H-20);ctx.strokeStyle='#e9d4d3';ctx.lineWidth=2;ctx.strokeRect(23,23,W-46,H-46);
      for(let x=27;x<W-20;x+=26)for(const y of [28,H-28]){ctx.fillStyle=r()>.2?'#fff1ab':hue;ctx.beginPath();ctx.arc(x,y,3.8,0,T2);ctx.fill()}
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowBlur=15;ctx.shadowColor=hue;ctx.font='900 123px Georgia';ctx.fillStyle='#fff4d5';ctx.fillText(label,W/2,H*.45,W-72);ctx.shadowBlur=0;ctx.font='bold 27px Arial';ctx.fillStyle=hue;ctx.fillText(sub,W/2,H*.81,W-30)
    });
    box(x-.32,x+.32,y-h/2-.32,y+h/2+.32,z-w/2-.32,z+w/2+.32,K.bronze);
    const b=mesh(new T.Plane(w,h),new T.Basic({map:tx,side:T.double}));b.position.copy(P(x-.34,y+correction,z));b.rotation.y=angle-Math.PI/2;b.name=name+' architectural marquee';b.castShadow=false
  }
  function plaza(front,back,half){
    box(front,back,0,.55,-half,half,K.paver,1,12);
    // Fluted porte-cochere, steps, reflective gold trim and colored pavement pools.
    const b=front+16,halfW=Math.min(26,half*.66);
    for(let k=0;k<3;k++)box(b-5+k*1.6,b+16,.55,.85+k*.48,-halfW+k*.8,halfW-k*.8,K.granite);
    for(const z of [-halfW,-halfW*.5,halfW*.5,halfW]){box(b-2,b+1,.55,7,z-1,z+1,K.stone);box(b-2.3,b+1.3,.55,1.2,z-1.3,z+1.3,K.bronze);box(b-2.3,b+1.3,6.2,7,z-1.3,z+1.3,K.bronze)}
    box(b-6,b+19,7,9,-halfW-2,halfW+2,K.granite);box(b-7,b+20,8.6,9.7,-halfW-2.8,halfW+2.8,K.bronze);
    glowbox(b-7.36,b-7.03,8.9,9.3,-halfW-2.7,halfW+2.7,0xffb4cc);
    // A softly textured diffuse illumination on receiving plaza surface below marquee.
    for(let i=0;i<5;i++){let s=1-i*.12,z0=-halfW*.85+i*halfW*.14,z1=-z0,x0=b-10+i*1.4,x1=b-1-i*.15;
      quad([[x0,.564+i*.003,z0],[x1,.564+i*.003,z0],[x1,.564+i*.003,z1],[x0,.564+i*.003,z1]],K.paver,[.92+i*.12,.71+i*.065,.91+i*.06])}
  }
  function finish(){
    if(a.length){const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(a,3));geo.setAttribute('uv',new T.Attribute(u,2));geo.setAttribute('color',new T.Attribute(col,3));geo.computeVertexNormals();const m=mesh(geo,new T.Lit({map,vertexColors:true,side:T.double}));m.name=name+' - textured architecture';m.castShadow=false;m.receiveShadow=true;}
    if(wa.length){const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(wa,3));geo.setAttribute('uv',new T.Attribute(wu,2));geo.setAttribute('color',new T.Attribute(wc,3));geo.computeVertexNormals();
      // Light-responsive glass with a subtle self-lit interior encoded in the
      // same glass artwork, not flat neon rectangles or high-cost lights.
      const m=mesh(geo,new T.Lit({map,emissive:0xdde6ff,emissiveMap:map,emissiveIntensity:.50,vertexColors:true,side:T.double}));m.name=name+' - illuminated glazed bays';m.castShadow=false;m.receiveShadow=true;}
    if(g.length){const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(g,3));geo.setAttribute('color',new T.Attribute(gc,3));const m=mesh(geo,new T.Basic({vertexColors:true,side:T.double}));m.name=name+' - neon trim';m.castShadow=false;m.receiveShadow=false}
  }
  return {quad,box,glazeBox,tile,rim,taper,glow,glowbox,sign,plaza,finish};
}
// Locally built original architecture, one mesh per opaque material atlas and one neon mesh per district.
// +x side is the exterior of the closed Silver State course; all roofs are well outside driving clearance.
export function buildSilverResorts(api){
  const {T,t,mesh,vec,canvas,stage}=api,atlases=Object.fromEntries(Object.keys(THEMES).map(k=>[k,materialAtlas(canvas,k)])),create=(s,d,name,theme)=>makeSite(api,{...stage(s,d),canvas},name,atlases[theme]);
  const rng=randGen(745883);const window=()=>{let r=rng();return r<.25?K.room:r<.68?K.litroom:r<.87?K.blueroom:K.pinkroom};
  const cyan=0x69eeff,pink=0xff4596,gold=0xffd374;
  // Sunburst motor inn, a broad retro porte-cochere and scalloped mid-century motel wing.
  {
    const s=create(336,128,'Sunburst Resort','coral');
    s.plaza(-37,24,56);
    s.box(-2,20,.55,16,-55,55,K.granite);s.box(-2.3,20.3,14.5,16.8,-56,56,K.stone);
    for(let j=0;j<3;j++)for(let i=0;i<21;i++){
      let z=-53+i*5,y=2+j*4.15;
      s.quad([[-2.4,y,z],[-2.4,y+3.5,z],[-2.4,y+3.5,z+4.6],[-2.4,y,z+4.6]],window())
    }
    for(let j=0;j<3;j++){s.box(-6,-2,4+j*4.15,4.6+j*4.15,-56,56,K.stone);s.glowbox(-6.15,-6,4.35+j*4.15,4.55+j*4.15,-56,56,j===2?pink:cyan)}
    s.glazeBox(-2,20,.55,14,-55,55,{sides:[1,2,3],levels:3,pitch:5,style:'rooms',seed:421});
    // Curved ballroom with shallow domed roof, vertical drum glass wrapping all sides.
    s.taper(19,0,16,36,22,31,22,31,K.gold,48,2);s.rim(19,0,36,38,22.7,31.7,1,K.bronze,gold);
    s.taper(19,0,38,49,21,30,9,14,K.bronze,36,2);s.taper(19,0,49,54,9,14,0,0,K.bronze,36,1);
    s.sign('SUNBURST','DANCE  •  DINE  •  DREAM',-4,20,0,36,10,'#ffc457');s.finish()
  }
  // Diamond pyramid, full reflective panel geometry with basal convention center and illuminated corner ribs.
  {
    const s=create(650,153,'Neon Pharaoh','aqua');
    s.plaza(-66,52,69);
    s.box(-54,54,.6,13,-61,61,K.granite);s.box(-55,55,12.7,14.5,-62,62,K.bronze);
    const corners=[[-49,-53],[-49,53],[49,53],[49,-53]],apex=[0,91,0],base=14.5;
    for(let k=0;k<4;k++){
      const [x,z]=corners[k],[X,Z]=corners[(k+1)%4];const p=[x,base,z],q=[X,base,Z];const pt=(t,v)=>[(x+(X-x)*t)*(1-v),base+(91-base)*v,(z+(Z-z)*t)*(1-v)];
      for(let i=0;i<11;i++)for(let j=0;j<16;j++)s.quad([pt(j/16,i/11),pt(j/16,(i+1)/11),pt((j+1)/16,(i+1)/11),pt((j+1)/16,i/11)],(i+j+k)%8===0?K.amethyst:(i*3+j*7+k)%11===0?K.gold:K.glass);
      // luminous illuminated edge strips on each triangular sloping facet
      s.glow([pt(0,0),pt(0,1),pt(.013,1),pt(.013,0)],cyan);s.glow([pt(.987,0),pt(.987,1),pt(1,1),pt(1,0)],gold);
    }
    s.taper(0,0,91,97,1.4,1.4,0,0,K.bronze,12,1);
    for(let j=-4;j<=4;j++)s.box(-56,-54,.6,12,j*11-1,j*11+1,K.bronze)
    s.glazeBox(-54,54,1.4,11,-61,61,{pitch:11,sides:[0,1,2,3],seed:667});
    s.sign('PHARAOH','SUNSET PALACE',-56,10,0,41,11,'#73e6f0');s.finish()
  }
  // Sweeping crescent hotel rows with actual balcony projections and varied illuminated room bays.
  {
    const s=create(814,139,'Moonrise Hotel','violet');
    s.plaza(-42,38,69);
    s.box(-15,33,.55,12,-65,65,K.granite);s.box(-16,34,11.8,14,-66,66,K.bronze);
    s.glazeBox(-15,33,.65,11.6,-65,65,{pitch:9,seed:891});
    const count=26,levels=13,span=130;
    function p(i,y,front){const z=-span/2+i*span/count,x=14-25*Math.cos((i/count-.5)*Math.PI)+front;return [x,y,z]}
    for(let i=0;i<count;i++){
      let f=levels-(i<3||i>22?3:0),Y=14+f*4.7;
      for(let j=0;j<f;j++){
        let y=14+j*4.7;
        s.quad([p(i,y,0),p(i,y+3.8,0),p(i+1,y+3.8,0),p(i+1,y,0)],window(),.93);
        s.quad([p(i,y+3.8,0),p(i,y+4.7,0),p(i+1,y+4.7,0),p(i+1,y+3.8,0)],K.granite);
        s.quad([p(i,y+.12,-4),p(i,y+.12,0),p(i+1,y+.12,0),p(i+1,y+.12,-4)],K.stone);
        s.quad([p(i,y+.12,-4),p(i,y+.66,-4),p(i+1,y+.66,-4),p(i+1,y+.12,-4)],K.bronze);
        if(j%3===0)s.glow([p(i,y+.4,-4.035),p(i,y+.6,-4.035),p(i+1,y+.6,-4.035),p(i+1,y+.4,-4.035)],j%2?pink:cyan)
      }
      s.tile([p(i,14,29),p(i,Y,29),p(i+1,Y,29),p(i+1,14,29)],K.amethyst,1,8);
      s.quad([p(i,Y,-4),p(i,Y,29),p(i+1,Y,29),p(i+1,Y,-4)],K.roof);
      s.quad([p(i,Y-1,-4),p(i,Y+1.8,-4),p(i+1,Y+1.8,-4),p(i+1,Y-1,-4)],K.steel);
      s.glow([p(i,Y+1,-4.06),p(i,Y+1.65,-4.06),p(i+1,Y+1.65,-4.06),p(i+1,Y+1,-4.06)],pink);
      if(i===0||i===count-1||i===3||i===23)s.tile([p(i,14,0),p(i,Y,0),p(i,Y,29),p(i,14,29)],K.steel,3,6);
    }
    s.sign('MOONRISE','SUPER CLUB & SKY SUITES',-18,12,0,42,10,'#ffa1d8');s.finish()
  }
  // Separate skyline far behind the moving observation wheel so its silhouetted cabins still read.
  {
    const s=create(1019,196,'Starlight Arcade','violet');
    s.plaza(-20,25,45);
    s.box(-7,35,.55,19,-45,45,K.stone);s.box(-8,36,18.4,20.4,-46,46,K.bronze);
    for(let i=-3;i<=3;i++){const z=i*13;s.box(-8,-7,1,18,z-1.1,z+1.1,K.granite);
      s.quad([[-8.1,3,z+1.4],[-8.1,15,z+1.4],[-8.1,15,z+11.5],[-8.1,3,z+11.5]],K.door)}
    s.glazeBox(-7,35,1.2,17.8,-45,45,{sides:[1,2,3],pitch:11,seed:115});
    for(const z of [-32,32]){s.taper(14,z,20,42,13,13,13,13,K.gold,24,3);s.taper(14,z,42,56,13,13,1,1,K.bronze,24,1);s.rim(14,z,41,42,13.4,13.4,.5,K.steel,cyan,24)}
    s.sign('STARLIGHT','GRAND ARCADE',-9.1,18,0,33,9,'#ff7abc');s.finish()
  }
  // Tall, splayed sky needle and an illuminated disc globe, visible before the next bend.
  {
    const s=create(1239,161,'Skylark Needle','aqua');
    s.plaza(-43,37,51);
    s.box(-29,29,.55,14,-48,48,K.granite);s.box(-30,30,13.5,15.7,-49,49,K.steel);
    s.glazeBox(-29,29,1,13,-48,48,{pitch:9.2,seed:1239});
    s.taper(5,0,15,100,10,10,4,4,K.stone,32,9);
    // Outer interrupted vertical aluminum rib structure follows tapered core.
    for(let i=0;i<8;i++){const a=i*T2/8,X=Math.cos(a),Z=Math.sin(a);
      const q=[[(10.2*X)+5,15,10.2*Z],[(4.2*X)+5,100,4.2*Z],[(4.2*X)+5+.92,100,4.2*Z+.75],[(10.2*X)+5+.92,15,10.2*Z+.75]];
      s.quad(q,K.steel);if(i%2===0)s.glow(q.map(p=>[p[0]-.05,p[1],p[2]-.04]),cyan)
    }
    s.taper(5,0,92,101,7,7,27,27,K.steel,48,1);s.taper(5,0,101,112,27,27,27,27,K.dark,48,1);
    s.rim(5,0,100.5,102,27.5,27.5,1,K.bronze,cyan);
    s.rim(5,0,110.9,112.1,27.7,27.7,1,K.bronze,pink);
    s.taper(5,0,112,120,27,27,9,9,K.steel,48,1);s.taper(5,0,120,150,2,2,.35,.35,K.bronze,16,3);
    s.rim(5,0,141,143,1.5,1.5,.25,K.bronze,pink,16);
    s.sign('SKYLARK','OBSERVATION & SUPPER CLUB',-31,14,0,34,10,'#73edff');s.finish()
  }
  // Finned Art Deco high-rise, a tiered stepped skyline with crowned arches rather than repeated boxes.
  {
    const s=create(1561,150,'Comet Royale','coral');
    s.plaza(-39,37,66);
    s.box(-24,33,.55,16,-57,57,K.granite);s.box(-25,34,15.3,17.8,-58,58,K.bronze);
    s.glazeBox(-24,33,1.2,14.5,-57,57,{pitch:8.75,seed:1561});
    for(const [z,h,w] of [[-35,55,26],[0,93,32],[35,65,26]]){
      const x=-8;
      s.box(x,x+25,17,h,z-w/2,z+w/2,K.stone);
      const n=Math.floor(w/4.4);
      for(let j=0;j<Math.floor((h-19)/4.7);j++)for(let k=0;k<n;k++){
        let zz=z-w/2+1.1+k*(w-1.4)/n,y=18+j*4.7;
        s.quad([[x-.12,y,zz],[x-.12,y+3.28,zz],[x-.12,y+3.28,zz+(w-1.4)/n-1],[x-.12,y,zz+(w-1.4)/n-1]],window())
      }
      s.glazeBox(x,x+25,17,h,z-w/2,z+w/2,{sides:[1,2,3],levels:Math.floor((h-19)/4.7),pitch:4.6,style:'rooms',seed:337+z});
      for(let k=0;k<=n;k++){const iz=z-w/2+.65+k*(w-1.3)/n;s.box(x-1,x,17,h,iz-.38,iz+.38,K.bronze)}
      for(const d of [-1,1]){s.box(x-1.2,x-1,19,h-2,z+d*(w/2)-.33,z+d*(w/2)+.33,K.bronze);s.glowbox(x-1.26,x-1.19,21,h-2,z+d*(w/2)-.13,z+d*(w/2)+.13,d===1?pink:cyan)}
      for(let k=0;k<3;k++){const shrink=1-k*.21;s.box(x+k*3,x+25-k*3,h+k*4,h+(k+1)*4,z-w/2*shrink,z+w/2*shrink,K.bronze);s.glowbox(x+k*3-.13,x+k*3-.02,h+k*4+3,h+k*4+3.45,z-w/2*shrink,z+w/2*shrink,gold)}
      if(z===0){s.taper(4,z,h+12,h+28,6,6,.3,.3,K.steel,24,2);s.rim(4,z,h+26,h+28,1.3,1.3,.4,K.steel,pink,12)}
    }
    s.sign('COMET ROYALE','MIDNIGHT SHOWROOM',-26.3,16,0,41,10,'#ffb46d');s.finish()
  }
  // Secondary districts complete the city band without hiding the cowboy,
  // grandstands, original motor lodge pylons or wheel.
  function liner(s,front,back,z0,z1,top,levels,kind=K.granite){
    const base=12,step=(top-base)/levels;
    s.box(front,back,base,top,z0,z1,kind);
    const bays=Math.max(4,Math.floor((z1-z0)/5.2)),pitch=(z1-z0)/bays;
    for(let j=0;j<levels;j++)for(let k=0;k<bays;k++){
      const z=z0+k*pitch+.52,y=base+j*step+.4;
      s.quad([[front-.08,y,z],[front-.08,y+step-.85,z],[front-.08,y+step-.85,z+pitch-1.1],[front-.08,y,z+pitch-1.1]],window())
    }
    s.glazeBox(front,back,base,top,z0,z1,{sides:[1,2,3],levels,pitch:5.2,style:'rooms',seed:Math.round(top*100)});
    for(let j=1;j<=levels;j++){
      let y=base+j*step;s.box(front-1.6,front,y-.65,y,z0-.45,z1+.45,K.steel);
      if(j%3===0)s.glowbox(front-1.67,front-1.59,y-.44,y-.17,z0-.45,z1+.45,j%2?pink:cyan)
    }
    for(let k=0;k<=bays;k++){
      const z=z0+k*pitch;s.box(front-.78,front,base,top,z-.21,z+.21,K.bronze)
    }
  }
  function podium(s,front,back,half,c=gold){
    s.plaza(front-12,back+4,half+4);
    s.box(front,back,.55,12,-half,half,K.granite);
    s.box(front-2,back+2,10.5,12.8,-half-1.5,half+1.5,K.bronze);
    const count=Math.floor(half*2/7.8);
    for(let i=0;i<count;i++){
      let z=-half+i*half*2/count;
      s.quad([[front-.09,1.1,z+.55],[front-.09,9.2,z+.55],[front-.09,9.2,z+half*2/count-.55],[front-.09,1.1,z+half*2/count-.55]],K.door)
      s.box(front-.9,front,1,10.6,z-.21,z+.21,K.stone)
    }
    s.glazeBox(front,back,.55,11.6,-half,half,{sides:[1,2,3],pitch:8.2,seed:Math.round(half*100)});
    s.glowbox(front-2.14,front-2.02,11.35,11.8,-half-1.5,half+1.5,c)
    s.glowbox(front-.36,front-.25,9.6,9.95,-half+.5,half-.5,c)
  }
  // Theatre and scalloped convention annex frame the far side of the hero.
  {
    const s=create(116,223,'Desert Star Theatre','violet');
    podium(s,-33,36,50,pink);
    s.taper(14,0,12,54,32,47,29,44,K.amethyst,56,6);
    s.rim(14,0,53.1,55,29.5,44.5,.7,K.bronze,pink,56);
    s.taper(14,0,55,69,29,44,6,12,K.bronze,56,3);
    s.taper(14,0,69,74,6,12,0,0,K.bronze,32,1);
    liner(s,-16,12,-48,-30,45,6,K.stone);
    liner(s,-13,9,29,50,39,5,K.stone);
    s.sign('DESERT STAR','CASINO THEATRE',-35.2,15,0,36,9,'#ff87c8');s.finish()
  }
  // Stepped mid-century hotel, sunshade ledges and aerodynamic wing.
  {
    const s=create(225,146,'Atomic Sands Suites','aqua');
    podium(s,-28,38,32,cyan);
    liner(s,-7,22,-30,-4,64,10,K.stone);
    liner(s,-15,16,2,30,45,6,K.steel);
    s.box(-9,24,62.6,66,-31,-3,K.bronze);s.glowbox(-9.1,-9.02,64.6,65.1,-31,-3,cyan);
    s.taper(6,-17,66,79,14,13,1,1,K.bronze,32,3);
    s.rim(6,-17,78,79,1.5,1.5,.4,K.steel,pink,12);
    s.box(-17,18,44.2,46.3,1,31,K.granite);
    s.sign('ATOMIC SANDS','VACANCY  •  24 HRS',-30.2,14,0,30,9,'#81fffc');s.finish()
  }
  // Continuation behind the eastern grandstand; canopy and pylon remain clear.
  {
    const s=create(469,140,'Copper Canyon Hotel','coral');
    podium(s,-38,36,56,gold);
    for(const [z,h,r,kk] of [[-32,63,21,K.gold],[21,78,26,K.amethyst]]){
      const cx=6;
      s.taper(cx,z,12,h,r,r*.68,r,r*.68,kk,40,10);
      for(let y=17;y<h-2;y+=5)s.rim(cx,z,y,y+.68,r+.42,r*.68+.42,.4,K.bronze,null,40)
      s.rim(cx,z,h,h+1.6,r+.9,r*.68+.9,.65,K.bronze,z>0?pink:gold,40);
      s.taper(cx,z,h+1.6,h+12,r,r*.68,r*.36,r*.27,K.steel,40,2);
      s.rim(cx,z,h+10.5,h+12,r*.37,r*.28,.3,K.bronze,cyan,24)
    }
    s.box(-26,-10,12,18,-51,51,K.granite);s.glowbox(-26.07,-26,15.9,16.35,-51,51,gold);
    s.sign('COPPER CANYON','HOTEL AND RESORT',-40.2,16,0,39,10,'#ffd88e');s.finish()
  }
  // Late-lap skyline: illuminated frontage, conical glass crown and terraces.
  {
    const s=create(1371,127,'Lucky Oasis','mint');
    podium(s,-37,33,49,pink);
    liner(s,-12,24,-45,-15,61,9,K.stone);
    s.taper(13,7,12,56,24,29,24,29,K.gold,48,6);
    for(let y=18;y<56;y+=5.4)s.rim(13,7,y,y+.65,24.35,29.35,.65,K.bronze,y%3===0?gold:null,48)
    s.rim(13,7,55,57,25.2,30.2,.75,K.bronze,pink,48);
    s.taper(13,7,57,76,24,29,2,2,K.amethyst,48,3);
    s.rim(13,7,74.5,76,2.4,2.4,.3,K.bronze,cyan,24);
    s.box(-14,26,60,63,-47,-13,K.bronze);s.glowbox(-14.12,-14,61.5,62,-47,-13,cyan);
    s.sign('LUCKY OASIS','DINE • PLAY • STAY',-39.2,16,0,38,10,'#ff86c4');s.finish()
  }

}

