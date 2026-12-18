// Original circuit-scoped material sources. No shared renderer or race edits.
// The browser receives compact authored WebP color/baked-relief maps. Canvas
// fallback is test-friendly and only used until each real raster decodes.
export function ironCoreMaterials(T,art){
  const assets={
    brick:['brick.webp','#c7b5a1'],steel:['rolled-steel.webp','#e7e8e8'],
    slab:['service-concrete.webp','#b9b4a9'],slag:['compacted-slag.webp','#81715c'],
    fabric:['canopy-fabric.webp','#eeeeee'],door:['ribbed-door.webp','#757a82'],
    sky:['iron-sunset.webp','#8ca9d0']
  };
  const maps={};
  for(const [key,[name,base]] of Object.entries(assets)){
    const map=art.texture('core-'+key,8,8,({rect,w,h})=>rect(0,0,w,h,base));
    map.name='Ironworks authored: '+key;
    map.userData={authored:false,asset:'assets/iron-core/'+name};
    map.anisotropy=8;map.wrapS=map.wrapT=key==='sky'?1001:T.repeat;
    if(typeof Image!=='undefined'){
      const image=new Image();
      image.onload=()=>{
        // Canvas may already have been allocated as an immutable GPU texture
        // during scene compilation. Release that allocation before resizing.
        map.dispose?.();map.source=new map.source.constructor(image);map.needsUpdate=true;
        map.userData.authored=true;map.dispatchEvent({type:'iron-art-ready'});
      };
      image.onerror=()=>console.error('Ironworks material failed to load: '+name);
      image.src=new URL('./assets/iron-core/'+name,import.meta.url).href;
    }
    maps[key]=map;
  }
  return maps;
}

// Re-UV each physical box face at real meter scale before joining it into
// one draw call. Eliminates gigantic stretched bricks on large factories.
export function ironWorldMappedBoxes(T,list,map,metres,name){
  const {Vec,Box,Geometry,Attribute,Mesh,Lit}=T;
  const source=new Box(1,1,1),p=source.attributes.position,n=source.attributes.normal;
  const positions=[],uv=[],color=[],indices=[],normals=[];
  for(const [matrix,c] of list){
    const k=positions.length/3;
    for(let i=0;i<p.count;i++){
      const wp=new Vec().fromBufferAttribute(p,i).applyMatrix4(matrix);
      positions.push(wp.x,wp.y,wp.z);
      // factory and paving boxes are axis-aligned; face normals are explicit.
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));
      uv.push((nx>.5?wp.z:wp.x)/metres,(ny>.5?wp.z:wp.y)/metres);
      color.push(c.r,c.g,c.b);
    }
    for(let i=0;i<source.index.count;i++)indices.push(k+source.index.getX(i));
  }
  const g=new Geometry();g.setAttribute('position',new Attribute(positions,3));
  g.setAttribute('uv',new Attribute(uv,2));g.setAttribute('color',new Attribute(color,3));g.setIndex(indices);g.computeVertexNormals();
  const m=new Mesh(g,new Lit({map,vertexColors:true}));m.name=name;m.castShadow=m.receiveShadow=true;
  return m;
}

// Two high-sun shade planes and vertical end panels make the garage's fabric
// roof recognizably pitched and taut. Keep steel fascia separate, delineate
// seams with genuine dark ribs and hold the pit view clear.
export function ironPitCanopies(T,group,front,rows,map){
  const {Geometry,Attribute,Lit,Mesh,Color}=T;
  const pos=[],uv=[],colors=[],idx=[];
  function face(vertices,paint,tex){
    const start=pos.length/3,c=new Color(paint);
    for(let i=0;i<vertices.length;i++){pos.push(...vertices[i]);uv.push(...tex[i]);colors.push(c.r,c.g,c.b);}
    if(vertices.length===4)idx.push(start,start+1,start+2,start,start+2,start+3);
    else idx.push(start,start+1,start+2);
  }
  for(const {z,paint} of rows){
    const x0=front-30,x1=front-22.45,xc=(x0+x1)/2,y=3.52,peak=4.89,za=z-4.26,zb=z+4.26;
    face([[x0,y,za],[xc,peak,za],[xc,peak,zb],[x0,y,zb]],paint,[[0,0],[.5,0],[.5,1],[0,1]]);
    face([[xc,peak,za],[x1,y,za],[x1,y,zb],[xc,peak,zb]],paint,[[.5,0],[1,0],[1,1],[.5,1]]);
    face([[x0,y,za],[x1,y,za],[xc,peak,za]],paint,[[0,0],[1,0],[.5,1]]);
    face([[x1,y,zb],[x0,y,zb],[xc,peak,zb]],paint,[[1,0],[0,0],[.5,1]]);
  }
  const g=new Geometry();g.setAttribute('position',new Attribute(pos,3));g.setAttribute('uv',new Attribute(uv,2));
  g.setAttribute('color',new Attribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new Mesh(g,new Lit({map,vertexColors:true,side:T.double}));m.name='Colored pit awnings: pitched woven canopy fabric';m.castShadow=m.receiveShadow=true;group.add(m);
}

// Prewarm Ironworks decoded artwork at selection, not upon first appearance
// after the green flag. Never initializes maps for another active track.
export function preloadIronTrackGpu(game,track){
  const r=game.renderer;
  if(!r?.initTexture||!r?.compile||!game.camera||!game.scene)return;
  const maps=new Set(),materials=new Set(),objects=[];
  track.group.traverse(o=>{
    if(!o.isMesh)return;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(m?.map)maps.add(m.map);
      if(m?.emissiveMap)maps.add(m.emissiveMap);
      if(m&&!materials.has(m)){materials.add(m);objects.push(o);}
    }
  });
  for(const map of maps){
    const upload=()=>{if(game.track===track)try{r.initTexture(map)}catch(e){console.warn('Ironworks texture preload',map.name,e)}};
    if(map.userData?.asset&&!map.userData.authored){
      // Modules dispatch this event for actual asynchronously decoded artwork.
      const listener=()=>{map.removeEventListener('iron-art-ready',listener);map.removeEventListener('ironwork-art-ready',listener);upload()};
      map.addEventListener('iron-art-ready',listener);map.addEventListener('ironwork-art-ready',listener);
    }else upload();
  }
  // Compiling all materials against this active scene at track selection
  // avoids late shader compilation for the distant mill and spectators.
  try{r.compile(track.group,game.camera,game.scene)}catch(e){console.warn('Ironworks scene prewarm',e)}
}
