// Silver State: all 13 original sponsor assets (8:3), no generated advertising.
const sites=[
  // station, side, metres beyond wall, width, approach facing, bottom above ground
  [176,-1,19,25,64,7.8,'firecracker-fireworks'],
  [228,-1,21,24,70,8.1,'summit-ridge-tires'],
  [356, 1,17,27,70,9.6,'red-mesa-rock-shop'],
  [462,-1,16,22,65,7.8,'boltway-tools'],
  [586,-1,19,24,68,8.3,'red-jack-motor-oil'],
  [728, 1,17,22,74,9.0,'bubble-riot'],
  [819,-1,18,24,70,8.1,'windmill-mini-golf'],
  [934,-1,19,25,73,9.3,'starcade'],
  [1059,-1,21,28,80,8.3,'afterglow-skywheel'],
  [1131, 1,17,27,70,9.0,'copper-comet-motor-lodge'],
  [1299,-1,18,25,68,8.3,'valley-vcr-repair'],
  [1430,-1,18,24,75,8.3,'slick-citrus'],
  [1645,-1,20,26,75,8.6,'midnight-video']
];
export const SILVER_COMMERCIAL_SITES=Object.freeze(sites.map((s,i)=>Object.freeze({
  id:'SS-'+String(i+1).padStart(2,'0'),station:s[0],side:s[1],offset:s[2],width:s[3],lookback:s[4],bottom:s[5],stem:s[6],asset:'assets/sponsors/'+s[6]+'.webp'
})));
export function silverCommercialReserve(s,side,length){
  return SILVER_COMMERCIAL_SITES.some(q=>q.side===side&&Math.min(...[-length,0,length].map(d=>Math.abs(q.station-s+d)))<=32);
}
const stands=[[-154,-22],[465,613]];
export function buildSilverCommercial({T,t,art,canvas,mesh,block,beam,light,roadside,vec}){
  const {Vec,Box,Plane,Lit,Basic}=T;
  const V=(...a)=>new Vec(...a),ground=4,inventory=[];
  const backTex=art.texture('silver-billboard-corrugated-back',256,128,({w,h,rect,rand,gradient})=>{
    rect(0,0,w,h,gradient([[0,'#727484'],[.42,'#43495d'],[1,'#363147']]));
    for(let x=0;x<w;x+=16){
      rect(x,0,2,h,'#211a36a0');rect(x+3,0,1.5,h,'#b5bfd080');rect(x+6,0,1+h*0,22+rand()*80,'#9a644c4a');
      for(const y of [7,62,119]){rect(x+8,y,3,3,'#24202d');rect(x+8,y,1,1,'#dfd5cf')}
    }
  });
  const backingMat=new Lit({map:backTex,color:0xdcd5e4});
  const artMap=q=>{
    const fallback=art.texture('silver-sponsor-'+q.id,512,192,({w,h,rect,text})=>{
      rect(0,0,w,h,'#4b4567');text(q.id,w/2,h/2,48,'#e3e4e6',w-10);
    });
    fallback.name='Silver original sponsor '+q.id;
    fallback.wrapS=fallback.wrapT=1001;fallback.anisotropy=8;
    fallback.userData={authored:false,asset:q.asset,commercialSlot:q.id};
    if(typeof Image==='undefined')return fallback;
    const im=new Image();im.onload=()=>{
      if(im.naturalWidth!==1024||im.naturalHeight!==384){console.error('Silver unexpected sponsor dimensions '+q.id);return;}
      fallback.dispose?.();fallback.source=new fallback.source.constructor(im);
      fallback.needsUpdate=true;fallback.userData.authored=true;
      fallback.dispatchEvent({type:'iron-art-ready'});
    };
    im.onerror=()=>console.error('Silver sponsor failed '+q.asset);
    im.src=new URL('./'+q.asset,import.meta.url).href;return fallback;
  };
  let maxStep=0;
  for(let j=0;j<t.samples.length;j++){
    const p=t.samples[j].pos,a=t.samples[(j+1)%t.samples.length].pos;
    maxStep=Math.max(maxStep,Math.hypot(p.x-a.x,p.z-a.z));
  }
  const near=p=>{
    let d=Infinity,r=t.samples[0];for(const a of t.samples){const x=a.pos.x-p.x,z=a.pos.z-p.z,D=x*x+z*z;if(D<d){r=a;d=D}}
    return r;
  };
  const minimum=(center,u,n,w)=>{
    let closest=Infinity;
    for(const r of t.samples){
      const d=r.pos.clone().sub(center),a=Math.max(0,Math.abs(d.x*u.x+d.z*u.z)-w*.5-.65),b=Math.max(0,Math.abs(d.x*n.x+d.z*n.z)-2.0);
      closest=Math.min(closest,Math.hypot(a,b));
    }
    return closest-t.wallOffset-maxStep*.5;
  };
  for(const [i,q] of SILVER_COMMERCIAL_SITES.entries()){
    const {id,station:s,side,w:unused,width:w,bottom,lookback,asset}=q,h=w*3/8;
    // Detect any assigned outside-stand footprint, including seam wrap.
    const roofMount=side===1&&stands.some(([a,b])=>[s,s-t.totalLength].some(v=>v>=a-12&&v<=b+12));
    const target=t.sampleAt(s-lookback).pos;
    let offset=roofMount?22:q.offset,center,n,u,yaw,clearance;
    do{
      center=roadside(s,side*(t.wallOffset+offset));n=V(target.x-center.x,0,target.z-center.z).normalize();u=V(n.z,0,-n.x);
      yaw=Math.atan2(n.x,n.z);clearance=minimum(center,u,n,w);
      if(clearance>=3)break;
      offset+=1;
    }while(offset<=36);
    if(clearance<3)throw Error('Silver sponsor corridor violation '+id);
    const R=(x,y,z)=>V(center.x+u.x*x+n.x*z,y,center.z+u.z*x+n.z*z);
    let lower=Math.max(ground+bottom,center.y+3.5);
    if(roofMount){
      for(let j=0;j<=10;j++){
        const p=R((j/10-.5)*(w+1),0,0),a=near(p),y=a.pos.y+a.right.y*t.wallOffset+20;
        lower=Math.max(lower,y+2.4);
      }
    }
    const upper=lower+h,mid=(lower+upper)/2;
    const frame=[0x4b435c,0x555569,0x514454,0x495468][i%4],steel=0x596681,brace=0x403951,trim=i%3===0?0xff9fca:i%3===1?0xc9f6ff:0xffe1a5;
    const B=(x,y,z,dx,dy,dz,c=frame)=>block(R(x,y,z),dx,dy,dz,c,yaw);
    const L=(x,y,z,X,Y,Z,r,c=steel)=>beam(R(x,y,z),R(X,Y,Z),r,c);
    for(const x of [-w*.30,w*.30]){
      let base=ground;
      if(roofMount){const r=near(R(x,0,-.6));base=r.pos.y+r.right.y*t.wallOffset+20;}
      B(x,base+.18,-.65,roofMount?1.55:2.65,.36,roofMount?1.55:2.0,0xb6a6b7);
      B(x,base+.48,-.65,1.04,.24,1.04,frame);
      if(roofMount){
        L(x,base+.58,-.65,x,lower+.55,-.65,.64,steel);
      }else{
        B(x,(base+.42+lower)/2,-.65,.62,lower-base-.42,.61,frame);
        B(x,(base+.42+lower)/2,-1.0,.92,lower-base-.42,.14,steel);
        B(x,(base+.42+lower)/2,-.31,.92,lower-base-.42,.14,steel);
        L(x,lower-2.2,-.65,x*.7,lower+.4,-.42,.32,brace);
        L(x,lower-2.2,-.65,x*1.3,lower+.4,-.42,.32,steel);
      }
      B(x,lower-.15,-.45,1.20,.33,.97,steel);
      B(x,mid,-.43,.24,h*.9,.38,steel);
    }
    if(!roofMount){
      L(-w*.30,ground+1.2,-.65,w*.30,lower-1.0,-.65,.21,brace);
      L(w*.30,ground+1.2,-.65,-w*.30,lower-1.0,-.65,.21,steel);
      B(0,ground+2.8,-.65,w*.62,.24,.32,steel);
    }
    B(0,lower+.34,-.44,w*.68,.34,.38,steel);
    const backing=mesh(new Box(w+.6,h+.6,.50),backingMat);
    backing.name='Silver billboard backing '+id;backing.position.copy(R(0,mid,-.08));backing.rotation.y=yaw;
    for(const y of [lower-.23,upper+.23])B(0,y,.21,w+.9,.34,.63,frame);
    for(const x of [-w*.5-.24,w*.5+.24])B(x,mid,.21,.34,h+.74,.63,frame);
    B(0,mid-h*.27,-.45,w+.4,.24,.28,steel);B(0,mid+h*.27,-.45,w+.4,.24,.28,steel);
    const face=mesh(new Plane(w,h),new Basic({map:artMap(q)}));
    face.name='Silver billboard face '+id;face.position.copy(R(0,mid,.285));face.rotation.y=yaw;
    face.userData={silverCommercial:true,commercialSlot:id,asset,station:s,side,offset,roofMount};
    for(const x of [-w*.34,0,w*.34]){
      L(x,upper+.27,.12,x,upper+.80,1.18,.12,steel);
      B(x,upper+.74,1.12,.85,.29,.61,0x252134);
      light(R(x,upper+.57,1.12),.69,.07,.44,0xffefc6,yaw);
    }
    if(i%3!==1){light(R(0,lower-.24,.59),w*.95,.12,.14,trim,yaw);}
    inventory.push({id,station:s,side,offset,faceWidth:w,faceHeight:h,lower,upper,yaw,roofMount,clearance,artPath:asset,worldCenter:face.position.toArray(),asset});
  }
  t.silverCommercialInventory=inventory;return inventory;
}