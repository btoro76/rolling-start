// Exercise the real Three.js meshes, player and interpolation without a WebGL context.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const {buildIronworks,trackSelector}=require('../ironworks.js');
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
const select=trackSelector(game,T);select(true);
const track=game.track;
assert(track.ironworks);assert.equal(scene.children.length,1);assert(track.group.children.length>=20);
for(const obj of track.group.children){
  obj.computeBoundingSphere?.();obj.geometry.computeBoundingSphere();
  assert(Number.isFinite(obj.geometry.boundingSphere.radius));
  if(obj.isInstancedMesh)assert(Number.isFinite(obj.boundingSphere.radius));
}
console.log('Meshes',track.group.children.length,'total objects',track.group.children.reduce((n,m)=>n+(m.count||1),0));
console.log('Length',track.totalLength,'bounds',track.bounds,'max bank',Math.max(...track.samples.map(r=>r.bank))*180/Math.PI);
assert(Math.abs(track.totalLength-1609.344*.65)<.05);
assert(Math.abs(Math.max(...track.samples.map(r=>r.bank))*180/Math.PI-32)<.001);
assert.equal(track.checkpointS,track.totalLength/2);
assert(track.minimapPoints.length>100);
for(let i=0;i<track.samples.length;i++){
  const a=track.samples[i],b=track.samples[(i+1)%track.samples.length];
  assert(a.pos.distanceTo(b.pos)<1.2);
  assert(a.tangent.dot(b.tangent)>.999);
  assert(a.right.dot(b.right)>.999);
  assert(Math.abs(a.right.dot(a.up))<1e-7);
  assert(a.curvature<=0);assert(a.up.y>.82);
  assert(a.pos.y-15.6*a.right.y>=.49);
}
assert(track.sampleAt(-.1).pos.distanceTo(track.sampleAt(.1).pos)<.21);
for(const level of [0,.5,1]){
  setLevel(level);
  const p=new Zc();p.resetForRollingStart(track,'AT');
  p.s=p.totalDistance=p.lateral=0;p.speed=64;
  let hits=0,splits=0,laps=0,maxOffset=0,time=0;
  const dt=1/120;
  while(laps<12&&time<260){
    const r=track.sampleAt(p.s),look=track.sampleAt(p.s+15);
    const demand=look.curvature*.30*p.speed*p.speed+Math.sin(look.bank)*9.81;
    const steer=Math.max(-1,Math.min(1,demand/(15.2*1.1)-p.lateral*.17-p.lateralVel*.19));
    const limit=track.sampleAt(p.s+52).bank>.24||r.bank>.30?68:86;
    const event=p.update(dt,{steerAxis:steer,gasAmount:Math.min(1,Math.max(0,(limit-p.speed)*.5)),brakeAmount:Math.min(1,Math.max(0,(p.speed-limit)*.23))},track,false,0);
    if(event.wallHitIntensity)hits++;
    if(event.checkpointReached)splits++;
    if(event.lapCompleted)laps++;
    maxOffset=Math.max(maxOffset,Math.abs(p.lateral));time+=dt;
    assert(Number.isFinite(p.speed)&&Number.isFinite(p.worldPos.y));
  }
  console.log('Ironworks',level,{hits,laps,splits,maxOffset,time});
  assert.equal(laps,12);assert.equal(splits,12);assert.equal(hits,0);
}
select(false);assert.equal(game.track,park);assert.equal(scene.children.length,1);
select(true);assert.equal(game.track,track);select(false);assert.equal(game.track,park);
console.log('Track switching and mesh reuse passed');
