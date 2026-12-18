// Blackwater's original 3D roadside racing-gator attraction. The statue is
// a single palette of sculpted, batched surfaces and dedicated artwork.
// The deck is supported on piles at the actual water elevation, not a
// decorative model hovering above the swamp.
export function buildBlackwaterGator({T,t,mesh,canvas,vec,stage,block,beam,light}) {
  const {Geometry,Attribute,Lit,Basic,Plane,Box}=T,TAU=Math.PI*2;
  let seed=17837;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const station=89,offset=44,scale=.87,st=stage(station,offset),yaw=.27,cs=Math.cos(yaw),sn=Math.sin(yaw),y0=st.P(0,0,0).y;
  const P=(x,y,z)=>st.P(scale*(x*cs+z*sn),10.6-y0+scale*y,scale*(-x*sn+z*cs));
  const map=canvas(1024,1024,(g,w,h)=>{
    g.fillStyle='#32764b';g.fillRect(0,0,w,h);
    // Each overlapping reptile scute gets edge occlusion, a raised crown,
    // growth creases and a lighter sun-facing lip. Staggered size variation
    // suggests a molded/worn roadside attraction, rather than checker noise.
    for(let j=-1;j<24;j++)for(let i=-1;i<19;i++){
      const x=i*61+(j%2)*30+(rand()-.5)*5,y=j*46+(rand()-.5)*3,rx=29+rand()*7,ry=22+rand()*5;
      g.beginPath();g.moveTo(x-rx,y-ry*.67);
      g.quadraticCurveTo(x,y-ry*1.42,x+rx,y-ry*.65);
      g.quadraticCurveTo(x+rx*1.12,y+ry*.43,x,y+ry);
      g.quadraticCurveTo(x-rx*1.07,y+ry*.4,x-rx,y-ry*.67);
      const grd=g.createLinearGradient(x,y-ry,x,y+ry);
      grd.addColorStop(0,['#75b865','#65ad58','#9cc66a'][Math.floor(rand()*3)]);
      grd.addColorStop(.4,['#529751','#489d56','#65a955'][Math.floor(rand()*3)]);
      grd.addColorStop(1,'#276145');
      g.fillStyle=grd;g.fill();g.strokeStyle='#26593e';g.lineWidth=2.5;g.stroke();
      g.beginPath();g.moveTo(x-rx*.47,y-ry*.59);g.quadraticCurveTo(x,y-ry*.91,x+rx*.56,y-ry*.58);g.strokeStyle='#c7dc8470';g.lineWidth=2.2;g.stroke();
      g.beginPath();g.moveTo(x-12,y+3);g.lineTo(x-4,y+9);g.lineTo(x+7,y+7);g.strokeStyle='#184d3433';g.lineWidth=1.8;g.stroke();
    }
  });
  const belly=canvas(512,768,(g,w,h)=>{
    g.fillStyle='#b8b05f';g.fillRect(0,0,w,h);
    for(let j=-1;j<10;j++){
      const y=j*87;g.beginPath();g.moveTo(0,y+4);g.quadraticCurveTo(w/2,y+37,w,y+4);g.lineTo(w,y+81);g.quadraticCurveTo(w/2,y+116,0,y+81);g.closePath();
      const ramp=g.createLinearGradient(0,y,w,y+80);
      ramp.addColorStop(0,'#979851');ramp.addColorStop(.29,'#e2cd76');ramp.addColorStop(.6,'#f0dc83');ramp.addColorStop(1,'#a7ae62');g.fillStyle=ramp;g.fill();
      g.strokeStyle='#726d39';g.lineWidth=3.2;g.stroke();
      g.beginPath();g.moveTo(12,y+8);g.quadraticCurveTo(w/2,y+41,w-12,y+8);g.strokeStyle='#f3eaa5ad';g.lineWidth=3;g.stroke();
      for(let n=0;n<55;n++){g.fillStyle=n%2?'#fff6bb34':'#615f2c29';g.fillRect(rand()*w,y+10+rand()*65,1+rand()*5,1+rand()*2);}
    }
  });
  const wood=canvas(1024,512,(g,w,h)=>{
    g.fillStyle='#7c6650';g.fillRect(0,0,w,h);
    for(let row=0;row<12;row++){
      const y=row*h/12,hh=h/12,colors=['#a28a6c','#89765d','#b6a083','#9b8165','#ad9a7e'];
      g.fillStyle=colors[row%colors.length];g.fillRect(0,y,w,hh-2);
      g.fillStyle='#4f423b';g.fillRect(0,y+hh-3,w,3);
      g.fillStyle='#dcc69b62';g.fillRect(0,y+1,w,1.3);
      for(let i=0;i<42;i++){
        const xx=rand()*w,yy=y+rand()*hh;
        g.beginPath();g.moveTo(xx,yy);g.bezierCurveTo(xx+34,yy-2,xx+62,yy+2,xx+130+rand()*100,yy);
        g.strokeStyle=i%2?'#493c3438':'#e1c5984d';g.lineWidth=.8+rand()*2;g.stroke();
      }
      for(const x of [36,320,635,985]){
        const xx=(row%2?x+42:x)%w;
        g.fillStyle='#514a47';g.fillRect(xx,y+6,4,4);g.fillRect(xx,y+hh-10,4,4);
      }
    }
  });
  const capArt=canvas(1024,512,(g,w,h)=>{
    const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,'#fb623e');grd.addColorStop(.6,'#dc382e');grd.addColorStop(1,'#94252c');g.fillStyle=grd;g.fillRect(0,0,w,h);
    for(let i=0;i<17;i++){g.fillStyle=i%2?'#f8e7c9':'#263c3e';g.fillRect(i*w/17,h*.79,w/17,h*.115);}
    g.strokeStyle='#ffd1a2';g.lineWidth=2.1;g.beginPath();g.moveTo(0,h*.22);g.lineTo(w,h*.22);g.stroke();
    for(let i=0;i<700;i++){g.fillStyle=i%2?'#ffd2ad17':'#64172a24';g.fillRect(rand()*w,rand()*h,3,2);}
  });
  const materials={
    skin:new Lit({map,color:0xeffff1,side:T.double,vertexColors:true,emissive:0x113a24,emissiveIntensity:.08}),
    darkskin:new Lit({map,color:0x557c53,side:T.double,vertexColors:true}),
    snout:new Lit({map,color:0xcae79d,side:T.double,vertexColors:true}),
    belly:new Lit({map:belly,side:T.double,vertexColors:true}),
    mouth:new Lit({color:0x663338,side:T.double,vertexColors:true}),
    black:new Lit({color:0x163e36,side:T.double,vertexColors:true}),
    tooth:new Lit({color:0xffefc5,side:T.double,vertexColors:true}),
    eyes:new Lit({color:0xffdc82,side:T.double,vertexColors:true}),
    cap:new Lit({map:capArt,side:T.double,vertexColors:true}),
    cream:new Lit({color:0xf8d98d,side:T.double,vertexColors:true}),
    wood:new Lit({map:wood,side:T.double,vertexColors:true}),
    teal:new Lit({color:0x367268,side:T.double,vertexColors:true}),
    ochre:new Lit({color:0xba5a35,side:T.double,vertexColors:true})
  };
  const group={};function batch(k){return group[k]??={p:[],uv:[],c:[],ind:[]};}
  function rings(k,sections,n=24){
    const b=batch(k),o=b.p.length/3;
    for(let i=0;i<sections.length;i++)for(let j=0;j<=n;j++){
      const a=j/n*TAU,[x,y,z]=sections[i](a),p=P(x,y,z);
      b.p.push(p.x,p.y,p.z);b.uv.push(j/n,i/(sections.length-1));
      const shade=.72+.25*(.5+.5*Math.cos(a+.72))+.045*Math.sin(i*1.17+a*3);
      b.c.push(shade,shade,Math.min(1,shade*1.02));
      if(i&&j){const q=o+i*(n+1)+j;b.ind.push(q-n-2,q-n-1,q,q-n-2,q,q-1);}
    }
  }
  function profile(k,l,n=24){rings(k,l.map(([x,y,z,rx,rz,warp=0])=>a=>[x+rx*Math.cos(a),y+warp*Math.cos(a*2),z+rz*Math.sin(a)]),n);}
  function alongZ(k,l,n=28){rings(k,l.map(([x,y,z,rx,ry,warp=0])=>a=>[x+rx*Math.cos(a),y+ry*Math.sin(a)+warp*Math.cos(a*2),z]),n);}
  function oval(k,x,y,z,rx,ry,rz,n=24){
    const l=[];for(let i=0;i<=12;i++){const a=-Math.PI/2+i*Math.PI/12;l.push([x,y+ry*Math.sin(a),z,Math.max(.01,rx*Math.cos(a)),Math.max(.01,rz*Math.cos(a))]);}profile(k,l,n);
  }
  function limb(k,points,n=18){
    rings(k,points.map(([x,y,z,r,rr=r],i)=>{
      const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],v=vec(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      let side=vec(0,0,1).cross(v);if(side.length()<.01)side=vec(1,0,0).cross(v);side.normalize();const cross=v.clone().cross(side).normalize();
      return q=>[x+r*side.x*Math.cos(q)+rr*cross.x*Math.sin(q),y+r*side.y*Math.cos(q)+rr*cross.y*Math.sin(q),z+r*side.z*Math.cos(q)+rr*cross.z*Math.sin(q)];
    }),n);
  }
  // Display platform: raised, canted timber pile supports with a continuous
  // octagonal boating dock and warm checkerboard competition plinth.
  const square=(x,y,z,w,h,d,color)=>{
    const m=mesh(new Box(w*scale,h*scale,d*scale),new Lit({map:wood,color}));
    m.position.copy(P(x,y,z));m.rotation.y=st.angle+yaw;m.receiveShadow=true;m.castShadow=true;m.name='Blackwater hero timber structure';m.userData.blackwaterGatorSolid=true;return m;
  };
  square(0,.97,0,32,1.12,28,0xf9e5b8);
  for(const x of [-14,-5,5,14])for(const z of [-12,12]){
    beam(P(x,-4.6,z),P(x,1,z),.55,0x6c5640);
    beam(P(x,-.85,z),P(x*.72,.86,z),.23,0x81694c);
  }
  profile('ochre',[[0,1.55,0,13.75,11.4],[0,1.9,0,13.7,11.35],[0,2.65,0,13.2,10.9],[0,2.85,0,.01,.01]],36);
  profile('cream',[[0,2.6,0,13.6,11.3],[0,2.8,0,13.85,11.4],[0,3.03,0,.01,.01]],36);
  // The gator has full feet and sculpted legs. The belly is integrated into
  // the body geometry with separate curved ribbed scutes.
  for(const d of [-1,1]){
    limb('darkskin',[[d*4.8,4.2,.9,2.25,1.7],[d*4.65,5.6,.1,2.4,2.03],[d*4.35,8.4,-.25,2.1,1.97],[d*3.9,11.9,-.42,3.05,2.55]],24);
    alongZ('skin',[[d*4.65,4.4,-1.5,1.27,.86],[d*4.75,4.3,.3,2.22,1.24],[d*4.78,4.1,2.65,2.65,1.06],[d*4.8,3.88,4.57,2.44,.7],[d*4.8,3.81,5.05,1.56,.4]],26);
    for(let j=-1;j<=1;j++){
      const x=d*4.8+j*1.19;
      oval('skin',x,3.92,4.62,.72,.5,1.1,14);
      alongZ('tooth',[[x,3.82,5.1,.47,.38],[x,3.77,5.64,.31,.29],[x,3.69,6.1,.015,.025]],14);
    }
  }
  profile('skin',[[0,7.7,-.6,3.7,2.95],[0,9.7,-.4,5.8,4.1],[0,12.4,-.35,7.3,5.3],[0,16.3,-.3,7.65,5.8],[0,20.1,-.18,6.55,5.25],[0,23.8,-.12,5.12,4.12],[0,25.1,.6,4.3,3.95]],34);
  // Smooth front belly shield follows the flattened body rather than
  // protruding as disconnected plastic slats.
  {
    const b=batch('belly'),o=b.p.length/3,n=20;
    const levels=[[8.9,2.9,2.9],[10.3,4.1,4.5],[13.1,5.1,5.6],[16.1,5.25,5.8],[19.1,4.8,5.4],[21.7,3.9,4.4],[23.4,2.9,3.6],[24.7,2.3,3.4]];
    for(let k=0;k<levels.length;k++)for(let j=0;j<=n;j++){
      const [y,w,z]=levels[k],a=(j/n-.5)*2.28,p=P(Math.sin(a)*w,y,z*Math.cos(a)+.48);
      b.p.push(p.x,p.y,p.z);b.uv.push(j/n,k/(levels.length-1));const c=.77+.22*Math.cos(a);b.c.push(c,c,c*.98);
      if(k&&j){const q=o+k*(n+1)+j;b.ind.push(q-n-2,q-n-1,q,q-n-2,q,q-1);}
    }
  }
  // Tapering scaly crocodilian tail rises from the back and curls outside
  // the right leg; sculpted dorsal scutes make the outline unmistakable.
  limb('skin',[[0,11.1,-4.3,3.7,3.4],[2.5,8.8,-7.5,3.55,2.7],[6.9,6.1,-9.1,2.9,2.3],[11.4,4.7,-8.0,2.18,1.6],[14.4,4.6,-4.9,1.52,1.36],[15.0,5.7,-1.8,.94,.86],[14.45,7.0,.8,.27,.32]],26);
  for(const [x,y,z,r] of [[1,12.8,-5.8,1.3],[4.1,10.2,-8.2,1.25],[7.4,7.3,-8.8,1.08],[10.8,6.2,-8.4,.9],[13.2,5.9,-6.2,.72],[14.8,5.9,-3.8,.53]]){
    profile('darkskin',[[x,y,z,r,r*.86],[x-.23,y+r*1.65,z-.3,r*.11,r*.26]],12);
  }
  // One raised checkered-flag arm and a relaxed thumbs-up. Form follows
  // hand gesture, with tapered fingers, individual claws and wrist joints.
  limb('skin',[[-5.5,20.8,0,2.6],[-7.45,20.4,.5,2.5],[-9.45,21.35,1.2,2.0],[-10.9,23.0,2.6,1.7],[-11.45,25.45,3.1,1.48]],24);
  oval('skin',-11.55,26.05,3.15,1.63,1.72,1.36);
  for(let j=0;j<4;j++)oval('snout',-12.65+j*.65,26.7,4.07,.45,.84,.47,14);
  oval('skin',-10.7,25.94,4.08,.64,.8,.51,16);
  limb('skin',[[5.35,20.8,-.1,2.57],[7.7,19.8,.2,2.36],[8.9,17.66,1.25,1.83],[9.4,17.7,3.4,1.51],[9.1,19.0,4.55,1.46]],24);
  oval('skin',9.1,19.7,4.7,1.65,1.5,1.33);
  for(let j=0;j<3;j++)oval('snout',8.08+j*.78,19.48,5.7,.53,.82,.57,14);
  limb('skin',[[10.06,20.2,4.4,.68],[10.5,21.42,4.43,.68],[10.45,22.05,4.46,.25]],18);
  // Sculpted head with distinctly broad, long flattened alligator jaws.
  // Teeth/glossy lips wrap both sides of a real negative mouth gap.
  profile('skin',[[0,23.4,.2,4.3,3.3],[0,25.1,.55,6.0,4.2],[0,28.5,.3,6.35,4.3],[0,30.5,-.3,6.05,3.75],[0,32.0,-.15,5.2,3.32],[0,33.3,-.65,3.0,2.45]],32);
  alongZ('mouth',[[0,26.15,2.0,5.5,1.8],[0,26.06,4.2,5.9,1.54],[0,25.9,8.4,5.34,1.28],[0,25.63,12.15,4.7,.9],[0,25.6,14.3,2.9,.5]],34);
  alongZ('belly',[[0,24.4,1.1,4.44,1.24],[0,24.4,3.8,5.95,1.18],[0,24.26,6.6,5.84,1.06],[0,24.18,9.3,5.20,.94],[0,24.14,12.2,4.75,.96],[0,24.1,14.1,3.65,.86],[0,24.14,15.18,2.38,.64],[0,24.14,15.6,.04,.035]],36);
  alongZ('snout',[[0,29.1,2.6,5.4,2.35],[0,29.0,5.1,6.05,1.83],[0,28.8,7.9,5.83,1.58],[0,28.63,10.6,5.42,1.38],[0,28.4,13.13,4.85,1.3],[0,28.36,14.71,3.8,1.18],[0,28.35,15.65,2.06,.83],[0,28.35,16.03,.05,.08]],36);
  for(const d of [-1,1]){
    limb('darkskin',[[d*5.1,26.86,3.15,.25],[d*5.68,27.12,5.55,.26],[d*5.3,27.15,8.65,.23],[d*4.8,27.04,11.82,.27],[d*3.5,27.13,14.57,.22]],12);
    limb('snout',[[d*5.35,24.92,3.35,.25],[d*5.51,25.02,6.9,.25],[d*5,25.03,10.1,.22],[d*4.4,24.98,13.5,.22]],12);
    for(let i=0;i<8;i++){
      const z=4.1+i*1.35,w=5.5-i*.18-(i>5?(i-5)*.57:0),h=1.04+.53*Math.sin(i*.8+1);
      const rootY=27.47-i*.028,tipY=rootY-h-.16;
      profile('tooth',[[d*(w-.22),tipY,z+.14,.025,.028],[d*(w-.13),tipY+(rootY-tipY)*.36,z+.08,.24,.24],[d*w,rootY-.13,z,.43,.41],[d*w,rootY,z,.45,.43]],14);
      if(i%2===0)profile('tooth',[[d*(w-.08),24.85,z+.59,.34,.38],[d*(w-.15),25.5,z+.62,.23,.24],[d*(w-.21),25.87,z+.69,.028,.035]],12);
    }
    oval('darkskin',d*2.55,29.26,13.25,1.05,.48,1.37);
    oval('black',d*2.56,29.54,13.65,.67,.22,.93,16);
    // Distinct eye sockets, golden irises, slit pupils and catch lights.
    oval('skin',d*3.35,31.72,2.4,2.85,3.0,2.65);
    oval('eyes',d*3.35,31.88,4.37,2.14,2.16,1.27);
    oval('black',d*3.05,31.91,5.39,.76,1.38,.45);
    oval('tooth',d*3.05-.24,32.58,5.72,.3,.46,.21,16);
    limb('darkskin',[[d*1.73,33.38,4.86,.38],[d*3.4,34.0,4.28,.61],[d*5.06,33.3,3.57,.46]],14);
    for(let i=0;i<4;i++)oval('darkskin',d*(4.08+i*.28),28.96,6.8+i*1.58,.43,.34,.67,12);
  }
  // Front teeth are visible in a three-quarter view; ivory tips are
  // separate, modeled bodies rather than a tooth print on a flat mouth.
  for(let j=-2;j<=2;j++){
    const x=j*.95,z=15.44-Math.abs(j)*.26;
    profile('tooth',[[x,26.46,z+.14,.027,.033],[x,26.85,z,.24,.27],[x,27.43,z-.08,.37,.35]],14);
  }
  profile('cap',[[0,33.42,-.65,5.9,4.1],[0,34.04,-.7,6.15,4.15],[0,35.47,-.77,5.82,4.02],[0,36.77,-.82,4.4,3.24],[0,37.5,-.72,2.47,1.91],[0,37.74,-.65,.025,.025]],36);
  // The red cap brim is a broad curved shell, with a contrasting edge.
  rings('cap',[
    a=>[4.92*Math.cos(a),33.89+.25*Math.cos(a*2),1.8+2.8*Math.sin(a)],
    a=>[5.57*Math.cos(a),33.68-.51*Math.sin(a)+.48*Math.cos(a)**2,3.0+4.2*Math.sin(a)],
    a=>[5.63*Math.cos(a),33.53-.51*Math.sin(a)+.48*Math.cos(a)**2,3.0+4.28*Math.sin(a)],
    a=>[4.92*Math.cos(a),33.70+.25*Math.cos(a*2),1.8+2.8*Math.sin(a)]
  ],40);
  oval('cream',0,37.7,-.65,.66,.28,.59,16);
  // Add the badge on the curved cap as a small physical panel, legible
  // against its red fabric, and original monument identity at the dock.
  const capBadge=canvas(768,256,(g,w,h)=>{
    g.fillStyle='#fce3a7';g.fillRect(0,0,w,h);g.fillStyle='#1b5149';g.fillRect(12,12,w-24,h-24);
    g.textAlign='center';g.textBaseline='middle';g.font='italic 900 109px Georgia, serif';g.fillStyle='#ffefbf';g.fillText('BAYOU',w/2,91);
    g.font='900 55px Georgia, serif';g.fillText('RACING',w/2,190);
  });
  const capPlane=mesh(new Plane(6.5*scale,2.15*scale),new Lit({map:capBadge,side:T.double}));
  capPlane.position.copy(P(0,35.29,3.3));capPlane.rotation.y=st.angle+yaw;capPlane.name='Blackwater hero cap embroidery';
  // Timber railings and a small original roadside tourism hut. They
  // remain lower than the silhouette and never occupy the driving lane.
  for(const x of [-15.4,15.4])for(const z of [-12,-6,0,6,12]){
    beam(P(x,1.55,z),P(x,3.7,z),.24,0x76553a);
    if(z<12)for(const y of [2.1,3.53])beam(P(x,y,z),P(x,y,z+6),.105,0xc6ab76);
  }
  square(17.9,1.04,-6.3,8.5,.9,15.2,0xffd7a4);
  for(const z of [-12,-1])beam(P(20.5,-3.7,z),P(20.5,1.6,z),.48,0x72513a);
  square(18,3.6,-7,7.7,4.8,6.0,0xdecba5);
  square(18,6.23,-7,8.6,.48,7.0,0xc58b58);
  for(const d of [-1,1]){
    const ab=P(18,7.6,-7+d*3.45),bc=P(18,6.22,-7+d*3.45);
    beam(ab,bc,.19,0x603d32);
    const roof=mesh(new Box(9.2*scale,.22*scale,4.0*scale),new Lit({color:0xb14e35,map:wood}));roof.position.copy(P(18,7,-7+d*1.75));roof.rotation.set(-d*.35,st.angle+yaw,0,'YXZ');roof.name='Blackwater hero visitor hut tin roof';roof.castShadow=true;
  }
  const signMap=canvas(1024,512,(g,w,h)=>{
    g.fillStyle='#173f38';g.fillRect(0,0,w,h);
    g.strokeStyle='#f3cf75';g.lineWidth=14;g.strokeRect(12,12,w-24,h-24);
    g.strokeStyle='#d56b38';g.lineWidth=5;g.strokeRect(31,31,w-62,h-62);
    g.fillStyle='#fbe3aa';g.textAlign='center';g.textBaseline='middle';g.font='italic 900 115px Georgia, serif';g.fillText('GATOR RUN',w/2,136);
    g.font='900 52px Georgia, serif';g.fillStyle='#f5e6c0';g.fillText('PHOTO DOCK &',w/2,290);g.fillText('AIRBOAT TOURS',w/2,369);
    g.fillStyle='#f8cd70';g.beginPath();g.moveTo(w*.24,h*.87);g.lineTo(w*.76,h*.87);g.lineTo(w*.69,h*.91);g.lineTo(w*.31,h*.91);g.closePath();g.fill();
  });
  const name=mesh(new Plane(7.1*scale,3.55*scale),new Lit({map:signMap,side:T.double}));name.position.copy(P(18,4.01,-3.91));name.rotation.y=st.angle+yaw;name.name='Blackwater hero Gator Run dock sign';
  // The small airboat beside the tourist booth has a flat-bottomed hull,
  // angled bow, bench, cage and visible propeller.
  const boatY=.55,boatX=21,boatZ=5.9;
  alongZ('ochre',[[boatX,boatY,boatZ-4.2,.95,.43],[boatX,boatY,boatZ-3.25,2.13,.53],[boatX,boatY,boatZ+1.7,2.18,.53],[boatX,boatY+.17,boatZ+3.45,1.47,.49],[boatX,boatY+.58,boatZ+4.26,.2,.09]],20);
  square(boatX,1.05,boatZ+.25,3.8,.18,5.4,0xdac6a1);
  square(boatX,1.48,boatZ+1.17,2.7,.25,.76,0xe2bd82);
  square(boatX,2.13,boatZ+1.02,2.7,.9,.21,0xdcc199);
  for(let i=0;i<26;i++){
    const q=TAU*i/26,r=TAU*(i+1)/26;
    const a=P(boatX+1.62*Math.cos(q),2.56+1.62*Math.sin(q),boatZ-2.15),b=P(boatX+1.62*Math.cos(r),2.56+1.62*Math.sin(r),boatZ-2.15);
    beam(a,b,.07,0xa3b4ad);
    if(i%2===0)beam(a,P(boatX,2.56,boatZ-2.15),.034,0x9ba6a5);
  }
  for(const a of [.54,.54+Math.PI]){
    beam(P(boatX,2.56,boatZ-2.31),P(boatX+1.38*Math.cos(a),2.56+1.38*Math.sin(a),boatZ-2.31),.15,0xb8aa86);
  }
  // Checkered flag is a waving cloth surface attached to the raised
  // hand and a pole, not an array of square floating pieces.
  const poleX=-11.58;
  beam(P(poleX,21.0,3.32),P(poleX,39.35,3.32),.18,0xd7c99f);
  oval('cream',poleX,39.55,3.32,.32,.4,.32,14);
  const flagMap=canvas(512,384,(g,w,h)=>{
    for(let y=0;y<6;y++)for(let x=0;x<8;x++){
      const c=(x+y)%2;
      const shade=g.createLinearGradient(x*64,0,x*64+64,0);shade.addColorStop(0,c?'#f5ecd5':'#293d40');shade.addColorStop(.52,c?'#fff8e3':'#35474b');shade.addColorStop(1,c?'#d6d0b7':'#172a31');
      g.fillStyle=shade;g.fillRect(x*64,y*64,64,64);
    }
    g.strokeStyle='#b3a88f';g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);
  });
  const gp=[],gu=[],gi=[],fn=24,fm=15;
  const fv=(u,v,time)=>{
    const wave=Math.sin(u*6.4-v*2.2-time)*(.21+u*.75),sag=.22*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)-u*.45;
    return P(poleX-u*10.8,39.15-v*7.8+sag,3.32+u*.38+wave);
  };
  for(let j=0;j<=fm;j++)for(let i=0;i<=fn;i++){
    const p=fv(i/fn,j/fm,0),q=j*(fn+1)+i;gp.push(p.x,p.y,p.z);gu.push(i/fn,1-j/fm);if(i&&j)gi.push(q-fn-2,q-fn-1,q,q-fn-2,q,q-1);
  }
  const fg=new Geometry();fg.setAttribute('position',new Attribute(gp,3));fg.setAttribute('uv',new Attribute(gu,2));fg.setIndex(gi);fg.computeVertexNormals();
  const flag=mesh(fg,new Lit({map:flagMap,side:T.double}));flag.name='Blackwater hero waving checkered flag';flag.userData.blackwaterGatorSolid=true;
  const follow=t.updateScenery,fp=fg.attributes.position;let tick=0,accum=0;
  t.updateScenery=dt=>{
    follow(dt);if(!Number.isFinite(dt)||dt<=0)return;accum+=dt;if(accum<.055)return;tick+=accum*2.3;accum=0;
    for(let j=0;j<=fm;j++)for(let i=0;i<=fn;i++){const p=fv(i/fn,j/fm,tick);fp.setXYZ(j*(fn+1)+i,p.x,p.y,p.z);}
    fp.needsUpdate=true;fg.computeVertexNormals();
  };
  for(const [k,b] of Object.entries(group)){
    if(!b.p.length)continue;const geo=new Geometry();geo.setAttribute('position',new Attribute(b.p,3));geo.setAttribute('uv',new Attribute(b.uv,2));geo.setAttribute('color',new Attribute(b.c,3));geo.setIndex(b.ind);geo.computeVertexNormals();
    const m=mesh(geo,materials[k]);m.name='Blackwater hero gator '+k;m.userData.blackwaterGatorSolid=true;m.castShadow=true;m.receiveShadow=true;
  }
  t.blackwaterGator={station,offset,height:39.55*scale,authored:'Original sculpted reptile, textured mascot, hands/teeth/face, timber visitor dock, tourism hut, airboat, animated woven flag',waterElevation:10.6,materials:Object.keys(materials)};
}
