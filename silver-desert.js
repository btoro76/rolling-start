// Silver State desert landscape. Original procedural art and sculpted meshes;
// semantic shapes, material-scale details, and hand-zoned composition.
// All geometry is scenery-only; T, t, mesh and roadside are the real tour API.
const TAU=Math.PI*2;
const randSeed=(seed)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const mix=(a,b,t)=>a+(b-a)*t;
const palette=['#b56b58','#d58268','#ab5347','#823e42','#e99a75','#99534b'];
export function makeSilverGround(T,canvas){
  const tex=canvas(1024,1024,(g,w,h)=>{
    // Continuous wind-ripple field over a period, with grains, stones and crust.
    const r=randSeed(22994);
    g.fillStyle='#bc866b';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
      const u=x/w*TAU,v=y/h*TAU;
      const q=Math.sin(u*3+v*2+1.3*Math.cos(v))*.44+Math.sin(v*7+u*4+Math.cos(u*3))*.23+Math.cos(u*11-v*6)*.1;
      const val=16*q+4*(r()-.5);
      g.fillStyle='rgb('+Math.round(181+val)+','+Math.round(122+val*.82)+','+Math.round(99+val*.68)+')';
      g.fillRect(x,y,8,8);
    }
    for(let k=0;k<160;k++){
      const x=r()*w,y=r()*h,rx=12+r()*55,ry=4+r()*15;
      g.save();g.translate(x,y);g.rotate(-.25+r()*.5);
      const b=g.createRadialGradient(0,0,0,0,0,rx);
      b.addColorStop(0,k%3===0?'#f1b38b35':'#67394732');b.addColorStop(1,'#8e594900');
      g.scale(1,ry/rx);g.fillStyle=b;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore();
    }
    // Pebble chips have small dark skirts and warm directional faces.
    for(let k=0;k<5700;k++){
      const x=r()*w,y=r()*h,s=.65+r()**3*5;
      g.fillStyle=k%5===0?'#57333769':'#6e454542';g.fillRect(x+.8,y+.9,s*1.4,s*.9);
      g.fillStyle=k%4===0?'#fad2a56c':'#cfa08069';g.fillRect(x,y,s,s*.63);
    }
    for(let k=0;k<14000;k++){
      g.fillStyle=k%4===0?'#e7c09955':'#72464a26';g.fillRect(r()*w,r()*h,1,1);
    }
  });
  tex.wrapS=tex.wrapT=T.repeat;tex.repeat.set(100,100);tex.needsUpdate=true;return tex;
}

export function buildSilverDesert({T,t,roadside,stage,mesh,canvas,clear,length}){
  const {Vec,Geometry,Attribute,Color,Lit,Basic,Plane}=T,gY=4,r=randSeed(772905);
  const stone=canvas(1024,512,(g,w,h)=>{
    const rr=randSeed(72221);
    // Horizontal mineral strata and uneven, eroded shelves instead of noise-only stone.
    g.fillStyle='#b87861';g.fillRect(0,0,w,h);
    for(let y=0;y<h;){
      const h1=7+rr()*53,c=palette[Math.floor(rr()*palette.length)];
      const wav=x=>Math.sin(x/w*TAU*2+y*.026)*5+Math.cos(x/w*TAU*5+y*.04)*3;
      g.beginPath();g.moveTo(0,y+wav(0));
      for(let x=16;x<=w;x+=16)g.lineTo(x,y+wav(x));
      for(let x=w;x>=0;x-=16)g.lineTo(x,y+h1+wav(x));
      g.closePath();g.fillStyle=c;g.fill();
      g.beginPath();g.moveTo(0,y+wav(0)+1);
      for(let x=16;x<=w;x+=16)g.lineTo(x,y+wav(x)+1);
      g.strokeStyle='#5b303a88';g.lineWidth=2;g.stroke();
      g.beginPath();g.moveTo(0,y+wav(0)+4);
      for(let x=16;x<=w;x+=16)g.lineTo(x,y+wav(x)+4);
      g.strokeStyle='#ffb78c80';g.lineWidth=1.5;g.stroke();
      y+=h1;
    }
    for(let i=0;i<1800;i++){
      const x=rr()*w,y=rr()*h;
      g.fillStyle=i%3===0?'#efc19b40':'#61333930';
      g.fillRect(x,y,1+rr()*9,.7+rr()*1.8);
    }
    for(let i=0;i<58;i++){
      const x=rr()*w,y=rr()*h,l=7+rr()*65;
      g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+l*.3);g.lineTo(x+3,y+l*.67);g.lineTo(x-2,y+l);
      g.strokeStyle='#69374588';g.lineWidth=1;g.stroke();
    }
  });stone.wrapS=stone.wrapT=T.repeat;stone.needsUpdate=true;
  const bark=canvas(256,512,(g,w,h)=>{
    const rr=randSeed(2281);g.fillStyle='#98715b';g.fillRect(0,0,w,h);
    for(let y=-12;y<h;y+=14){
      const y0=y+rr()*5;
      for(let x=-8;x<w;x+=16){
        g.beginPath();g.moveTo(x,y0);g.lineTo(x+6,y0-4);g.lineTo(x+15,y0+1);g.lineTo(x+10,y0+12);g.lineTo(x+3,y0+10);g.closePath();
        g.fillStyle=['#896351','#a57d66','#795444','#b08b6a'][Math.floor(rr()*4)];g.fill();
        g.strokeStyle='#543d3988';g.lineWidth=1.5;g.stroke();
      }
    }
  });bark.wrapS=bark.wrapT=T.repeat;bark.needsUpdate=true;
  const mats={
    stone:new Lit({map:stone,vertexColors:true}),
    bark:new Lit({map:bark,vertexColors:true}),
    leaf:new Lit({vertexColors:true,side:T.double}),
    cactus:new Lit({vertexColors:true}),
    scrub:new Lit({vertexColors:true,side:T.double})
  };
  const cells=new Map(),colors=new Map(),used=[],adPos=[[176,-1],[228,-1],[356,1],[462,-1],[586,-1],[728,1],[819,-1],[934,-1],[1059,-1],[1131,1],[1299,-1],[1430,-1],[1645,-1]];
  const V=(x,y,z)=>[x,y,z];
  function batch(kind,x,z){
    const key=kind+':'+Math.floor(x/160)+','+Math.floor(z/160);
    if(!cells.has(key))cells.set(key,{key,kind,pos:[],uv:[],col:[],idx:[]});
    return cells.get(key);
  }
  function rgb(hex){
    if(!colors.has(hex)){const c=new Color(hex);colors.set(hex,[c.r,c.g,c.b])}
    return colors.get(hex);
  }
  function poly(b,points,uvs,hex,shades){
    let i=b.pos.length/3;const c=rgb(hex);
    points.forEach((p,j)=>{
      b.pos.push(...p);b.uv.push(...uvs[j]);const a=shades?shades[j]:1;b.col.push(c[0]*a,c[1]*a,c[2]*a);
    });
    for(let k=1;k<points.length-1;k++)b.idx.push(i,i+k,i+k+1);
  }
  const ds=(a,b)=>Math.min(Math.abs(a-b),length-Math.abs(a-b));
  function nearest(x,z){
    let d=Infinity;for(const row of t.samples){const a=x-row.pos.x,b=z-row.pos.z;d=Math.min(d,a*a+b*b)}
    return Math.sqrt(d);
  }
  function allowed(s,side,off,p,radius,kind){
    if(s<170||s>length-78)return false; // cowboy and arch approach/exit
    if(side>0&&(s>length-175||s>435&&s<645))return false;
    if(side>0&&[410,811,1020,1492].some(x=>ds(s,x)<32+radius))return false;
    if(off<72&&adPos.some(([a,b])=>side===b&&ds(s,a)<30+radius*.65))return false;
    if(off<58&&!clear(s,side))return false;
    if(kind==='rock'&&side>0&&(s>250&&s<450||s>620&&s<1370||s>1500&&s<1640))return false;
    if(side>0&&off>70&&kind!=='rock')return false;
    return nearest(p.x,p.z)>t.wallOffset+radius+3&&used.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>radius+o.r*.81);
  }
  const addUsed=(p,r)=>used.push({x:p.x,z:p.z,r});
  const shadowZones=new Map(),shads=[];
  function shadow(x,z,rx,rz){
    shads.push([x,z,rx,rz]);
  }
  function mesa(x,z,rx,rz,h,style,seed,y=gY){
    const rr=randSeed(seed),b=batch('stone',x,z),n=13+Math.floor(rr()*5),spin=rr()*TAU,
      radial=Array.from({length:n},()=>.75+rr()*.35),ang=Array.from({length:n},(_,i)=>spin+i*TAU/n+(rr()-.5)*.1);
    // Sculpt feet, eroded shoulder, vertical stratified escarpment and summit.
    const rings=style==='spire'?
      [[0,1],[.09,.89],[.17,.65],[.41,.57],[.53,.45],[.68,.49],[.83,.29],[1,.15]]:
      style==='butte'?[[0,1],[.07,.98],[.19,.69],[.42,.62],[.59,.60],[.65,.72],[.73,.61],[.94,.56],[1,.43]]:
      [[0,1],[.08,.95],[.20,.74],[.37,.73],[.44,.61],[.64,.65],[.73,.78],[.92,.69],[1,.64]];
    const leanX=(rr()-.5)*rx*.22,leanZ=(rr()-.5)*rz*.22;
    const pts=rings.map(([f,q],k)=>ang.map((a,i)=>{
      const ff=radial[i]*(.93+rr()*.13)*q;
      return V(x+Math.cos(a)*rx*ff+leanX*f,y+f*h+(k===0?0:Math.sin(a*2+k)*Math.min(h*.023,.58)),z+Math.sin(a)*rz*ff+leanZ*f)
    }));
    for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){
      const j=(i+1)%n,A=pts[k][i],B=pts[k][j],C=pts[k+1][j],D=pts[k+1][i];
      const u=i/n*2,u1=(i+1)/n*2,v=rings[k][0]*h/18,v1=rings[k+1][0]*h/18;
      const tone=k===0?.59:k===5?.76:k===rings.length-2?1.04:.88+rr()*.17;
      poly(b,[A,D,C,B],[[u,v],[u,v1],[u1,v1],[u1,v]],0xf7d4bb,[tone*.88,tone,tone,tone*.88]);
    }
    const top=pts.at(-1),center=V(x+leanX,y+h+.15,z+leanZ);
    for(let i=0;i<n;i++){let j=(i+1)%n;poly(b,[center,top[j],top[i]],[[.5,.5],[.5+Math.cos(ang[j])*.5,.5+Math.sin(ang[j])*.5],[.5+Math.cos(ang[i])*.5,.5+Math.sin(ang[i])*.5]],0xf6dbbd,[1.05,.96,.96])}
    shadow(x,z,rx*1.16,rz*1.16);
  }
  // Tube around a bent centreline. Radial ribs/creases are real geometry.
  function tube(b,points,radii,sides,c,repeat=1,ribs=0){
    const rings=points.map((p,i)=>{
      const a=points[Math.max(0,i-1)],bb=points[Math.min(points.length-1,i+1)];
      const d=new Vec(bb[0]-a[0],bb[1]-a[1],bb[2]-a[2]).normalize();
      const axis=new Vec(0,0,1);if(Math.abs(d.dot(axis))>.92)axis.set(1,0,0);
      const x=new Vec().crossVectors(d,axis).normalize(),z=new Vec().crossVectors(d,x).normalize();
      return Array.from({length:sides},(_,j)=>{
        const a=j*TAU/sides,q=radii[i]*(ribs?(j%2?1:1-ribs):1);
        return [p[0]+q*(x.x*Math.cos(a)+z.x*Math.sin(a)),p[1]+q*(x.y*Math.cos(a)+z.y*Math.sin(a)),p[2]+q*(x.z*Math.cos(a)+z.z*Math.sin(a))]
      });
    });
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){
      const k=(j+1)%sides,l=i/(rings.length-1)*repeat,h=(i+1)/(rings.length-1)*repeat;
      const shade=i===0?.66:.86+.15*Math.sin(j*TAU/sides+.7)+(ribs&&j%2?.06:0);
      poly(b,[rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]],[[j/sides,l],[(j+1)/sides,l],[(j+1)/sides,h],[j/sides,h]],c,[shade,shade,Math.min(1.16,shade+.07),Math.min(1.16,shade+.07)]);
    }
  }
  function palm(x,z,h,spread,seed){
    const rr=randSeed(seed),wood=batch('bark',x,z),leaf=batch('leaf',x,z),dir=rr()*TAU,dx=Math.cos(dir)*h*.17,dz=Math.sin(dir)*h*.17;
    const p=Array.from({length:10},(_,i)=>{let f=i/9;return [x+dx*f*f,gY+h*f,z+dz*f*f]});
    tube(wood,p,p.map((_,i)=>mix(h*.050,h*.027,i/9)*(i===0?1.21:1)),12,0xd4b9a5,h/3);
    let top=p.at(-1);const [cx,cy,cz]=top;
    // Long graceful pinnate fronds, each with a bent spine and paired tapered leaflets.
    const num=13;
    for(let j=0;j<num;j++){
      const a=j*TAU/num+rr()*.38,ux=Math.cos(a),uz=Math.sin(a),wx=-uz,wz=ux,L=spread*(.65+.34*rr()),lift=rr()*.6;
      function f(q){return V(cx+ux*L*q,cy+L*(.34*Math.sin(q*Math.PI)-q*q*(.26+lift*.23))+lift*2.7*q,cz+uz*L*q)}
      for(let k=0;k<10;k++){
        const q=k/10,q1=(k+1)/10,P=f(q),Q=f(q1),rw=.09*(1-q),rw1=.09*(1-q1);
        poly(leaf,[V(P[0]-wx*rw,P[1],P[2]-wz*rw),V(P[0]+wx*rw,P[1],P[2]+wz*rw),V(Q[0]+wx*rw1,Q[1],Q[2]+wz*rw1),V(Q[0]-wx*rw1,Q[1],Q[2]-wz*rw1)],[[0,0],[1,0],[1,1],[0,1]],0x998d43,[.85,1,.85,.7]);
      }
      for(let k=1;k<13;k++){
        const q=k/13,P=f(q),Q=f(Math.min(.995,q+.095)),wid=Math.sin(Math.PI*q)*L*.21+.12;
        for(const side of [-1,1]){
          const A=V(P[0]+side*wx*.04,P[1],P[2]+side*wz*.04);
          const B=V(P[0]+side*wx*wid*.48+ux*L*.045,P[1]+wid*.03,P[2]+side*wz*wid*.48+uz*L*.045);
          const C=V(Q[0]+side*wx*wid,Q[1]-wid*.33,Q[2]+side*wz*wid);
          const D=V(Q[0]+side*wx*wid*.42,Q[1]+wid*.03,Q[2]+side*wz*wid*.42);
          poly(leaf,[A,B,C,D],[[0,0],[1,0],[1,1],[0,1]],j%3===0?0x75a36a:0x55916e,[.47,.94,1.13,.67]);
        }
      }
    }
    shadow(x,z,spread*.85,spread*.85);
  }
  function cactus(x,z,h,seed){
    const rr=randSeed(seed),b=batch('cactus',x,z),R=h*.075,dx=rr()*.4-.2;
    const p=[[x,gY,z],[x,gY+h*.25,z],[x+dx,gY+h*.57,z],[x+dx,gY+h*.91,z],[x+dx,gY+h*.98,z],[x+dx,gY+h,z]];
    tube(b,p,[R*1.09,R,R*.94,R*.88,R*.56,.03],20,0x398669,1,.12);
    const sides=rr()>.25?2:1,phi=rr()*TAU;
    for(let i=0;i<sides;i++){
      const ang=phi+i*2.7,ux=Math.cos(ang),uz=Math.sin(ang),start=h*(.35+rr()*.21),wid=h*(.16+rr()*.15),top=h*(.13+rr()*.27);
      const P=[[x,gY+start,z],[x+ux*wid*.48,gY+start+.16,z+uz*wid*.48],[x+ux*wid*.85,gY+start+top*.26,z+uz*wid*.85],[x+ux*wid,gY+start+top*.72,z+uz*wid],[x+ux*wid,gY+start+top*.94,z+uz*wid],[x+ux*wid,gY+start+top,z+uz*wid]];
      tube(b,P,[R*.7,R*.73,R*.69,R*.62,R*.42,.02],16,0x448b62,1,.12);
    }
    shadow(x,z,h*.25,h*.25);
  }
  function agave(x,z,h,seed){
    const rr=randSeed(seed),b=batch('scrub',x,z),num=9+Math.floor(rr()*7);
    for(let i=0;i<num;i++){
      const a=i*TAU/num,dx=Math.cos(a),dz=Math.sin(a),len=h*(.85+.42*rr()),ww=len*.11;
      const P=[x,gY+.05,z],Q=[x+dx*len*.41,gY+len*.68,z+dz*len*.41],tip=[x+dx*len,gY+len*.49,z+dz*len];
      poly(b,[P,[Q[0]-dz*ww,Q[1]-.11,Q[2]+dx*ww],Q,tip],[[0,0],[0,.5],[.5,.5],[1,1]],0x719573,[.43,.74,.95,1.03]);
      poly(b,[P,tip,Q,[Q[0]+dz*ww,Q[1]-.12,Q[2]-dx*ww]],[[0,0],[1,1],[.5,.5],[1,.5]],0x426e58,[.5,.95,.98,.78]);
    }
  }
  // Three distinct sandstone gardens, with broad ground slopes, high escarpments and needles.
  const gardens=[
    [310,-1,80,25,18,18,'butte'],[360,-1,117,39,27,32,'mesa'],[415,-1,89,18,19,23,'spire'],
    [525,-1,74,17,24,13,'mesa'],[648,-1,93,37,24,23,'mesa'],[690,-1,61,13,16,25,'spire'],
    [890,-1,91,29,20,19,'butte'],[970,-1,118,40,28,34,'mesa'],[1120,-1,78,19,20,26,'spire'],
    [1188,-1,108,29,32,19,'mesa'],[1354,-1,83,31,22,31,'butte'],[1541,-1,61,16,16,22,'spire'],
    [196,1,97,46,41,36,'mesa'],[231,1,163,65,50,49,'mesa'],[1435,1,96,36,38,30,'butte'],
    [1482,1,152,48,55,55,'mesa'],[1660,1,114,35,24,20,'mesa']
  ];
  gardens.forEach(([s,side,off,rx,rz,h,sty],i)=>{
    const p=roadside(s,side*off),radius=Math.max(rx,rz);
    if(!allowed(s,side,off,p,radius,'rock'))return;
    addUsed(p,radius);
    const seed=4421+i*137;mesa(p.x,p.z,rx,rz,h,sty,seed);
    // Lower coalescent talus and erosion needles at the main foot.
    for(let j=0;j<8;j++){
      let a=j*TAU/8+r()*.45,d=.74+r()*.22,x=p.x+Math.cos(a)*rx*d,z=p.z+Math.sin(a)*rz*d,size=1.3+r()*3.7;
      if(nearest(x,z)>t.wallOffset+size+4)mesa(x,z,size,size*(.75+r()*.5),size*(.35+r()*.8),'butte',seed+j+8);
    }
  });
  // Irregular groups of palms. Tall crowns with enough spread to recognize from Chase Cam.
  let cp=0,cc=0,cs=0;
  for(let s=186;s<length-125;s+=25+r()*19){
    const side=r()>.38?-1:1,off=side>0?40+r()*18:38+r()*25,h=10.5+r()*9,spread=5+r()*3,rad=spread+4,p=roadside(s,side*off);
    if(!allowed(s,side,off,p,rad,'palm'))continue;
    addUsed(p,rad);palm(p.x,p.z,h,spread,88421+(cp++)*91);
    // Low underplantings tighten grouping without obscuring traffic signage.
    for(let i=0;i<4;i++){const a=r()*TAU,d=3+r()*7;agave(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,.7+r()*1.4,11211+cp*17+i)}
  }
  for(let s=181;s<length-100;s+=10+r()*16){
    const side=r()>.80?1:-1,off=side>0?35+r()*25:35+r()*48,p=roadside(s,side*off),h=3.7+r()*5,rad=h*.4+1;
    if(!allowed(s,side,off,p,rad,'cactus'))continue;
    addUsed(p,rad);cactus(p.x,p.z,h,21761+(cc++)*73);
    for(let i=0;i<3;i++){const a=r()*TAU,d=1.8+4*r();agave(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,.7+r()*1.0,31721+cc*7+i)}
  }
  // Sparse oblique drifts of blue-green agave scrub and embedded stones, not a continuous hedge.
  for(let s=174;s<length-95;s+=8+r()*16){
    const side=r()>.7?1:-1,off=26+r()*35,p=roadside(s,side*off);
    if(!allowed(s,side,off,p,3,'scrub'))continue;
    for(let i=0;i<3+Math.floor(r()*5);i++){
      const a=r()*TAU,d=r()*5,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,h=.5+r()*1.1;
      if(nearest(x,z)>t.wallOffset+h+3)agave(x,z,h,71312+(cs++)*11);
    }
    mesa(p.x+1,p.z,1.5+r()*1.45,1.3+r()*1.35,.65+r()*1.1,'butte',92135+cs);
  }
    // Rev2: organic swales and landscaped shoulders. Large areas of the
    // previous floor were still flat at Chase Cam height. Raised physical
    // landforms plus clusters give a continuous foreground/midground depth.
    const earthTex=makeSilverGround(T,canvas);
    earthTex.repeat.set(1,1);
    mats.earth=new Lit({map:earthTex,vertexColors:true});
    function swale(x,z,rx,rz,h,seed){
      const rr=randSeed(seed),b=batch('earth',x,z),n=24,spin=rr()*TAU;
      const shape=Array.from({length:n},(_,j)=>.87+.12*Math.sin(j*3.1+spin)+rr()*.10);
      const rings=[0, .16,.34,.54,.73,.89,1],pts=rings.map(f=>Array.from({length:n},(_,j)=>{
        const a=j*TAU/n+spin,k=f*shape[j],hh=h*Math.pow(Math.max(0,1-f*f),1.6)*(1+.08*Math.cos(a*2+spin)*f);
        return V(x+Math.cos(a)*rx*k,gY+.03+hh,z+Math.sin(a)*rz*k);
      }));
      for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){
        const q=(j+1)%n,A=pts[k][j],B=pts[k+1][j],C=pts[k+1][q],D=pts[k][q];
        const uv=P=>[(P[0]-x)/(rx*2)+.5,(P[2]-z)/(rz*2)+.5];
        const sh=j%3===0?.98:1;
        poly(b,[A,D,C,B],[uv(A),uv(D),uv(C),uv(B)],k===0?0xd5b5a3:k===5?0xd5a89d:0xe9c7ae,[sh,sh*.96,sh*.96,sh]);
      }
      shadow(x,z,rx*.95,rz*.95);
    }
    const safeExtra=(s,side,off,p,rad,high=true)=>{
      // Low landforms can run between signs, but tall silhouettes are
      // prohibited on the sign's approach and underneath the face itself.
      if(s>77&&s<145)return false;
      if(side>0&&s<177)return false;
      if(side>0&&(s>length-175||s>435&&s<645))return false;
      if(side===1&&[410,811,1020,1492].some(a=>ds(s,a)<22+rad))return false;
      if(high&&adPos.some(([a,b])=>side===b&&ds(s,a)<23+rad*.35&&off<75))return false;
      if(high&&side>0&&off>76)return false;
      if(nearest(p.x,p.z)<t.wallOffset+rad+3)return false;
      return used.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>rad+o.r*.68);
    };
    // Exterior escarpments in the former empty banks on backstraight and
    // last turns. Closer than hotel sites, but behind the foreground gardens.
    const exterior=[
      [185,69,23,22,25,'butte'],[255,67,18,18,29,'spire'],
      [660,60,17,21,22,'butte'],[696,62,18,20,26,'spire'],
      [770,58,17,21,19,'butte'],[855,66,22,17,24,'butte'],
      [1147,64,18,17,19,'spire'],[1190,54,18,20,22,'butte'],
      [1230,64,23,26,30,'mesa'],[1278,60,22,24,33,'butte'],
      [1325,59,24,21,28,'mesa'],[1371,62,18,15,27,'spire'],
      [1413,57,19,22,21,'butte'],[1533,57,19,17,26,'butte'],
      [1578,62,21,21,24,'mesa'],[1630,58,19,16,27,'spire']
    ];
    exterior.forEach(([s,off,rx,rz,h,kind],j)=>{
      const p=roadside(s,off),rad=Math.max(rx,rz);
      if(safeExtra(s,1,off,p,rad)){addUsed(p,rad);mesa(p.x,p.z,rx,rz,h,kind,67442+j*799)}
    });
    // Low dune swales: foreground floor no longer a huge flat sheet.
    for(const side of [-1,1])for(let s=side<0?8:177;s<length-90;s+=21+r()*15){
      if(side===-1&&s>73&&s<145)continue;
      const sign=adPos.some(([a,b])=>b===side&&ds(a,s)<26);
      const off=side>0?44+r()*13:41+r()*21,p=roadside(s,side*off),rx=11+r()*5,rz=9+r()*8,radius=Math.max(rx,rz),h=sign?1.05+r()*.55:2.4+r()*3.7;
      if(!safeExtra(s,side,off,p,radius,false))continue;
      swale(p.x,p.z,rx,rz,h,73337+Math.floor(s)*31);
      // Smaller mounds are complementary ground forms, not permanent
      // exclusion volumes for agave seedlings and gravel.
      addUsed(p,radius*.45);
      for(let j=0;j<5;j++){
        const a=r()*TAU,d=radius*(.63+.27*r()),px=p.x+Math.cos(a)*d,pz=p.z+Math.sin(a)*d;
        if(nearest(px,pz)>t.wallOffset+4)agave(px,pz,.65+r()*1.55,7811+j+Math.floor(s)*13);
      }
    }
    // Closely packed but irregular tall palms establish the oasis theme
    // at each resort and create a readable silhouette above high banking.
    for(const side of [-1,1])for(let s=side<0?8:183;s<length-87;s+=13+r()*13){
      if(side<0&&s>75&&s<146)continue;
      let off=(side===1?35:32)+r()*22,h=15+r()*12,wide=5.6+r()*2.7,rad=wide+2.5,p=roadside(s,side*off);
      if(!safeExtra(s,side,off,p,rad))continue;
      addUsed(p,rad);palm(p.x,p.z,h,wide,73863+(cp++)*141);
      // Grouped companion shorter palm or ribbed cactus in the same garden.
      const peer=roadside(s+7,side*(off+10)),h2=7+r()*7;
      if(safeExtra(s+7,side,off+10,peer,4.7)){addUsed(peer,4.7);cactus(peer.x,peer.z,h2,27830+(cc++)*81)}
    }
    // Low foreground landscape drifts. These fill the sign-support strips
    // with believable irregular plant clusters and stone chips.
    for(const side of [-1,1])for(let s=side<0?8:177;s<length-90;s+=7+r()*9){
      if(side<0&&s>75&&s<145)continue;
      if(side===1&&(s>length-169||s>447&&s<632))continue;
      let off=23.5+r()*8,p=roadside(s,side*off);
      if(!safeExtra(s,side,off,p,2.6,false))continue;
      const a0=r()*TAU;
      for(let j=0;j<4;j++){
        const a=a0+j*2.4,d=1.2+r()*2.9,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
        if(nearest(x,z)>t.wallOffset+3.5)agave(x,z,.9+r()*1.45,89977+(cs++)*23);
      }
      if(r()<.5&&nearest(p.x,p.z)>t.wallOffset+4)mesa(p.x,p.z,1.2+r()*1.9,1.2+r()*1.6,.5+r()*1.3,'butte',83629+cs);
    }
  // Resort boulevard: an intentionally planted, staggered avenue on the
  // wheel straight / gentle sweep. Unlike the desert groves, it has a fixed
  // rhythm, masonry planting beds, and gaps for the existing attractions.
  // Run after the base landscape so its seeded layout is unaffected elsewhere.
  const boulevard=[];
  const avenuePlan=[
    [-1,855],[-1,878],[-1,900],[-1,975],[-1,997],[-1,1021],
    [-1,1097],[-1,1119],[-1,1142],[-1,1165],
    [ 1,854],[ 1,876],[ 1,900],[ 1,923],[ 1,947],[ 1,969],
    [ 1,1067],[ 1,1090],[ 1,1171]
  ];
  const heights=[22,25,20.5,23,26,21,24,19.5],widths=[5.9,6.6,5.5,6.7,6.1,5.7];
  function plantingBed(x,z,seed){
    const rr=randSeed(seed),stoneBatch=batch('stone',x,z),soilBatch=batch('earth',x,z),
      RX=3.8,RZ=3.25,angle=rr()*TAU,N=20;
    const p=(a,r,y)=>V(x+RX*r*Math.cos(a+angle),gY+y,z+RZ*r*Math.sin(a+angle));
    const C=V(x,gY+.17,z),uv=[[.5,.5],[1,0],[0,0]];
    for(let j=0;j<N;j++){
      const a=j*TAU/N,b=(j+1)*TAU/N,sh=j%3===0?.82:1;
      poly(soilBatch,[C,p(b,.81,.14),p(a,.81,.14)],uv,0x685143,[.88,.78,.79]);
      poly(stoneBatch,[p(a,1,.025),p(a,1,.32),p(b,1,.32),p(b,1,.025)],[[0,0],[0,.12],[1,.12],[1,0]],0xdebdac,[.73*sh,sh,1,.78]);
      poly(stoneBatch,[p(a,1,.32),p(a,.81,.32),p(b,.81,.32),p(b,1,.32)],[[0,0],[0,.18],[1,.18],[1,0]],0xffdbc5,[1.08,1,.91,1.05]);
      poly(stoneBatch,[p(a,.81,.32),p(a,.81,.14),p(b,.81,.14),p(b,.81,.32)],[[0,0],[0,.12],[1,.12],[1,0]],0xd6b3a0,[.9,.6,.62,.85]);
    }
    // Preserve a bare collar at the trunk, with low blue-green accents.
    for(let j=0;j<3;j++){
      const a=angle+j*TAU/3;agave(x+Math.cos(a)*2.1,z+Math.sin(a)*1.8,.7+rr()*.28,seed+j+1);
    }
  }
  for(const [idx,[side,station]] of avenuePlan.entries()){
    const h=heights[idx%heights.length],wide=widths[idx%widths.length],seed=905411+idx*97;
    // Max crown radius includes the stem's lean and the sideward tips of the
    // pinnate leaflets. This keeps the entire tree clear of the race envelope.
    const crown=h*.17+wide*1.15+1.0;
    let found=null;
    for(const ds0 of [0,-4,4,-7,7]){
      const s=station+ds0;
      if(adPos.some(([a,b])=>b===side&&Math.abs(a-s)<35))continue;
      // Dust Bowl pylon and the wheel get open pedestrian/visual approaches.
      if(side===1&&(Math.abs(s-811)<36||Math.abs(s-1020)<42))continue;
      for(const off of [32,35,38,41]){
        const p=roadside(s,side*off);
        if(nearest(p.x,p.z)<t.wallOffset+crown+3.5)continue;
        if(used.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<4.8+o.r*.8))continue;
        if(boulevard.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<17.5))continue;
        found={s,side,off,x:p.x,z:p.z,h,spread:wide,crown,clearance:nearest(p.x,p.z)-t.wallOffset-crown};break;
      }
      if(found)break;
    }
    if(!found)continue;
    plantingBed(found.x,found.z,seed);palm(found.x,found.z,h,wide,seed);cp++;
    boulevard.push(found);addUsed(found,crown);
  }
  // Batch into local culling cells; no individual draw call per pebble, leaf or cactus rib.
  for(const b of cells.values()){
    const geo=new Geometry();
    geo.setAttribute('position',new Attribute(b.pos,3));geo.setAttribute('uv',new Attribute(b.uv,2));geo.setAttribute('color',new Attribute(b.col,3));geo.setIndex(b.idx);geo.computeVertexNormals();
    const o=mesh(geo,mats[b.kind]);o.name='silver-desert-'+b.key;o.receiveShadow=true;
  }
  // Soft contact/shaded talus shown on the real y=4 floor. Geometry combines each radius in a single strip-free plane batch.
  const shadowTex=canvas(128,128,(g,w,h)=>{const grd=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w*.5);grd.addColorStop(0,'#22182c88');grd.addColorStop(.43,'#3b253966');grd.addColorStop(1,'#3b253900');g.fillStyle=grd;g.fillRect(0,0,w,h)});
  shadowTex.needsUpdate=true;
  const p=[],uv=[],idx=[];
  shads.forEach(([x,z,a,b])=>{const i=p.length/3;p.push(x-a,4.022,z-b,x-a,4.022,z+b,x+a,4.022,z+b,x+a,4.022,z-b);uv.push(0,0,0,1,1,1,1,0);idx.push(i,i+1,i+2,i,i+2,i+3)});
  if(p.length){const geo=new Geometry();geo.setAttribute('position',new Attribute(p,3));geo.setAttribute('uv',new Attribute(uv,2));geo.setIndex(idx);const o=mesh(geo,new Basic({map:shadowTex,transparent:true,depthWrite:false,side:T.double,polygonOffset:true,polygonOffsetFactor:-1}));o.name='silver-desert-contact';o.renderOrder=1}
  t.silverDesertStats={materialFamilies:Object.keys(mats),meshCells:cells.size,palms:cp,cacti:cc,agaves:cs,shadowPatches:shads.length,boulevard};
}


