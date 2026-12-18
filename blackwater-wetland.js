// Blackwater wetland art: custom illustrated foliage and moss, tapered and
// fluted bald-cypress anatomy, natural marsh islands and water botanical meshes.
// Original procedural source; no external assets or route/physics edits.
const TAU=Math.PI*2,seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function buildBlackwaterWetland({T,t,roadside,mesh,canvas,clear,length}){
  const {Vec,Geometry,Attribute,Color,Lit,Basic}=T,water=10.6,R=seeded(735661);
  const bark=canvas(512,1024,(g,w,h)=>{
    const r=seeded(11243);g.fillStyle='#806453';g.fillRect(0,0,w,h);
    for(let x=-12;x<w;x+=7+r()*9){
      const wav=y=>Math.sin(y*.011+x)*3+Math.cos(y*.027+x*.4)*2;
      const width=5+r()*6,col=['#624b40','#9b8067','#ae9273','#725546'][Math.floor(r()*4)];
      g.beginPath();g.moveTo(x,0);for(let y=12;y<=h;y+=12)g.lineTo(x+wav(y),y);
      for(let y=h;y>=0;y-=12)g.lineTo(x+width+wav(y),y);
      g.closePath();g.fillStyle=col;g.fill();
      g.beginPath();g.moveTo(x,0);for(let y=10;y<=h;y+=10)g.lineTo(x+wav(y),y);
      g.lineWidth=1.6+r()*1.4;g.strokeStyle='#443b32';g.stroke();
    }
    for(let i=0;i<1600;i++){const x=r()*w,y=r()*h;g.fillStyle=i%3?'#a9907145':'#2d392e42';g.fillRect(x,y,1+r()*1.5,3+r()*16)}
    // Lichen in natural mottled, shaded patches.
    for(let i=0;i<115;i++){const x=r()*w,y=r()*h,s=9+r()*20,b=g.createRadialGradient(x,y,1,x,y,s);b.addColorStop(0,'#8996648d');b.addColorStop(1,'#89966400');g.fillStyle=b;g.fillRect(x-s,y-s,s*2,s*2)}
  });bark.wrapS=bark.wrapT=T.repeat;bark.needsUpdate=true;

  // Separate complete, hand-authored needle sprays on transparent background.
  // The overlapping sprays have branching hierarchies, light-edge tips and
  // deep interior occlusion. Cards are wrapped onto 3D limbs, not spheres.
  function crownTexture(seed,variant){
    return canvas(768,768,(g,w,h)=>{
      const r=seeded(seed);g.clearRect(0,0,w,h);
      const cols=variant?['#283d2e','#354f33','#48643a','#627740','#859653','#a8ad6e']:['#19392b','#254e39','#376b42','#577e4a','#75934c','#a5b96d'];
      // Rev2 dense irregular mass under the needle sprays. Unequal lobes
      // constructed with jagged foliage clusters, upper highlights and
      // shaded overlapping interior pockets; transparent frayed branch tips.
      for(let j=0;j<74;j++){
        const a=r()*TAU,d=Math.sqrt(r())*.86,cx=w*.5+Math.cos(a)*w*.34*d,cy=h*.5+Math.sin(a)*h*.30*d;
        const rx=38+r()*88,ry=28+r()*58,spin=r()*TAU;
        const gr=g.createLinearGradient(cx-rx*.22,cy-ry,cx+rx*.10,cy+ry);
        gr.addColorStop(0,cols[4+(j%2)]);gr.addColorStop(.43,cols[2+(j%2)]);gr.addColorStop(1,cols[j%2]);
        g.beginPath();
        for(let k=0;k<=42;k++){const q=spin+k*TAU/42,f=.82+.12*Math.sin(k*1.71+spin)+r()*.14,x=cx+Math.cos(q)*rx*f,y=cy+Math.sin(q)*ry*f;k===0?g.moveTo(x,y):g.lineTo(x,y)}
        g.closePath();g.fillStyle=gr;g.fill();
        for(let k=0;k<23;k++){
          const a2=r()*TAU,d2=Math.sqrt(r())*.86,xx=cx+Math.cos(a2)*rx*d2,yy=cy+Math.sin(a2)*ry*d2,ln=4+r()*12,dx=Math.cos(a2),dy=Math.sin(a2);
          g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+dx*ln-dy*3,yy+dy*ln+dx*3);g.lineTo(xx+dx*ln*1.4,yy+dy*ln*1.4);g.closePath();
          g.fillStyle=cols[2+Math.floor(r()*4)];g.fill();
        }
      }
      for(let j=0;j<26;j++){
        const a=j*TAU/26+(r()-.5)*.4,rad=.60+r()*.36,cx=w*.5+Math.cos(a)*w*.21,cy=h*.52+Math.sin(a)*h*.13;
        const ex=w*.5+Math.cos(a)*w*.47*rad,ey=h*.50+Math.sin(a)*h*.43*rad;
        const dx=ex-cx,dy=ey-cy,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
        g.beginPath();g.moveTo(w*.5,h*.63);g.quadraticCurveTo(cx,cy,ex,ey);g.lineWidth=4;g.strokeStyle='#3f5136';g.stroke();
        for(let i=0;i<14;i++){
          const u=.05+i/14,px=cx+dx*u,py=cy+dy*u,leafL=(1-u*.66)*(18+r()*37);
          for(let k=0;k<6;k++)for(const side of [-1,1]){
            const q=k/6,l=leafL*(.6+.5*r()),X=px+dx*q*.13,Y=py+dy*q*.13;
            const bx=X+side*nx*l*.50+dx/L*l*.25,by=Y+side*ny*l*.50+dy/L*l*.25;
            const tipx=X+side*nx*l+dx/L*l*.48,tipy=Y+side*ny*l+dy/L*l*.48,sw=2+r()*2.8;
            g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(bx+nx*sw,by+ny*sw,tipx,tipy);g.quadraticCurveTo(bx-nx*sw,by-ny*sw,X,Y);
            g.fillStyle=cols[Math.floor(r()*cols.length)];g.fill();
          }
        }
      }
      // Broad flattened dense sprays: painted taper, dark needles under
      // sunlit upper layers. Irregular perimeter remains transparent.
      for(let j=0;j<1360;j++){
        let a=r()*TAU,d=Math.sqrt(r())*.93,x=w*.5+Math.cos(a)*w*.45*d,y=h*.5+Math.sin(a)*h*.40*d;
        const angle=a+(r()-.5)*2.6,len=7+r()*18,wide=2.3+r()*3.5,dx=Math.cos(angle),dy=Math.sin(angle);
        g.beginPath();g.moveTo(x-dx*len*.45,y-dy*len*.45);g.quadraticCurveTo(x-dy*wide,y+dx*wide,x+dx*len*.55,y+dy*len*.55);g.quadraticCurveTo(x+dy*wide,y-dx*wide,x-dx*len*.45,y-dy*len*.45);
        const ix=Math.min(cols.length-1,Math.floor(r()*5.2+(y<h*.43?.7:0)));
        g.fillStyle=cols[ix];g.fill();
      }
    });
  }
  const foliage=[crownTexture(72313,0),crownTexture(42181,1)];
  const moss=canvas(384,768,(g,w,h)=>{
    const r=seeded(92123);g.clearRect(0,0,w,h);
    for(let j=0;j<340;j++){
      const x=9+r()*(w-18),d=Math.max(.08,1-Math.abs(x-w/2)/(w/2)),len=h*(.17+.78*r())*(.62+.38*d),a=r()*TAU;let xx=x;
      g.beginPath();g.moveTo(x,-5);
      for(let y=0;y<len;y+=9){xx=x+Math.sin(y*.036+a)*(3+r()*4)+Math.sin(y*.013+a)*12;g.lineTo(xx,y)}
      g.strokeStyle=['#b2b59a','#8f9d83','#c3c2a8','#6b836d','#7e967d','#c8c7a0'][Math.floor(r()*6)];g.lineWidth=1+r()*2.6;g.stroke();
      if(j%4===0){g.beginPath();g.moveTo(xx,len*.61);g.quadraticCurveTo(xx+9,len*.77,xx+17,len*.95);g.strokeStyle='#929e86';g.lineWidth=1.1;g.stroke()}
    }
  });moss.needsUpdate=true;
  const mud=canvas(768,768,(g,w,h)=>{
    const r=seeded(47221);
    g.fillStyle='#676240';g.fillRect(0,0,w,h);
    for(let i=0;i<700;i++){
      const x=r()*w,y=r()*h,s=5+r()*36,gr=g.createRadialGradient(x,y,0,x,y,s);
      gr.addColorStop(0,['#777747aa','#9a8253aa','#514e3baa','#42553caa','#b19c6caa'][i%5]);gr.addColorStop(1,'#77774700');
      g.fillStyle=gr;g.fillRect(x-s,y-s,s*2,s*2);
    }
    for(let i=0;i<5800;i++){g.fillStyle=i%4?'#403f2f55':'#c4af7749';g.fillRect(r()*w,r()*h,1+r()*3,1+r()*1.8)}
  });mud.wrapS=mud.wrapT=T.repeat;mud.needsUpdate=true;
  const lilyTex=canvas(256,256,(g,w,h)=>{
    const rr=seeded(71311),cx=w/2,cy=h/2,grad=g.createRadialGradient(cx-22,cy-24,5,cx,cy,135);
    grad.addColorStop(0,'#a7bc6a');grad.addColorStop(.6,'#6e9c46');grad.addColorStop(.87,'#426a3a');grad.addColorStop(1,'#566c36');g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let k=0;k<34;k++){
      const a=k*TAU/34,dx=Math.cos(a),dy=Math.sin(a);g.beginPath();g.moveTo(cx,cy);g.quadraticCurveTo(cx+dx*50-dy*7,cy+dy*50+dx*7,cx+dx*129,cy+dy*129);g.lineWidth=1+rr();g.strokeStyle=k%3?'#b5c47c75':'#3d68377d';g.stroke();
      for(let b=0;b<4;b++){let q=23+b*22,x=cx+dx*q,y=cy+dy*q;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*15-dy*11,y+dy*15+dx*11);g.strokeStyle='#c0cc8280';g.lineWidth=.65;g.stroke()}
    }
  });lilyTex.needsUpdate=true;
  const mats={bark:new Lit({map:bark,vertexColors:true}),mud:new Lit({map:mud,vertexColors:true}),leaf0:new Lit({map:foliage[0],alphaTest:.30,side:T.double,vertexColors:true}),leaf1:new Lit({map:foliage[1],alphaTest:.30,side:T.double,vertexColors:true}),moss:new Lit({map:moss,alphaTest:.32,side:T.double,vertexColors:true}),reed:new Lit({vertexColors:true,side:T.double}),pad:new Lit({map:lilyTex,vertexColors:true,side:T.double}),flower:new Lit({vertexColors:true,side:T.double})};
  Object.values(mats).forEach(m=>{if(m.map)m.map.needsUpdate=true});
  const cells=new Map(),colors=new Map(),used=[],patches=[],wetShadows=[],treeCount={close:0,distant:0},ads=[[145,-1],[308,1],[325,1],[548,-1],[792,-1],[965,-1],[1228,1],[1579,1],[1760,-1],[1934,1],[2192,-1],[2506,1],[2774,-1],[3138,-1]];
  const docks=[[307,-1],[683,-1],[1220,-1],[1710,1],[1745,1],[1840,1],[2455,-1],[3020,-1]];
  const ds=(a,b)=>Math.min(Math.abs(a-b),length-Math.abs(a-b));
  const v=(x,y,z)=>[x,y,z];
  function batch(kind,x,z){
    const key=kind+':'+Math.floor(x/185)+','+Math.floor(z/185);
    if(!cells.has(key))cells.set(key,{key,kind,pos:[],uv:[],col:[],idx:[]});return cells.get(key)
  }
  function rgb(c){if(!colors.has(c)){let col=new Color(c);colors.set(c,[col.r,col.g,col.b])}return colors.get(c)}
  function poly(b,pts,uv,c,shades){
    let j=b.pos.length/3,col=rgb(c);
    pts.forEach((p,i)=>{let k=shades?shades[i]:1;b.pos.push(...p);b.uv.push(...uv[i]);b.col.push(col[0]*k,col[1]*k,col[2]*k)});
    for(let i=1;i<pts.length-1;i++)b.idx.push(j,j+i,j+i+1);
  }
  function near(x,z){let d=Infinity;for(const a of t.samples){const px=x-a.pos.x,pz=z-a.pos.z;d=Math.min(d,px*px+pz*pz)}return Math.sqrt(d)}
  function free(s,side,off,p,r,high=true){
    if(near(p.x,p.z)<t.wallOffset+r+3.5)return false;
    if(s>=1320-r*.7&&s<=1560+r*.7)return false;
    if(side>0&&(s<155||s>length-306||s>=118&&s<=305))return false;
    if(high&&side>0&&s>1600&&s<1785&&off<140)return false;
    if(docks.some(([a,b])=>b===side&&ds(s,a)<(high?55:38)+r*.45&&off<105+r*.6&&off>37-r*.6))return false;
    if(ads.some(([a,b])=>b===side&&ds(s,a)<(high?35:19)+r*.5&&off<(high?83:67)))return false;
    if(high&&off<85&&!clear(s,side))return false;
    if(!high)return true;
    return used.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>r*.78+o.r*.78)
  }
  function tube(b,points,radii,n,c,rep=1,flutes=0){
    const rings=points.map((p,i)=>{
      const a=points[Math.max(0,i-1)],z=points[Math.min(points.length-1,i+1)],d=new Vec(z[0]-a[0],z[1]-a[1],z[2]-a[2]).normalize(),axis=new Vec(0,0,1);if(Math.abs(d.dot(axis))>.93)axis.set(1,0,0);
      const x=new Vec().crossVectors(d,axis).normalize(),y=new Vec().crossVectors(d,x).normalize();
      return Array.from({length:n},(_,j)=>{const a=j*TAU/n,rr=radii[i]*(1+flutes*(j%2?-.16:.21)*(1-i/points.length));return v(p[0]+rr*(x.x*Math.cos(a)+y.x*Math.sin(a)),p[1]+rr*(x.y*Math.cos(a)+y.y*Math.sin(a)),p[2]+rr*(x.z*Math.cos(a)+y.z*Math.sin(a)))});
    });
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){
      const q=(j+1)%n,s=i/(rings.length-1)*rep,s1=(i+1)/(rings.length-1)*rep,shade=.76+.20*Math.sin(j*TAU/n+.4)+(i===0?-.1:0);
      poly(b,[rings[i][j],rings[i][q],rings[i+1][q],rings[i+1][j]],[[j/n,s],[q===0?1:q/n,s],[q===0?1:q/n,s1],[j/n,s1]],c,[shade,shade,shade+.1,shade+.1])
    }
  }
  // Irregular raised marsh island. Saturated moss/grass on crown and wet
  // dark soil around the low feathered outer shoreline.
  function island(x,z,rx,rz,h,seed){
    const rr=seeded(seed),b=batch('mud',x,z),n=24,spin=rr()*TAU;
    const ring=[0,.28,.55,.79,.92,1.0],shape=Array.from({length:n},(_,j)=>.91+.11*Math.sin(j*2.42+spin)+.08*rr());
    const pts=ring.map((f,k)=>Array.from({length:n},(_,j)=>{
      const a=j*TAU/n+spin,g=f*shape[j],d=Math.max(0,1-f*f);
      return v(x+Math.cos(a)*rx*g,water-.14+h*d*d+.12*Math.sin(a*3)*d,z+Math.sin(a)*rz*g)
    }));
    const uv=p=>[(p[0]-x)/(rx*2)+.5,(p[2]-z)/(rz*2)+.5];
    for(let k=0;k<ring.length-1;k++)for(let j=0;j<n;j++){const q=(j+1)%n,A=pts[k][j],B=pts[k][q],C=pts[k+1][q],D=pts[k+1][j];poly(b,[A,B,C,D],[uv(A),uv(B),uv(C),uv(D)],k===4?0x6b5e48:k===3?0xa18c63:0xd9d7a3,[1,.97,.85,.82])}
    patches.push([x,z,rx,rz]);wetShadows.push([x,z,rx*1.12,rz*1.12]);
  }
  function crown(x,y,z,w,h,seed,variant){
    const r=seeded(seed),b=batch('leaf'+variant,x,z);
    // Four intersecting inclining leafy fans trace the branch silhouette
    // without opaque billboarding slabs. Lit sides are not flat colored.
    for(let j=0;j<4;j++){
      const a=j*Math.PI/4+r()*.21,dx=Math.cos(a)*w*.51,dz=Math.sin(a)*w*.51,dy=(r()-.5)*h*.47;
      poly(b,[v(x-dx,y-h*.45+dy,z-dz),v(x+dx,y-h*.45-dy,z+dz),v(x+dx*.88,y+h*.54-dy,z+dz*.88),v(x-dx*.88,y+h*.54+dy,z-dz*.88)],[[0,0],[1,0],[1,1],[0,1]],0xffffff,[.67,.72,1.08,1.06])
    }
    // Horizontal slanted sprays supply real parallax underneath the crown.
    const a=r()*TAU,dx=Math.cos(a)*w*.46,dz=Math.sin(a)*w*.46;
    poly(b,[v(x-dx+dz*.65,y-.25,z-dz-dx*.65),v(x+dx+dz*.65,y+.2,z+dz-dx*.65),v(x+dx-dz*.65,y+1.0,z+dz+dx*.65),v(x-dx-dz*.65,y+.35,z-dz+dx*.65)],[[0,0],[1,0],[1,1],[0,1]],0xffffff,[.66,.8,.79,.70]);
  }
  function drape(x,y,z,w,h,seed){
    const r=seeded(seed),b=batch('moss',x,z);
    for(let i=0;i<2;i++){
      const a=i*Math.PI/2+r()*.44,dx=Math.cos(a)*w*.5,dz=Math.sin(a)*w*.5,bend=(r()-.5)*w*.45;
      poly(b,[v(x-dx+bend,y-h,z-dz),v(x+dx+bend,y-h,z+dz),v(x+dx*.9,y,z+dz*.9),v(x-dx*.9,y,z-dz*.9)],[[0,0],[1,0],[1,1],[0,1]],0xe3edcf,[.89,.77,1.02,.94])
    }
  }
  function cypress(x,z,h,seed,distant=false){
    const rr=seeded(seed),b=batch('bark',x,z),base=h*.087,lean=rr()*TAU,dx=Math.cos(lean)*h*.075,dz=Math.sin(lean)*h*.075,R=h*.30;
    const sy=water-.55;wetShadows.push([x,z,base*3.25,base*3.15]);
    const pts=[v(x,sy,z),v(x,water+.3,z),v(x+dx*.12,water+2.1,z+dz*.12),v(x+dx*.20,water+h*.22,z+dz*.2),v(x+dx*.44,water+h*.52,z+dz*.44),v(x+dx*.76,water+h*.80,z+dz*.76),v(x+dx,water+h,z+dz)];
    tube(b,pts,[base*1.36,base*1.30,base*.92,base*.57,base*.37,base*.22,.03],14,0xf1d7b9,h/5,1);
    // Real tapering flared buttress roots and emergent cypress knees.
    const n=7+Math.floor(rr()*3);
    for(let i=0;i<n;i++){
      const a=i*TAU/n+rr()*.28,ux=Math.cos(a),uz=Math.sin(a),l=base*(2.0+rr()*.85);
      tube(b,[v(x+ux*base*.4,water+base*1.28,z+uz*base*.4),v(x+ux*base*.9,water+base*.62,z+uz*base*.9),v(x+ux*l*.76,water+.22,z+uz*l*.76),v(x+ux*l,water-.23,z+uz*l)],[base*.55,base*.48,base*.30,.06],8,0xe5cbb3,1.7,.7);
      if(i%2===0&&!distant){
        const d=l*(1.10+rr()*.4),kx=x+ux*d,kz=z+uz*d,kh=.75+rr()*2.5;
        tube(b,[v(kx,water-.16,kz),v(kx,water+kh*.4,kz),v(kx+rr()*.28,water+kh*.86,kz),v(kx+.14,water+kh,kz)],[.58,.46,.25,.025],9,0xd2bca0,.6,.7);
      }
    }
    const count=distant?5:8;
    for(let j=0;j<count;j++){
      const a=j*2.399+rr()*.32,ux=Math.cos(a),uz=Math.sin(a),level=.36+j/count*.55,start=water+h*level;
      const reach=R*(1.02-j/count*.44)*(0.78+rr()*.37),lift=h*(.11+rr()*.10),sx=x+dx*level,sz=z+dz*level;
      const a1=v(sx,start,sz),a2=v(sx+ux*reach*.40,start+lift*.22,sz+uz*reach*.40),a3=v(sx+ux*reach*.75,start+lift*.65,sz+uz*reach*.75),a4=v(sx+ux*reach,start+lift,sz+uz*reach);
      tube(b,[a1,a2,a3,a4],[base*.285,base*.205,base*.125,.022],8,0xd3c0a7,1.8,.5);
      const width=h*(.43+rr()*.12),height=h*(.235+rr()*.085);
      crown(a4[0],a4[1]+height*.16,a4[2],width,height,seed+j*31,j%3===0?1:0);
      const side=j%2?1:-1,tx=a3[0]-uz*reach*.36*side,tz=a3[2]+ux*reach*.36*side,ty=a3[1]+h*.08;
      tube(b,[a2,a3,v(tx,ty,tz)],[base*.14,base*.105,.015],7,0xc9bca0,1.2,0);
      crown(tx,ty,tz,width*.82,height*.90,seed+j*49+8,j%2); if(j%2===0)crown(a2[0],a2[1]+height*.10,a2[2],width*.74,height*.80,seed+j*79+20,(j+1)%2);
      for(let k=0;k<(distant?1:2);k++){let u=.70+rr()*.32,mx=sx+ux*reach*u-uz*(rr()-.5)*width*.6,mz=sz+uz*reach*u+ux*(rr()-.5)*width*.6,my=start+lift*u+height*.05,dlen=h*(.12+rr()*.2);drape(mx,my,mz,width*(.24+rr()*.14),dlen,seed+j*17+k)}
    }
    crown(x+dx,water+h*.93,z+dz,h*.41,h*.31,seed+918,1);
    if(!distant)island(x,z,Math.max(3.7,base*(2.4+rr()*.45)),Math.max(3.1,base*(2.2+rr()*.7)),.5+rr()*.85,seed+99);
  }
  function reeds(x,z,scale,seed){
    const rr=seeded(seed),b=batch('reed',x,z),h=scale;
    for(let i=0;i<9;i++){
      const a=i*TAU/9,ux=Math.cos(a),uz=Math.sin(a),len=h*(.67+rr()*.52),w=len*.055;
      const P=v(x,water+.015,z),Q=v(x+ux*len*.26,water+len*.61,z+uz*len*.26),tip=v(x+ux*len*.58,water+len*.92,z+uz*len*.58);
      poly(b,[P,v(Q[0]-uz*w,Q[1],Q[2]+ux*w),Q,tip],[[0,0],[0,.6],[.5,.6],[1,1]],i%3?0x899b53:0xadab61,[.43,.75,.94,1.05]);
      poly(b,[P,tip,Q,v(Q[0]+uz*w,Q[1],Q[2]-ux*w)],[[0,0],[1,1],[.5,.6],[1,.6]],0x4e773b,[.45,.98,.80,.70])
    }
    for(let i=0;i<2;i++){
      const a=rr()*TAU,xx=x+Math.cos(a)*h*.17,zz=z+Math.sin(a)*h*.17,len=h*(.98+rr()*.34),tipX=xx+Math.cos(a)*h*.13,tipZ=zz+Math.sin(a)*h*.13;
      tube(b,[v(xx,water,zz),v(xx,water+len*.65,zz),v(tipX,water+len,tipZ)],[.06*h,.04*h,.014*h],6,0x9b9657,.6,0);
      tube(b,[v(tipX,water+len*.96,tipZ),v(tipX,water+len*1.14,tipZ),v(tipX,water+len*1.18,tipZ)],[.075*h,.062*h,.006*h],7,0x876443,.3,0)
    }
  }
  function pad(x,z,s,seed,flower=false){
    const rr=seeded(seed),b=batch('pad',x,z),spin=rr()*TAU,n=17,cut=.55,center=v(x,water+.035,z);
    for(let j=0;j<n;j++){
      const a=spin+cut+j*(TAU-cut*2)/n,c=spin+cut+(j+1)*(TAU-cut*2)/n;
      const p=v(x+Math.cos(a)*s*(.94+.03*Math.sin(j*2)),water+.043+Math.sin(a*2)*s*.045,z+Math.sin(a)*s*.83),q=v(x+Math.cos(c)*s*(.94+.03*Math.sin((j+1)*2)),water+.043+Math.sin(c*2)*s*.045,z+Math.sin(c)*s*.83);
      poly(b,[center,q,p],[[.5,.5],[.5+Math.cos(c)*.48,.5+Math.sin(c)*.48],[.5+Math.cos(a)*.48,.5+Math.sin(a)*.48]],0xf2e8bb,[1,.89,.89])
    }
    if(!flower)return;
    const f=batch('flower',x,z),cy=water+.17+s*.12;
    for(let tier=0;tier<2;tier++)for(let i=0;i<8;i++){
      const a=i*TAU/8+tier*.35,dx=Math.cos(a),dz=Math.sin(a),len=s*(tier?.30:.48),w=len*.27,y=cy+tier*s*.11;
      poly(f,[v(x,y,z),v(x+dx*len*.52-dz*w,y+len*.12,z+dz*len*.52+dx*w),v(x+dx*len,y+len*.44,z+dz*len),v(x+dx*len*.52+dz*w,y+len*.12,z+dz*len*.52-dx*w)],[[0,0],[0,.5],[1,1],[1,.5]],tier?0xffe5b9:0xffb7c4,[.56,.86,1.08,.95])
    }
    tube(f,[v(x,cy,z),v(x,cy+s*.21,z),v(x,cy+s*.25,z)],[s*.14,s*.10,.02],10,0xeaba53,.5,0)
  }
  // Hand-zoned forests. Cypress-dense first and far sweeps, open causeway
  // and river vistas before bridge/water tower, emergent banks around docks.
  const belts=[[178,1155,-1,1],[330,1150,1,1],[1580,1840,-1,.76],[2110,3260,-1,1],[2150,3050,1,.92]];
  let treeSeed=29311;
  for(const [start,end,side,density] of belts){
    for(let s=start;s<end;s+=19+R()*16){
      const off=40+R()*38,h=23+R()*11,p=roadside(s,side*off),rad=h*.70;
      if(!free(s,side,off,p,rad))continue;
      used.push({x:p.x,z:p.z,r:rad});cypress(p.x,p.z,h,treeSeed+=97,false);treeCount.close++;
      // The mid-distance grouped smaller trunk behind the mature cypress.
      if(R()<density*.8){
        const s2=s+(R()-.5)*29,off2=off+26+R()*14,p2=roadside(s2,side*off2),h2=18+R()*9,rr=h2*.66;
        if(free(s2,side,off2,p2,rr)){used.push({x:p2.x,z:p2.z,r:rr});cypress(p2.x,p2.z,h2,treeSeed+=97,false);treeCount.close++}
      }
    }
    for(let s=start+9;s<end;s+=22+R()*19){
      const off=111+R()*74,h=23+R()*15,p=roadside(s,side*off),rad=h*.66;
      if(!free(s,side,off,p,rad))continue;
      used.push({x:p.x,z:p.z,r:rad});cypress(p.x,p.z,h,treeSeed+=97,true);treeCount.distant++;
    }
  }
  // Additional backdrop grove towards the interior center, not a single
  // roadside row. Preserve the major river opening in 1190-2010.
  for(let s=250;s<length-180;s+=25+R()*22){
    if(s>1150&&s<2080)continue;
    const side=-1,off=155+R()*100,p=roadside(s,side*off),h=26+R()*9,rad=h*.63;
    if(!free(s,side,off,p,rad))continue;
    used.push({x:p.x,z:p.z,r:rad});cypress(p.x,p.z,h,treeSeed+=97,true);treeCount.distant++
  }
  // Rev2 towering bank-side cypress close enough to rise well above the
  // banking and fill empty silhouettes at actual race height. Crowns may
  // interlock naturally, but all trunk centers retain separate root zones.
  const bigBelts=[
    [355,1160,1,67,98],[2145,3040,1,66,96],
    [208,1115,-1,57,90],[2150,3150,-1,59,100],
    [1230,1570,1,168,228],[1270,1565,-1,158,208],
    [1850,2060,-1,128,172]
  ];
  for(const [start,end,side,lo,hi] of bigBelts){
    for(let s=start;s<end;s+=20+R()*23){
      const off=lo+R()*(hi-lo),h=41+R()*12,p=roadside(s,side*off),rad=h*.72;
      if(near(p.x,p.z)<t.wallOffset+rad+3.5)continue;
      if(side>0&&(s>length-306||s<305||s>1600&&s<1785&&off<140))continue;
      if(s>=1320&&s<=1560&&off<145)continue;
      if(docks.some(([a,b])=>b===side&&ds(s,a)<55+rad*.45&&off<105+rad*.6&&off>37-rad*.6))continue;
      if(ads.some(([a,b])=>b===side&&ds(s,a)<32+rad*.30&&off<83))continue;
      if(used.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<rad*.43+o.r*.43))continue;
      used.push({x:p.x,z:p.z,r:rad});
      cypress(p.x,p.z,h,treeSeed+=293,off>128);if(off>128)treeCount.distant++;else treeCount.close++;
    }
  }
  // Irregular close shoreline hummocks and dense reed drifts, alternating
  // with clean water gaps. Tall reeds are exaggerated for a race camera.
  let marsh=0,pads=0,flowers=0;
  for(const side of [-1,1])for(let s=5;s<length-12;s+=9+R()*12){
    const off=29+R()*17,p=roadside(s,side*off),rx=6+R()*9,rz=6+R()*8,rad=Math.max(rx,rz);
    if(!free(s,side,off,p,rad,false))continue;
    const channel=s>1160&&s<1600||s>1810&&s<2100;
    if(R()<(channel?.72:.14))continue;
    island(p.x,p.z,rx,rz,.35+R()*1.18,78121+marsh*73);
    const n=7+Math.floor(R()*9);
    for(let i=0;i<n;i++){
      const a=R()*TAU,d=.55+R()*.42,x=p.x+Math.cos(a)*rx*d,z=p.z+Math.sin(a)*rz*d;
      if(near(x,z)>t.wallOffset+5)reeds(x,z,1.8+R()*2.6,92117+marsh*91+i);
    }marsh++;
  }
  // Small lily colonies strung along waterman's banks; actual lobed/wedged
  // pads and hand-drawn veins, with isolated lotus blossoms.
  for(const side of [-1,1])for(let s=5;s<length-4;s+=11+R()*17){
    const off=27+R()*22,p=roadside(s,side*off);
    if(!free(s,side,off,p,4,false))continue;
    if(s>1320&&s<1560||s>1900&&s<2080&&side>0)continue;
    const n=5+Math.floor(R()*9);
    for(let i=0;i<n;i++){
      const a=R()*TAU,d=R()*5.4,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,size=.75+R()*.95;
      if(near(x,z)<t.wallOffset+size+2.5||patches.some(([px,pz,rx,rz])=>((x-px)/rx)**2+((z-pz)/rz)**2<.98))continue;
      const f=R()<.13;pad(x,z,size,83411+(pads++)*37,f);if(f)flowers++
    }
  }
  // Locally culled, opaque / alpha-tested material families, no individual
  // object per twig, leaf, grass blade or water lily.
  for(const b of cells.values()){
    const geo=new Geometry();geo.setAttribute('position',new Attribute(b.pos,3));geo.setAttribute('uv',new Attribute(b.uv,2));geo.setAttribute('color',new Attribute(b.col,3));geo.setIndex(b.idx);geo.computeVertexNormals();
    const o=mesh(geo,mats[b.kind]);o.name='blackwater-wetland-'+b.key;o.receiveShadow=true;
  }
  // Dark contact occlusion stays on the water beneath limbs and feathered
  // shorelines instead of appearing as floating trees. Deliberately subdued
  // ripple-broken edges complement the global water glint material.
  const contact=canvas(192,192,(g,w,h)=>{
    const rr=seeded(64173),gr=g.createRadialGradient(w/2,h/2,3,w/2,h/2,w*.5);
    gr.addColorStop(0,'#1d302c9c');gr.addColorStop(.38,'#253f386f');gr.addColorStop(.7,'#203c3642');gr.addColorStop(1,'#203c3600');g.fillStyle=gr;g.fillRect(0,0,w,h);
  });contact.needsUpdate=true;
  const shadowPos=[],shadowUV=[],shadowIndex=[];
  for(const [x,z,rx,rz] of wetShadows){
    const j=shadowPos.length/3;
    shadowPos.push(x-rx,water+.015,z-rz,x-rx,water+.015,z+rz,x+rx,water+.015,z+rz,x+rx,water+.015,z-rz);
    shadowUV.push(0,0,0,1,1,1,1,0);shadowIndex.push(j,j+1,j+2,j,j+2,j+3)
  }
  const contactGeo=new Geometry();contactGeo.setAttribute('position',new Attribute(shadowPos,3));contactGeo.setAttribute('uv',new Attribute(shadowUV,2));contactGeo.setIndex(shadowIndex);
  const contactMesh=mesh(contactGeo,new Basic({map:contact,transparent:true,depthWrite:false,side:T.double,polygonOffset:true,polygonOffsetFactor:-1}));contactMesh.name='blackwater-wetland-water-contact';contactMesh.renderOrder=1;
  t.blackwaterWetlandStats={trees:treeCount,marshIslands:marsh,lilyPads:pads,lotuses:flowers,materialCells:cells.size,contactIslands:patches.length};
}


