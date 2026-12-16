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
  let minMission=Infinity;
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
        if(m.name!=='mission'&&delta.lengthSq()>radius*radius)continue;
        if(Math.abs(delta.dot(r.tangent))>extent(r.tangent)+.7)continue;
        const clearance=Math.abs(delta.dot(r.right))-extent(r.right)-t.wallOffset;
        if(m.name==='mission')minMission=Math.min(minMission,clearance);
        if(clearance>0)continue;
        const h=delta.dot(r.up),height=extent(r.up);
        if(h+height<0||h-height>5)continue;
        assert.fail(m.name+' intrudes on pavement at '+r.s.toFixed(1)+' m');
      }
    }
  }
  if(t.id!=='golden')return;
  assert(Number.isFinite(minMission)&&minMission>10,'Mission must be set back from the wall');
  console.log('Golden State trackside object clearance passed. Mission setback',minMission.toFixed(1),'m');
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
  assert.equal(new Set(ads.map(m=>m.material.map)).size,id==='black'?5:4);
  const wheel=t.group.getObjectByName('Observation wheel');
  const before=wheel?.instanceMatrix.array.slice();
  t.updateScenery(1/60);
  if(id==='silver'){
    assert(wheel&&wheel.instanceMatrix.array.every(Number.isFinite));
    assert.notDeepEqual(wheel.instanceMatrix.array,before);
  }
  checkClearance(t);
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
    // Sample a 5 m clearance envelope through the arch at both walls and across the track.
    const obstacles=[];
    for(const m of t.group.children.filter(m=>m.isInstancedMesh)){
      for(let i=0;i<m.count;i++){
        const matrix=m.matrix.clone();m.getMatrixAt(i,matrix);
        const center=new T.Vec().setFromMatrixPosition(matrix);
        if(center.distanceTo(t.sampleAt(107).pos)<85)obstacles.push([matrix.invert(),m.geometry.type]);
      }
    }
    assert(obstacles.length>50);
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
