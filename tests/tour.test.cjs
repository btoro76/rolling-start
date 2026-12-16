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
function checkGolden(t){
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
  t.updateScenery(1/60);
  for(const m of t.group.children){
    m.computeBoundingSphere?.();m.geometry.computeBoundingSphere();
    assert(Number.isFinite(m.geometry.boundingSphere.radius));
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
    checkGolden(t);
    assert(t.samples.some(r=>r.curvature>.009)&&t.samples.some(r=>r.curvature<-.009));
    assert(t.sampleAt(0).pos.y-t.sampleAt(420).pos.y>85);
  }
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
}
