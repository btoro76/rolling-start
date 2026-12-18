// Exercise the real Three.js meshes, player and interpolation without a WebGL context.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const {trackSelector}=require('../ironworks.js');
let s=read('arcade.html').split('<script type="module">')[1].split('</script>')[0];
const patch=read('realism.js'),edits=eval(patch.slice(patch.indexOf('const edits = ')+14,patch.indexOf('\n\nasync function load')).trim().replace(/;$/,''));
for(const [before,after] of edits){
  const i=s.indexOf(before);assert(i>=0&&s.indexOf(before,i+before.length)<0,before);s=s.replace(before,()=>after);
}
new vm.Script(s);
const three=s.slice(0,s.indexOf('function NB(r){'));
const trackClass=s.slice(s.indexOf('class Rl{'),s.indexOf('const gM=["CHASE CAM"'));
const physics=s.slice(s.indexOf('const Wr=2.23694'),s.indexOf('const bB="rollingstart.speedUnit"'));
const types=s.split('globalThis.RollingIronworks(realismGame,')[1].split(')')[0];
const noop=()=>{},ctx2d=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
const ctx={console,window:{},self:{},performance,localStorage:{getItem:()=>null},document:{createElement:()=>({getContext:()=>ctx2d,relList:{supports:()=>true}})},Fl:()=>null};
global.document=ctx.document;
vm.createContext(ctx);
vm.runInContext(three+';'+physics+';'+trackClass+';globalThis.test={Rl,Zc,T:'+types+',setLevel(x){realism=x},realCurveDemand}',ctx);
const {Rl,Zc,T,setLevel}=ctx.test;
const park=Object.create(Rl.prototype);park.group=new T.Group();
const scene=new T.Group(),sun={color:new T.Color(0xfffdda)},game={scene,track:park,daylight:{sun}};
scene.add(park.group);
const {tour}=require('../tour.js'),select=trackSelector(game,T);
// Compare flying laps with the same line and steering controller. A brief brake
// tap starts the drift, with a 4-3-4 shift for manual. Never force a slip state.
function hotLap(t,level,transmission,drift,throttle=1){
  setLevel(level);
  const p=new Zc(),dt=1/120,black=t.id==='black',line=black?0:-6;
  p.resetForRollingStart(t,transmission);
  p.s=p.totalDistance=0;p.lateral=line;p.speed=64;p.gear=4;
  let time=0,last=0,lap=0,hits=0,slide=0,wide=0;
  const turns=[[],[]],straight=[],firstPair=[[],[]];
  while(lap<2&&time<105){
    const s=p.s,r=t.sampleAt(s+13);
    const demand=r.curvature*.30*p.speed**2+Math.sin(r.bank)*9.81;
    const steer=demand/(15.2*1.1)-(p.lateral-line)*.17-p.lateralVel*.19;
    const tap=drift&&((s>=260&&s<267)||(s>=1210&&s<1217));
    const inCorner=(s>280&&s<610)||(s>1220&&s<1540);
    const event=p.update(dt,{steerAxis:Math.min(1,Math.max(-1,steer)),gasAmount:inCorner?throttle:1,
      brakeAmount:tap?.55:0,selectedGear:tap?3:4},t,false,0);
    time+=dt;
    if(lap){
      const mph=p.speed*2.23694;
      if(event.wallHitIntensity)hits++;
      if(black){
        if(s>=1870&&s<=1990)straight.push(mph);
        if(Math.abs(t.sampleAt(s).curvature)>=.00235)turns[s<t.checkpointS?0:1].push(mph);
      }else if(s>=310&&s<665){
        firstPair[s<480?0:1].push(mph);
      }else if(s>=1210&&s<1570){
        if(p.isDrifting)slide+=dt;
        wide=Math.max(wide,p.lateral-line);
        turns[s<1390?0:1].push(mph);
      }
    }
    if(event.lapCompleted){
      const crossing=time-p.s/p.speed;
      if(++lap===2)time=crossing-last;
      else last=crossing;
    }
  }
  assert.equal(lap,2);assert.equal(hits,0);
  assert(turns.every(samples=>samples.length>70));
  return {time,slide,wide,turns,straight,firstPair};
}
function checkPace(t){
  for(const level of [0,.65,.85,1])for(const gear of ['AT','MT']){
    const flat=hotLap(t,level,gear,false);
    if(t.id==='silver'){
      const drift=hotLap(t,level,gear,true,level>=.85?.8:1);
      if(level>=.85){
        const pinned=hotLap(t,level,gear,true);
        const minimums=[...pinned.firstPair,...pinned.turns].map(values=>Math.min(...values));
        assert(pinned.slide>2,'Full-power comparison must actually be drifting');
        assert(minimums.every((v,i)=>v<[196,193,191,180][i]),'Full throttle must cost speed in all four bends');
        assert(pinned.wide>drift.wide+3,'Pinned drift must carry the car further outside');
        assert(pinned.time>drift.time+.15,'Feathering should beat a pinned slide');
        console.log('Silver State',level,gear,'pinned drift mph',minimums.map(v=>v.toFixed(1)),
          'outward deviation, pinned / feathered (m)',pinned.wide.toFixed(2),drift.wide.toFixed(2));
      }
      assert.equal(flat.slide,0);assert(drift.slide>2);
      assert(flat.time-drift.time>.2,'A controlled slide should beat a flat run');
      for(let i=0;i<2;i++)assert(Math.min(...drift.turns[i])>Math.min(...flat.turns[i])+5);
      assert(flat.wide>drift.wide,'Full throttle without rotation should push wider');
      console.log('Silver State',level,gear,'flat / drift seconds',flat.time.toFixed(3),drift.time.toFixed(3),
        'T4 minimum mph',Math.min(...flat.turns[1]).toFixed(1),Math.min(...drift.turns[1]).toFixed(1));
    }else{
      assert(flat.straight.length>80&&flat.straight.every(m=>Math.abs(m-205)<.15));
      for(const turn of flat.turns)assert(turn.every(m=>m>=190&&m<=200),'Blackwater banked speeds');
      console.log('Blackwater',level,gear,'end of straight',Math.max(...flat.straight).toFixed(1),
        'turns',Math.min(...flat.turns.flat()).toFixed(1),Math.max(...flat.turns.flat()).toFixed(1));
    }
  }
}

function checkClearance(t){
  // Compare oriented bounds to a moving, banked corridor every metre.
  const road=Array.from({length:Math.ceil(t.totalLength)},(_,i)=>t.sampleAt(i));
  const delta=new T.Vec();
  // Golden State's redesigned countryside must not restore the mission or
  // intrude on the moving road corridor. All other scenery uses the same check.
  for(const m of t.group.children.filter(m=>m.isInstancedMesh)){
    m.geometry.computeBoundingBox();
    const bb=m.geometry.boundingBox;
    const half=bb.getSize(new T.Vec()).multiplyScalar(.5),origin=bb.getCenter(new T.Vec());

    for(let i=0;i<m.count;i++){
      const matrix=m.matrix.clone();m.getMatrixAt(i,matrix);
      const center=origin.clone().applyMatrix4(matrix);
      const axes=[half.x,half.y,half.z].map((extent,j)=>new T.Vec().setFromMatrixColumn(matrix,j).multiplyScalar(extent));
      const radius=axes.reduce((v,a)=>v+a.length(),0)+t.wallOffset+6;
      const extent=v=>Math.abs(axes[0].dot(v))+Math.abs(axes[1].dot(v))+Math.abs(axes[2].dot(v));
      for(const r of road){
        delta.subVectors(center,r.pos);
        if(delta.lengthSq()>radius*radius)continue;
        if(Math.abs(delta.dot(r.tangent))>extent(r.tangent)+.7)continue;
        const clearance=Math.abs(delta.dot(r.right))-extent(r.right)-t.wallOffset;
        if(clearance>0)continue;
        const h=delta.dot(r.up),height=extent(r.up);
        if(h+height<0||h-height>5)continue;
        assert.fail(m.name+' intrudes on pavement at '+r.s.toFixed(1)+' m');
      }
    }
  }
  if(t.id!=='golden')return;
  t.group.traverse(m=>assert(!/mission|lighthouse|viaduct|bridge/i.test(m.name||''),'Removed landmark must not be rebuilt: '+m.name));
  console.log('Golden State trackside object clearance passed; unwanted landmarks absent');
  // Test actual transformed triangles of both existing coastal artwork and
  // all new vineyard, soil, edge-plant and winery non-instanced meshes, as
  // well as the unchanged oriented bounds above for all instanced props.
  const coastArt=/^(Weathered offshore sea stack|Eroded coastal rock ledges|Coastal hill sandstone outcrop|Golden coastal chaparral drifts|Golden foothill plants cell -?\d+,-?\d+|Curved sailing yacht hull|Yacht teak deck|Sailing yacht deck cabin|Yacht mast and standing rigging|Bowed mainsail and jib|Bow ripple and foamy waterline|Tapered sailing wake|Breaking foam wake crests)$/;
  const vineArt=/^Golden vineyard (canopy|edge plant|soil bed) cell -?\d+,-?\d+$/;
  const va=new T.Vec(),vb=new T.Vec(),vc=new T.Vec();let triangles=0,objects=0;const checked={coastal:0,vineyard:0,winery:0,slot:0};
  t.group.updateMatrixWorld(true);
  for(const m of t.group.children.filter(m=>coastArt.test(m.name)||vineArt.test(m.name)||m.userData?.wineryGeometry||m.userData?.slotId)){
    const geo=m.geometry,p=geo.attributes.position,ind=geo.index?.array;objects++;
    checked[coastArt.test(m.name)?'coastal':vineArt.test(m.name)?'vineyard':m.userData.wineryGeometry?'winery':'slot']++;
    geo.computeBoundingBox();const bb=geo.boundingBox.clone().applyMatrix4(m.matrixWorld);
    const nearest=road.filter(r=>r.pos.x>bb.min.x-22&&r.pos.x<bb.max.x+22&&r.pos.z>bb.min.z-22&&r.pos.z<bb.max.z+22);
    function vertex(v,k){v.set(p.getX(k),p.getY(k),p.getZ(k)).applyMatrix4(m.matrixWorld);}
    for(let k=0;k<(ind?.length??p.count);k+=3){
      vertex(va,ind?ind[k]:k);vertex(vb,ind?ind[k+1]:k+1);vertex(vc,ind?ind[k+2]:k+2);triangles++;
      const minX=Math.min(va.x,vb.x,vc.x)-21,maxX=Math.max(va.x,vb.x,vc.x)+21,minZ=Math.min(va.z,vb.z,vc.z)-21,maxZ=Math.max(va.z,vb.z,vc.z)+21;
      for(const r of nearest){
        if(r.pos.x<minX||r.pos.x>maxX||r.pos.z<minZ||r.pos.z>maxZ)continue;
        const value=(v,axis)=>(v.x-r.pos.x)*axis.x+(v.y-r.pos.y)*axis.y+(v.z-r.pos.z)*axis.z;
        const overlaps=(axis,min,max)=>{
          const a=value(va,axis),b=value(vb,axis),c=value(vc,axis);
          return Math.min(a,b,c)<=max&&Math.max(a,b,c)>=min;
        };
        assert(!(overlaps(r.tangent,-.8,.8)&&overlaps(r.right,-t.wallOffset,t.wallOffset)&&overlaps(r.up,0,5)),m.name+' non-instanced triangle bounds intrude at '+r.s.toFixed(1)+' m');
      }
    }
  }
  assert(objects>0&&triangles>0&&checked.coastal>0&&checked.vineyard>0&&checked.winery===2&&checked.slot===6,'A required scenery mesh family was not checked');
  console.log('Golden coastal and vineyard non-instanced artwork corridor bounds passed',objects,'meshes',triangles,'triangles',checked);
}
function checkGoldenLandscape(t){
  const sign=t.group.getObjectByName('Circuit marquee'),straight=t.sampleAt(-44);
  const edge=sign.position.clone().sub(straight.pos).dot(straight.right)+sign.geometry.parameters.width/2;
  assert(edge < -t.wallOffset,'Keep the entire marquee across the road from the grandstand');
  const names=['Sculpted coastal headlands and golden hills','Pacific Ocean','Breaking surf 1','Breaking surf 5',
    'oakWood0','oakLeaf0','goldenRock','goldenGrass','goldenPoppy','vine','grape'];
  for(const name of names)assert(t.group.getObjectByName(name),'Golden State missing '+name);
  const ground=t.group.getObjectByName(names[0]).geometry,position=ground.attributes.position;
  const nx=ground.parameters.widthSegments+1,nz=ground.parameters.heightSegments+1;
  const x0=position.getX(0),z0=position.getZ(0),dx=position.getX(1)-x0,dz=position.getZ(nx)-z0;
  function terrainY(x,z){
    const u=(x-x0)/dx,v=(z-z0)/dz,i=Math.floor(u),j=Math.floor(v);
    assert(i>=0&&i<nx-1&&j>=0&&j<nz-1,'Pavement extends beyond the ground grid');
    const a=position.getY(i+j*nx),b=position.getY(i+(j+1)*nx),c=position.getY(i+1+(j+1)*nx),d=position.getY(i+1+j*nx);
    const f=u-i,g=v-j;
    return f+g<=1?a+(d-a)*f+(b-a)*g:c+(b-c)*(1-f)+(d-c)*(1-g);
  }
  let minClearance=Infinity;
  for(let s=0;s<t.totalLength;s+=2){
    const r=t.sampleAt(s);
    for(const x of [-t.roadHalfWidth,0,t.roadHalfWidth]){
      const p=r.pos.clone().addScaledVector(r.right,x);
      const clearance=p.y-terrainY(p.x,p.z);
      minClearance=Math.min(minClearance,clearance);
      assert(clearance>0,'Golden terrain intrudes on pavement at '+s+' m, offset '+x+' m');
    }
  }
  console.log('Golden State sculpted terrain clearance',minClearance.toFixed(2),'m');
}
for(const [id,course] of Object.entries(tour)){
  select(id);
  const t=game.track;
  assert.equal(t.id,id);
  assert.equal(scene.children.length,1);
  assert(Math.abs(t.totalLength-1609.344*course.miles)<.001);
  assert(t.sampleAt(-.1).pos.distanceTo(t.sampleAt(.1).pos)<.21);
  assert(t.group.children.filter(m=>m.name).length>=4);
  for(const name of ['Starting grid','Turn chevrons','Circuit marquee','Grandstand','Catch fence']){
    assert(t.group.getObjectByName(name),id+' missing '+name);
  }
  const ads=t.group.children.filter(m=>m.material.map?.name.startsWith(id+'-advert-'));
  if(id==='golden'){
    // Owner-pack faces replace retired ads; retain all six physical vineyard slots.
    assert.equal(ads.length,0,'No old procedural sponsor faces');
    const allPanels=t.group.children.filter(m=>m.userData?.goldenCommercial===true);
    const legacy=allPanels.filter(m=>m.userData.legacyMount),authored=allPanels.filter(m=>!m.userData.slotId&&!m.userData.legacyMount),slots=allPanels.filter(m=>m.userData.slotId);
    const approvedSites={'FRESHWAY MARKET':595,'SEABREEZE SURF SHOP':693,'BLUEBIRD TWO-WAY':975,'BUBBLE RIOT':765,'ROCKET BURGER':1054,"ROOSTER'S CHICKEN":2324};
    const slotSites=[['COUNTRY BELL BISCUITS',1258],['GRAPE EXPECTATIONS',1461],['GASKET FARMS',1683],['BRAKE FOR PIE',1805],['UDDER CHAOS',2010],['SLICK CITRUS',2178]];
    assert.equal(authored.length,6);assert.equal(slots.length,6);assert.equal(legacy.length,1);
    assert.equal(legacy[0].name,'PIT STOP PEACHES');assert.equal(legacy[0].userData.station,2480);
    assert.equal(new Set(allPanels.map(m=>m.name)).size,13);
    assert.equal(new Set(allPanels.map(m=>m.material.map)).size,13);
    assert.equal(new Set(allPanels.map(m=>m.userData.station)).size,13);
    assert.equal(t.commercialSigns.length,12); // Twelve engineered mounts plus retained legacy Peaches.
    for(const m of allPanels){
      const asset=m.userData.asset;
      assert(asset&&m.material.map.name==='Golden sponsor: '+asset);
      assert.equal(m.material.map.userData.asset,'assets/sponsors/'+asset);
      const buf=fs.readFileSync(path.join(__dirname,'..','assets','sponsors',asset));
      assert(buf.length>25000&&buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP');
      if(m.userData.legacyMount)continue;
      const sign=t.commercialSigns.find(v=>v.asset===asset);
      assert(sign&&sign.clearance>=1.5&&sign.shoreDistance>=4&&sign.structureInstances>=10);
      assert.equal(sign.s,m.userData.station);assert(sign.s>400);
      const structure=t.group.getObjectByName('Golden sponsor structure: '+m.name);
      assert(structure?.isInstancedMesh&&structure.count===sign.structureInstances);
      if(!m.userData.slotId)assert.equal(sign.s,approvedSites[m.name]);
    }
    for(let i=0;i<6;i++){
      const [label,station]=slotSites[i],id='V'+String(i+1).padStart(2,'0'),m=slots.find(m=>m.userData.slotId===id);
      assert(m&&m.name===label&&m.userData.station===station&&!m.userData.placeholder);
      // DOM-less CPU geometry test cannot decode art; actual upload is a separate gate.
      assert(!m.material.map.userData.placeholder&&!m.material.map.userData.authored);
      assert.equal(m.material.map.userData.slotId,id);
    }
    const stats=t.vineyardSectionStats,canopies=t.group.children.filter(m=>m.name.startsWith('Golden vineyard canopy cell ')),
      edges=t.group.children.filter(m=>m.name.startsWith('Golden vineyard edge plant cell ')),
      soil=t.group.children.filter(m=>m.name.startsWith('Golden vineyard soil bed cell '));
    assert(stats&&stats.segments>0&&stats.near>0&&stats.mid>0&&stats.roadside>0&&stats.newTerraceSegments>0&&!stats.prototype);
    assert.equal(stats.segments,stats.roadside+stats.infield);assert.equal(stats.segments,stats.rootedPosts);
    assert.equal(stats.near+stats.mid,stats.segments);assert.equal(stats.reservedSegments,0,'Slot/winery must preserve original row coverage');
    assert.equal(canopies.reduce((n,m)=>n+m.userData.vineyardCanopyCount,0),stats.segments);
    assert.equal(canopies.reduce((n,m)=>n+m.geometry.attributes.position.count,0),stats.canopyCards*4);
    assert.equal(canopies.reduce((n,m)=>n+m.geometry.index.count,0),stats.canopyCards*6);
    for(const m of canopies){
      assert(!m.isInstancedMesh&&m.material.side===T.double&&m.material.vertexColors&&m.material.alphaTest===.40);
      assert.equal(m.material.map.name,'Golden Vineyard: original grape botanical atlas');
    }
    assert(t.vineyardEdgePlantCount>0&&t.vineyardHillOakCount>0&&edges.length>0);
    assert.equal(edges.reduce((n,m)=>n+m.userData.vineyardEdgePlantCount,0),t.vineyardEdgePlantCount);
    assert.equal(soil.length,stats.cells);for(const m of soil)assert(m.material.map&&m.material.vertexColors&&m.geometry.index.count>0);
    const winery=t.wineryCompound,wineryMeshes=t.group.children.filter(m=>m.userData.wineryGeometry);
    assert(winery&&winery.corridor>=3&&winery.shore>=5&&winery.drawBatches===2&&wineryMeshes.length===2);
    assert(winery.triangles>0&&winery.hero.helixTriangles>0);
    assert.equal(wineryMeshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),winery.triangles);
    for(const m of wineryMeshes)assert(m.material.map&&m.geometry.attributes.normal.count===m.geometry.attributes.position.count);
    assert(t.foothillArtTally.cards>0&&t.foothillArtTally.oaks>0&&t.foothillArtTally.rocks>0);
    const plants=t.group.children.filter(m=>m.name.startsWith('Golden foothill plants cell '));
    assert(plants.length>0&&plants.reduce((n,m)=>n+m.userData.foothillPlantCount,0)===t.foothillArtTally.cards);
    for(const m of plants){
      const g=m.geometry,n=m.userData.foothillPlantCount;
      assert(!m.isInstancedMesh&&!m.castShadow&&m.receiveShadow&&m.material.vertexColors&&m.material.side===T.double&&m.material.alphaTest===.38);
      assert.equal(m.material.map.name,'Golden Coast: foothill-botanical-atlas.png');
      for(const a of ['position','normal','uv','color'])assert.equal(g.attributes[a].count,n*8);
      assert.equal(g.index.count,n*12);
    }
  }else if(id==='silver'){
    // The thirteen finished owner-pack sponsor faces supersede the four
    // legacy procedural advertisements; verify real mesh paths, unique
    // placement, source bytes and boarded physical geometry, not labels.
    assert.equal(ads.length,0,'No retired procedural Silver sponsors');
    const expected=new Map([
      ['afterglow-skywheel.webp','d0d3917f64969e9867e4f4135905b5c13c6e3ef5ebf0f7b1740bd3211b2378ec'],
      ['boltway-tools.webp','f7d6f97da6da9bc683955eecc4556d3eb7ade0cac2abd452547e8200ff232486'],
      ['bubble-riot.webp','6c893836eb1a980492560c2b78080771dbb602f762b0e87768d497fdde8a0211'],
      ['copper-comet-motor-lodge.webp','1e0e56b94adaef447595b4e4729a59b539297a62fc91bfffd7456944e05bc51e'],
      ['firecracker-fireworks.webp','5ebd6ec91a6f8c249ef792393809543cc249d1bdc78b22901b7e5011b855ff44'],
      ['midnight-video.webp','febf9b0efd10511675bda9e83a5ee339ecba859ed2e36cafd8ff7d06376daeeb'],
      ['red-jack-motor-oil.webp','45e99acf65b93b78cf814e76d9090089192476be2073416edb2eec5328c13d2b'],
      ['red-mesa-rock-shop.webp','adc6136a90604e356e10eb0d47a9233855289b5c87dab133bf5ab50db0c1368c'],
      ['slick-citrus.webp','f0b5c4da279b92a373595f728304bc3a6ffed10f887b833d8c4ce74b5781e41b'],
      ['starcade.webp','3e7812a2f4ca182b13721ff133019ce6a95210ca9ebca90df9fd7c9b0799e3ea'],
      ['summit-ridge-tires.webp','28802b5349238f7650ba6fbaa4264855e884776b0ef24fa4a6a8d55746448bd9'],
      ['valley-vcr-repair.webp','4150410f37d43457016ffc860ac5f7c74fe93ac2be7fd13f2c309c99d0d6c3c1'],
      ['windmill-mini-golf.webp','ea4b261a9ffcbb65fb5d299a7c9f2d7b76818e1215832923c1db7395e8dbece9'],
    ]);
    const faces=t.group.children.filter(m=>m.userData?.silverCommercial===true);
    assert.equal(faces.length,13);assert.equal(t.silverCommercialInventory.length,13);
    assert.equal(new Set(faces.map(m=>m.material.map)).size,13);
    assert.equal(new Set(faces.map(m=>m.userData.asset)).size,13);
    assert.equal(new Set(faces.map(m=>m.userData.station)).size,13);
    // Fixed owner-plan assignments; Starcade relocated to the left at
    // the same 934m station after the wheel sightline review.
    const plan=[
      [176,-1,'firecracker-fireworks.webp'],[228,-1,'summit-ridge-tires.webp'],[356,1,'red-mesa-rock-shop.webp'],
      [462,-1,'boltway-tools.webp'],[586,-1,'red-jack-motor-oil.webp'],[728,1,'bubble-riot.webp'],
      [819,-1,'windmill-mini-golf.webp'],[934,-1,'starcade.webp'],[1059,-1,'afterglow-skywheel.webp'],
      [1131,1,'copper-comet-motor-lodge.webp'],[1299,-1,'valley-vcr-repair.webp'],[1430,-1,'slick-citrus.webp'],[1645,-1,'midnight-video.webp']
    ];
    const crypto=require('node:crypto');
    for(let i=1;i<=13;i++){
      const id='SS-'+String(i).padStart(2,'0'),m=faces.find(q=>q.userData.commercialSlot===id);
      assert(m?.isMesh&&m.name==='Silver billboard face '+id&&m.geometry.attributes.uv.count>=4);
      const asset=m.userData.asset,basename=asset.split('/').at(-1);
      assert.equal(asset,'assets/sponsors/'+basename);assert(expected.has(basename));
      assert.equal(m.material.map.userData.asset,asset);
      const bytes=fs.readFileSync(path.join(__dirname,'..',asset));
      assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
      assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),expected.get(basename));
      const inv=t.silverCommercialInventory.find(q=>q.id===id);
      assert(inv&&Number.isFinite(inv.clearance)&&inv.clearance>=2&&inv.station===m.userData.station);
      assert.deepEqual([inv.station,inv.side,basename],plan[i-1]);assert.equal(m.userData.side,inv.side);
      assert(Number.isFinite(inv.faceWidth)&&inv.faceWidth>0&&Math.abs(inv.faceWidth/inv.faceHeight-8/3)<1e-9);
      assert(inv.station>=0&&inv.station<t.totalLength&&Math.abs(inv.side)===1);
      const backing=t.group.getObjectByName('Silver billboard backing '+id);
      assert(backing?.isMesh&&backing.geometry.attributes.position.count>4);
    }
    const stations=faces.map(m=>m.userData.station).sort((a,b)=>a-b),gaps=stations.map((s,i)=>i? s-stations[i-1]:s+t.totalLength-stations.at(-1));
    assert(new Set(gaps.map(x=>Math.round(x))).size>=3,'Sponsor stations must be irregular');
  }else if(id==='black'){
    // Blackwater's thirteen original owner-pack faces replace the five
    // legacy procedural ads. Verify actual geometry, placement and exact
    // source paths/bytes; DOM-free tests do not claim GPU readability.
    assert.equal(ads.length,0,'No retired procedural Blackwater sponsors');
    const expected=new Map([
      ['scoreline-racing-weekly.webp','434b0b5c409fb36dd0d83ead2390a59b8315226aff33755d6070bdf4c4cb3185'],
      ['gator-glide-airboat-tours.webp','8f3e72d4076233b65ea5f1f2c93e3567a553b99123ce7a7186983d1bfe0662aa'],
      ['red-jack-motor-oil.webp','45e99acf65b93b78cf814e76d9090089192476be2073416edb2eec5328c13d2b'],
      ['cypress-bend-bait-tackle.webp','355379eced31a775bac397d36197a1ddb67a6a244c73b61a7b99e6126e0d1098'],
      ['country-bell-biscuits.webp','af6ef0bc76157e8833d46e8c543d159b1ec0cb83135c7f85476b368556a713fe'],
      ['towline-supply.webp','0e2a897b81cf6cac619e4058a3191fbe3d33a10f2775e01b3d093e7557c14947'],
      ['american-forge.webp','e9f21f5066199a52b8e3f31076fa6f108128e8cfa50bc6eb2adad204b01774d5'],
      ['tower-landing-smokehouse.webp','c14d2851132f90df514839c5782ecf2aab46f812c66f4b54df47b7d9f1f330a9'],
      ['clearwave.webp','0658fba2496f7ca4bdc2648ff96ddacf38063973e9b97d30c3f41a098dfca27d'],
      ['yellow-dog-salvage.webp','16e384408c2472585291f3a892472e276db0eb606a154e31f9fbddc6631185d6'],
      ['udder-chaos.webp','5d84596b70e886c90925ca2c3a3d7cfb113fe142969cd22a511a5312b29f4f39'],
      ['roosters-chicken.webp','bd501501b64de1388d11a48b3062a9207c7d1549508003f7a2060f5b45758606'],
      ['firecracker-fireworks.webp','5ebd6ec91a6f8c249ef792393809543cc249d1bdc78b22901b7e5011b855ff44'],
    ]);
    const faces=t.group.children.filter(m=>m.userData?.blackwaterCommercial===true);
    assert.equal(faces.length,13);assert.equal(t.blackwaterCommercialInventory.length,13);
    assert.equal(new Set(faces.map(m=>m.material.map)).size,13);
    assert.equal(new Set(faces.map(m=>m.userData.asset)).size,13);
    assert.equal(new Set(faces.map(m=>m.userData.station)).size,13);
    const plan=[
      [145,-1,'scoreline-racing-weekly.webp'],
      [325,1,'gator-glide-airboat-tours.webp'],
      [548,-1,'red-jack-motor-oil.webp'],
      [792,-1,'cypress-bend-bait-tackle.webp'],
      [965,-1,'country-bell-biscuits.webp'],
      [1228,1,'towline-supply.webp'],
      [1579,1,'american-forge.webp'],
      [1760,-1,'tower-landing-smokehouse.webp'],
      [1934,1,'clearwave.webp'],
      [2192,-1,'yellow-dog-salvage.webp'],
      [2506,1,'udder-chaos.webp'],
      [2774,-1,'roosters-chicken.webp'],
      [3138,-1,'firecracker-fireworks.webp'],
    ];
    const crypto=require('node:crypto');
    for(let i=1;i<=13;i++){
      const id='BW-'+String(i).padStart(2,'0'),m=faces.find(q=>q.userData.commercialSlot===id);
      assert(m?.isMesh&&m.name==='Blackwater billboard face '+id&&m.geometry.attributes.uv.count>=4);
      const asset=m.userData.asset,basename=asset.split('/').at(-1);
      assert.equal(asset,'assets/sponsors/'+basename);assert(expected.has(basename));
      assert.equal(m.material.map.userData.asset,asset);
      const bytes=fs.readFileSync(path.join(__dirname,'..',asset));
      assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
      assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),expected.get(basename));
      const inv=t.blackwaterCommercialInventory.find(q=>q.id===id);
      assert(inv&&Number.isFinite(inv.clearance)&&inv.clearance>=2&&inv.station===m.userData.station);
      assert.deepEqual([inv.station,inv.side,basename],plan[i-1]);assert.equal(m.userData.side,inv.side);
      assert(Number.isFinite(inv.faceWidth)&&inv.faceWidth>0&&Math.abs(inv.faceWidth/inv.faceHeight-8/3)<1e-9);
      assert(inv.station>=0&&inv.station<t.totalLength&&Math.abs(inv.side)===1);
      const backing=t.group.getObjectByName('Blackwater billboard backing '+id);
      assert(backing?.isMesh&&backing.geometry.attributes.position.count>4);
    }
    const stations=faces.map(m=>m.userData.station).sort((a,b)=>a-b),gaps=stations.map((s,i)=>i? s-stations[i-1]:s+t.totalLength-stations.at(-1));
    assert(new Set(gaps.map(x=>Math.round(x))).size>=3,'Sponsor stations must be irregular');
  }
  const wheel=t.group.getObjectByName('Observation wheel');
  const before=wheel?.instanceMatrix.array.slice();
  t.updateScenery(1/60);
  if(id==='silver'){
    assert(wheel&&wheel.instanceMatrix.array.every(Number.isFinite));
    assert.notDeepEqual(wheel.instanceMatrix.array,before);
  }
  checkClearance(t);
  if(id==='golden')checkGoldenLandscape(t);
  const guide=require('../guide.js').racingLine(T,t);
  scene.add(guide.mesh);
  for(const s of [-5,0,120,t.totalLength-1]){
    guide.draw({s,speed:86},.85);
    const geo=guide.mesh.geometry;
    assert(geo.attributes.position.array.every(Number.isFinite));
    assert(geo.attributes.color.array.every(Number.isFinite));
    assert(geo.drawRange.count<=geo.attributes.position.count);
    assert(geo.drawRange.count>650);
  }
  guide.dispose();assert.equal(scene.children.length,1);
  for(const m of t.group.children){
    m.computeBoundingSphere?.();m.geometry.computeBoundingSphere();
    assert(Number.isFinite(m.geometry.boundingSphere.radius));
    if(['stone','canopy'].includes(m.name))assert(m.geometry.boundingSphere.radius<1.2);
    if(m.isInstancedMesh)assert(Number.isFinite(m.boundingSphere.radius));
  }
  console.log(id,t.group.children.length,'batches',t.group.children.reduce((n,m)=>n+(m.count||1),0),'objects');
  for(const [i,r] of t.samples.entries()){
    const b=t.samples[(i+1)%t.samples.length];
    assert(r.tangent.dot(b.tangent)>.999);
    assert(r.right.dot(b.right)>.999);
    assert(Math.abs(r.right.dot(r.up))<1e-7);
    assert(r.up.y>.8);
    if(id==='black')assert(r.pos.y-r.right.y*t.wallOffset>10.6);
  }
  if(id==='golden'){
    assert(t.samples.some(r=>r.curvature>.009)&&t.samples.some(r=>r.curvature<-.009));
    assert(t.sampleAt(0).pos.y-t.sampleAt(420).pos.y>85);
  }
  if(id==='silver'||id==='black')checkPace(t);
  if(id==='silver')assert(t.tunnelShade(107)>.8&&t.tunnelShade(150)===0);
  if(id==='silver'){
    // The former pile-of-spheres arch is now a real indexed sandstone
    // shell. Check actual transformed triangles against the same 5 m
    // clearance volume, not an arbitrary number of instanced stand-ins.
    t.group.updateMatrixWorld(true);
    const arches=t.group.children.filter(m=>m.userData?.silverArchSolid===true);
    assert.equal(arches.length,1);const arch=arches[0],geo=arch.geometry;
    assert(arch.isMesh&&!arch.isInstancedMesh&&arch.name==='Silver sandstone hero arch');
    assert(geo.index&&geo.index.count>=300&&geo.attributes.position.count>=100&&geo.attributes.normal.count===geo.attributes.position.count);
    geo.computeBoundingBox();const Bounds=geo.boundingBox.constructor;
    const volume=new Bounds(new T.Vec(-15.5,0,-.8),new T.Vec(15.5,5,.8));
    const pos=geo.attributes.position,index=geo.index,tri={a:new T.Vec(),b:new T.Vec(),c:new T.Vec(),normal:new T.Vec()};
    const transformed=Array.from({length:pos.count},(_,i)=>new T.Vec().fromBufferAttribute(pos,i).applyMatrix4(arch.matrixWorld));
    assert(transformed.every(p=>[p.x,p.y,p.z].every(Number.isFinite)));
    const scan=Array.from({length:94},(_,i)=>t.sampleAt(62+i));
    const delta=new T.Vec(),local=(v,p,r)=>{delta.subVectors(p,r.pos);return v.set(delta.dot(r.right),delta.dot(r.up),delta.dot(r.tangent));};
    // Also prove a real crown and both stone shoulders exist around the
    // center, rather than satisfying clearance by deleting the landmark.
    const middle=t.sampleAt(107),targetBoxes=[new Bounds(new T.Vec(-8,5.01,-30),new T.Vec(8,40,30)),new Bounds(new T.Vec(-46,-5,-30),new T.Vec(-15.51,15,30)),new Bounds(new T.Vec(15.51,-5,-30),new T.Vec(46,15,30))],
      shellFeatures=[0,0,0];
    let checks=0;
    for(let i=0;i<index.count;i+=3){
      const a=transformed[index.getX(i)],b=transformed[index.getX(i+1)],c=transformed[index.getX(i+2)];
      local(tri.a,a,middle);local(tri.b,b,middle);local(tri.c,c,middle);
      for(let j=0;j<targetBoxes.length;j++)if(targetBoxes[j].intersectsTriangle(tri))shellFeatures[j]++;
      for(const r of scan){
        local(tri.a,a,r);local(tri.b,b,r);local(tri.c,c,r);checks++;
        assert(!volume.intersectsTriangle(tri),'Sandstone arch triangle obstructs 5m clearance at '+r.s.toFixed(1));
      }
    }
    assert(checks>=9400&&shellFeatures.every(n=>n>0),'Continuous sandstone crown and both support shoulders must exist');
    console.log('Silver true sandstone arch 5m corridor passed',checks,'actual triangle checks',shellFeatures,'crown/shoulder triangles');
    // Retain the original point-sampled test for any instanced props near
    // the arch as a secondary guard, regardless of their instance count.
    const obstacles=[];
    for(const m of t.group.children.filter(m=>m.isInstancedMesh)){
      for(let i=0;i<m.count;i++){
        const matrix=m.matrix.clone();m.getMatrixAt(i,matrix);matrix.premultiply(m.matrixWorld);
        const center=new T.Vec().setFromMatrixPosition(matrix);
        if(center.distanceTo(t.sampleAt(107).pos)<85)obstacles.push([matrix.invert(),m.geometry.type]);
      }
    }
    for(let s=62;s<=155;s+=2){
      const r=t.sampleAt(s);
      for(let x=-15.5;x<=15.5;x++)for(const y of [0,2,5]){
        const p=r.pos.clone().addScaledVector(r.right,x).addScaledVector(r.up,y);
        for(const [inv,type] of obstacles){
          const q=p.clone().applyMatrix4(inv);
          const inside=type==='SphereGeometry'?q.length()<1.12:type==='CylinderGeometry'?
            Math.abs(q.y)<.5&&Math.hypot(q.x,q.z)<1:Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))<.5;
          assert(!inside,'Obstruction at '+[s,x,y,type].join(','));
        }
      }
    }
  }
  for(const level of [.65,1]){
    setLevel(level);
    const p=new Zc();p.resetForRollingStart(t,'AT');p.totalLaps=course.laps;
    p.s=p.totalDistance=p.lateral=0;p.speed=64;
    let hits=0,splits=0,laps=0,maxOffset=0,time=0;
    const dt=1/120;
    while(laps<course.laps&&time<320){
      const look=t.sampleAt(p.s+12);
      const demand=look.curvature*.30*p.speed*p.speed+Math.sin(look.bank)*9.81;
      const steer=Math.max(-1,Math.min(1,demand/(15.2*1.1)-p.lateral*.17-p.lateralVel*.19));
      const limit=id==='golden'?64:id==='silver'?72:88;
      const event=p.update(dt,{steerAxis:steer,gasAmount:Math.min(1,Math.max(0,(limit-p.speed)*.5)),brakeAmount:Math.min(1,Math.max(0,(p.speed-limit)*.23))},t,false,0);
      if(event.wallHitIntensity)hits++;
      if(event.checkpointReached)splits++;
      if(event.lapCompleted)laps++;
      maxOffset=Math.max(maxOffset,Math.abs(p.lateral));time+=dt;
      assert(Number.isFinite(p.speed)&&Number.isFinite(p.worldPos.y));
    }
    console.log(id,level,{hits,laps,splits,maxOffset,time});
    assert.equal(laps,course.laps);assert.equal(splits,laps);assert.equal(hits,0);
  }
}
select(false);assert.equal(game.track,park);assert.equal(scene.children.length,1);

// Use the actual timing class to verify isolated records, including the two 8-lap tracks.
{
  const records=new Map(),storage={getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v)};
  const el=()=>({lastElementChild:{},classList:{remove(){},add(){}},append(){},replaceChildren(){},cloneNode(){}});
  const context={v:(o,k,p)=>o[k]=p,localStorage:storage,realism:.5,Gr:t=>t+'s',document:{getElementById:el,createElement:el,querySelector:el}};
  vm.runInNewContext(s.slice(s.indexOf('class dc{'),s.indexOf('const Xc=`<svg'))+';globalThis.timing=new dc()',context);
  const timing=context.timing;
  for(const [id,laps] of [[null,8],[null,2],['golden',5],['black',4],['silver',8]]){
    timing.tourVenue=id;timing.start('AT',laps);
    for(let i=0;i<laps;i++){timing.split(i*30+15);timing.split(i*30+30,30)}
    timing.finish(false,'AT');
    if(id)assert.equal(JSON.parse(records.get('rollingstart.'+id+'.practice.v1.AT.realism.50')).length,2*laps);
  }
  assert.equal(records.size,4);
  timing.tourVenue='golden';timing.tourMode='qualify';timing.start('AT',2);
  assert.equal(timing.best.length,0);
  timing.tourMode='race';timing.start('AT',5);assert.equal(timing.best.length,0);
  for(let i=0;i<5;i++){timing.split(i*32+16);timing.split(i*32+32,32)}
  timing.finish(false,'AT');
  assert.equal(JSON.parse(records.get('rollingstart.golden.race.v1.AT.realism.50')).at(-1),160);
  timing.tourMode='practice';timing.start('AT',5);assert.equal(timing.best.at(-1),150);
}
