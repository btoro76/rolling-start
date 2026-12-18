// Ironworks-only exterior iron/steel works. The legacy factory line, furnace
// cylinders, pipe rack, rail cars, crane, conveyor and stacks remain intact.
// Surface skins, foundations, rolling hall, transfer machinery and receiving
// deck are separately named, material-specific authored geometry. No course,
// car, UI, advertising, source asset or renderer modifications.
const TAU=Math.PI*2,cell=256,atlasSize=1024;
const M={oxide:0,steel:1,brick:2,firebrick:3,concrete:4,coal:5,hazard:6,roof:7,glass:8,zinc:9,enamel:10,ballast:11,soot:12,molten:13,deck:14,slag:15};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n)};
function authoredMaterials(texture){
  const sheet=texture(atlasSize,atlasSize,(g,w,h)=>{
    const rand=rng(157401);
    const fill=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
    const line=(x,y,X,Y,W,c)=>{g.strokeStyle=c;g.lineWidth=W;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()};
    function panel(main,lo,hi){
      const q=g.createLinearGradient(0,0,0,cell);q.addColorStop(0,hi);q.addColorStop(.22,main);q.addColorStop(.78,main);q.addColorStop(1,lo);fill(0,0,cell,cell,q);
    }
    function grain(n,light,dark){
      for(let j=0;j<n;j++){const x=rand()*cell,y=rand()*cell,a=.3+rand()*3,b=.5+rand()*3;fill(x,y,a,b,rand()<.5?light:dark)}
    }
    function stains(n,color){
      for(let j=0;j<n;j++){const x=rand()*cell,y=rand()*cell,r=3+rand()*40;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,color);q.addColorStop(1,'#542b1600');fill(x-r,y-r,r*2,r*2,q)}
    }
    function rivet(x,y){
      fill(x-1,y-1,4,4,'#362b25');fill(x,y,2.2,2.2,'#c0a18a');fill(x,y,1,.9,'#edc7a0');
    }
    function plate(colors,paint=false){
      panel(...colors);grain(2300,'#f8ce9c19','#211d2c22');stains(45,paint?'#613c2444':'#8d482c55');
      for(const x of [4,128,251]){
        fill(x-2,0,2,256,'#1b2025aa');fill(x,0,1.5,256,'#d8a27a4b');
        for(let y=12;y<256;y+=29){rivet(x+4,y);fill(x+1,y+3,5,7+rand()*23,'#4f30232f')}
      }
      for(const y of [4,128,251]){fill(0,y-1,256,2,'#2f2427aa');fill(0,y+1,256,1.6,'#e5b79145')}
    }
    function bricks(fire=false){
      fill(0,0,256,256,fire?'#776c5c':'#79736a');
      const bw=32,bh=13;
      for(let y=-bh,j=-1;y<256;y+=bh,j++)for(let x=-bw+(j%2)*bw*.5;x<256;x+=bw){
        const c=rand(),r=fire?175+Math.round(c*37):124+Math.round(c*54),gg=fire?146+Math.round(c*38):56+Math.round(c*32),b=fire?105+Math.round(c*36):35+Math.round(c*24);
        fill(x+1,y+1,bw-2,bh-2,'rgb('+r+','+gg+','+b+')');fill(x+1,y+1,bw-2,1.3,fire?'#ead3aa90':'#dd9b7470');fill(x+1,y+bh-3,bw-2,1.2,'#291c2180');
        for(let k=0;k<6;k++)fill(x+3+rand()*(bw-6),y+2+rand()*(bh-4),1+rand()*3,.6+rand()*2,rand()<.5?'#f0ca9a34':'#321c2b28');
      }
      stains(32,'#392d2b48');
    }
    for(let j=0;j<16;j++){
      g.save();g.translate(j%4*cell,Math.floor(j/4)*cell);g.beginPath();g.rect(0,0,cell,cell);g.clip();
      if(j===M.oxide)plate(['#8a3f29','#4c2725','#ad7046']);
      else if(j===M.steel)plate(['#606870','#32373d','#8d999f']);
      else if(j===M.brick)bricks();
      else if(j===M.firebrick){bricks(true);stains(28,'#1c20275e')}
      else if(j===M.concrete){
        panel('#8c8477','#74675e','#a6a294');grain(4900,'#d9d4b82e','#353c4040');stains(45,'#342a2444');
        for(let i=0;i<16;i++){let x=rand()*256,y=rand()*256;for(let k=0;k<4;k++){let X=x+rand()*14-7,Y=y+rand()*15;line(x,y,X,Y,.65,'#4f463e80');x=X;y=Y}}
        fill(0,126,256,2,'#4a463f80');fill(0,128,256,1,'#d9cdb982');
      }else if(j===M.coal||j===M.ballast||j===M.slag){
        const base=j===M.coal?'#242629':j===M.ballast?'#625b53':'#725248';fill(0,0,256,256,base);
        for(let i=0;i<2600;i++){
          const x=rand()*256,y=rand()*256,r=2+rand()*6,v=rand();const c=j===M.coal?26+v*37:j===M.ballast?73+v*54:76+v*54;
          g.fillStyle='rgb('+Math.round(c)+','+Math.round(c*(j===M.coal?1.04:.83))+','+Math.round(c*(j===M.coal?1.09:.68))+')';g.beginPath();g.moveTo(x-r,y-r*.23);g.lineTo(x-r*.2,y-r);g.lineTo(x+r*.7,y-r*.5);g.lineTo(x+r,y+r*.3);g.lineTo(x-r*.3,y+r*.65);g.closePath();g.fill();
          line(x-r*.2,y-r,x+r*.7,y-r*.5,.7,rand()<.5?'#d4b49740':'#bcc4c242');
        }
      }else if(j===M.hazard){
        fill(0,0,256,256,'#be8c27');
        for(let x=-256;x<512;x+=64){g.fillStyle='#302a28';g.beginPath();g.moveTo(x,0);g.lineTo(x+29,0);g.lineTo(x+285,256);g.lineTo(x+256,256);g.closePath();g.fill()}
        grain(2600,'#dfceb847','#40332958');stains(34,'#8156336e');
      }else if(j===M.roof){
        panel('#5d6d71','#42494d','#859394');
        for(let x=0;x<256;x+=16){fill(x,0,2,256,'#343d40');fill(x+2,0,2,256,'#879291');fill(x+4,0,2,256,'#65706c')}
        grain(2800,'#d3cbb422','#252d3733');stains(38,'#af63304d');
      }else if(j===M.glass){
        fill(0,0,256,256,'#444c4b');
        for(let y=1;y<256;y+=64)for(let x=1;x<256;x+=64){
          const q=g.createLinearGradient(x,y,x+62,y+62);q.addColorStop(0,'#24343b');q.addColorStop(.44,'#4e6e75');q.addColorStop(.61,'#758989');q.addColorStop(1,'#2b393f');fill(x+3,y+3,58,58,q);
          fill(x+4,y+4,56,2,'#aabbba72');fill(x+4,y+58,56,2,'#172026aa');fill(x+30,y+4,2,56,'#506365a0');
          if(rand()<.26)fill(x+4,y+4,56,56,'#643f2244');
        }
        grain(1600,'#d1cdba22','#201d2b33');
      }else if(j===M.zinc)plate(['#92948c','#4f5c5c','#bec7bd']);
      else if(j===M.enamel)plate(['#aa5737','#552e2a','#c97946'],true);
      else if(j===M.soot){panel('#393332','#1d2427','#775143');grain(4200,'#725c4f38','#131b2738');stains(45,'#11181870')}
      else if(j===M.molten){
        panel('#ee711a','#d33b0b','#ffd051');grain(3400,'#fff4a638','#9c321755');
        for(let i=0;i<60;i++){const x=rand()*256,y=rand()*256;line(x,y,x+6+rand()*32,y+rand()*4,1+rand()*2,'#fce3767a')}
      }else if(j===M.deck){
        panel('#6f7068','#414348','#a5a79a');grain(1800,'#c8c4ad38','#353b3d45');
        for(let y=6;y<256;y+=15)for(let x=6+(y%2)*7;x<256;x+=15){line(x-3,y+2,x+3,y-2,2.5,'#404643');line(x-2,y+1,x+4,y-3,1.4,'#b2ad96a0')}
        stains(25,'#70423269');
      }
      g.restore();
    }
  });
  sheet.name='Iron mill authored material atlas';sheet.anisotropy=8;
  return sheet;
}
function uv(k,u,v){const x=k%4*cell,y=Math.floor(k/4)*cell;return [(x+6+244*clamp(u,0,1))/atlasSize,1-(y+6+244*(1-clamp(v,0,1)))/atlasSize];}
function builder(T,t,map){
  const pos=[],tex=[],cols=[],nrms=[];
  function tri(a,b,c,k,uvs,shades,norms){
    const normal=norm(cross(sub(b,a),sub(c,a)));
    [a,b,c].forEach((p,i)=>{
      pos.push(...p);tex.push(...uv(k,...uvs[i]));nrms.push(...(norms?norms[i]:normal));
      const sh=Array.isArray(shades?.[0])?shades[i]:Array.isArray(shades)?shades:[shades??1,shades??1,shades??1];cols.push(...sh);
    });
  }
  function quad(a,b,c,d,k,shade=1,coords=[[0,0],[0,1],[1,1],[1,0]],norms=null){
    const s=Array.isArray(shade?.[0])?shade:[shade,shade,shade,shade];
    tri(a,b,c,k,[coords[0],coords[1],coords[2]],[s[0],s[1],s[2]],norms&&[norms[0],norms[1],norms[2]]);
    tri(a,c,d,k,[coords[0],coords[2],coords[3]],[s[0],s[2],s[3]],norms&&[norms[0],norms[2],norms[3]]);
  }
  function tiled(a,b,c,d,k,uTile=5,vTile=5,shade=1){
    const w=Math.hypot(...sub(d,a)),h=Math.hypot(...sub(b,a)),nx=Math.max(1,Math.ceil(w/uTile)),ny=Math.max(1,Math.ceil(h/vTile));
    const P=(u,v)=>mix(mix(a,d,u),mix(b,c,u),v);
    for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){
      const aa=P(ix/nx,iy/ny),bb=P(ix/nx,(iy+1)/ny),cc=P((ix+1)/nx,(iy+1)/ny),dd=P((ix+1)/nx,iy/ny);
      quad(aa,bb,cc,dd,k,typeof shade==='function'?[shade(aa),shade(bb),shade(cc),shade(dd)]:shade);
    }
  }
  function box(x0,x1,y0,y1,z0,z1,k,shade=1,tile=6){
    const a=[x0,y0,z0],b=[x0,y0,z1],c=[x1,y0,z1],d=[x1,y0,z0],e=[x0,y1,z0],f=[x0,y1,z1],g=[x1,y1,z1],h=[x1,y1,z0];
    tiled(a,e,f,b,k,tile,tile,shade);tiled(d,c,g,h,k,tile,tile,shade);tiled(a,d,h,e,k,tile,tile,shade);
    tiled(b,f,g,c,k,tile,tile,shade);tiled(e,h,g,f,k,tile,tile,shade);
  }
  function tube(x,z,y0,y1,r0,r1,k,shade=1,segments=48,repeat=12,vertTile=6){
    const rings=Math.max(1,Math.ceil((y1-y0)/vertTile)),div=Math.round(segments/repeat);
    for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){
      const a=i*TAU/segments,b=(i+1)*TAU/segments,r=r0+(r1-r0)*j/rings,R=r0+(r1-r0)*(j+1)/rings,y=y0+(y1-y0)*j/rings,Y=y0+(y1-y0)*(j+1)/rings;
      const p=[x+r*Math.cos(a),y,z+r*Math.sin(a)],q=[x+R*Math.cos(a),Y,z+R*Math.sin(a)],v=[x+R*Math.cos(b),Y,z+R*Math.sin(b)],u=[x+r*Math.cos(b),y,z+r*Math.sin(b)];
      const n=[Math.cos(a),0,Math.sin(a)],N=[Math.cos(b),0,Math.sin(b)],u0=(i%div)/div,u1=(i%div+1)/div;
      quad(p,q,v,u,k,shade,[[u0,0],[u0,1],[u1,1],[u1,0]],[n,n,N,N]);
    }
  }
  function add(name,cast=false,mat=null){
    if(!pos.length)return null;
    const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(pos,3));geo.setAttribute('uv',new T.Attribute(tex,2));geo.setAttribute('normal',new T.Attribute(nrms,3));geo.setAttribute('color',new T.Attribute(cols,3));
    const m=new T.Mesh(geo,mat||new T.Lit({map,vertexColors:true,side:T.double}));m.name=name;m.castShadow=cast;m.receiveShadow=true;t.group.add(m);return m;
  }
  return {tri,quad,tiled,box,tube,add,triangles:()=>pos.length/9};
}

export function buildIronMill(T,t,api){
  const {front,texture}=api,map=authoredMaterials(texture),mill=-front-86,xf=mill+33;
  const exterior=builder(T,t,map),skins=builder(T,t,map),rail=builder(T,t,map),machine=builder(T,t,map),receiving=builder(T,t,map),hotMetal=builder(T,t,map);
  const record={exteriorOnly:true,front,mill,furnaceX:xf,sourcePositions:[],meshNames:[],siteBounds:{xmin:-front-254,xmax:-front-18.9,zmin:-185,zmax:185},groundY:-.18};
  // Rear rolling hall: actual saw-tooth skylight/gabled roof silhouette behind
  // the legacy red-brick factory line, with connected roof vents and service
  // bays. It is NOT another row of flat cuboids.
  const x0=-front-244,x1=-front-176,Y=34,z0=-145,z1=145;
  exterior.box(x0,x1,-.18,Y,z0,z1,M.brick,[.90,.86,.81],9);
  for(let k=0;k<7;k++){
    const a=z0+k*(z1-z0)/7,b=z0+(k+1)*(z1-z0)/7,m=a+(b-a)*.70;
    // A row of industrial roof monitors: dominant corrugated slope and
    // separate shaded vertical clerestory glazing on its return face.
    exterior.tiled([x0-1,Y,a],[x0-1,Y+11,m],[x1+1,Y+11,m],[x1+1,Y,a],M.roof,9,8,.91);
    exterior.tiled([x0-1,Y+11,m],[x0-1,Y,b],[x1+1,Y,b],[x1+1,Y+11,m],M.glass,8,6,.81);
    exterior.tri([x0,Y,a],[x0,Y+11,m],[x0,Y,b],M.enamel,[[0,0],[.7,1],[1,0]],.83);
    exterior.tri([x1,Y,b],[x1,Y+11,m],[x1,Y,a],M.enamel,[[0,0],[.7,1],[1,0]],.9);
    exterior.box(x0-1.1,x1+1.1,Y+10.7,Y+11.2,m-.6,m+.6,M.steel,.82,10);
    // Large recessed-looking sash windows on the road-facing wall and
    // bevel-capped steel buttresses, anchored to the hall foundation.
    const mid=(a+b)/2;
    exterior.box(x1+.04,x1+.45,18,Y-4,a+4,b-4,M.glass,.86,9);
    exterior.box(x1+.46,x1+1.05,1,Y+1,a+.3,a+1.55,M.steel,.80,7);
    exterior.box(x1+.48,x1+.99,15.8,17.2,a+3,b-3,M.zinc,.91,7);
    exterior.box(x1+.40,x1+1.75,.02,2.2,a+3,b-3,M.concrete,.86,8);
    exterior.box(x1+.42,x1+.82,3,15.4,mid-7,mid+7,M.soot,.75,7);
    exterior.box(x1+.82,x1+2.7,14.9,16.2,mid-7.5,mid+7.5,M.roof,.92,7);
  }
  for(const z of [-110,-30,60,117]){
    // Ribbed fan extensions and low-volume exhaust ducts step up the roof.
    exterior.box(x0+12,x0+23,Y+4,Y+13,z-4,z+4,M.zinc,.84);
    exterior.tube(x0+17.5,z,Y+13,Y+19,2.2,1.8,M.steel,.84,24,6);
    exterior.tube(x0+17.5,z,Y+18.8,Y+19.4,2.2,2.2,M.zinc,.97,24,6);
  }
  const hall=exterior.add('Iron mill exterior - sawtooth rolling hall and clerestory',false);
  // Layered service slab and railway beneath the EXISTING hopper train.
  // y=-.10 above the original broad ground (-.18), solid scenery remains
  // west of the outer roadway envelope.
  const xA=-front-68,xB=-front-18.9,zA=-158,zB=158;
  rail.tiled([xA,-.105,zA],[xA,-.105,zB],[xB,-.105,zB],[xB,-.105,zA],M.concrete,8,9,(p)=>{
    const n=.86+.075*Math.sin(p[2]*.147)+.035*Math.sin(p[0]*.27+p[2]*.05);return [n,n,n*.97];
  });
  const xr=-front-27;
  rail.tiled([xr-3.6,-.075,-147],[xr-3.6,-.075,146],[xr+3.6,-.075,146],[xr+3.6,-.075,-147],M.ballast,8,7,.90);
  for(let z=-146;z<=145;z+=2.25)rail.box(xr-2.85,xr+2.85,-.07,.10,z-.24,z+.24,M.soot,.83,5);
  for(const x of [xr-1.44,xr+1.44]){
    rail.box(x-.16,x+.16,.02,.25,-147,146,M.steel,.86,10);
    rail.box(x-.25,x+.25,.225,.33,-147,146,M.zinc,.98,10);
  }
  // Add proper coal cargo silhouette and a riveted grime side skin beneath
  // the original wagon ribs. Technical texture/PBR-like shading, not ads.
  for(let z=-135,j=0;z<=135;z+=15,j++){
    const x=xr+2.105,sl=.84+.08*Math.sin(j*2.1);
    rail.tiled([x,1.16,z-6.55],[x,4.36,z-6.55],[x,4.36,z+6.55],[x,1.16,z+6.55],M.steel,3.5,3.5,[sl,sl*.94,sl*.87]);
    for(let n=0;n<4;n++){
      const z0=z-6.6+n*3.3,z1=z0+3.3,mid=z0+1.65;
      const peak=4.9+.22*Math.sin(j*1.7+n*2.1),c2=4.77+.18*Math.cos(j+n);
      rail.tri([xr-1.85,4.5,z0],[xr,peak,mid],[xr-1.85,4.5,z1],M.coal,[[0,0],[.5,.5],[0,1]],.87);
      rail.tri([xr-1.85,4.5,z0],[xr+1.85,4.5,z0],[xr,peak,mid],M.coal,[[0,0],[1,0],[.5,.5]],.93);
      rail.tri([xr+1.85,4.5,z0],[xr+1.85,4.5,z1],[xr,peak,mid],M.coal,[[1,0],[1,1],[.5,.5]],.83);
      rail.tri([xr+1.85,4.5,z1],[xr-1.85,4.5,z1],[xr,c2,mid],M.coal,[[1,1],[0,1],[.5,.5]],.90);
    }
    // Sturdy footboards and axle-end caps at original undercarriage.
    rail.box(xr+2.18,xr+2.57,.31,.53,z-6.4,z-4.8,M.zinc,.88);
    rail.box(xr+2.18,xr+2.57,.31,.53,z+4.8,z+6.4,M.zinc,.88);
  }
  const yard=rail.add('Iron mill exterior - rail ballast, loaded ore cars and service concrete',false);
  // Preserve actual cage/legacy cylinder and apply thin rendered plated
  // casing with the existing circular ring flanges still protruding. The
  // brick/soot streaks and seams stay in material scale at race distance.
  const sourceZ=[-78,32,112];
  for(let i=0;i<sourceZ.length;i++){
    const z=sourceZ[i],shade=[.97-i*.035,.91-i*.028,.86-i*.015];
    skins.tube(xf,z,.12,47.9,8.065,8.065,M.oxide,shade,48,12,7);
    skins.tube(xf,z,48.15,58.95,4.055,4.055,M.soot,.85,32,8,5);
    // Actual retaining straps and baked riveted seams stand proud of the
    // skin but inside the original protective cage.
    for(let y=12;y<43;y+=8)skins.tube(xf,z,y-.29,y+.28,8.34,8.34,M.steel,.86,48,12,1);
    // Refractory furnace surround outside original mouth rectangle, not an
    // overlaid glowing decal. Actual arch wedges and gasket flange.
    const cx=xf+8.95,inside=5.23,outside=6.45,base=6.5;
    for(let a=0;a<14;a++){
      const p=a*Math.PI/14,q=(a+1)*Math.PI/14;
      const P=(r,a,X)=>[X,base+Math.sin(a)*r,z+Math.cos(a)*r];
      const p0=P(inside,p,cx+.80),p1=P(outside,p,cx+.80),q0=P(inside,q,cx+.80),q1=P(outside,q,cx+.80);
      skins.quad(p0,p1,q1,q0,M.firebrick,.95);
      skins.quad(P(outside,p,cx-.32),p1,q1,P(outside,q,cx-.32),M.oxide,.82);
      skins.quad(P(inside,q,cx-.16),q0,p0,P(inside,p,cx-.16),M.soot,.78);
    }
    for(const side of [-1,1]){
      const a=z+side*inside,b=z+side*outside,lo=Math.min(a,b),hi=Math.max(a,b);
      skins.box(cx-.15,cx+.8,.6,base,lo,hi,M.firebrick,.96,3);
      skins.box(cx+.81,cx+1.28,1.2,9,z+side*(outside+.25)-.26,z+side*(outside+.25)+.26,M.steel,.83,4);
    }
    skins.box(cx-.20,cx+.9,.45,1.15,z-6.6,z+6.6,M.soot,.84,3);
    // Separate casting floor / receiver steel. Orange bounce peaks at source
    // and falls off in actual world distance; distinct textured receiver
    // surface (not a halo over the opening).
    const light=[xf+8.9,4.2,z];
    const tint=p=>{
      const d=Math.hypot(p[0]-light[0],(p[1]-light[1])*.7,p[2]-light[2]);
      const k=clamp(1-d/15,0,1);return [1.0+.64*k,.86+.07*k,.72-.30*k];
    };
    receiving.tiled([xf+9.4,.15,z-6.2],[xf+9.4,.15,z+6.2],[xf+17.8,.15,z+6.2],[xf+17.8,.15,z-6.2],M.deck,3.2,3.2,tint);
    // Low protected feeder guides and receiver trough with sloping steel
    // sides, separately lit warm red interior, physically joined to doorway.
    const x0=xf+9.35,x1=xf+16.2;
    receiving.tiled([x0,.62,z-2.3],[x0,2.25,z-3.2],[x1,1.65,z-2.0],[x1,.43,z-1.1],M.steel,3.0,3.0,tint);
    receiving.tiled([x1,.43,z+1.1],[x1,1.65,z+2.0],[x0,2.25,z+3.2],[x0,.62,z+2.3],M.steel,3.0,3.0,tint);
    receiving.tiled([x0,.64,z-2.3],[x0,.64,z+2.3],[x1,.44,z+1.1],[x1,.44,z-1.1],M.soot,3.0,3.0,tint);
    hotMetal.tiled([x0+.12,.656,z-1.96],[x0+.12,.656,z+1.96],[x1-.25,.470,z+.83],[x1-.25,.470,z-.83],M.molten,3,2,[1,.98,.93]);
    for(const side of [-1,1]){
      const zz=z+side*5.82;
      receiving.box(xf+9.55,xf+17.1,.16,.46,zz-.27,zz+.27,M.hazard,[1,.91,.75],3);
      receiving.box(xf+16.7,xf+17.35,.42,1.65,zz-.23,zz+.23,M.zinc,[1.0,.89,.71]);
    }
    record.sourcePositions.push({source:light,receiverBounds:[xf+9.4,xf+17.8,z-6.2,z+6.2],falloffM:15});
  }
  // High-level heated inspection vestibules on the two downstream furnace
  // towers. Low ground mouths stay physically present, but are hidden in
  // normal Chase Cam behind the foreground rail/service piping and bridge.
  // The new vestibules attach to the old cylinder and project diagonally
  // into the approaching driver's line of sight (NOT a floating decal).
  const elevated=[];
  for(const [z,ybase,angle,scale] of [[32,27,-Math.PI*.25,1.13],[112,26,-Math.PI*.27,1.0]]){
    const n=[Math.cos(angle),0,Math.sin(angle)],u=[-Math.sin(angle),0,Math.cos(angle)];
    const P=(r,w,y)=>[xf+r*n[0]+w*u[0],y,z+r*n[2]+w*u[2]];
    const R=16.55,back=8.0,W=4.75*scale,top=ybase+2.35*scale,ro=4.68*scale,ri=3.48*scale,open=2.95*scale;
    // Broad copper/steel receiving cheeks and shade-defined roof connect to
    // the existing curved shell through its protective structural cage.
    const rearW=3.95*scale;
    skins.tiled(P(back,-rearW,ybase-1.25),P(back,-rearW,top+ro+.22),P(R-.1,-W,top+ro+.22),P(R-.1,-W,ybase-1.25),M.oxide,4,3,.92);
    skins.tiled(P(R-.1,W,ybase-1.25),P(R-.1,W,top+ro+.22),P(back,rearW,top+ro+.22),P(back,rearW,ybase-1.25),M.steel,4,3,.84);
    skins.tiled(P(back,-rearW,top+ro+.22),P(back,rearW,top+ro+.22),P(R-.1,W,top+ro+.22),P(R-.1,-W,top+ro+.22),M.steel,4,3,.79);
    skins.tiled(P(back,-rearW,ybase-1.25),P(R-.1,-W,ybase-1.25),P(R-.1,W,ybase-1.25),P(back,rearW,ybase-1.25),M.soot,4,3,.78);
    // Attached bracing below the platform, tapered to the old steel ring.
    for(const side of [-1,1]){
      const a=side*W*.68,b=side*rearW*.68;
      skins.tiled(P(back,b-.30,ybase-4.30),P(R+.24,a-.42,ybase-1.20),P(R+.24,a+.42,ybase-1.20),P(back,b+.30,ybase-4.30),M.steel,3,2,.85);
      skins.tiled(P(back,b+.30,ybase-3.90),P(R+.24,a+.42,ybase-.85),P(R+.24,a-.42,ybase-.85),P(back,b-.30,ybase-3.90),M.zinc,3,2,.90);
      // Full jambs: large exterior weathered plates, then actual hot-light
      // receiving refractory edges closer to the interior aperture.
      const w0=side*ri,w1=side*ro;
      skins.tiled(P(R+.10,w0,ybase-1),P(R+.10,w0,top),P(R+.10,w1,top),P(R+.10,w1,ybase-1),M.oxide,2.4,3,.91);
      receiving.tiled(P(R+.14,w0,ybase),P(R+.14,w0,top),P(R+.14,side*open,top),P(R+.14,side*open,ybase),M.firebrick,3,2.4,[1.35,.82,.36]);
      receiving.tiled(P(R-1.25,side*open,ybase-.10),P(R-1.25,side*open,top),P(R+.14,side*open,top),P(R+.14,side*open,ybase-.10),M.soot,2.4,2,[1.6,.80,.27]);
    }
    // Segmented refractory arch has visible outer brick joints, warm
    // radially inset brick soffit, and a separately emissive source 1.25m
    // deep. The brightly lit aperture reads as an architectural opening.
    for(let k=0;k<16;k++){
      const a=k*Math.PI/16,b=(k+1)*Math.PI/16;
      const A=(r,q,d)=>P(d,r*Math.cos(q),top+r*Math.sin(q));
      skins.quad(A(ri,a,R+.12),A(ro,a,R+.12),A(ro,b,R+.12),A(ri,b,R+.12),M.firebrick,[1,.77,.61]);
      skins.quad(A(ro,a,R-.52),A(ro,a,R+.12),A(ro,b,R+.12),A(ro,b,R-.52),M.oxide,.89);
      receiving.quad(A(open,a,R+.14),A(ri,a,R+.14),A(ri,b,R+.14),A(open,b,R+.14),M.firebrick,[1.48,.92,.43]);
      receiving.quad(A(open,a,R-1.25),A(open,a,R+.14),A(open,b,R+.14),A(open,b,R-1.25),M.soot,[1.80,.90,.24]);
      hotMetal.tri(P(R-1.25,0,top),A(open,a,R-1.25),A(open,b,R-1.25),M.molten,[[.5,.39],[(1+Math.cos(a))*.5,.39+.58*Math.sin(a)],[(1+Math.cos(b))*.5,.39+.58*Math.sin(b)]],[[1.65,1.43,.74],[.88,.61,.21],[.88,.61,.21]]);
    }
    const baseGlow=ybase+.14;
    hotMetal.quad(P(R-1.24,-open,baseGlow),P(R-1.24,-open,top),P(R-1.24,open,top),P(R-1.24,open,baseGlow),M.molten,[[.92,.75,.35],[1.52,1.28,.59],[1.52,1.28,.59],[.98,.76,.34]],[[0,0],[0,.39],[1,.39],[1,0]]);
    // Receiving apron directly beneath the opening: actual steel beam with
    // bright near edge, dark far flange, textured hot-metal spill rivulets.
    const frontR=R+2.10;
    receiving.tiled(P(R-1.3,-W,ybase-.12),P(R-1.3,W,ybase-.12),P(frontR,W,ybase-.12),P(frontR,-W,ybase-.12),M.deck,3.2,2.1,p=>{
      const rr=(p[0]-xf)*n[0]+(p[2]-z)*n[2],ww=(p[0]-xf)*u[0]+(p[2]-z)*u[2],k=clamp(1-Math.hypot(rr-(R-1.25),ww*.57)/5.0,0,1);return [1.1+1.5*k,.76+.32*k,.55-.22*k];
    });
    receiving.tiled(P(frontR,-W,ybase-.76),P(frontR,-W,ybase-.10),P(frontR,W,ybase-.10),P(frontR,W,ybase-.76),M.steel,2.8,.7,[1.42,.78,.34]);
    receiving.tiled(P(R-1.2,-W,ybase-.65),P(frontR,-W,ybase-.65),P(frontR,-W,ybase-.10),P(R-1.2,-W,ybase-.10),M.steel,2.6,.7,[1.35,.81,.44]);
    receiving.tiled(P(R-1.2,W,ybase-.10),P(frontR,W,ybase-.10),P(frontR,W,ybase-.65),P(R-1.2,W,ybase-.65),M.steel,2.6,.7,[1.28,.80,.42]);
    hotMetal.quad(P(R-1.0,-1.65,baseGlow-.025),P(R-1.0,1.65,baseGlow-.025),P(R+1.35,1.05,baseGlow-.04),P(R+1.35,-.95,baseGlow-.04),M.molten,[1.22,1.07,.58]);
    // Local refractory shield plate under the hot sill deliberately shows
    // a bright falloff on steel, with dark edges outside the aperture; this
    // is bounded receiving geometry, not an additive orange sprite.
    receiving.tiled(P(R+.16,-W,ybase-2.65),P(R+.16,-W,ybase-.79),P(R+.16,W,ybase-.79),P(R+.16,W,ybase-2.65),M.steel,2.0,1.2,p=>{
      const k=clamp(1-Math.hypot(p[1]-ybase,((p[0]-xf)*u[0]+(p[2]-z)*u[2])*.54)/4.3,0,1);return [.95+1.64*k,.64+.43*k,.46-.21*k];
    });
    elevated.push({towerZ:z,angle,openingCenter:P(R-1.25,0,top),openingWidth:open*2,openingHeight:top+open-baseGlow,outerCollarRadius:R,apronFront:frontR,receivingHeight:ybase-.12});
  }
  record.elevatedThermalInspection=elevated;
  // Old striped smokestacks get actual weathered red-brick surface skins;
  // cream stripe rings and cap/flanges retain their silhouettes and identity.
  for(const [x,z,H] of [[mill-18,-118,90],[mill-22,-97,79],[mill-55,60,108],[mill-49,94,92],[mill-39,127,82],[mill,-8,73]]){
    skins.tube(x,z,.05,H-.85,4.635,4.635,M.brick,.93,40,10,8);
    for(let y=H-35;y<H-2;y+=12)skins.tube(x,z,y-2.48,Math.min(y+2.48,H-.85),4.715,4.715,M.firebrick,.96,40,10,5);
  }
  const refinery=skins.add('Iron mill exterior - furnace plates, refractory arches and weathered chimney casings',false);
  // Existing conveyor transfer head, sitting ON its original west end, with
  // visible angled sheet-steel hopper, loading throat and hood/fan assembly.
  // Its added pieces stop far short of the track.
  const sx=-front-58,z=-24;
  machine.box(sx-5.3,sx+5.0,19.28,20.22,z-3.8,z+3.8,M.steel,.90,4);
  const a=[sx-5,20.2,z-3.6],b=[sx+4.5,20.2,z-3.6],c=[sx+4.5,20.2,z+3.6],d=[sx-5,20.2,z+3.6];
  const e=[sx-7.0,26.5,z-5.5],f=[sx+3.3,26.5,z-5.5],g=[sx+3.3,26.5,z+5.5],h=[sx-7.0,26.5,z+5.5];
  machine.tiled(a,e,f,b,M.oxide,4,5,.87);machine.tiled(b,f,g,c,M.steel,4,5,.94);
  machine.tiled(c,g,h,d,M.oxide,4,5,.84);machine.tiled(d,h,e,a,M.steel,4,5,.86);
  machine.tiled(e,h,g,f,M.roof,4,3,.97);
  // Reinforced lower sill & the machinery access footplate.
  machine.box(sx-7.3,sx+3.8,26.35,26.9,z-5.7,z+5.7,M.zinc,.94,4);
  machine.box(sx-6.5,sx+5.2,21.15,21.68,z+3.7,z+5.1,M.deck,.9,4);
  for(let x=sx-6.2;x<=sx+5.1;x+=2.8)machine.box(x-.13,x+.13,21.6,23.1,z+5.05,z+5.31,M.hazard,.91);
  machine.box(sx-6.4,sx+5.2,22.95,23.17,z+5.06,z+5.29,M.hazard,.91,5);
  machine.tube(sx-4,z,26.9,30.6,1.42,1.13,M.zinc,.91,24,6,4);
  machine.tube(sx-4,z,30.4,31.02,1.45,1.45,M.steel,.93,24,6,1);
  for(const side of [-1,1]){
    const zz=z+side*3.2;
    machine.box(sx+5.1,sx+16,19.28,19.68,zz-.54,zz+.54,M.deck,.79,5);
    for(let x=sx+6.2;x<sx+16;x+=2.64)machine.box(x-.105,x+.105,19.6,21.05,zz-.095,zz+.10,M.hazard,.91);
    machine.box(sx+5.5,sx+16.0,20.93,21.14,zz-.095,zz+.095,M.hazard,.91,5);
  }
  const transfer=machine.add('Iron mill exterior - conveyor transfer head and access grating',false);
  const receiverMat=new T.Lit({map,vertexColors:true,side:T.double,emissive:0x170603});
  const mold=receiving.add('Iron mill exterior - orange furnace bounce on steel receiving deck',false,receiverMat);
  const meltmat=new T.Basic({map,vertexColors:true,side:T.double});
  const melt=hotMetal.add('Iron mill exterior - incandescent casting launder',false,meltmat);
  // Organic, multi-lobed translucent steam artwork. Reuse the same map for
  // the legacy 56 stack sprites as well as the new transfer-head plume.
  // The original flat circular halo and nearly edge-on camera orientation
  // created comb-like white streaks in the normal chase view.
  const vaporMap=texture(192,192,(g,w,h)=>{
    g.clearRect(0,0,w,h);const rand=rng(9372);
    for(let i=0;i<38;i++){
      const a=rand()*TAU,r0=Math.sqrt(rand())*.55,px=w*(.50+Math.cos(a)*r0*.57),py=h*(.50+Math.sin(a)*r0*.43),r=w*(.11+.105*rand());
      const fade=.055+.058*rand(),grad=g.createRadialGradient(px,py,0,px,py,r);
      grad.addColorStop(0,'rgba(235,225,210,'+fade+')');grad.addColorStop(.44,'rgba(221,215,206,'+fade*.73+')');grad.addColorStop(1,'rgba(209,206,201,0)');
      g.fillStyle=grad;g.fillRect(px-r,py-r,r*2,r*2);
    }
  });
  vaporMap.name='Iron mill authored organic condensed steam';const vapMat=new T.Basic({map:vaporMap,transparent:true,depthWrite:false,side:T.double,forceSinglePass:true});
  const vapor=new T.Instances(new T.Plane(1,1),vapMat,9);vapor.name='Iron mill exterior - transfer head condensed steam';t.group.add(vapor);
  const legacySteam=t.group.children.find(m=>m.name==='Steam plumes'),stackSites=[[mill-18,-118,90],[mill-22,-97,79],[mill-55,60,108],[mill-49,94,92],[mill-39,127,82],[mill,-8,73],[-75,269,83],[-83,-273,91]];
  if(legacySteam){legacySteam.material.map=vaporMap;legacySteam.material.needsUpdate=true;}
  const node=new T.Node(),prior=t.updateScenery??(()=>{}),reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let clock=0;
  t.updateScenery=(dt=0)=>{
    prior(dt);if(!reduced?.matches)clock+=Math.min(dt,.1);
    // Same pulse drives the emissive casting source and its *separate*
    // lit material receiver; receiving vertex colors retain spatial falloff.
    const phase=.5+.5*Math.sin(clock*3.15+.3);
    meltmat.color.setRGB(1.0+.14*phase,.83+.10*phase,.72+.13*phase);
    receiverMat.emissive.setRGB(.062+.033*phase,.014+.010*phase,.002+.004*phase);
    for(let i=0;i<9;i++){
      const q=((clock*.097+i/9)%1+1)%1,a=q*TAU;
      node.position.set(sx-4-9*q+.65*Math.sin(a),31.1+q*17.3,z+4.8*q+Math.sin(i*2.1+a)*.56);
      node.rotation.set(0,-.72+.14*Math.sin(i*1.6+a),-.25*q);
      node.scale.set(4.5+10.1*q,4.8+9.4*q,1);node.updateMatrix();vapor.setMatrixAt(i,node.matrix);
    }vapor.instanceMatrix.needsUpdate=true;
    // Move continuous stacks from each physical mouth. Broadening organic
    // cards face approaching traffic instead of collapsing into streaks;
    // phase wraps only once a puff is well separated from the source.
    if(legacySteam){
      for(let j=0;j<stackSites.length;j++){
        const [x,z,H]=stackSites[j];
        for(let i=0;i<7;i++){
          const q=(clock*.081+(i+.22)/7+j*.071)%1,a=q*TAU;
          node.position.set(x-3.0*q-14*q*q+.6*Math.sin(a+j),H+1.7+q*23+q*q*6,z+6*q+24*q*q+1.2*Math.sin(j+a));
          node.rotation.set(0,-.72+.21*Math.sin(j*.81+q*2),.18+.35*q+.10*Math.cos(i*2.1+j));
          node.scale.set(7+19*q,8+21*q,1);node.updateMatrix();legacySteam.setMatrixAt(j*7+i,node.matrix);
        }
      }
      legacySteam.instanceMatrix.needsUpdate=true;
    }
  };
  t.updateScenery(0);
  for(const m of [hall,yard,refinery,transfer,mold,melt,vapor])if(m)record.meshNames.push(m.name);
  record.triangles={hall:exterior.triangles(),yard:rail.triangles(),refinery:skins.triangles(),conveyor:machine.triangles(),receiving:receiving.triangles(),casting:hotMetal.triangles(),steam:18};
  t.ironMillStats=record;
  return record;
}

