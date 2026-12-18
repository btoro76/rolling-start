// Original Blackwater wetland waterfront art. Local model Y=0 is the actual
// bayou water level (world y=10.6); decks, posts, hulls and lamps are grounded.
const TAU=Math.PI*2;
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
const K={deck:0,pile:1,raw:2,red:3,green:4,cream:5,roof:6,rustroof:7,glass:8,door:9,steel:10,tank:11,hull:12,blueHull:13,rope:14,net:15};
function materials(canvas){
  const C=512;
  return canvas(2048,2048,(g,w,h)=>{
    const r=rng(429505),rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
    function ramp(a,b,c){const q=g.createLinearGradient(0,0,0,C);q.addColorStop(0,a);q.addColorStop(.38,b);q.addColorStop(1,c);rect(0,0,C,C,q)}
    function dots(n,hi,lo){for(let i=0;i<n;i++)rect(r()*C,r()*C,.5+r()*3,.6+r()*4,r()<.5?hi:lo)}
    function grain(base,top,bottom,paint,horizontal){
      ramp(top,base,bottom);
      const W=horizontal?C:64,H=horizontal?55:C,n=horizontal?10:8;
      for(let j=0;j<n;j++){
        g.save();g.translate(horizontal?0:j*W,horizontal?j*H:0);
        const grad=g.createLinearGradient(0,0,horizontal?0:W,horizontal?H:0);
        grad.addColorStop(0,'#30241864');grad.addColorStop(.06,'#e9d5b861');grad.addColorStop(.44,'#c4aa8a0d');grad.addColorStop(.94,'#130c1865');rect(0,0,W,H,grad);
        for(let k=0;k<50;k++){
          const u=r()*W,v=r()*H;
          g.beginPath();g.strokeStyle=r()<.55?'#3023183e':'#e7d5b832';g.lineWidth=.5+r()*1.5;
          g.moveTo(u,v);g.bezierCurveTo(u+(horizontal?35:5),v+(horizontal?5:35),u+(horizontal?90:-3),v+(horizontal?-3:90),u+(horizontal?175:4),v+(horizontal?4:175));g.stroke();
          if(paint&&r()<.37){g.fillStyle='#77553483';g.beginPath();g.ellipse(u,v,1+r()*4,1+r()*3,r()*3,0,TAU);g.fill();}
        }
        for(const v of [9,C-13]){rect(horizontal?v:7,horizontal?7:v,3,3,'#2c2521');rect(horizontal?v:7,horizontal?8:v+1,1,1,'#ddc6a0')}
        g.restore();
      }
      for(let j=0;j<21;j++){let x=r()*C,y=r()*C;g.beginPath();g.ellipse(x,y,3+r()*8,1+r()*3,r()*TAU,0,TAU);g.strokeStyle='#35271877';g.lineWidth=1.5;g.stroke();g.beginPath();g.ellipse(x,y,2,1,0,0,TAU);g.fillStyle='#2a241d88';g.fill()}
      dots(10500,'#f3dfc423','#201b2529');
    }
    for(let i=0;i<16;i++){
      g.save();g.translate(i%4*C,Math.floor(i/4)*C);g.beginPath();g.rect(0,0,C,C);g.clip();
      if(i===K.deck)grain('#7e583b','#a78351','#4a362a',false,false);
      else if(i===K.pile)grain('#534832','#7e6741','#30291f',false,false);
      else if(i===K.raw)grain('#9a7853','#b99b69','#604832',false,true);
      else if(i===K.red)grain('#9d4a39','#bf6e4e','#602f29',true,true);
      else if(i===K.green)grain('#3f7570','#76a594','#294c47',true,true);
      else if(i===K.cream)grain('#c6a365','#e4cda0','#8f7545',true,true);
      else if(i===K.roof||i===K.rustroof||i===K.steel||i===K.tank){
        const tank=i===K.tank,red=i===K.rustroof;
        const c=tank?['#e7d7a8','#c0b49b','#95856b']:red?['#a27254','#876050','#553e39']:['#abb8b7','#6b7d7f','#3c4d4d'];
        ramp(...c);
        for(let x=0;x<C;x+=tank?128:32){
          const q=g.createLinearGradient(x,0,x+(tank?128:32),0);
          q.addColorStop(0,'#151c2670');q.addColorStop(.08,'#e9eac67d');q.addColorStop(.34,'#c8dbdd08');q.addColorStop(.91,'#16202783');q.addColorStop(1,'#171b241c');rect(x,0,tank?128:32,C,q);
          for(let y=16;y<C;y+=92){rect(x+5,y,5,5,'#4a3930');rect(x+5,y,3,2,'#e6d4bd');
            const rust=g.createLinearGradient(x+6,y,x+6,y+43);rust.addColorStop(0,'#ca734a66');rust.addColorStop(1,'#98472f00');rect(x+4,y+4,9,40,rust)}
        }
        dots(10000,'#f8e4b522','#3b221f37');
        for(let j=0;j<75;j++){let x=r()*C,y=r()*C,W=r()*22,H=r()*75;const p=g.createRadialGradient(x,y,0,x,y,Math.max(W,H));p.addColorStop(0,'#8c4c3b42');p.addColorStop(1,'#682e2500');rect(x-W,y-H,W*2,H*2,p)}
      }else if(i===K.glass){
        ramp('#f8d8a3','#e8a463','#795e52');rect(8,7,496,498,'#493b29');
        const p=g.createLinearGradient(8,8,510,502);p.addColorStop(0,'#fce0a5');p.addColorStop(.4,'#e3ac70');p.addColorStop(1,'#885a45');
        rect(26,20,460,474,p);
        for(const d of [0,1])for(let j=0;j<9;j++){let x=d?484-j*13:28+j*13;rect(x,28,8,460,j%2?'#8f5f4970':'#ffdfb054')}
        rect(222,19,19,472,'#67483b');rect(20,258,464,13,'#6e493a');
        g.beginPath();g.moveTo(30,35);g.lineTo(95,35);g.lineTo(480,422);g.lineTo(480,479);g.closePath();g.fillStyle='#eaf2dc3a';g.fill();
        rect(329,354,94,128,'#593e3592');rect(367,280,7,110,'#464031');g.fillStyle='#fff0ba';g.beginPath();g.moveTo(339,305);g.lineTo(396,305);g.lineTo(385,271);g.lineTo(351,271);g.closePath();g.fill();
      }else if(i===K.door){
        grain('#767c64','#a89e72','#404c42',true,false);rect(22,20,468,473,'#32392f');rect(35,31,442,450,'#72896e');
        rect(58,50,396,185,'#30483e');rect(67,61,378,163,'#749794');rect(248,53,9,180,'#324e43');
        rect(60,272,392,180,'#4b674f');rect(70,283,372,156,'#809278');rect(420,244,25,9,'#d5bd79');dots(4600,'#ffedc026','#3c382428');
      }else if(i===K.hull||i===K.blueHull){
        ramp(i===K.hull?'#f2dfb4':'#8fbdb8',i===K.hull?'#c0b599':'#527e81',i===K.hull?'#756b62':'#304b4c');rect(0,89,C,19,'#a94e34');rect(0,109,C,6,'#f5d8a9');rect(0,408,C,46,'#564535');dots(6300,'#e7f1dd20','#47332426');
        for(let j=0;j<45;j++){let x=r()*C,y=410+r()*79;rect(x,y,5+r()*25,1,'#936e4e58')}
      }else if(i===K.rope){ramp('#b8a580','#877750','#645333');for(let j=-C;j<C*2;j+=27){g.strokeStyle='#403b3266';g.lineWidth=4;g.beginPath();g.moveTo(j,0);g.lineTo(j+C,C);g.stroke()}dots(7800,'#e8d5a92c','#302a222a')}
      else {ramp('#777149','#555438','#3c3c2d');for(let j=-C;j<2*C;j+=36){g.strokeStyle='#dcca9177';g.lineWidth=3;g.beginPath();g.moveTo(j,0);g.lineTo(j+C,C);g.stroke();g.beginPath();g.moveTo(j+C,0);g.lineTo(j,C);g.stroke()}dots(5800,'#b7ac7c26','#211c1637')}
      g.restore();
    }
  })
}
function buildSite(api,s,d,side,name,atlas,ref){
  const {T,t,mesh,canvas,stage}=api,{P,angle}=stage(s,d),correction=10.6-P(0,0,0).y;
  // Model X across the dock frontage, +Z away from the road.
  const world=v=>P(side*v[2],v[1]+correction,-side*v[0]);
  const a=[],uv=[],c=[],em=[],euv=[];
  const coords=[[0,0],[0,1],[1,1],[1,0]];
  function part(q,k,shade=1,lit=false,tex=coords,tri=false){
    const idx=tri?[0,1,2]:[0,1,2,0,2,3];
    for(const i of idx){const p=world(q[i]),x=((k%4)*512+3+506*tex[i][0])/2048,y=1-(Math.floor(k/4)*512+3+506*(1-tex[i][1]))/2048;
      if(lit){em.push(...p.toArray());euv.push(x,y)}else{a.push(...p.toArray());uv.push(x,y);c.push(shade,shade,shade)}}
  }
  const qd=(q,k,sh=1)=>part(q,k,sh);
  function tile(q,k,nu=1,nv=1,shade=1){
    const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
    const p=(x,y)=>mix(mix(q[0],q[3],x),mix(q[1],q[2],x),y);
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)qd([p(i/nu,j/nv),p(i/nu,(j+1)/nv),p((i+1)/nu,(j+1)/nv),p((i+1)/nu,j/nv)],k,shade)
  }
  function box(x,X,y,Y,z,Z,k,til=7,sh=1){
    const q=[[[x,y,z],[x,Y,z],[X,Y,z],[X,y,z]],[[X,y,Z],[X,Y,Z],[x,Y,Z],[x,y,Z]],[[x,y,Z],[x,Y,Z],[x,Y,z],[x,y,z]],[[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],[[x,Y,z],[x,Y,Z],[X,Y,Z],[X,Y,z]]];
    for(const v of q)tile(v,k,Math.max(1,Math.ceil(Math.hypot(...v[3].map((n,i)=>n-v[0][i]))/til)),Math.max(1,Math.ceil(Math.hypot(...v[1].map((n,i)=>n-v[0][i]))/til)),sh)
  }
  function tube(x,z,y,Y,r,R,k,n=18,segments=1){
    const pt=(a,b,r)=>[x+Math.cos(a)*r,b,z+Math.sin(a)*r];
    for(let i=0;i<n;i++){let a=i*TAU/n,b=(i+1)*TAU/n;tile([pt(a,y,r),pt(a,Y,R),pt(b,Y,R),pt(b,y,r)],k,1,segments);
      if(R>0)part([[x,Y,z],pt(a,Y,R),pt(b,Y,R)],k,1,false,coords,true)}
  }
  function girder(A,B,r,k,n=7){
    const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],l=Math.hypot(dx,dy,dz)||1;
    let u=Math.abs(dy/l)>.95?[1,0,0]:[dz,0,-dx];const n1=Math.hypot(...u)||1;u=u.map(v=>v/n1);
    let v=[dy/l*u[2]-dz/l*u[1],dz/l*u[0]-dx/l*u[2],dx/l*u[1]-dy/l*u[0]];
    const p=(a,P)=>P.map((x,i)=>x+r*(u[i]*Math.cos(a)+v[i]*Math.sin(a)));
    for(let i=0;i<n;i++){let x=i*TAU/n,y=(i+1)*TAU/n;tile([p(x,A),p(x,B),p(y,B),p(y,A)],k,1,Math.max(1,Math.ceil(l/8)))}
  }
  function lamp(x,z,h=7.2){
    box(x-.26,x+.26,-.6,h,z-.26,z+.26,K.pile);
    box(x-.4,x+.4,h,h+.22,z-.4,z+.4,K.steel);
    const L=h+.22,H=h+1.32,w=.35;
    for(const q of [[[x-w,L,z-w],[x-w,H,z-w],[x+w,H,z-w],[x+w,L,z-w]],[[x+w,L,z+w],[x+w,H,z+w],[x-w,H,z+w],[x-w,L,z+w]],[[x-w,L,z+w],[x-w,H,z+w],[x-w,H,z-w],[x-w,L,z-w]],[[x+w,L,z-w],[x+w,H,z-w],[x+w,H,z+w],[x+w,L,z+w]]])part(q,K.glass,1,true)
    tube(x,z,H,H+.42,.56,.05,K.steel,6);
    // Art-directed falloff on the separate receiving water plane.
    const m=mesh(new T.Plane(10,19),new T.Basic({map:ref,transparent:true,opacity:.9,depthWrite:false,side:T.double}));
    m.position.copy(world([x,.043,z-3]));m.rotation.x=-Math.PI/2;m.rotation.z=angle;m.name=name+' - lantern reflected on water';m.renderOrder=2;m.castShadow=false
  }
  function deck(x,X,z,Z,h=3.05){
    box(x,X,h-.52,h,z,Z,K.deck,4);
    for(let i=x;i<=X+.1;i+=4.8)for(let j=z;j<=Z+.1;j+=5.4)tube(i,j,-1,h+.14,.3,.27,K.pile,9,2);
    for(let i=x;i<X;i+=5.2)girder([i,h-.96,z],[i,h-.96,Z],.29,K.pile);
    for(let j=z;j<Z;j+=5.3)girder([x,h-.88,j],[X,h-.88,j],.3,K.pile)
  }
  function railing(x,X,z,Z,h=3.05){
    girder([x,h+1.45,z],[X,h+1.45,Z],.13,K.raw,5);girder([x,h+.75,z],[X,h+.75,Z],.09,K.pile,6)
    let l=Math.hypot(X-x,Z-z),n=Math.ceil(l/3);for(let i=0;i<=n;i++){let q=i/n,A=x+(X-x)*q,B=z+(Z-z)*q;box(A-.17,A+.17,h,h+1.62,B-.17,B+.17,K.pile)}
  }
  function sign(label,sub,x,y,z,w,h,color){
    const tex=canvas(768,240,(g,W,H)=>{
      const r=rng(label.length*109),p=g.createLinearGradient(0,0,0,H);p.addColorStop(0,'#f2db9c');p.addColorStop(1,'#c7a46e');g.fillStyle=p;g.fillRect(0,0,W,H);
      g.strokeStyle=color;g.lineWidth=12;g.strokeRect(10,10,W-20,H-20);g.lineWidth=3;g.strokeRect(26,26,W-52,H-52);
      for(let i=0;i<800;i++){g.fillStyle=r()>.5?'#b8895720':'#fff4bc25';g.fillRect(r()*W,r()*H,1+r()*13,.5+r()*2)}
      g.textAlign='center';g.font='900 98px Georgia';g.fillStyle=color;g.fillText(label,W/2,119,W-65);g.font='bold 34px Arial';g.fillText(sub,W/2,177,W-70)
    });
    box(x-w/2-.18,x+w/2+.18,y-h/2-.12,y+h/2+.12,z-.13,z+.13,K.pile);
    const m=mesh(new T.Plane(w,h),new T.Lit({map:tex,side:T.double}));m.position.copy(world([x,y,z-.15]));m.rotation.y=angle-side*Math.PI/2;m.name=name+' - hand-painted shop marquee';m.castShadow=false
  }
  function cabin(x,z,w,l,h,wall,roof,base=3.05,porch=true){
    const a=x-w/2,b=x+w/2,f=z-l/2,g=z+l/2,top=base+h,ridge=top+w*.22;
    box(a,b,base,top,f,g,wall,5);
    // Individual rafters and a true gabled roof. Seams follow slope.
    const A=[a-.9,top-.22,f-.9],B=[x,ridge,f-.9],C=[x,ridge,g+.9],D=[a-.9,top-.22,g+.9];
    tile([A,B,C,D],roof,Math.max(1,Math.round(l/3)),Math.max(1,Math.round(w/6)));
    tile([[x,ridge,f-.9],[b+.9,top-.22,f-.9],[b+.9,top-.22,g+.9],[x,ridge,g+.9]],roof,Math.max(1,Math.round(l/3)),Math.max(1,Math.round(w/6)));
    part([[a,top,f],[x,ridge,f],[b,top,f]],wall,1,false,coords,true);part([[b,top,g],[x,ridge,g],[a,top,g]],wall,1,false,coords,true);
    girder([x,ridge+.12,f-1],[x,ridge+.12,g+1],.21,K.steel);
    for(const xx of [a-.82,b+.82])girder([xx,top-.2,f-.96],[xx,top-.2,g+.96],.19,K.raw);
    for(const xx of [a,b])for(const zz of [f,g])box(xx-.2,xx+.2,base,top,zz-.2,zz+.2,K.cream);
    for(let zz=f;zz<=g;zz+=3.6){girder([a-.77,top-.15,zz],[x,ridge-.1,zz],.11,K.pile);girder([x,ridge-.1,zz],[b+.77,top-.15,zz],.11,K.pile)}
    const doorW=w*.16,doorH=h*.64;
    qd([[x-doorW/2,base+.04,f-.035],[x-doorW/2,base+doorH,f-.035],[x+doorW/2,base+doorH,f-.035],[x+doorW/2,base+.04,f-.035]],K.door);
    function window(xx,yy,zz,W,H){
      box(xx-W/2-.18,xx+W/2+.18,yy-H/2-.21,yy+H/2+.21,zz-.13,zz+.1,K.cream);
      part([[xx-W/2,yy-H/2,zz-.15],[xx-W/2,yy+H/2,zz-.15],[xx+W/2,yy+H/2,zz-.15],[xx+W/2,yy-H/2,zz-.15]],K.glass,1,true);
      box(xx-.065,xx+.065,yy-H/2,yy+H/2,zz-.22,zz-.16,K.pile)
    }
    for(const d of [-1,1])window(x+d*w*.31,base+h*.51,f,w*.20,h*.42);
    for(const d of [-1,1])for(const z0 of [z-l*.23,z+l*.23]){
      let X=x+d*w/2+(.04*d),Y=base+h*.46,H=h*.34,W=l*.2;
      part([[X,Y-H/2,z0-W/2],[X,Y+H/2,z0-W/2],[X,Y+H/2,z0+W/2],[X,Y-H/2,z0+W/2]],K.glass,1,true)
    }
    if(porch){
      tile([[a-.6,top-.5,f],[a-.9,top-2.0,f-3.6],[b+.9,top-2.0,f-3.6],[b+.6,top-.5,f]],roof,1,Math.ceil(w/4));
      for(const xx of [a+.3,x,b-.3])box(xx-.16,xx+.16,base,top-2.0,f-3.25,f-2.94,K.raw);
      girder([a-.9,top-2,f-3.58],[b+.9,top-2,f-3.58],.18,K.cream)
    }
  }
  function crate(x,z,size=1.3,h=3.05){
    box(x-size/2,x+size/2,h,h+size,z-size/2,z+size/2,K.raw,2);
    for(const d of [-1,1]){box(x-size/2,x+size/2,h+.16,h+.33,z+d*size/2-.04,z+d*size/2+.05,K.pile);box(x-size/2,x+size/2,h+size-.24,h+size-.06,z+d*size/2-.04,z+d*size/2+.05,K.pile)}
  }
  function barrel(x,z,h=3.05){
    tube(x,z,h,h+.24,.52,.62,K.raw,16);tube(x,z,h+.24,h+1.23,.62,.62,K.raw,16);tube(x,z,h+1.23,h+1.4,.62,.5,K.raw,16);
    for(const yy of [h+.21,h+1.17])tube(x,z,yy,yy+.1,.64,.64,K.steel,16)
  }
  function boat(x,z,length,width,kind,fan=false){
    // Eight frames from pointed bow to broad squared transom.
    const profile=[[0,.04,.62],[.09,.59,.39],[.21,.88,.17],[.4,1,.09],[.65,1,.1],[.83,.9,.14],[.98,.64,.22],[1,.54,.32]];
    const top=p=>.68+(p[0]<.2?.5*(1-p[0]/.2):0),P=(i,f,y)=>[x+f*width/2*profile[i][1],y,z+(profile[i][0]-.5)*length];
    for(let i=0;i<profile.length-1;i++){
      for(const d of [-1,1]){qd([P(i,d*.45,profile[i][2]),P(i,d,top(profile[i])),P(i+1,d,top(profile[i+1])),P(i+1,d*.45,profile[i+1][2])],kind);
        girder(P(i,d,top(profile[i])),P(i+1,d,top(profile[i+1])),.13,K.cream)}
      qd([P(i,-.9,.48),P(i,.9,.48),P(i+1,.9,.48),P(i+1,-.9,.48)],K.deck)
    }
    for(const j of [.33,.59,.76])box(x-width*.4,x+width*.4,.54,.88,z+(j-.5)*length-.29,z+(j-.5)*length+.29,K.raw);
    if(fan){
      const zf=z+length*.31,H=2.8,rr=width*.44;
      box(x-.7,x+.7,.65,1.78,zf-.7,zf+.6,K.steel);
      for(let i=0;i<28;i++){let a=i*TAU/28,b=(i+1)*TAU/28;const p=t=>[x+rr*Math.cos(t),H+rr*Math.sin(t),zf];girder(p(a),p(b),.085,K.steel,6);
        if(i%4===0){girder([x,H,zf],p(a),.043,K.steel,5);girder([x+.09,H+.09,zf-.3],[x+rr*.83*Math.cos(a),H+rr*.83*Math.sin(a),zf-.3],.12,K.pile,4)}}
      box(x-.4,x+.4,.7,1.7,z-.8,z+.15,K.red)
    }else {box(x-.31,x+.31,.72,1.63,z+length*.47,z+length*.47+.74,K.steel);box(x-.49,x+.49,1.5,1.88,z+length*.47-.14,z+length*.47+.7,K.red)}
    // Mooring line from a cleat beside the hull.
    girder([x-width*.4,.81,z-length*.42],[x-width*.4-2.2,3.04,z-length*.42-3],.048,K.rope,5)
  }
  function finish(){
    function mat(pos,tex,col,lit){const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(pos,3));geo.setAttribute('uv',new T.Attribute(tex,2));if(col)geo.setAttribute('color',new T.Attribute(col,3));if(!lit)geo.computeVertexNormals();const m=mesh(geo,lit?new T.Basic({map:atlas,side:T.double}):new T.Lit({map:atlas,vertexColors:true,side:T.double}));m.castShadow=false;m.name=name+(lit?' - lit windows':' - weathered cabins and docks');return m}
    if(a.length)mat(a,uv,c,false);if(em.length)mat(em,euv,null,true)
  }
  return {world,qd,tile,box,tube,girder,lamp,deck,railing,sign,cabin,crate,barrel,boat,finish}
}
export function buildBlackwaterWaterfront(api){
  const {T,t,mesh,canvas}=api,atlas=materials(canvas),r=rng(95075);
  const ref=canvas(256,512,(g,w,h)=>{
    const r=rng(59215);
    // Reflected lantern light is broken into rippled soft, amber highlights.
    for(let i=0;i<99;i++){const y=25+r()*465,x=128+(r()-.5)*(46+y*.12),ww=3+r()*(28+y*.09),hh=.6+r()*6,fall=Math.sin(Math.PI*y/512)*(1-Math.abs(x-128)/(70+y*.07));
      const p=g.createRadialGradient(x,y,0,x,y,ww);p.addColorStop(0,'rgba(255,196,108,'+(fall*.75)+')');p.addColorStop(.5,'rgba(240,152,63,'+(fall*.31)+')');p.addColorStop(1,'#f2b13c00');g.fillStyle=p;g.fillRect(x-ww,y-hh,ww*2,hh*2)}
  });
  const site=(s,d,n)=>buildSite(api,s,d,Math.sign(d),n,atlas,ref);
  // A weathered waterfront main street, each a different silhouette,
  // roof, cabin/pier relationship, boat type and signed commercial activity.
  const camps=[
    [307,-58,'Gator Glide Landing','AIRBOAT TOURS',K.red,K.roof,'#285d4d',26,15,9.3,'tour'],
    [683,-60,'Cypress Bend','BAIT & TACKLE',K.green,K.rustroof,'#345946',22,13,8,'tackle'],
    [1220,-59,'Bayou Fish Market','FRESH CATCH DAILY',K.cream,K.roof,'#773b2a',31,17,8.1,'market'],
    [1840,61,'Catfish Club','FISH CAMP & DINER',K.red,K.roof,'#7d3e30',27,19,10,'club'],
    [2455,-60,'Crawdaddy’s','CRAWFISH & CRABS',K.cream,K.rustroof,'#843f2d',24,14,8.4,'crab'],
    [3020,-59,'Cypress Boatworks','REPAIRS & RENTALS',K.green,K.roof,'#284b42',32,18,10,'yard']
  ];
  for(const [n,d,label,sub,wall,roof,col,w,l,h,type] of camps){
    const o=site(n,d,label),half=w/2+5;
    o.deck(-half,half,-l/2-7,l/2+5);
    o.cabin(0,0,w,l,h,wall,roof);
    o.sign(label,sub,0,3.05+h+1,-l/2-.21,w*.85,3.45,col);
    const A=-half+3;
    o.deck(A-2.35,A+2.35,l/2+5,l/2+22);
    o.deck(A-2.35,A+10,l/2+18,l/2+22);
    o.railing(-half,half,-l/2-6.8,-l/2-6.8);o.railing(-half,-half,-l/2-7,l/2+5);
    o.railing(half,half,-l/2-7,l/2+5);
    o.lamp(-half+1,-l/2-6);o.lamp(half-1,-l/2-6);
    o.lamp(A-1.8,l/2+20,6.2);
    const annex=type==='market'||type==='yard'||type==='club';
    if(annex){
      const x=half+7;o.deck(x-6,x+6,-3,11);o.cabin(x,4,10,11,5.4,K.raw,type==='club'?K.rustroof:roof,3.05,false);
      o.deck(half,x-6,1,5)
    }
    for(let j=0;j<5;j++){o.crate(half-2-r()*3,-l/2-3+j*1.27,1+r()*.65);if(j<3)o.barrel(-half+1.2,-l/2-3+j*1.42)}
    const boatX=A+5,boatZ=l/2+12;
    o.boat(boatX,boatZ,type==='tour'?12.5:9.3,type==='tour'?5.2:3.5,K.hull,type==='tour');
    o.boat(A-6.2,l/2+14,type==='yard'?12:8.5,3.2,K.blueHull,false);
    if(type==='tackle'||type==='crab'||type==='market'){
      // Netted fishing racks, drying net panel and a visible loading davit.
      let x=half-2,z=l/2+3;
      for(let k=0;k<3;k++)o.girder([x-k*2,3.05,z],[x-k*2,7.2,z],.19,K.pile);
      o.girder([x-4,7.05,z],[x,7.05,z],.18,K.pile);
      o.qd([[x-3.8,3.65,z],[x-3.8,6.95,z],[x-.18,6.95,z],[x-.18,3.65,z]],K.net);
      o.girder([A-1,3.05,l/2+4],[A-1,9,l/2+4],.25,K.steel);
      o.girder([A-1,9,l/2+4],[A+4,9,l/2+10],.21,K.steel);
      o.girder([A+4,9,l/2+10],[A+4,2.45,l/2+10],.06,K.rope);
    }
    if(type==='yard'){
      for(const x of [-7,7]){o.girder([x,3.05,l/2+6],[x,11,l/2+10],.34,K.pile);o.girder([x,3.05,l/2+18],[x,11,l/2+10],.28,K.pile)}
      o.girder([-7,11,l/2+10],[7,11,l/2+10],.43,K.pile);o.girder([0,11,l/2+10],[0,2,l/2+10],.08,K.rope)
    }
    o.finish()
  }
  // Oversized recognizable water tower; cream riveted shell, tapered and
  // braced steel legs, ring catwalk, ladder, tank seam and roof ventilation.
  {
    const o=site(1710,71,'Bayou Water Tower'),legs=6,R=12;
    o.deck(-15,15,-16,16);
    for(let i=0;i<legs;i++){
      const a=TAU*i/legs,b=TAU*(i+1)/legs;
      const p=(v,y,r)=>[Math.cos(v)*r,y,Math.sin(v)*r];
      o.girder(p(a,-.9,R),p(a,38,7.2),.65,K.steel,12);
      for(let k=0;k<3;k++){
        const y=k*12+3,Y=y+11.5,r=R-y*.105,rr=R-Y*.105;
        o.girder(p(a,y,r),p(b,y,r),.27,K.steel);
        o.girder(p(a,y,r),p(b,Y,rr),.19,K.steel);
        o.girder(p(b,y,r),p(a,Y,rr),.19,K.steel)
      }
    }
    o.tube(0,0,36.8,43.4,3.9,11.6,K.tank,48,2);
    o.tube(0,0,43.4,55.5,11.6,11.6,K.tank,64,2);
    o.tube(0,0,55.5,62.8,11.8,.7,K.rustroof,48,2);
    o.tube(0,0,62.8,64.2,.55,.22,K.steel,18);
    for(const y of [43.6,48.9,54.9])o.tube(0,0,y,y+.32,11.72,11.72,K.steel,48);
    // Catwalk annulus and guard rail.
    for(let i=0;i<48;i++){
      const a=i*TAU/48,b=(i+1)*TAU/48,P=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
      o.qd([P(a,11.55,42.7),P(a,14.2,42.7),P(b,14.2,42.7),P(b,11.55,42.7)],K.steel);
      o.girder(P(a,14.3,44.4),P(b,14.3,44.4),.12,K.steel,6);
      if(i%3===0)o.girder(P(a,14.3,42.7),P(a,14.3,44.4),.14,K.steel,6)
    }
    for(const x of [-.65,.65])o.girder([x,3.05,-10.8],[x,43.2,-10.8],.17,K.steel);
    for(let y=3.85;y<43.2;y+=1.02)o.girder([-.65,y,-10.8],[.65,y,-10.8],.12,K.steel,6);
    o.girder([3.4,2.8,-2],[3.4,37,-2],.48,K.steel);
    // Large painted cylindrical front label, follows tank curvature exactly.
    const logo=canvas(1024,256,(g,w,h)=>{
      g.fillStyle='#d7c69f';g.fillRect(0,0,w,h);
      for(let i=0;i<8000;i++){g.fillStyle=r()>.48?'#a88b6528':'#f9e8bb30';g.fillRect(r()*w,r()*h,1+r()*4,.5+r()*2)}
      g.textAlign='center';g.fillStyle='#275446';g.font='900 151px Georgia';g.fillText('BAYOU',w/2,171,940);g.font='bold 35px Arial';g.fillText('WATER DISTRICT  •  EST. 1961',w/2,226,950);
      g.strokeStyle='#8b5c47';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12)
    });
    const p=[],u=[],n=24;for(let i=0;i<n;i++){const a=-Math.PI*.83+i/n*Math.PI*.66,b=-Math.PI*.83+(i+1)/n*Math.PI*.66;const Q=(z,y)=>o.world([Math.cos(z)*11.75,y,Math.sin(z)*11.75]).toArray();p.push(...Q(a,46),...Q(a,52.9),...Q(b,52.9),...Q(a,46),...Q(b,52.9),...Q(b,46));u.push(1-i/n,0,1-i/n,1,1-(i+1)/n,1,1-i/n,0,1-(i+1)/n,1,1-(i+1)/n,0)}
    const geometry=new T.Geometry();geometry.setAttribute('position',new T.Attribute(p,3));geometry.setAttribute('uv',new T.Attribute(u,2));geometry.computeVertexNormals();
    const sign=mesh(geometry,new T.Lit({map:logo,side:T.double}));sign.name='BAYOU - curved tank lettering';
    // Boardwalk connects base tower to adjacent waterfront venue.
    o.deck(-15,34,-10,-4);o.railing(-15,34,-10,-10);o.lamp(13,-12,7.5);o.lamp(-13,-12,7.5);o.finish()
  }
  {
    const o=site(1753,61,'Tower Landing Smokehouse');
    o.deck(-21,20,-15,15);o.cabin(-3,0,28,18,9.3,K.red,K.rustroof);
    o.sign('TOWER LANDING','SMOKEHOUSE  •  BBQ',-3,13.7,-9.2,24,4.4,'#853b2e');
    o.cabin(14,4,9,12,5.9,K.raw,K.roof,3.05,false);
    // Tall brick-colored smoke stack, roof cap, rain hood and barrel racks.
    o.box(5,7,3.05,20,2,4,K.rustroof,3);o.box(4.66,7.34,19.4,20.3,1.66,4.34,K.steel);
    o.box(5.2,6.8,20.3,21.25,2.2,3.8,K.steel);o.box(4.45,7.55,21.2,21.65,1.45,4.55,K.steel);
    for(let i=0;i<5;i++){o.barrel(-19,-8+i*2.1);if(i<4)o.crate(16,-10+i*2)}
    o.lamp(-19,-14,7.2);o.lamp(19,-14,7.2);o.deck(-17,-11,15,30);o.railing(-17,-17,15,30);o.boat(-6,21,11.5,3.9,K.hull,false);o.finish()
  }
}


