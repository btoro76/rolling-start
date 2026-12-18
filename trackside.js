import {buildBlackwaterStand} from './blackwater-stands.js';
import {buildSilverStand} from './silver-stands.js';
import {landmarks} from './landmarks.js?v=1';
import {goldenStandMaterials,finishStand} from './golden-finish-crowd.js';

// Track furniture uses sampled road frames. Upright structures follow the
// verge in plan view without inheriting the banking of the racing surface.
const zones={
  iron:{stands:[],arrows:[[95,6,16,1],[617,6,16,1]]},
  golden:{stands:[[2535,2646]],arrows:[[280,4,19,1],[605,4,22,-1],[788,4,21,1],[1355,5,19,-1],[1590,3,18,1],[2250,3,25,1]]},
  silver:{stands:[[-154,-22],[465,613]],arrows:[[205,4,20,1],[510,4,18,1],[1180,5,18,1],[1390,5,18,1]]},
  black:{stands:[[-280,-32],[135,285]],arrows:[[439,4,34,1],[975,4,34,1],[2130,4,30,1],[2720,4,34,1]]}
};
export function reserved(id,s,side,length){
  return side>0&&zones[id].stands.some(([a,b])=>[s,s-length].some(q=>q>=a-20&&q<=b+20));
}
export function trackside(T,t,id,art,ground=null){
  const {Vec,Mesh,Geometry,Attribute,Plane,Box,Cylinder,Sphere,Node,Color,Instances,Basic,Lit}=T;
  const iron=id==='iron',night=id==='silver',bay=id==='black',ca=id==='golden';
  const ink=night?0x211739:iron?0x34333a:0x223340,steel=night?0x4b3c70:0x586371;
  const hot=night?0xff2483:bay?0x268168:ca?0x008265:0xc64d1b;
  const gold=night?0x52ffff:0xffc12f,white=0xfff9dc,edge=t.wallOffset;
  const V=(...a)=>new Vec(...a),up=V(0,1,0);
  const addY=(v,h)=>v.clone().addScaledVector(up,h);
  const frame=(s,x=0)=>{
    const r=t.sampleAt(s),d=V(r.right.x,0,r.right.z).normalize();
    const p=r.pos.clone().addScaledVector(r.right,Math.sign(x)*Math.min(edge,Math.abs(x)));
    if(Math.abs(x)>edge)p.addScaledVector(d,x-Math.sign(x)*edge);
    const yaw=Math.atan2(-d.z,d.x);
    return {yaw,P:(a,y,z)=>V(p.x+a*d.x-z*d.z,p.y+y,p.z+a*d.z+z*d.x)};
  };
  const shoulder=(s,side,d,h)=>frame(s,side*(edge+d)).P(0,h,0);
  const surface=(s,x,h)=>{const r=t.sampleAt(s);return r.pos.clone().addScaledVector(r.right,x).addScaledVector(r.up,h)};
  const objects=new Map(),node=new Node();
  function instance(kind,color){
    const {x,z}=node.position;
    const key=kind+':'+Math.floor((x+450)/300)+','+Math.floor((z+480)/320);
    if(!objects.has(key))objects.set(key,{kind,items:[]});
    node.updateMatrix();objects.get(key).items.push([node.matrix.clone(),new Color(color)]);
  }
  function box(p,w,h,d,color,yaw=0,kind='box',pitch=0){
    node.position.copy(p);node.rotation.set(pitch,yaw,0,'YXZ');node.scale.set(w,h,d);instance(kind,color);
  }
  const lit=(p,w,h,d,color,yaw=0)=>box(p,w,h,d,color,yaw,'glow');
  function beam(a,b,width,color,kind='box'){
    const dir=b.clone().sub(a);
    node.position.lerpVectors(a,b,.5);node.quaternion.setFromUnitVectors(up,dir.clone().normalize());
    node.scale.set(width,dir.length(),width);instance(kind,color);
  }
  function mesh(name,geo,mat){
    const m=new Mesh(geo,mat);m.name=name;m.receiveShadow=!!mat.isMeshLambertMaterial;t.group.add(m);return m;
  }
  function panel(name,p,yaw,w,h,map,options={}){
    const m=mesh(name,new Plane(w,h),new Basic({map,...options}));m.position.copy(p);m.rotation.y=yaw;return m;
  }
  function strip(name,a,b,pair,count,mat){
    const n=Math.ceil((b-a)/1.5),xyz=[],uv=[],idx=[];
    for(let j=0;j<=n;j++){
      const s=a+(b-a)*j/n;
      for(const p of pair(s))xyz.push(...p.toArray());
      const u=count*j/n;uv.push(u,0,u,1);
      const k=2*j;if(j)idx.push(k-2,k-1,k,k-1,k+1,k);
    }
    const geo=new Geometry();geo.setAttribute('position',new Attribute(xyz,3));
    geo.setAttribute('uv',new Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    mat.side=T.double;return mesh(name,geo,mat);
  }
  // Grid markings use a single conforming mesh. Project both ends of every
  // stroke independently so paint stays down even over the coastal crest.
  {
    const pos=[],idx=[];
    function paint(s,x,l,w){
      const k=pos.length/3;
      for(const q of [s,s+l])for(const a of [x,x+w])pos.push(...surface(q,a,.045).toArray());
      idx.push(k,k+1,k+2,k+1,k+3,k+2);
    }
    for(let i=0;i<40;i++){
      const x=i%2?3.65:-3.65,s=-11-Math.floor(i/2)*9.8-(i%2)*1.8;
      paint(s,x-1.55,.16,3.1);
      for(const a of [-1.55,1.39])paint(s-1.55,x+a,1.55,.16);
    }
    const geo=new Geometry();geo.setAttribute('position',new Attribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    mesh('Starting grid',geo,new Lit({color:0xe6e3d6,side:T.double,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  }
  const specs=zones[id];
  const chevron=art.texture('turn',512,160,({w,h,rect,poly})=>{
    rect(0,0,w,h,'#0b1021');rect(4,5,w-8,4,'#dadcc4');rect(4,h-9,w-8,4,'#dadcc4');
    for(let x=12;x<w;x+=166)poly(art.accent,x+70,14,x+146,14,x+76,80,x+146,146,x+70,146,x,80);
    for(let x=0;x<w;x+=5)rect(x,0,1,h,'#11111f32');
  });
  for(const [start,count,gap,d] of specs.arrows)for(let k=0;k<count;k++){
    const s=start+k*gap,p=shoulder(s,d,5.8,4.3);
    const to=t.sampleAt(s-44).pos.clone().sub(p),yaw=Math.atan2(to.x,to.z);
    const face=panel('Turn chevrons',p,yaw,7.8,2.44,chevron);
    if(d<0)face.scale.x=-1;
    box(p.clone().addScaledVector(V(Math.sin(yaw),0,Math.cos(yaw)),-.16),7.96,2.57,.26,ink,yaw);
    beam(addY(p,-6.5),addY(p,-1),.18,steel);
  }
  // Reflectors define the road edge at night. The marker side follows the turn.
  for(let s=0;s<t.totalLength;s+=night?10:20){
    for(const d of [-1,1]){
      const r=t.sampleAt(s),p=surface(s,d*(edge+.19),ca?.88:iron?1.59:1.22);
      const a=Math.atan2(-r.tangent.x,-r.tangent.z);
      lit(p,.24,.14,.44,d<0?gold:white,a);
    }
  }
  function flags(a,b,height,offset){
    for(let s=a;s<b;s+=22){
      const {P}=frame(s,edge+offset);
      beam(P(0,height-7,0),P(0,height,0),.1,steel);
      const flag=art.texture('flags',256,128,({rect,checks,poly})=>{
        rect(0,0,256,128,art.primary);poly(art.accent,0,105,256,12,256,41,0,128);checks(0,0,3,8,16);
      });
      strip('Team flag',0,5,v=>{
        const d=.4*Math.sin(v*1.8);
        return [P(d,height-2.55-d*.43,-v),P(d,height-.1-d*.43,-v)];
      },1,new Basic({map:flag}));
    }
  }
  function lights(s,offset,h){
    const {P,yaw}=frame(s,edge+offset);
    beam(P(0,-2,0),P(0,h,0),.46,steel);
    box(P(0,h,0),.68,3.52,8.6,ink,yaw);
    for(let j=0;j<7;j++)for(let k=0;k<3;k++)lit(P(-.41,h-1.1+k*1.1,(j-3)*1.19),.22,.89,1.02,night?0xffcecd:0xfffbe9,yaw);
  }
  function stand(a,b){
    const crowd=(ca||night||bay)?null:art.texture('spectators',1024,512,({w,h,rect,dot,rand})=>{
      rect(0,0,w,h,'#25203a');
      const colors=['#fff6dd','#db3727','#3177dc','#f09d2a','#c2c2b2','#5a2933','#f0ead2','#123065',art.accent,art.primary];
      for(let y=0;y<h;y+=19){
        rect(0,y+14,w,4,'#4a4651');
        for(let x=0;x<w;x+=12){
          if(x%256<26){rect(x,y,12,16,'#b9a395');continue}
          if(rand()<.08)continue;
          const u=x+rand()*3,v=y+rand()*4;
          dot(u,v+11,5.7,colors[Math.floor(rand()*colors.length)],8);
          dot(u,v+3,3.68,rand()>.5?'#ecbb86':'#965335');rect(u-4,v-1,8,3,rand()<.44?'#fff5e3':'#2e2839');
        }
      }
    });
    const row=(s,x,y)=>shoulder(s,1,x,y),n=Math.max(1,Math.round((b-a)/55));
    if(ca){
      // A real stepped spectator stand at the start/finish, not a flat slab
      // with a whole crowd painted on its slope. Separate treads and risers
      // give the silhouette and sunlight depth even from a low chase camera.
      const materials=goldenStandMaterials(T,art),{deck,face,nosing}=materials;
      const seats=10,step=22/seats,rise=13.1/seats;
      for(let j=0;j<seats;j++){
        const x=6+j*step,y=2.7+j*rise;
        strip(j===0?'Grandstand':'Bleacher tread',a,b,s=>[row(s,x,y),row(s,x+step,y)],(b-a)/4,deck);
        strip('Bleacher riser',a,b,s=>[row(s,x+step,y),row(s,x+step,y+rise)],(b-a)/4,face);
        strip('Step nosing',a,b,s=>[row(s,x+.08,y+.018),row(s,x+.16,y+.018)],(b-a)/4,nosing);
      }
      finishStand({T,t,art,a,b,row,step,rise,materials,ground});
      // Pale stair rails at the aisles and guard rails along the rear deck.
      for(let s=a+12;s<b;s+=28){
        for(const o of [-.65,.65]){
          beam(row(s+o,6,3.75),row(s+o,28,16.85),.085,white);
          for(let j=0;j<=seats;j+=2)beam(row(s+o,6+j*step,2.7+j*rise),row(s+o,6+j*step,3.75+j*rise),.12,steel);
        }
      }
      for(let s=a;s<b;s+=9){
        const q=Math.min(b,s+9);
        beam(row(s,28,16.85),row(q,28,16.85),.12,white);
        beam(row(s,28,15.8),row(s,28,16.85),.13,steel);
      }
    }else if(night){
      buildSilverStand({T,t,art,a,b,row,strip,beam,steel,white,hot});
    }else if(bay){
      buildBlackwaterStand({T,t,art,a,b,row,strip,beam,steel,white,hot});
    }else{
      strip('Grandstand',a,b,s=>[row(s,6,2.7),row(s,28,15.8)],n,new Basic({map:crowd,color:night?0xcbb4e5:0xffffff}));
    }
    strip('Pit wall',a,b,s=>[row(s,6,-18),row(s,6,2.8)],1,new Lit({color:steel}));
    strip('Team fascia',a,b,s=>[row(s,5.94,1.1),row(s,5.94,3.1)],-n*2,new Basic({map:art.finish()}));
    strip('Shade roof',a,b,s=>[row(s,19,20),row(s,29,20)],1,new Lit({color:ink}));
    strip('Roof trim',a,b,s=>[row(s,19,19.35),row(s,19,20.2)],1,new Basic({color:hot}));
    const fence=art.texture('mesh',256,128,({rect,g,h})=>{
      g.strokeStyle='#172235b0';g.lineWidth=1.25;
      for(let j=-128;j<256;j+=14)for(const q of [0,h]){
        g.beginPath();g.moveTo(j,q);g.lineTo(j+h,h-q);g.stroke();
      }
      rect(0,0,256,3,'#243145');rect(0,113,256,2,'#273149');rect(0,0,5,h,'#263044');
    });
    strip('Catch fence',a,b,s=>[row(s,.45,1),row(s,.45,4.9)],Math.round((b-a)/6),new Basic({map:fence,transparent:true,depthWrite:false,forceSinglePass:true}));
    // Exposed ends and cross-bracing below the bleachers are particularly
    // visible from the elevated turns at Blackwater.
    for(const s of [a,b]){
      beam(row(s,6,2.5),row(s,28,15.6),.56,ink);
      for(let j=0;j<5;j++){
        const x=6+j*4.4,y=2.6+j*2.62;
        beam(row(s,x,night?-15:-31),row(s,x,y),.58,steel);
        beam(row(s,x,y),row(s,x+4.4,-2),.34,ink);
        beam(row(s,x,-2),row(s,x+4.4,y+2.62),.32,hot);
      }
    }
    for(let s=a;s<=b;s+=11){
      beam(row(s,28,night?-15:-31),row(s,28,16),.6,steel);
      beam(row(s,28,-1),row(s,6,2.3),.42,ink);
      beam(row(s,27,14),row(s,27,20),.4,ink);beam(row(s,27,15),row(s,19,19.8),.26,steel);
      beam(row(s,6,3),row(s,28,16),.16,white);
    }
    for(let s=a+16;s<b;s+=51)lights(s,29,26);
    flags(a+6,b,25,21);
  }
  for(const range of specs.stands)stand(...range);
  if(iron){
    flags(28,392,28,24);flags(663,995,28,24);
    for(const [a,b] of [[-108,407],[638,926]])
      strip('Foundry sponsors',a,b,s=>[shoulder(s,1,4.97,.8),shoulder(s,1,4.97,2.5)],-Math.round((b-a)/30),new Basic({map:art.finish('REDLINE   STEEL')}));
  }
  const api={T,t,id,art,box,lit,beam,mesh,panel,frame,shoulder,surface,addY,strip,V,ink,hot,gold,white,steel,edge};
  landmarks(api);
  for(const {kind,items} of objects.values()){
    const geom=kind==='drum'?new Cylinder(.5,.5,1,12):kind==='round'?new Sphere(.5,8,5):new Box(1,1,1);
    const material=kind==='glow'?new Basic():new Lit();
    const batch=new Instances(geom,material,items.length);
    batch.name='Trackside '+kind;
    items.forEach(([matrix,col],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,col)});
    batch.receiveShadow=batch.castShadow=kind!=='glow';t.group.add(batch);
  }
}
