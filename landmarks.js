// Scenic set pieces live outside the drivable corridor. Repeated props use
// trackside's static instance batches. Moving parts have their own meshes.
const tau=Math.PI*2;
export function landmarks(api){
  const {id,t,art,panel,frame,box,beam,ink,lit,white}=api;
  const updates=[];
  function halo(p,yaw,w,h,color){
    const map=art.texture('halo',128,128,({g,rect})=>{
      const light=g.createRadialGradient(64,64,1,64,64,64);
      light.addColorStop(0,'#ffffffff');light.addColorStop(.28,'#ffffff66');light.addColorStop(1,'#ffffff00');
      rect(0,0,128,128,light);
    });
    return panel('Light haze',p,yaw,w,h,map,{color,opacity:.54,transparent:true,depthWrite:false});
  }
  // Golden State is a countryside road course: open the skyline and use a
  // roadside timing board instead of an oversized bridge-like start truss.
  if(id==='golden'){
    // The tiered stand occupies the right shoulder all the way to the line.
    const {P,yaw}=frame(-44,-t.wallOffset-13.5);
    const board=art.texture('coast-welcome',1024,320,({rect,text,checks})=>{
      rect(0,0,1024,320,'#142f2b');
      rect(10,10,1004,300,'#f8ecd1');
      rect(20,20,984,280,'#14574c');
      rect(25,25,974,12,'#e5b648');
      text('GOLDEN STATE',512,128,132,'#fff8e3',920);
      text('R A C E W A Y',512,221,55,'#f2cf75',900);
      checks(22,272,70,2,14);
    });
    for(const x of [-5.8,5.8]){
      beam(P(x,-4,0),P(x,5.2,0),.42,0x4b554f);
      beam(P(x,-1,-2.4),P(x,4,-.2),.25,0x7d7564);
    }
    box(P(0,5.4,0),14.4,4.65,.55,0x17372d,yaw);
    panel('Circuit marquee',P(0,5.4,.29),yaw,14.1,4.4,board);
    // A compact race light tree beside the track; no structure over the road.
    beam(P(8.4,-2,.95),P(8.4,3.5,.95),.18,ink);
    box(P(8.4,3.6,.95),1.02,2.35,.62,ink,yaw);
    for(let j=0;j<3;j++)lit(P(8.4,2.91+j*.69,1.28),.51,.47,.13,0x80d39d,yaw);
  }else{
    // Preserve the original oval start trusses.
    const gate=id==='iron'?0:-25;
    const {P,yaw}=frame(gate),span=t.wallOffset+5;
    const height=13+Math.abs(t.sampleAt(gate).right.y)*span;
    for(const side of [-1,1]){
      for(const z of [-1.2,1.2])beam(P(span*side,-12,z),P(span*side,height+2,z),.48,ink);
      for(let j=-6;j<height;j+=3)beam(P(span*side,j,-1.2),P(span*side,j+3,1.2),.26,white);
    }
    for(const z of [-1.2,1.2]){
      for(const y of [height-1.7,height+1.7])beam(P(-span,y,z),P(span,y,z),.32,ink);
      for(let i=0;i<16;i++){
        const x=span*(i/8-1),d=i%2?1.7:-1.7;
        beam(P(x,height+d,z),P(x+span/8,height-d,z),.19,white);
      }
    }
    box(P(0,height,0),27,3.8,2.6,ink,yaw);
    panel('Circuit marquee',P(0,height,1.35),yaw,26.7,3.55,art.finish());
    box(P(0,height-2.58,0),6.6,1.4,1.5,ink,yaw);
    for(let j=-2;j<=2;j++){
      const p=P(j*1.25,height-2.57,.8);
      lit(p,.8,.85,.16,0x71ff9c,yaw);halo(p,yaw,2.4,2.4,0x62ff95);
    }
  }
  if(id==='iron')foundry(api,halo,updates);
  if(id==='silver')stripLights(api,halo,updates);
  if(id==='golden')coastline(api,halo,updates);
  if(id==='black')bayou(api,halo,updates);
  const prior=t.updateScenery;
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let time=0;
  t.updateScenery=(dt=0)=>{
    prior(dt);
    if(reduced?.matches)return;
    time+=Math.min(dt,.1);
    for(const update of updates)update(time);
  };
}

function foundry({T,art,frame,box,lit,beam,panel,ink,steel,hot,gold,white,t},halo,updates){
  // Seamed steel cladding, gantry crane, rigging and incandescent ladle.
  const {P,yaw}=frame(445,48);
  for(const x of [-12,12]){
    for(const z of [-5,5])beam(P(x,-16,z),P(x,48,z),1.45,hot);
    for(let y=0;y<47;y+=6){
      beam(P(x,y,-5),P(x,y+6,5),.58,steel);
      beam(P(x,y+6,-5),P(x,y,5),.58,steel);
      beam(P(x,y,-5),P(x,y,5),.58,gold);
    }
  }
  for(const z of [-4,4]){
    for(const y of [44,51])beam(P(-22,y,z),P(55,y,z),.94,gold);
    for(let j=0;j<22;j++){
      const a=-22+j*3.5;
      beam(P(a,j%2?44:51,z),P(a+3.5,j%2?51:44,z),.52,hot);
    }
  }
  box(P(-12,41,1),7,6,7,gold,yaw);box(P(-12,42,1),7.3,3.1,7.2,ink,yaw);
  box(P(35,43,0),10,3,11,steel,yaw);
  for(const d of [-1,1]){
    beam(P(33,42,d*3),P(33,23,d*4),.33,ink);
    beam(P(37,42,d*3),P(33,23,d*4),.33,ink);
    lit(P(33,23,d*4),1,1,1,0xff4614,yaw);
  }
  box(P(33,20,0),10,6,10,ink,yaw,'drum');
  lit(P(33,23.15,0),7,.4,7,0xff8924,yaw);
  panel('Mill crane',P(14,47.4,4.76),yaw,36,5,art.finish('HOT METAL  •  09'));
  const glow=halo(P(33,24,5.6),yaw,23,17,0xff6e20);
  updates.push(time=>glow.material.opacity=.56+.08*Math.sin(time*5));
  // Elevated timing pylon over the front garages.
  const {P:Q,yaw:a}=frame(26,-49);
  box(Q(0,16,0),4.2,34,4.2,steel,a);
  box(Q(0,25,0),11,27,6,ink,a);
  for(const d of [-1,1])lit(Q(d*5.4,25,3),.22,26,.2,0xff6e20,a);
  const sign=art.texture('pylon',384,960,({rect,text,checks})=>{
    rect(0,0,384,960,'#1e2025');rect(0,0,384,170,'#b43514');
    text('FOUNDRY',192,62,70,'#fff1be',354);text('Nº 07',192,128,55,'#ffcd53',308);
    for(let j=0;j<6;j++){
      rect(16,182+108*j,351,94,'#090f17');text('0'+(j+1),72,230+108*j,57,'#e59442',90);
      text(['MELT','CAST','ROLL','CUT','HEAT','SHIP'][j],239,231+108*j,69,'#ffdf74',203);
    }
    checks(0,864,16,4,24);
  });
  panel('Mill directory',Q(0,25,3.12),a,10.2,26,sign);
  for(let i=0;i<2;i++){
    const s=217+i*t.totalLength/2;
    const center=frame(s,45).P(0,32,0),view=t.sampleAt(s-70).pos.clone().sub(center);
    const b=Math.atan2(view.x,view.z);
    const R=(x,y,z)=>center.clone().add(new T.Vec(x*Math.cos(b)+z*Math.sin(b),y,-x*Math.sin(b)+z*Math.cos(b)));
    const artboard=art.board(i?'BRAKE PADS':'HOT STEEL',i?'STOP ON A DIME':'FRESH OFF THE GRILL',i);
    box(R(0,0,0),21,8,.8,ink,b);panel('Industrial billboard',R(0,0,.47),b,20.7,7.8,artboard);
    for(const d of [-1,1])beam(R(d*7,-17,0),R(d*7,-3,0),.56,steel);
  }
}

function coastline({art,frame,beam,panel,steel}){
  // The reference is a natural California coastline. No railway viaduct,
  // lighthouse or mission breaks the ocean view.
  // Distance boards for the strongest left and right turns.
  for(const [bend,side] of [[335,1],[669,-1],[1428,-1],[1635,1]]){
    for(let j=1;j<=3;j++){
      const {P:Q,yaw}=frame(bend-j*42,side*17);
      const map=art.texture('marker-'+j,160,176,({rect,text})=>{
        rect(0,0,160,176,'#162535');rect(6,6,148,164,'#fff9df');rect(6,6,148,23,art.primary);
        text(j+'',80,103,142,'#102439',126);
      });
      beam(Q(0,-1,0),Q(0,2.8,0),.17,steel);
      panel('Braking marker',Q(0,2.38,.16),yaw,2.05,2.26,map);
    }
  }
}

function stripLights({T,t,art,frame,box,lit,beam,mesh,panel,hot,gold,white,ink,steel},halo,updates){
  // The observation wheel is one rotating wheel and twelve independently
  // suspended cabs. Keep them upright as the rim turns.
  const {P,yaw}=frame(1020,72),r=37;
  for(const x of [-23,23])for(const z of [-5,5]){
    beam(P(x,-7,z),P(0,43,z),2.2,ink);
    beam(P(x,-7,z+1.2),P(0,43,z+1.2),.46,'#fa67c6','glow');
  }
  const point=a=>P(r*Math.cos(a),43+r*Math.sin(a),0);
  for(let j=0;j<80;j++){
    const a=tau*j/80,b=tau*(j+1)/80;
    beam(point(a),point(b),1.1,j%10<5?gold:hot,'glow');
    beam(P(34*Math.cos(a),43+34*Math.sin(a),0),P(34*Math.cos(b),43+34*Math.sin(b),0),.61,0xffd267,'glow');
  }
  box(P(0,43,0),12,12,6,ink,yaw,'round');halo(P(0,43,4),yaw,30,30,0xfa45ac);
  const star=art.texture('star',128,128,({g,dot,poly})=>{
    dot(64,64,64,'#1a0d3e');const pts=[];
    for(let j=0;j<10;j++){const a=tau*j/10-Math.PI/2,b=j%2?24:60;pts.push(64+b*Math.cos(a),64+b*Math.sin(a))}
    poly('#ffdd37',...pts);
  });
  panel('Lucky star',P(0,43,4),yaw,11,11,star,{alphaTest:.4});
  const node=new T.Node(),wheel=new T.Instances(new T.Box(1,1,1),new T.Basic(),48);
  wheel.name='Observation wheel';wheel.frustumCulled=false;t.group.add(wheel);
  for(let j=0;j<12;j++)for(const [i,color] of [0x8564df,j%2?hot:gold,0x211745,0xffecb5].entries())
    wheel.setColorAt(j*4+i,new T.Color(color));
  const turn=time=>{
    for(let j=0;j<12;j++){
      const a=j*tau/12+time*.093,x=r*Math.cos(a),y=43+r*Math.sin(a);
      function part(i,v,sx,sy,sz,b=0){
        node.position.copy(v);node.rotation.set(0,yaw,b,'YXZ');node.scale.set(sx,sy,sz);node.updateMatrix();wheel.setMatrixAt(j*4+i,node.matrix);
      }
      part(0,P(x/2,43+(y-43)/2,0),r,.32,.42,a);
      part(1,P(x,y-2,1),5.7,4.7,4.5);part(2,P(x,y-1.5,1),5.83,2.5,4.65);
      part(3,P(x,y+.7,1),6.2,.53,5);
    }
    wheel.instanceMatrix.needsUpdate=true;
  };
  turn(0);updates.push(turn);
  // Roadside motel pylons with chase lights and starbursts.
  for(const [s,label,sub] of [[410,'MIRAGE','MOTOR LODGE'],[811,'DUST','BOWL • 24H'],[1492,'JACKPOT','PIT LOUNGE']]){
    const {P:Q,yaw:b}=frame(s,39);
    const map=art.texture(label,512,640,({rect,text,dot,poly})=>{
      rect(0,0,512,640,'#180e35');rect(8,8,496,624,'#ff2b95');rect(18,18,476,604,'#241351');
      for(let i=45;i<495;i+=36)for(const y of [46,594])dot(i,y,10,'#fff493');
      for(let i=84;i<570;i+=36)for(const x of [43,469])dot(x,i,9,'#aaffff');
      poly('#ffce32',256,64,279,154,374,171,279,189,256,278,233,189,138,171,233,154);
      text(label,256,331,149,'#fff6d4',383);text(sub,256,451,63,'#60faff',350);
      text('★ ★ ★',256,531,53,'#ff4b91',331);
    });
    for(const x of [-4,4])beam(Q(x,-20,0),Q(x,16,0),.85,steel);
    box(Q(0,18,0),16.7,20.7,1.5,ink,b);
    panel(label,Q(0,18,.8),b,16,20,map);
    halo(Q(0,18,-1),b,52,55,hot);
  }
  for(const side of [-1,1])for(let s=68;s<150;s+=10){
    const q=t.sampleAt(s),p=q.pos.clone().addScaledVector(q.right,side*16.2).addScaledVector(q.up,8.9);
    halo(p,Math.atan2(-q.tangent.x,-q.tangent.z),9,10,s%20===8?gold:hot);
  }
}

function bayou({T,t,art,frame,box,beam,panel,lit,V,ink,gold,white,hot,steel},halo,updates){
  // Steel through-truss over the backstretch. Follow the deck rather than
  // cutting a chord through a banked section.
  const a=1378;
  function p(s,d,h){
    const r=t.sampleAt(s);return r.pos.clone().addScaledVector(r.right,d*21.4).addScaledVector(r.up,h);
  }
  for(let j=0;j<=8;j++){
    const s=a+j*16;
    for(const d of [-1,1]){
      beam(p(s,d,-5),p(s,d,15),.8,ink);
      if(j===8)continue;
      for(const h of [1.9,14.7])beam(p(s,d,h),p(s+16,d,h),.9,hot);
      beam(p(s,d,j%2?2:14.7),p(s+16,d,j%2?14.7:2),.74,steel);
      beam(p(s,d,14.7),p(s+16,-d,14.7),.43,ink);
      lit(p(s,d,12.5),.5,.65,.6,0xffb24f);
    }
    beam(p(s,-1,15),p(s,1,15),.93,hot);
  }
  const entry=frame(a);panel('Bayou bridge',entry.P(0,14.4,.9),entry.yaw,27,3.5,art.finish('BAYOU   CROSSING'));
  // Low torn wisps of fog over the water, well outside both barriers.
  const haze=art.texture('mist',512,64,({g,rand,rect})=>{
    for(let i=0;i<65;i++){
      const x=rand()*512,y=18+rand()*31,r=13+rand()*35;
      const cloud=g.createRadialGradient(x,y,0,x,y,r);cloud.addColorStop(0,'#ffe9ba30');cloud.addColorStop(1,'#ffe9ba00');
      rect(x-r,0,2*r,64,cloud);
    }
  });
  for(let j=0;j<28;j++){
    const {P,yaw}=frame(122*j,j%2?86:-86),p=P(0,0,0);p.y=12.7;
    const m=panel('Bayou mist',p,yaw+.64,84,8,haze,{transparent:true,opacity:.42,side:T.double,depthWrite:false});
    const x=p.x;updates.push(time=>m.position.x=x+Math.sin(j+.18*time)*3);
  }
}
