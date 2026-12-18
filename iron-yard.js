// Ironworks connected working rail and materials yard (original authored work).
// Isolated circuit scenery only: no route/camera/physics or shared assets.
// Geometry is grouped by material AND geographic yard section. Textures are
// original tileable canvas material paintings; no external service is used.
export function buildIronYard(T,t,api){
  const {mesh,texture}=api,{Vec,Geometry,Attribute,Box,Cylinder,Lit,Color}=T;
  const v=(x=0,y=0,z=0)=>new Vec(x,y,z),TAU=Math.PI*2;
  let seed=801630;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tint=(r,g,b)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
  function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function path(g,pts,c){g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fill()}
  function stroke(g,pts,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.stroke()}
  function map(name,w,h,draw){const m=texture(w,h,draw);m.name='Iron yard · '+name;m.anisotropy=8;return m}
  // Concrete is constructed in broad worn slabs: expansion seams, abrasions,
  // oil soak at traffic paths, chipped exposed aggregate and soft patching.
  const apronMap=map('worn concrete slab and oil wear',512,512,(g,w,h)=>{
    rect(g,0,0,w,h,'#aaa18e');
    for(let i=0;i<38;i++){
      const x=rnd()*w,y=rnd()*h,R=25+rnd()*62,gr=g.createRadialGradient(x,y,1,x,y,R),k=rnd();
      gr.addColorStop(0,k>.52?'#6a645479':'#dac8a276');gr.addColorStop(1,'#9a8c7900');rect(g,x-R,y-R,2*R,2*R,gr);
    }
    for(let i=0;i<2650;i++){const x=rnd()*w,y=rnd()*h,r=.45+rnd()*1.8;rect(g,x,y,r*1.9,r,rnd()>.5?'#f0e1bb58':'#53493f51')}
    for(let x=0;x<w;x+=128){rect(g,x,0,2,h,'#554a3e');rect(g,x+2,0,3,h,'#d2c6aa9b')}
    for(let y=0;y<h;y+=128){rect(g,0,y,w,2,'#665b4c');rect(g,0,y+2,w,2,'#d1c4a8')}
    for(let k=0;k<16;k++){let x=rnd()*w,y=rnd()*h;const a=[];for(let j=0;j<6;j++){a.push([x,y]);x+=(rnd()-.36)*15;y+=(rnd()-.5)*12}stroke(g,a,'#5c514674',.9+rnd()*1.8)}
    for(const x of [91,177,334,421]){for(let j=0;j<24;j++){const y=j*22+rnd()*8;rect(g,x+rnd()*8,y,5+rnd()*4,16+rnd()*11,'#594f415e')}}
  });
  // Gravel ballast and ore use actual small angular rock planes: repeated
  // facets, sunlight edge, dark crevice and coarse grain at physical scale.
  function stones(name,base,scale,light){
    return map(name,512,512,(g,w,h)=>{
      rect(g,0,0,w,h,base);
      for(let i=0;i<4200;i++){
        const x=rnd()*w,y=rnd()*h,r=scale*(.32+rnd()*1.18),n=5+Math.floor(rnd()*3),a=rnd()*TAU,pts=[];
        for(let k=0;k<n;k++){const ang=a+k*TAU/n,R=r*(.75+rnd()*.40);pts.push([x+R*Math.cos(ang),y+R*Math.sin(ang)*.76])}
        const q=light[0]+rnd()*(light[1]-light[0]),ash=name.includes('coal')?.55:1;
        path(g,pts,tint(q*.84,q*.81+4*ash,q*.77+8*ash));const c=[x-r*.11,y-r*.12];
        for(let k=0;k<n;k++){const dot=(Math.cos(a+k*TAU/n-3.85)+1)*.5,f=.66+.55*dot+rnd()*.06;path(g,[pts[k],pts[(k+1)%n],c],tint(q*f+6*ash,q*f*.94+3,q*f*.88+5))}
        if(rnd()<.32)stroke(g,[pts[0],pts[1]],'rgba(237,217,180,.12)',.7);
      }
      for(let i=0;i<1000;i++){const x=rnd()*w,y=rnd()*h;rect(g,x,y,.6+rnd()*1.7,.6+rnd()*1.3,rnd()>.5?'#ebd8b02d':'#1a171948')}
    });
  }
  const ballastMap=stones('crushed stone ballast','#6b5b4c',5.4,[58,150]);
  const coalMap=stones('broken anthracite coal','#242327',5.8,[27,77]);
  const oreMap=stones('oxide stained aggregate','#77614e',6.5,[74,152]);
  const sleeperMap=map('weathered railway timber',512,128,(g,w,h)=>{
    rect(g,0,0,w,h,'#6e5140');
    for(let i=0;i<190;i++){let y=rnd()*h,x=-10;const pts=[];while(x<w+10){pts.push([x,y]);x+=13+rnd()*24;y+=(rnd()-.5)*5}
      stroke(g,pts,i%3?'#241e1c90':'#d3aa7a88',.5+rnd()*1.5)}
    for(let i=0;i<16;i++){const x=rnd()*w,y=rnd()*h;g.fillStyle='#403129';g.beginPath();g.ellipse(x,y,5+rnd()*18,2+rnd()*4,rnd()*.2,0,TAU);g.fill()}
    rect(g,0,0,w,6,'#a38b69');rect(g,0,h-5,w,5,'#302821');
  });
  const metalMap=map('oxidized riveted panel',512,512,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#c7b9a3');gr.addColorStop(.18,'#a59e91');gr.addColorStop(.66,'#79716d');gr.addColorStop(1,'#62514a');rect(g,0,0,w,h,gr);
    // Deliberate vertical capillary wear under seams and rivet rows.
    for(let i=0;i<100;i++){const x=rnd()*w,y=rnd()*h,k=3+rnd()*15,long=8+rnd()*78;rect(g,x,y,k,long,'#7c443166');rect(g,x,y,k*.45,long*.68,'#b05b3388')}
    for(let k=0;k<300;k++){const x=rnd()*w,y=rnd()*h,r=2+rnd()*4;path(g,[[x-r,y],[x,y-r],[x+r,y+r*.25],[x+r*.3,y+r]],rnd()>.55?'#59362c76':'#e9cf9b52')}
    for(let x=0;x<w;x+=128){rect(g,x,0,4,h,'#3b3431');rect(g,x+4,0,2,h,'#e3cdb0a8');for(let y=10;y<h;y+=34){rect(g,x+8,y,7,6,'#3b3730');rect(g,x+9,y,5,2,'#cfb796')}}
    rect(g,0,6,w,5,'#dfd0b6');rect(g,0,h-13,w,8,'#55413a');
  });
  const rustMap=map('flaked ochre steel',512,256,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#c9a16c');gr.addColorStop(.48,'#a0825e');gr.addColorStop(1,'#73513b');rect(g,0,0,w,h,gr);
    for(let i=0;i<420;i++){const x=rnd()*w,y=rnd()*h,r=2+rnd()*10;path(g,[[x-r,y-r*.36],[x,y-r],[x+r*.9,y],[x+r*.55,y+r],[x-r*.4,y+r*.6]],i%3?'#79433171':'#e6cd9a70')}
    for(let i=0;i<95;i++){const x=rnd()*w,y=rnd()*h;rect(g,x,y,1+rnd()*2,5+rnd()*29,'#67483175')}
  });
  const hazardMap=map('diagonal enamel warning bands',256,128,(g,w,h)=>{
    rect(g,0,0,w,h,'#dca338');for(let x=-h;x<w+h;x+=60)path(g,[[x,0],[x+25,0],[x+h+25,h],[x+h,h]],'#363536');
    for(let i=0;i<340;i++){const x=rnd()*w,y=rnd()*h;rect(g,x,y,1+rnd()*4,1+rnd()*3,'#88715264')}
  });
  const materials={
    concrete:new Lit({map:apronMap,vertexColors:true}),ballast:new Lit({map:ballastMap,vertexColors:true}),
    coal:new Lit({map:coalMap,vertexColors:true}),ore:new Lit({map:oreMap,vertexColors:true}),
    timber:new Lit({map:sleeperMap,vertexColors:true}),panel:new Lit({map:metalMap,vertexColors:true}),
    painted:new Lit({map:rustMap,vertexColors:true}),steel:new Lit({vertexColors:true}),
    warning:new Lit({map:hazardMap,vertexColors:true})
  };
  for(const m of Object.values(materials))m.side=T.double;
  const bufs=new Map(),cubeG=new Box(1,1,1),cylG=new Cylinder(1,1,1,16),smallCyl=new Cylinder(1,1,1,10);
  const info={rectangles:[],skipped:[],hoppers:0,rails:0,sleepers:0,piles:0,equipment:0,triangles:0,batches:0};
  const nearestRect=(x0,x1,z0,z1)=>Math.min(...t.samples.map(p=>Math.hypot(Math.max(0,x0-p.pos.x,p.pos.x-x1),Math.max(0,z0-p.pos.z,p.pos.z-z1))))-t.wallOffset-.65;
  function safeZone(name,x0,x1,z0,z1){
    const clearance=nearestRect(x0,x1,z0,z1);
    (clearance>1.1?info.rectangles:info.skipped).push({name,bounds:[x0,x1,z0,z1],clearance});return clearance>1.1;
  }
  let explicitZone=null;
  const section=z=>explicitZone||(z<-34?'north':z>148?'return':z>34?'south':'mid');
  function buffer(key,z){
    const n=section(z)+':'+key;
    if(!bufs.has(n))bufs.set(n,{key,zone:section(z),p:[],u:[],c:[],ix:[]});return bufs.get(n);
  }
  function put(g,p,u,c){g.p.push(p.x,p.y,p.z);g.u.push(...u);g.c.push(c.r,c.g,c.b)}
  function quad(key,col,a,b,c,d,uv=[[0,0],[1,0],[1,1],[0,1]]){
    const g=buffer(key,(a.z+b.z+c.z+d.z)/4),k=g.p.length/3,C=new Color(col);
    [a,b,c,d].forEach((p,i)=>put(g,p,uv[i],C));g.ix.push(k,k+1,k+2,k,k+2,k+3);
  }
  function append(key,col,geo,center,sx,sy,sz,yaw=0,axis=null,uvScale=1){
    const g=buffer(key,center.z),k=g.p.length/3,pa=geo.attributes.position,ua=geo.attributes.uv,C=new Color(col);
    const X=axis?axis.clone().cross(Math.abs(axis.z)>.95?v(0,1,0):v(0,0,1)).normalize():v(Math.cos(yaw),0,-Math.sin(yaw));
    const Y=axis||v(0,1,0),Z=X.clone().cross(Y).normalize();
    for(let j=0;j<pa.count;j++){
      const p=center.clone().addScaledVector(X,pa.getX(j)*sx).addScaledVector(Y,pa.getY(j)*sy).addScaledVector(Z,pa.getZ(j)*sz);
      put(g,p,ua?[ua.getX(j)*uvScale,ua.getY(j)*uvScale]:[0,0],C);
    }
    if(geo.index)for(const i of geo.index.array)g.ix.push(k+i);else for(let i=0;i<pa.count;i++)g.ix.push(k+i);
  }
  const box=(key,col,x,y,z,w,h,d,yaw=0,rep=1)=>append(key,col,cubeG,v(x,y,z),w,h,d,yaw,null,rep);
  const round=(key,col,x,y,z,r,h,axis=null,narrow=false)=>append(key,col,narrow?smallCyl:cylG,v(x,y,z),r,h,r,0,axis);
  function beam(key,col,a,b,w,h=w){
    const d=b.clone().sub(a),p=a.clone().lerp(b,.5);append(key,col,cubeG,p,w,d.length(),h,0,d.normalize());
  }
  const topUV=(a,b,c,d,s)=>[a,b,c,d].map(p=>[p.x/s,p.z/s]);
  function pad(name,x0,x1,z0,z1,key='concrete',color=0xece4d8){
    if(!safeZone(name,x0,x1,z0,z1))return false;
    const y=.065,a=v(x0,y,z0),b=v(x0,y,z1),c=v(x1,y,z1),d=v(x1,y,z0);
    quad(key,color,a,b,c,d,topUV(a,b,c,d,key==='ballast'?4.5:12));
    for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])quad(key,0x96948c,p,q,v(q.x,-.19,q.z),v(p.x,-.19,p.z),[[0,1],[p.distanceTo(q)/4,1],[p.distanceTo(q)/4,0],[0,0]]);
    return true;
  }
  // Horizontal service roads are layered above the existing paddock. They
  // connect the north rail loading apron to the shops and south coal yards,
  // rather than adding a detached industrial prop inside an empty plane.
  pad('central marked service lane',-11,1,-121,119,'concrete',0xc7c3ba);
  pad('north transfer shop apron',-60,7,-112,-82,'concrete',0xd6cabb);
  pad('south coal transfer apron',-60,5,78,112,'concrete',0xc1b7ab);
  pad('curved coal-yard pit-return apron',-35,35,160.5,175,'concrete',0xd0bda6);
  for(const z of [-111,-97,-83,-69,-55,-41,-27,-13,1,15,29,43,57,71,85,99,113]){
    // Worn painted route markings on private service lanes, safely beyond
    // driving-wall envelope. No race directing traffic signage.
    box('steel',0xd5b86e,-5,.078,z,.18,.008,6.4);
  }
  for(const s of [-1,1])for(let x=-58;x<=-13;x+=5.2)box('steel',0xc3aa78,x,.079,s*108,3.1,.009,.17);
  const rail=-67.5,railStart=-111,railEnd=111;
  if(safeZone('continuous rail spur and loading corridor',rail-5.4,rail+5.4,railStart-1,railEnd+1)){
    // Cross-section of genuine ballast bed, raised shoulder, brown sleepers,
    // rail foot, web and brighter running head; rails are true extrusions.
    const y=.16,z0=railStart,z1=railEnd;
    for(const [x1,y1,x2,y2] of [[rail-4.8,.02,rail-2.65,.41],[rail-2.65,.41,rail+2.65,.41],[rail+2.65,.41,rail+4.8,.02]]){
      const a=v(x1,y1,z0),b=v(x1,y1,z1),c=v(x2,y2,z1),d=v(x2,y2,z0);quad('ballast',0xd8c7ad,a,b,c,d,topUV(a,b,c,d,4.0));
    }
    for(let z=railStart+.5;z<=railEnd;z+=1.52){box('timber',0xd2b9a2,rail,.47,z,5.1,.26,.49,0,1.4);info.sleepers++}
    for(const dx of [-1.48,1.48]){
      const x=rail+dx,c=(z0+z1)/2,L=z1-z0;
      box('panel',0x786559,x,.625,c,.58,.15,L,0,7);
      box('steel',0x545051,x,.787,c,.19,.26,L);
      box('steel',0xb2a79a,x,.95,c,.39,.14,L);
      for(let z=railStart+2;z<railEnd;z+=6.08){
        for(const sign of [-1,1])box('steel',0x4c4845,x+sign*.25,.675,z,.21,.13,.34);
      }
      info.rails++;
    }
    // Near ends: ground stops and dark buffered end crosspieces, distinguish a
    // working spur from road lines or a decorative strip.
    for(const z of [railStart+1.6,railEnd-1.6]){
      for(const dx of [-1.48,1.48]){
        beam('panel',0x935c42,v(rail+dx,.7,z-1.2),v(rail+dx,2.2,z+.75),.27);
        box('warning',0xe4cda1,rail+dx,1.56,z,.76,1.45,1.35);
      }
      box('steel',0x433b39,rail,2.14,z,4.3,.37,.49);
    }
  }
  // Hand-shaped fractured coal/ore mound. Irregular silhouette, individually
  // shaded facet faces and material-scale textured planes instead of spheres.
  function mound(key,cx,cz,rx,rz,base,height,color=0xffffff,n=27,rings=6){
    let rows=[[v(cx,base+height,cz)]];const offset=rnd()*TAU;
    for(let j=1;j<=rings;j++){
      const f=j/rings,row=[];for(let i=0;i<n;i++){
        const a=i*TAU/n,ir=1+.08*Math.sin(a*3+offset)+.07*Math.cos(a*5-offset)+(.09*(rnd()-.5));
        const shape=Math.max(0,1-Math.pow(f,1.28));
        const y=base+height*shape*(.89+.15*rnd())+(j<rings?(rnd()-.5)*.32*height*shape:.04);
        row.push(v(cx+Math.cos(a)*rx*f*ir,y,cz+Math.sin(a)*rz*f*ir));
      }rows.push(row);
    }
    const C=new Color(color);
    function tri(a,b,c){
      const g=buffer(key,cz),k=g.p.length/3,q=.80+.20*rnd(),shade=C.clone().multiplyScalar(q);
      for(const p of [a,b,c])put(g,p,[p.x/2.5,p.z/2.5],shade);g.ix.push(k,k+1,k+2);
    }
    for(let i=0;i<n;i++){
      const next=(i+1)%n;tri(rows[0][0],rows[1][next],rows[1][i]);
      for(let j=2;j<=rings;j++){tri(rows[j-1][i],rows[j][next],rows[j][i]);tri(rows[j-1][i],rows[j-1][next],rows[j][next])}
    } info.piles++;
  }
  function oreCar(z,len,body,ore=false){
    const x=rail,w=4.65,h=4.22,low=2.28,ll=len/2,bl=ll-1.2;
    if(!safeZone('loaded mineral hopper '+z,x-w/2-.24,x+w/2+.24,z-ll-.65,z+ll+.65))return;
    // A dark exposed I-frame, coupled wheel trucks, polished steel flanges,
    // and an open inward-sloping mineral hopper shell. Four independent
    // wheels at EACH truck, axle and sideframes read from the banked road.
    box('panel',0x58494b,x,1.93,z,3.4,.42,len+.45,0,2);
    for(const dz of [-ll+2.5,ll-2.5]){
      for(const az of [-1.02,1.02]){
        round('steel',0x373638,x,1.60,z+dz+az,.16,3.32,v(1,0,0),true);
        for(const side of [-1,1]){
          const wx=x+side*1.48;
          round('steel',0x343337,wx,1.60,z+dz+az,.58,.37,v(1,0,0));
          round('steel',0x81776e,wx+side*.18,1.60,z+dz+az,.47,.09,v(1,0,0));
          round('panel',0x685750,wx+side*.24,1.60,z+dz+az,.22,.12,v(1,0,0));
        }
      }
      for(const side of [-1,1])box('panel',0x524a48,x+side*1.76,1.63,z+dz,.31,.61,3.3);
    }
    for(const side of [-1,1]){
      const a=v(x+side*.96,low,z-bl),b=v(x+side*.96,low,z+bl),c=v(x+side*w*.5,h,z+ll),d=v(x+side*w*.5,h,z-ll);
      quad('panel',body,a,b,c,d,[[0,0],[2.6,0],[2.6,1],[0,1]]);
      // Inward turned top lip, strengthening rib beams and center bolster.
      box('painted',0xb3a18f,x+side*(w*.5-.03),h+.08,z,.23,.24,len+.34,0,3);
      for(let m=-4;m<=4;m++){
        const zz=z+m*(len/10);
        beam('painted',body,v(x+side*1.00,low+.09,zz),v(x+side*(w*.5+.09),h+.04,zz),.16,.18);
        box('steel',0x94877d,x+side*2.37,h-.11,zz,.07,.14,.26);
      }
      box('panel',0x554348,x+side*1.05,low-.05,z,.31,.28,len-2.5,0,3);
    }
    for(const sign of [-1,1]){
      const a=v(x-.96,low,z+sign*bl),b=v(x+.96,low,z+sign*bl),c=v(x+w*.5,h,z+sign*ll),d=v(x-w*.5,h,z+sign*ll);
      quad('panel',body,a,b,c,d);
      box('painted',0xaa9781,x,h+.07,z+sign*ll,w+.25,.22,.23);
      // Brake/coupler equipment and ladder end frame. Thin bars rather than
      // simple painted stipple; visible against the sides around the turns.
      box('steel',0x3d3735,x,1.90,z+sign*(ll+.36),.68,.35,.84);
      box('steel',0x52484a,x,1.91,z+sign*(ll+.6),.92,.32,.31);
      for(const dx of [-1.1,-.45])beam('steel',0x433e3c,v(x+dx,1.99,z+sign*(ll+.13)),v(x+dx,h+.11,z+sign*(ll+.13)),.09);
      for(let y=2.11;y<h;y+=.45)box('steel',0xc4a68a,x-.78,y,z+sign*(ll+.13),.77,.06,.11);
    }
    mound(ore?'ore':'coal',x,z,w*.43,ll*.90,3.98,.85+(.32*rnd()),0xf6ead4,22,5);
    info.hoppers++;
  }
  for(const [z,L,C,O] of [[-94,14,0xbba28b,true],[-76.5,16,0xb27663,false],[-56,17,0x8a9396,false],[-37,15,0xb79977,true],[17,16,0xb89379,false],[37,16,0x909c9d,true],[57,16,0xb37b66,false],[79,16,0xc2aa88,true]])oreCar(z,L,C,O);

  const iron=0x625951,paint=0xf0b74f,shadow=0x3f3c3b;
  function column(x,z,Y){
    box('concrete',0xc6b6a4,x,.29,z,1.6,.58,1.6);
    box('panel',iron,x,Y/2,z,.75,Y,.75);
    box('warning',0xe7c992,x,1.05,z,.94,1.58,.94);
    box('steel',0x696260,x,Y-.12,z,1.16,.14,1.16);
  }
  function conveyor(a,b,width){
    // Supporting trusses, exposed narrow idlers and actual dark belt; side
    // rails share the bridge's steel logic while remaining visibly distinct.
    const D=b.clone().sub(a),L=D.length(),u=v(-D.z,0,D.x).normalize();
    const p=(f,side,h=0)=>a.clone().lerp(b,f).addScaledVector(u,side*width*.5).add(v(0,h,0));
    const A=p(0,-1),B=p(1,-1),C=p(1,1),E=p(0,1);quad('panel',0x484a4b,A,B,C,E,[[0,0],[L/6,0],[L/6,1],[0,1]]);
    for(const side of [-1,1]){
      beam('painted',0xc89f70,p(0,side,-.70),p(1,side,-.7),.29,.36);
      beam('steel',0x83736a,p(0,side,.21),p(1,side,.21),.18);
      const n=Math.ceil(L/3.5);
      for(let i=0;i<n;i++){
        const f=i/n,g=(i+1)/n;
        beam('panel',0x8b7661,p(f,side,-.75),p(g,side,.2),.15);
        beam('panel',0x635e58,p(f,side,.2),p(g,side,.2),.11);
      }
    }
    for(let i=0;i<Math.ceil(L/1.6);i++){
      const f=i/Math.ceil(L/1.6),a0=p(f,-1,-.12),b0=p(f,1,-.12),axis=b0.clone().sub(a0);
      round('steel',0x55514f,a0.clone().lerp(b0,.5).x,a0.clone().lerp(b0,.5).y,a0.clone().lerp(b0,.5).z,.13,axis.length(),axis.normalize(),true);
    }
    for(const f of [.23,.72]){
      const a0=p(f,0,-.84);
      for(const side of [-1,1]){
        const b0=a0.clone().addScaledVector(u,side*width*.42);
        box('concrete',0xb4a191,b0.x,.21,b0.z,.9,.42,.9);
        beam('panel',0x837668,v(b0.x,.28,b0.z),b0,.34);
      }
    }
  }
  function loadingGantry(z,feedX,feedZ){
    const x=rail;
    if(!safeZone('working rail transfer tower '+z,x-4.6,feedX+4,z-5,Math.max(z+5,feedZ+5)))return;
    for(const dx of [-4.1,4.1])for(const dz of [-4.3,4.3])column(x+dx,z+dz,10.8);
    for(const dx of [-4.1,4.1]){
      for(const yy of [3.6,7.2])beam('panel',0x6e5a4e,v(x+dx,yy,z-4.3),v(x+dx,yy+3.6,z+4.3),.25);
      beam('steel',0x827367,v(x+dx,9.6,z-4.3),v(x+dx,9.6,z+4.3),.65);
    }
    for(const dz of [-4.3,4.3]){
      beam('steel',0x8b7766,v(x-4.1,10.55,z+dz),v(x+4.1,10.55,z+dz),.75);
      beam('panel',0xa2896c,v(x-4.1,7.4,z+dz),v(x+4.1,10.55,z+dz),.28);
      beam('panel',0x74665c,v(x+4.1,7.4,z+dz),v(x-4.1,10.55,z+dz),.22);
    }
    // Real sloped loading funnel body, wide plate rim and lower chute.
    for(const sign of [-1,1]){
      quad('painted',0xbba17e,v(x+sign*.65,6.3,z-1.05),v(x+sign*.65,6.3,z+1.05),v(x+sign*2.6,9.7,z+2.7),v(x+sign*2.6,9.7,z-2.7));
      quad('panel',0xbaa99a,v(x-.65,6.3,z+sign*1.05),v(x+.65,6.3,z+sign*1.05),v(x+2.6,9.7,z+sign*2.7),v(x-2.6,9.7,z+sign*2.7));
      box('steel',0x6f6055,x+sign*2.59,9.8,z,.32,.26,5.7);
      box('steel',0x6f6055,x,9.8,z+sign*2.7,5.4,.26,.3);
      box('panel',0x756356,x+sign*.71,5.65,z,.16,1.35,2.1);
    }
    box('panel',0x6d625a,x,5.66,z-1.04,1.48,1.35,.18);
    box('panel',0x7a695e,x,5.66,z+1.04,1.48,1.35,.18);
    box('concrete',0xe1cbbb,x+2.9,10.68,z,2.6,.23,8.9);
    for(const dx of [1.8,4.15]){
      for(let k=-4;k<=4;k+=2)box('painted',paint,x+dx,11.21,z+k,.105,1.03,.105);
      beam('painted',paint,v(x+dx,11.66,z-4.4),v(x+dx,11.66,z+4.4),.10);
    }
    for(const dx of [-.6,.0])beam('steel',0x6d6057,v(x+4.6+dx,.2,z+.45),v(x+4.6+dx,10.55,z+.45),.11);
    for(let y=.7;y<10.4;y+=.47)box('steel',0x9a8b7a,x+4.3,y,z+.45,.65,.11,.16);
    conveyor(v(feedX,1.8,feedZ),v(x+1.6,9.77,z),2.7);
    info.equipment++;
  }
  // The north and south transfer pads feed the rail cars. Piles contained by
  // concrete bins; each has differentiated ore type, machinery and access.
  function bin(cx,cz,rx,rz,height,key){
    if(!safeZone('aggregate storage bay '+cx+','+cz,cx-rx-1.05,cx+rx+1.05,cz-rz-1,cz+rz+1))return;
    const col=0xe5d3b9,wall=1.85;
    box('concrete',col,cx,.92,cz+rz+.45,2*rx+1.7,wall,.65,0,2);
    for(const side of [-1,1]){
      box('concrete',0xd6c4ab,cx+side*(rx+.4),.91,cz,.67,wall,2*rz+1.2,0,1.5);
      box('warning',0xe8d9b7,cx+side*(rx+.4),1.0,cz-rz-.32,.72,1.78,.20);
    }
    mound(key,cx,cz,rx*.92,rz*.85,.08,height,0xffffff);
  }
  // Wide pile frontages occupy the formerly empty sweep at the end of the
  // banking. These are deliberately LOW with clear open passage/raised lamps.
  bin(-43,-96,10.5,9.4,6.2,'ore');
  bin(-20,-97,7.8,8,4.6,'coal');
  bin(-44,96,10.3,9.1,6.5,'coal');
  bin(-20,99,7.1,8.25,4.5,'ore');
  loadingGantry(-99,-53,-96);
  loadingGantry(97,-54,96);
  bin(-22,169.4,10,4.5,3.2,'ore');
  bin(1.0,169.4,10,4.6,4.35,'coal');
  bin(22.5,169.3,8.5,4.5,3.3,'ore');
  // Small working wheel loader at transfer apron. Round rubber tyres,
  // wheel hubs and tread ribs, distinct hood/cab/windows, hinged lift arm
  // and actual open bucket, rather than a colored block pretending machinery.
  function loader(x,z,yaw,k=1){
    if(!safeZone('wheel loader '+z,x-5*k,x+5*k,z-5*k,z+5*k))return;
    const q=(a,b,c)=>v(x+k*(a*Math.cos(yaw)+c*Math.sin(yaw)),b*k,z+k*(-a*Math.sin(yaw)+c*Math.cos(yaw)));
    const B=(mat,col,a,b,c,w,h,d,dyaw=0)=>{const Q=q(a,b,c);box(mat,col,Q.x,Q.y,Q.z,w*k,h*k,d*k,yaw+dyaw)};
    const axle=q(1,0,0).sub(q(0,0,0)).normalize();
    B('painted',0xe9b746,0,1.62,-1.05,2.8,1.85,3.7);
    B('panel',0x4b4744,0,.94,0,2.5,.49,4.8);
    B('painted',0xf6c850,0,2.57,-.64,3.05,.45,3.1);
    B('steel',0x45433e,0,2.92,.93,2.35,1.65,2.51);
    // Deep blue glass set within opaque dark frame with anodized mullions.
    for(const side of [-1,1]){
      B('steel',0x61788a,side*1.18,3.17,1.01,.07,1.08,1.75);
      B('steel',0x323c43,side*1.21,3.15,1.0,.095,1.26,.10);
      B('steel',0x3d5363,0,3.09,1.99,1.88,1.12,.09);
      B('painted',0xf0c45b,0,3.98,1.0,2.58,.25,2.47);
    }
    for(const dz of [-1.6,1.55])for(const side of [-1,1]){
      const Q=q(side*1.51,.89,dz); round('steel',0x302f31,Q.x,Q.y,Q.z,.91*k,.82*k,axle);
      const R=q(side*1.95,.89,dz);round('painted',0xd3a756,R.x,R.y,R.z,.57*k,.12*k,axle);
      for(let j=0;j<10;j++){
        let a=j*TAU/10,P=q(side*1.51,.89+.88*Math.cos(a),dz+.87*Math.sin(a));
        beam('panel',0x42403d,P.clone().addScaledVector(axle,-.33*k),P.clone().addScaledVector(axle,.33*k),.11*k);
      }
    }
    for(const side of [-1,1]){
      const a=q(side*.78,2.55,1.78),b=q(side*.91,1.95,3.18),c=q(side*.91,.77,4.03);
      beam('painted',0xe8af41,a,b,.29*k,.38*k);beam('painted',0xc99b46,b,c,.32*k,.42*k);
      beam('steel',0x73675c,q(side*.62,2.18,1.47),q(side*.62,1.25,3.23),.15*k);
    }
    // Sculpted bucket with true underside, articulated side walls and teeth.
    quad('panel',0x8a7963,q(-1.38,.34,3.6),q(1.38,.34,3.6),q(1.51,.16,4.85),q(-1.51,.16,4.85));
    quad('painted',0xa58e62,q(-1.38,.34,3.6),q(-1.51,.16,4.85),q(-1.48,1.23,4.03),q(-1.15,1.54,3.58));
    quad('painted',0xa58e62,q(1.38,.34,3.6),q(1.51,.16,4.85),q(1.48,1.23,4.03),q(1.15,1.54,3.58));
    quad('panel',0x69594a,q(-1.15,1.54,3.58),q(1.15,1.54,3.58),q(1.38,.34,3.6),q(-1.38,.34,3.6));
    for(let i=-2;i<=2;i++)B('steel',0x9d8b78,i*.53,.14,4.90,.33,.16,.67);
    info.equipment++;
  }
  loader(-11,88,-1.23,.92);
  loader(1.4,162.4,0,.66);
  // Service consumables (bundled steel, strapped crates, lowered lamps and
  // concrete bollards) organize the industrial apron without noisy clutter.
  function supplyRack(x,z,yaw){
    if(!safeZone('shop consumables rack',x-3,x+3,z-4,z+4))return;
    box('concrete',0xcfbdaa,x,.18,z,5.1,.3,7.5);
    for(const dx of [-2.0,2.0]){
      for(const dz of [-3,3])box('panel',0x8e7260,x+dx,1.5,z+dz,.28,3,.28);
      box('painted',0xb08d66,x+dx,.82,z,.27,.17,6.3);
      box('painted',0xb08d66,x+dx,2.15,z,.26,.17,6.3);
    }
    for(const yy of [1.0,2.34])for(let j=-2;j<=2;j++){
      box('panel',0xb6ada0,x+j*.76,yy,z, .52,.32,5.4,yaw);
      for(const sign of [-1,1])box('steel',0x5e554b,x+j*.76,yy+.03,z+sign*1.8,.57,.38,.18,yaw);
    }
  }
  supplyRack(-16,-81,0);supplyRack(-16,81,0);
  for(const [x,z] of [[-57,-83],[-14,-109],[-57,83],[-14,109],[-34,163],[34,163]]){
    if(!safeZone('yard safety lamp',x-1,x+1,z-1,z+1))continue;
    box('concrete',0xcbbaa7,x,.24,z,1.17,.48,1.17);round('panel',0x73675e,x,2.5,z,.11,4.6,null,true);
    box('steel',0x595450,x,4.82,z,1.48,.32,.42);box('painted',0xf5dba2,x,4.71,z,1.2,.11,.32);
    box('warning',0xe5cc9b,x,.81,z,.29,.74,.29);
  }
  // Rev2: the first integrated gameplay still left a near-wall wedge of bare
  // ground visible at 20% and 80%. Native-frame camera raycasts identified
  // *inside* nearest s225–290 and 854–917, d≈0.5–9.4 beyond the wall. The
  // following is physically scoped to that exact near/mid band, not another
  // distant central-yard prop. Keep all preceding material/mesh buffers
  // untouched and add separately culled near-edge batches.
  const rollFace=map('brushed concentric rolled-steel end',512,512,(g,w,h)=>{
    const G=g.createLinearGradient(0,0,w,h);
    G.addColorStop(0,'#d9cdb9');G.addColorStop(.25,'#a79b8e');G.addColorStop(.6,'#6d6864');G.addColorStop(.86,'#b6aa9b');G.addColorStop(1,'#615b58');
    rect(g,0,0,w,h,G);
    for(let r=32;r<=256;r+=1.7){
      g.strokeStyle=rnd()>.53?'#3b393754':'#eee1c653';g.lineWidth=.65+rnd()*.85;g.beginPath();g.arc(w/2,h/2,r,0,TAU);g.stroke();
    }
    for(let j=0;j<40;j++){
      const a=rnd()*TAU,r=83+rnd()*168,len=2+rnd()*14,c=w*.5+r*Math.cos(a),d=h*.5+r*Math.sin(a);
      stroke(g,[[c,d],[c+len*Math.cos(a+.76),d+len*Math.sin(a+.76)]],'#784d3977',.9+rnd()*2.4);
    }
  });
  materials.coil=new Lit({map:rollFace,vertexColors:true,side:T.double});
  const edgeStats={bands:[],railPosts:0,coilRolls:0,pipeStacks:0,valveSkids:0,curbMetres:0,projectionTargets:[225,290,854,917]};
  // Retain the actual hardhat compound, original parked service rigs and the
  // Rev1 low coal bins. Reserve the full swept footprint before making any
  // edge slab, rail, rack or machinery. Narrow the walkway rather than cross
  // the hero site at the northern end of the bend.
  function reservedEdge(p,m=0){
    const inRect=(x0,x1,z0,z1)=>p.x>=x0-m&&p.x<=x1+m&&p.z>=z0-m&&p.z<=z1+m;
    return inRect(3,50,-171,-149)||inRect(-58,58,-159,-148)||inRect(-58,58,148,159)
      ||inRect(-34,34,164,175.5)||inRect(-76,-61,-114,-109);
  }
  function routePoint(s,d,y=.065){const r=t.sampleAt(s),D=v(r.right.x,0,r.right.z).normalize(),p=r.pos.clone().addScaledVector(D,-(t.wallOffset+d));p.y=y;return p}
  function widthAt(s,limit=10.7){
    let w=1.85;
    for(let d=1.85;d<=limit;d+=.25){if(reservedEdge(routePoint(s,d),.6))break;w=d;}return w;
  }
  function ribbon(name,a,b,limit=10.7){
    const cuts=Math.ceil((b-a)/1.8);let paved=0;
    for(let i=0;i<cuts;i++){
      const s=a+(b-a)*i/cuts,S=a+(b-a)*(i+1)/cuts;
      const wa=widthAt(s,limit),wb=widthAt(S,limit);
      if(Math.min(wa,wb)<2.65)continue;
      const A=routePoint(s,1.85),B=routePoint(S,1.85),C=routePoint(S,wb),D=routePoint(s,wa);
      if([A,B,C,D].some(p=>reservedEdge(p,.36)))continue;
      quad('concrete',0xd6cbb6,A,B,C,D,topUV(A,B,C,D,9.5));
      quad('concrete',0x898078,A,B,v(B.x,-.19,B.z),v(A.x,-.19,A.z));
      quad('concrete',0xada091,D,C,v(C.x,-.19,C.z),v(D.x,-.19,D.z));
      // The wide edge has a gravel spill strip and narrower old industrial
      // yellow/black enamel curb. Both remain behind the existing track wall.
      const f0=routePoint(s,2.02,.076),f1=routePoint(S,2.02,.076),f2=routePoint(S,2.55,.076),f3=routePoint(s,2.55,.076);
      quad('warning',0xe9d4a1,f0,f1,f2,f3,[[s/2.5,0],[S/2.5,0],[S/2.5,1],[s/2.5,1]]);
      if(Math.min(wa,wb)>5.5){
        const g0=routePoint(s,wa-1.15,.077),g1=routePoint(S,wb-1.15,.077),g2=routePoint(S,wb,.077),g3=routePoint(s,wa,.077);
        quad('ballast',0xd3bfa8,g0,g1,g2,g3,topUV(g0,g1,g2,g3,2.5));
      }
      paved+=S-s;
    }
    // Practical guard rail: cast shadow and distinct repeating but physical
    // bolted dark steel uprights with yellow painted protective top bars.
    for(let s=a+2;s<=b-2.9;s+=3.1){
      if(Math.min(widthAt(s,limit),widthAt(s+3.1,limit))<3.5)continue;
      const P=routePoint(s,2.86,.065),Q=routePoint(s+3.10,2.86,.065);
      if(reservedEdge(P,.65)||reservedEdge(Q,.65))continue;
      box('concrete',0xb7ad9d,P.x,.18,P.z,.62,.23,.62);
      box('steel',0x49484a,P.x,.87,P.z,.20,1.42,.23);
      box('painted',0xf3c34c,P.x,1.48,P.z,.29,.24,.31);
      beam('painted',0xdbac54,v(P.x,1.29,P.z),v(Q.x,1.29,Q.z),.115,.15);
      beam('steel',0x4e4845,v(P.x,.67,P.z),v(Q.x,.67,Q.z),.083,.10);
      edgeStats.railPosts++;
    }
    edgeStats.bands.push({name,start:a,end:b,pavedMetres:paved});edgeStats.curbMetres+=paved;
  }
  // Local frame and reserve test use real oriented footprints, not solely
  // nominal route distance or station. Material pad itself includes dark
  // sides and true hazard-painted edge as part of its industrial vocabulary.
  function workBay(name,s,d,radial,along,f){
    const p=routePoint(s,d),r=t.sampleAt(s),axis=v(r.tangent.x,0,r.tangent.z).normalize(),cross=v(axis.z,0,-axis.x),yaw=Math.atan2(axis.x,axis.z);
    const q=(x,y,z)=>v(p.x+cross.x*x+axis.x*z,y,p.z+cross.z*x+axis.z*z);
    const corners=[q(-radial,.07,-along),q(-radial,.07,along),q(radial,.07,along),q(radial,.07,-along)];
    const reserveSamples=[...corners,q(0,.07,0),q(-radial,.07,0),q(radial,.07,0),q(0,.07,-along),q(0,.07,along)];
    if(reserveSamples.some(P=>reservedEdge(P,.65)))return;
    const xs=corners.map(P=>P.x),zs=corners.map(P=>P.z);
    // An AABB around a tangential slab loses metres at the diagonal bank and
    // wrongly rejects visible safe placements. Measure *actual* oriented
    // rectangle distance to all route stations with the same gap allowance.
    const clearance=Math.min(...t.samples.map(Q=>{
      const dx=Q.pos.x-p.x,dz=Q.pos.z-p.z,xx=dx*cross.x+dz*cross.z,zz=dx*axis.x+dz*axis.z;
      return Math.hypot(Math.max(0,Math.abs(xx)-radial),Math.max(0,Math.abs(zz)-along));
    }))-t.wallOffset-.65;
    const record={name:name+' '+s,bounds:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)],orientedCorners:corners.map(Q=>[Q.x,Q.z]),clearance};
    (clearance>1.1?info.rectangles:info.skipped).push(record);
    if(clearance<=1.1)return;
    const B=(mat,col,x,y,z,w,h,dep)=>{const Q=q(x,y,z);box(mat,col,Q.x,Q.y,Q.z,w,h,dep,yaw)};
    // Independent working plinth sits on the inspection ribbon where possible,
    // against the shallow earth beside it elsewhere. Its visible bottom
    // extends down to the existing -0.18 terrain plane.
    B('concrete',0xd2c1a7,0,.02,0,radial*2,.41,along*2);
    B('warning',0xe8dcb7,0,.235,-along+.26,radial*2,.022,.42);
    f({p,axis,cross,yaw,q,B});
  }
  // Rolled sheet and pipe lengths have actual open bores and independently
  // shaded annular end faces *and* the curved mantle. Not cylinders capped
  // with a faux donut graphic. Both end faces remain visible on oblique turns.
  function hollow(center,axis,cross,r,inner,len,outer,end='coil',col=0xb9ae9c,n=28){
    const radial2=axis.clone().cross(cross).normalize();
    const A=(radius,theta,z)=>center.clone().addScaledVector(axis,z).addScaledVector(cross,radius*Math.cos(theta)).addScaledVector(radial2,radius*Math.sin(theta));
    const U=(radius,theta)=>[.5+.5*radius/r*Math.cos(theta),.5+.5*radius/r*Math.sin(theta)];
    for(let j=0;j<n;j++){
      const a=j*TAU/n,b=(j+1)*TAU/n,lo=j/n,hi=(j+1)/n;
      quad(outer,col,A(r,a,-len/2),A(r,b,-len/2),A(r,b,len/2),A(r,a,len/2),[[lo,0],[hi,0],[hi,len/2.2],[lo,len/2.2]]);
      // Darker inner cylinder makes the hole visually dimensional.
      quad('panel',0x555254,A(inner,b,-len/2),A(inner,a,-len/2),A(inner,a,len/2),A(inner,b,len/2));
      for(const z of [-len/2,len/2])quad(end,col,A(inner,a,z),A(r,a,z),A(r,b,z),A(inner,b,z),[U(inner,a),U(r,a),U(r,b),U(inner,b)]);
    }
  }
  function coilBay(s,d,two=false,scale=1){
    workBay('braced rolled-steel shipment',s,d,two?2.55:1.8,two?4.35:2.45,({axis,cross,q,B})=>{
      const count=two?2:1;
      for(let j=0;j<count;j++){
        const z=two?(j?1.9:-1.9):0,R=(j?1.25:1.53)*scale,L=(j?2.8:3.25)*scale;
        // Two transverse cradle sleepers and real side chocks hold the coil
        // in place instead of visibly letting it levitate.
        for(const dz of [-L*.30,L*.30]){
          B('timber',0xb8a18a,0,.36,z+dz,R*2.15,.26,.43);
          for(const side of [-1,1])beam('steel',0x62574c,q(side*R*.95,.46,z+dz),q(side*R*.62,.76,z+dz),.31,.35);
        }
        hollow(q(0,R+.49,z),axis,cross,R,R*.36,L,'panel','coil',j?0xd2b393:0xd5cdbf);
        // Black strapped bands follow the complete curved surface, not a
        // straight rectangle painted on the roll.
        for(const dz of [-L*.34,L*.34])for(let k=0;k<24;k++){
          const a=k*TAU/24,b=(k+1)*TAU/24,F=(th,x)=>q((R+.035)*Math.cos(th),R+.49+(R+.035)*Math.sin(th),z+dz+x);
          quad('steel',0x3d3a3b,F(a,-.045),F(b,-.045),F(b,.045),F(a,.045));
        }
        edgeStats.coilRolls++;
      }
    });
  }
  function pipeBay(s,d,r=.62){
    workBay('open pipe shipment rack',s,d,2.35,2.9,({axis,cross,q,B})=>{
      B('timber',0xb79b78,0,.34,-1.55,4.1,.24,.46);B('timber',0xb79b78,0,.34,1.55,4.1,.24,.46);
      for(const [row,count] of [[0,3],[1,2]])for(let k=0;k<count;k++){
        const x=(k-(count-1)/2)*r*2.06,y=.48+r+row*r*1.77;
        hollow(q(x,y,0),axis,cross,r,r*.79,4.7-(k%2)*.3,'painted','panel',row?0xa98a75:0xba9b7f,24);
      }
      for(const z of [-1.67,1.67]){
        for(const side of [-1,1]){
          B('steel',0x595754,side*2.0,1.31,z,.15,2.31,.21);
          B('warning',0xe8dbb9,side*2.0,1.87,z,.23,.43,.32);
          beam('steel',0x565352,q(side*2.0,.53,z),q(side*1.87,2.24,z),.12);
        }
        beam('painted',0xc49b57,q(-2.0,2.41,z),q(2.0,2.41,z),.24);
      }
      edgeStats.pipeStacks++;
    });
  }
  function valveBay(s,d){
    workBay('industrial water/coal-handling valve skid',s,d,2.45,3.15,({axis,cross,q,B})=>{
      // Rectangular base, upright pipe supports, three flanged vertical
      // cylinders with a continuous actual curved feeder line, and a red
      // manual handwheel. Distinct focal equipment 3–4m tall, not a box.
      const pipe=(a,b,r,col)=>{
        const A=q(...a),B0=q(...b),D=B0.clone().sub(A),C=A.clone().lerp(B0,.5);round('panel',col,C.x,C.y,C.z,r,D.length()+.02,D.normalize());
      };
      for(const z of [-2.38,2.38])for(const side of [-1,1]){
        B('warning',0xe9d9b1,side*1.89,.82,z,.31,1.13,.31);
        B('steel',0x726b65,side*1.89,2.26,z,.21,2.23,.21);
        B('steel',0x766b5f,side*1.89,3.41,z,.43,.21,.48);
      }
      for(const side of [-1,1])beam('painted',0xc69e61,q(side*1.9,3.37,-2.53),q(side*1.9,3.37,2.53),.26);
      for(const z of [-1.5,1.5]){
        pipe([-.72,.25,z],[-.72,2.9,z],.44,0xa96c4a);
        for(const y of [.58,2.66]){const P=q(-.72,y,z);round('steel',0x8e877b,P.x,P.y,P.z,.64,.15)}
      }
      pipe([-.72,2.9,-1.5],[-.72,2.9,1.5],.44,0xbc7854);
      pipe([-.72,1.12,-1.5],[.95,1.12,-1.5],.36,0x887a6f);
      pipe([.95,1.12,-1.5],[.95,1.12,2.24],.36,0x8f8779);
      for(const z of [-1.0,.6,1.9]){
        const P=q(.95,1.12,z);round('steel',0xbfb4a0,P.x,P.y,P.z,.54,.15,axis);
      }
      pipe([.95,1.12,.4],[.95,2.14,.4],.25,0x7f6553);
      const hub=q(.95,2.26,.4);round('painted',0xb3432c,hub.x,hub.y,hub.z,.24,.18);
      // Full radial open handwheel with concentric rim and spokes.
      hollow(hub,v(0,1,0),cross,.72,.57,.105,'painted','painted',0xb24731,24);
      for(let j=0;j<6;j++){
        const a=j*TAU/6,E=hub.clone().addScaledVector(cross,.58*Math.cos(a)).addScaledVector(axis,.58*Math.sin(a));
        beam('painted',0xb64730,hub,E,.095);
      }
      // Raised maintenance landing, not floating pipe ends.
      B('panel',0x66594f,0,.56,0,2.55,.26,4.9);
      for(let z=-2;z<=2;z+=.42)B('steel',0xa29684,0,.705,z,2.45,.035,.067);
      edgeStats.valveSkids++;
    });
  }
  explicitZone='inner-north';
  ribbon('north bank industrial inspection lane',156,396);
  for(const [s,d,type] of [[169,5.6,'p'],[187,5.7,'c'],[207,4.9,'p'],[224,5.3,'v'],[240,5.0,'p'],
    [252,5.1,'c2'],[265,5.55,'p'],[279,5.25,'c'],[292,5.45,'v'],[306,5.2,'p'],[321,5.4,'c'],[338,5.7,'p'],[356,5.35,'v'],[374,5.4,'c']]){
    if(type==='p')pipeBay(s,d);else if(type==='v')valveBay(s,d);else coilBay(s,d,type==='c2');
  }
  explicitZone='inner-south';
  ribbon('south bank coal-transfer inspection lane',720,950);
  for(const [s,d,type] of [[734,5.15,'p'],[754,5.3,'v'],[775,5.0,'c'],[794,5.25,'p'],[814,5.3,'c'],
    [836,5.1,'v'],[852,5.4,'p'],[868,5.1,'c'],[880,5.25,'c2'],[894,5.45,'p'],[907,5.1,'v'],[921,5.25,'c'],[935,5.35,'p'],[946,5.0,'c']]){
    if(type==='p')pipeBay(s,d);else if(type==='v')valveBay(s,d);else coilBay(s,d,type==='c2');
  }
  // Rev3 targeted entry gaps: Rev2's near-edge yard solved the 20/80 corners
  // but the 10% and 60% camera still sees the earlier blank triangles. The
  // native raycasts map these to s124–176 and 648–701, d≈3–15 beyond the
  // wall. Extend the physical service apron into those precise areas rather
  // than duplicating another shipment of coils. New scene buffers are
  // separate from every accepted Rev1/Rev2 yard cell.
  const entryStats={bands:[],wingMetres:0,maintenanceShelters:0,stockPallets:0,toolCarts:0,
    raycastTargets:[[124,176],[648,701]]};
  function apronWing(name,a,b){
    const count=Math.ceil((b-a)/1.6);let covered=0;
    for(let i=0;i<count;i++){
      const s=a+(b-a)*i/count,S=a+(b-a)*(i+1)/count;
      const q0=widthAt(s),q1=widthAt(S),r0=widthAt(s,10.7+3.7*(1-i/count)),r1=widthAt(S,10.7+3.7*(1-(i+1)/count));
      if(Math.min(r0-q0,r1-q1)<.22)continue;
      const A=routePoint(s,q0,.065),B=routePoint(S,q1,.065),C=routePoint(S,r1,.065),D=routePoint(s,r0,.065);
      if([A,B,C,D].some(p=>reservedEdge(p,.36)))continue;
      quad('concrete',0xd0c2ae,A,B,C,D,topUV(A,B,C,D,8.4));
      quad('concrete',0x958572,D,C,v(C.x,-.19,C.z),v(D.x,-.19,D.z));
      covered+=S-s;
    }
    entryStats.bands.push({name,start:a,end:b,coveredMetres:covered});entryStats.wingMetres+=covered;
  }
  function skidStock(q,B,axis,cross,x,z,count=7){
    // True wooden skid, with runner/plank gaps and bound machined billets.
    // Irregular length and contrasting bright cut edges read as material.
    for(const dx of [-.96,0,.96])B('timber',0xb8a087,x+dx,.338,z,.21,.225,2.88);
    for(let j=-3;j<=3;j++)B('timber',0xc5af90,x,.512,z+j*.41,2.52,.135,.35);
    for(let k=0;k<count;k++){
      const row=Math.floor(k/3),col=k%3,x0=x+(col-1)*.72,z0=z+(k%2===0?.06:-.08),len=2.42-(k%3)*.15;
      // Four sides, distinct machined end and narrow bevel/edge highlights.
      B('panel',k%2?0xa6a0a0:0xb7a89b,x0,.747+row*.39,z0,.63,.35,len);
      B('steel',0xc6b9a7,x0,.923+row*.39,z0,.58,.025,len-.035);
      B('steel',0x88837c,x0,.747+row*.39,z0-len*.5-.012,.60,.30,.025);
    }
    const top=.94+(Math.ceil(count/3)-1)*.39;
    for(const dz of [-.72,.72]){
      B('steel',0x3d3c3d,x,top+.015,z+dz,2.15,.048,.085);
      for(const side of [-1,1])B('steel',0x403e3d,x+side*1.04,(top+.58)*.5,z+dz,.05,top-.57,.09);
    }
    entryStats.stockPallets++;
  }
  function cart(q,B,axis,cross,x,z,w=1){
    // Real maintenance trolley: lower caster axles at floor level, painted
    // drawer cabinet, visible lip/handles, long towing loop and jack arm.
    for(const dz of [-.65,.65])for(const side of [-1,1]){
      const W=q(x+side*.76*w,.225+.27*w,z+dz*w);round('steel',0x343133,W.x,W.y,W.z,.27*w,.19*w,cross,true);
      const H=W.clone().addScaledVector(cross,side*.105*w);round('steel',0xa39583,H.x,H.y,H.z,.13*w,.065*w,cross,true);
    }
    B('panel',0x62554c,x,.225+.58*w,z,1.53*w,.25*w,1.89*w);
    B('painted',0xdca440,x+.1*w,.225+1.08*w,z-.14*w,1.34*w,.78*w,1.43*w);
    B('steel',0x655e55,x+.1*w,.225+1.49*w,z-.14*w,1.46*w,.10*w,1.54*w);
    for(const y of [.84,1.12,1.32]){
      B('panel',0xbe9b6c,x+.1*w,.225+y*w,z-.87*w,1.17*w,.195*w,.08*w);
      B('steel',0x544b41,x+.1*w,.225+y*w,z-.93*w,.66*w,.065*w,.075*w);
    }
    for(const side of [-1,1])beam('steel',0x6f6457,q(x+side*.62*w,.225+.71*w,z+.72*w),q(x+side*.62*w,.225+1.36*w,z+1.2*w),.08*w);
    beam('painted',0xdab260,q(x-.62*w,.225+1.37*w,z+1.21*w),q(x+.62*w,.225+1.37*w,z+1.21*w),.11*w);
    entryStats.toolCarts++;
  }
  function repairShelter(s,d){
    workBay('open track-maintenance shelter',s,d,2.62,3.32,({axis,cross,q,B})=>{
      // Low open working canopy; shadowed service bench and recognizable
      // working implements, actual pitched corrugated roof and truss shape.
      // No decorative freestanding landmark and no sky blocking near turns.
      for(const x of [-2.12,2.12])for(const z of [-2.66,2.66]){
        B('concrete',0xc6b6a1,x,.37,z,.65,.29,.65);
        B('steel',0x5e544a,x,1.56,z,.19,2.47,.23);
        B('warning',0xf0dfb3,x,.77,z,.27,.70,.30);
        beam('panel',0xa38a6d,q(x,2.02,z),q(x*.77,2.61,z),.11);
      }
      for(const x of [-2.12,2.12])beam('painted',0xb07f42,q(x,2.69,-2.9),q(x,2.69,2.9),.20,.24);
      for(const z of [-2.72,0,2.72]){
        beam('steel',0x756450,q(-2.30,2.67,z),q(0,3.11,z),.18);
        beam('steel',0x756450,q(2.30,2.67,z),q(0,3.11,z),.18);
        beam('steel',0x514e49,q(-2.30,2.67,z),q(2.30,2.67,z),.13);
      }
      for(const x of [-1,1]){
        const A=q(x*2.48,2.73,-3.09),B0=q(0,3.19,-3.09),C=q(0,3.19,3.09),D=q(x*2.48,2.73,3.09);
        quad('panel',0xb6a891,A,B0,C,D,[[0,0],[1.5,0],[1.5,3],[0,3]]);
        for(let z=-3.02;z<=3.03;z+=.39)beam('steel',0x7e7470,q(x*2.43,2.76,z),q(0,3.23,z),.07,.105);
        beam('painted',0xd19a4d,q(x*2.49,2.72,-3.14),q(x*2.49,2.72,3.14),.15,.20);
      }
      beam('steel',0xb8a992,q(0,3.23,-3.14),q(0,3.23,3.14),.17,.19);
      // Rear bracing and vented cabinet service bench with front-facing
      // individual handles and an exposed shaded knee space.
      beam('panel',0x8a715b,q(-2.12,.50,2.66),q(2.12,2.64,2.66),.095);
      beam('panel',0x8a715b,q(2.12,.50,2.66),q(-2.12,2.64,2.66),.095);
      for(const x of [-1.8,1.0])for(const z of [.94,2.05])B('steel',0x57534e,x,.76,z,.16,1.03,.19);
      B('timber',0xc4a47c,-.40,1.36,1.51,3.05,.22,1.39);
      B('painted',0xc1743b,-1.29,.81,1.53,1.12,1.06,1.18);
      for(let y=.51;y<1.28;y+=.23){
        B('panel',0xb39a7c,-1.29,y,.926,1.02,.19,.06);
        B('steel',0x4a4845,-1.29,y,.868,.56,.052,.08);
      }
      // Rack carrying distinct boxed tools, angle stock and a real vise.
      for(const x of [-1.12,-.46,.24,.94])B('panel',0x8e8174,x,1.55,1.63,.26,.19,.61);
      B('steel',0x5a5753,1.0,1.61,1.11,.66,.30,.55);
      B('panel',0xb7a38d,1.0,1.83,1.03,.52,.22,.48);
      B('steel',0x4b4948,.92,1.84,.75,.13,.34,.15);
      beam('steel',0x676056,q(.57,1.71,.83),q(1.42,1.71,.83),.08);
      cart(q,B,axis,cross,1.0,-1.10,.72);
      entryStats.maintenanceShelters++;
    });
  }
  function maintenancePallet(s,d,withCart=true){
    workBay('palletized shop stock and repair supplies',s,d,2.58,3.1,({axis,cross,q,B})=>{
      skidStock(q,B,axis,cross,-.86,1.13,7);
      if(withCart)cart(q,B,axis,cross,1.02,-1.58,.77);
      // Protective chocks, neatly bundled long machined strip and tall
      // safety post distinguish a purposeful loading bay from loose debris.
      for(const x of [-1.66,1.65])B('warning',0xe8d6aa,x,.72,2.70,.29,1.00,.29);
      for(let k=0;k<4;k++)B('panel',0x9d9183,-1.37+k*.27,.447,-1.62,.22,.165,2.18);
      for(const z of [-2.22,-.93])B('steel',0xe1bd79,-.96,.56,z,1.18,.060,.095);
    });
  }
  // Near entries thread into the Rev2 established lanes, with an edge flare
  // under the north approach where the far ground was visible beside the
  // industrial visitor plaza. Do not change earlier Rev2 rectangles.
  explicitZone='entry-north';
  ribbon('north entry inspection apron',112,156,14.1);
  apronWing('north approach outer apron extension',156,183);
  maintenancePallet(130,7.15,false);
  repairShelter(145.5,7.85);
  maintenancePallet(160.5,7.0,true);
  explicitZone='entry-south';
  ribbon('south entry inspection apron',636,720,14.35);
  maintenancePallet(655.0,6.8,true);
  repairShelter(673.5,7.8);
  maintenancePallet(687.5,7.3,true);
  maintenancePallet(704.0,5.75,false);
  explicitZone=null;
  info.edgeRev2=edgeStats;
  info.entryRev3=entryStats;
  // Batched geometry keeps each rail/material bay spatially cullable. Shadow
  // casting limited to true large equipment/structures; ground and coal
  // receive the normal existing scene shadows. No new lights/global pass.
  for(const [name,b] of bufs){
    if(!b.ix.length)continue;
    const g=new Geometry();g.setAttribute('position',new Attribute(b.p,3));g.setAttribute('uv',new Attribute(b.u,2));g.setAttribute('color',new Attribute(b.c,3));g.setIndex(b.ix);g.computeVertexNormals();
    const cast=['panel','painted','steel','coil'].includes(b.key),o=mesh(g,materials[b.key],cast);
    o.name='Iron working yard '+name;o.receiveShadow=true;o.castShadow=cast;o.userData={ironYard:true,zone:b.zone,family:b.key};
    info.triangles+=b.ix.length/3;info.batches++;
  }
  t.ironYardStats={...info};return info;
}
