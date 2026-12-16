const fs=require('fs'),vm=require('vm'),assert=require('assert');
const original=fs.readFileSync(require("path").join(__dirname,"../arcade.html"),'utf8');
const patch=fs.readFileSync(require("path").join(__dirname,"../realism.js"),'utf8');
const edits=eval(patch.slice(patch.indexOf('const edits = ')+14,patch.indexOf('\n\nasync function load')).trim().replace(/;$/,''));
let changed=original;
for(const [before,after] of edits){assert.equal(changed.split(before).length,2,before);changed=changed.replace(before,()=>after)}
function load(s,patched){
 let start=s.indexOf('<script type="module">')+22;
 const prefix=s.slice(start,s.indexOf('class pr extends rt'));
 const track=s.slice(s.indexOf('class Rl{'),s.indexOf('buildMeshes(){this.buildSkyAndGround()'))+'buildMeshes(){}}';
 const physics=s.slice(s.indexOf('const Wr=2.23694'),s.indexOf('const bB="rollingstart.speedUnit"'));
 const ai=s.slice(s.indexOf('const{clamp:Qs,damp:qi,smoothstep:Ps}'),s.indexOf('const{clamp:Qs,damp:qi,smoothstep:Ps}')+15000);
 // Extract class without trailing definitions; stub visual creation.
 const aiEnd=ai.indexOf('}}',ai.indexOf('syncCarVisual(A,t,s){'))+2;
 const script=prefix+';\n'+physics+';\nconst Tl=()=>null;'+track+';\n'+ai.slice(0,aiEnd)+';\n globalThis.test={Zc,Rl,el,'+(patched?'setRealism(v){realism=v},realCurveSpeed,realCurveDemand,realRivalBase,raceWearProfile,advanceRaceWear,raceGrip,raceSpeed,racePower,rivalRacePace':'setRealism(){}')+'};';
 const ctx={console,RollingDraft:require('../drafting.js'),document:{createElement(){return{relList:{supports(){return true}}}}},window:{},self:{},performance,localStorage:{getItem(){return null}},Al:Array(39).fill({}),ZB:()=>({root:{},damage:{reset(){}}})};
 vm.createContext(ctx);vm.runInContext(script,ctx);
 return ctx.test;
}
const before=load(original,false),after=load(changed,true);
const track=new after.Rl;
const max=track.samples.reduce((a,b)=>Math.abs(a.curvature)>Math.abs(b.curvature)?a:b);
const straight=track.samples.reduce((a,b)=>Math.abs(a.curvature)<Math.abs(b.curvature)?a:b);
console.log('Track length',track.totalLength,'tightest corner',max.s,max.curvature,max.bank,'limit',after.realCurveSpeed(max));
function run(api,level){
 api.setRealism(level);
 const make=(pos,speed)=>{let p=new api.Zc;p.resetForRollingStart(track,'MT');p.s=p.totalDistance=pos;p.lateral=0;p.speed=speed;p.gear=4;return p};
 const metrics={};
 for(const [name,pos,speed,input] of [['accel',straight.s,60,{gasAmount:1}],['brake',straight.s,80,{brakeAmount:1}],['corner',max.s,68,{gasAmount:1}],['wall',straight.s,75,{gasAmount:1,steerAxis:1}]]){
  let p=make(pos,speed);for(let n=0;n<(name==='wall'?240:60);n++)p.update(1/120,input,track,false,0);
  metrics[name]=[p.speed,p.lateral,p.driftAngle,p.s];
 }
 return metrics;
}
let prev=run(before,0);assert.deepStrictEqual(run(after,0),prev);
console.log('Arcade exact match');
for(const level of [0,.25,.5,.75,1])console.log(level,JSON.stringify(run(after,level)));
for(const level of [.25,.5,1]){
 after.setRealism(level);let p=new after.Zc;p.resetForRollingStart(track,'AT');p.lateral=0;
 let hits=0,t=0,maxLat=0;
 for(;t<180 && p.lap<3;t+=1/120){
  let sample=track.sampleAt(p.s),target=87.5;
  for(let d=0;d<=240;d+=15){let v=after.realCurveSpeed(track.sampleAt(p.s+d))*.97;target=Math.min(target,Math.sqrt(v*v+2*8*d));}
  const demand=after.realCurveDemand(sample)*p.speed*p.speed+Math.sin(sample.bank)*9.81;
  const steer=Math.max(-1,Math.min(1,demand/(15.2*1.1)-p.lateral*.14-p.lateralVel*.18));
  let result=p.update(1/120,{steerAxis:steer,gasAmount:Math.max(0,Math.min(1,(target-p.speed)*.5)),brakeAmount:Math.max(0,Math.min(1,(p.speed-target)*.4))},track,false,0);
  if(result.wallHitIntensity)hits++;maxLat=Math.max(maxLat,Math.abs(p.lateral));assert(Number.isFinite(p.speed)&&Number.isFinite(p.lateral));
 }
 console.log('lap test',level,'lap',p.lap,'time',t,'hits',hits,'maxLat',maxLat);
}

// Drive the patched player update on a flat straight, with a lead car at a
// controlled gap. Check the actual fourth-gear speed, not just the bonus table.
{
 const draft=require('../drafting.js');
 const flat=Object.create(track);flat.sampleAt=()=>({...straight,bank:0,curvature:0});
 for(const [level,tow,boost,duration] of [[0,12,20,2.5],[.5,9,16,2],[1,7,12,1.5]]){
  after.setRealism(level);
  for(const transmission of ['AT','MT']){
   const p=new after.Zc();p.resetForRollingStart(flat,transmission);
   p.gear=4;p.speed=p.gearLimit;p.lateral=0;p.draftRun=draft.create(level);
   const base=p.speed,d=p.draftRun,dt=1/120;
   const leader={id:4,lateral:0,speed:base,crash:{flying:false}};
   function step(gap,steer=0,brake=0){
    leader.s=flat.wrapS(p.s+gap);
    draft.scan(d,p,[leader],null,flat.totalLength);
    p.update(dt,{gasAmount:1,brakeAmount:brake,steerAxis:steer},flat,false,d.strength);
   }
   for(let i=0;i<240;i++)step(11);
   assert.equal(d.charge,1);assert.equal(d.remaining,0);
   assert(Math.abs((p.speed-base)*2.23694-tow)<.1);
   for(let i=0;i<100&&!d.remaining;i++)step(11,1);
   assert.equal(d.remaining,duration,'a real lane change should release the boost');
   for(let i=0;i<80;i++)step(11);
   const actual=(p.speed-base)*2.23694;
   console.log('Slingshot',level,transmission,actual.toFixed(2),'mph',duration,'s');
   assert(Math.abs(actual-boost)<.15);
   for(let i=80;i<=duration*120;i++)step(11);
   assert.equal(d.remaining,0);assert.equal(d.charge,0);
  }
 }
}

// Compare opponent target pace on the real circuit near its tightest corner.
function rival(api,level){
 api.setRealism(level);
 const pack=Object.create(api.el.prototype), car={id:0,s:max.s-55,totalDistance:max.s-55,speed:72,baseMaxSpeed:89,lateral:0,targetLateral:0,laneTimer:60,crash:{height:0}};
 Object.assign(pack,{cars:[car],variation:0,tow:new Float64Array(39),lateralSpeed:new Float64Array(39),mistake:-1,incidentAt:Infinity});
 const player={s:car.s-250,totalDistance:car.s-250,lateral:8,lateralVel:0,speed:70,transmission:'MT'};
 for(let i=0;i<120;i++){pack.driveRival(1/120,car,player,-250,track,track.roadHalfWidth-2);car.s=track.wrapS(car.s+car.speed/120);}
 return car.speed;
}
assert.equal(rival(before,0),rival(after,0));
const rivalSpeeds=[0,.25,.5,.75,1].map(level=>rival(after,level));
console.log('Rival corner-entry speeds',rivalSpeeds);
for(const speed of rivalSpeeds)assert(speed>=rivalSpeeds[0]*.98, "A realism setting must not slow the AI");
let accel=[],brake=[];
for(const level of [0,.25,.5,.75,1]){const m=run(after,level);accel.push(m.accel[0]);brake.push(m.brake[0]);}
for(let i=1;i<accel.length;i++){assert(accel[i]<accel[i-1]);assert(brake[i]>brake[i-1]);}
console.log('All physics assertions passed.');

// Run all 39 opponents together for 40 seconds, with real drafting,
// traffic avoidance, lap wraps and car separation; player stays out of traffic.
function fieldPace(api,level,withWear=false,withDraft=withWear){
 api.setRealism(level);
 const pack=Object.create(api.el.prototype);
 const order=JSON.parse(original.match(/OQ=(\[[0-9,]+\])/)[1]);
 const count=order.length;
 const damage={reset(){},contact(){}};
 const cars=order.map((rank,id)=>({id,baseMaxSpeed:79+13.35*(rank/(count-1))+(id%4-1.5)*.55,s:0,totalDistance:0,speed:62,lateral:0,targetLateral:0,laneTimer:0,crash:new api.Zc().crash,visual:{damage}}));
 Object.assign(pack,{cars,count,tow:new Float64Array(count),lateralSpeed:new Float64Array(count),slowing:new Array(count),contactTimer:new Float64Array(count),variation:0,incidentAt:Infinity,skid:-1,mistake:-1,syncCarVisual(){}});
 pack.resetForRollingStart(track,.5);
 let passes=0;
 if(withDraft)for(const c of cars)c.draftRun=require('../drafting.js').create(level,c.id);
 if(withWear)for(const c of cars)c.raceWear=api.raceWearProfile(123456,c.id,level,track.totalLength,8);
 const player=new api.Zc();player.resetForRollingStart(track,'MT');player.lateral=100;player.speed=85;
 const start=cars.map(car=>car.totalDistance);
 const dt=withWear?1/30:1/60,seconds=withWear?150:40;
 let early;
 for(let i=0;i<seconds/dt;i++){
  player.totalDistance+=player.speed*dt;player.s=track.wrapS(player.totalDistance);
  pack.update(dt,track,player,true);
  if(withDraft)for(const c of cars)if(c.draftRun.remaining===c.draftRun.duration)passes++;
  if(withWear&&i===Math.round(20/dt))early=cars.slice().sort((a,b)=>b.totalDistance-a.totalDistance).slice(0,8).map(c=>c.id);
 }
 if(withWear){
  const late=cars.slice().sort((a,b)=>b.totalDistance-a.totalDistance).slice(0,8).map(c=>c.id);
  assert(cars.every(c=>c.raceWear.wear>0&&Number.isFinite(c.speed)));
  const condition=cars.map(c=>api.rivalRacePace(c.raceWear));
  assert(Math.max(...condition)-Math.min(...condition)>.025);
  assert(early.some((id,i)=>id!==late[i]),"Front runners should not stay in the same order");
  console.log("150-second field test: top 8 at 20s",early,"at 150s",late,"pace multiplier range",Math.min(...condition),Math.max(...condition));
 }
 if(withDraft){console.log("AI slingshots",level,seconds,passes);assert(passes>0);}
 const progress=cars.map((car,i)=>car.totalDistance-start[i]).sort((a,b)=>a-b);
 return {slowest:progress[0],median:progress[Math.floor(count/2)],fastest:progress[count-1]};
}
const stock=fieldPace(before,0);
fieldPace(after,0,false,true);
assert.deepStrictEqual(fieldPace(after,0),stock);
console.log('Full field — 40-second distances (m)', stock);
const spread=(p)=>p.fastest-p.slowest;
for(const level of [0,.05,.10,.15,.20]){after.setRealism(level);assert.equal(after.realRivalBase(79),79);assert.equal(after.realRivalBase(92.5),92.5);}
for(const [level,compression] of [[.25,.30],[.50,.4166666667],[.75,.5333333333],[1,.65]]){after.setRealism(level);assert(Math.abs((after.realRivalBase(79)-79)/(92.5-79)-compression)<1e-8);assert.equal(after.realRivalBase(92.5),92.5);}
for(const level of [.25,.5,.75,1]){
 const result=fieldPace(after,level,false,true);console.log('Realism',level,result);
 for(const key of ['slowest','median','fastest'])assert(result[key]>=stock[key]*.98, 'AI field must remain competitive: '+level+' '+key);
 assert(spread(result)<spread(stock), 'Field spread must be narrower: '+level);
}

// Qualifying benchmarks use real AI behavior and the actual track, not random lap times.
(async()=>{
 const {benchmarkRivals}=await import('../season.js');
 const order=JSON.parse(original.match(/OQ=(\[[0-9,]+\])/)[1]);
 const pack=Object.create(after.el.prototype);
 pack.cars=order.map((rank,id)=>({id,baseMaxSpeed:79+13.35*(rank/(order.length-1))+(id%4-1.5)*.55}));
 for(const level of [0,.5,1]){
  after.setRealism(level);
  const times=benchmarkRivals(pack,track,'AT',1);
  assert.equal(times.length,39);
  assert(times.every(t=>Number.isFinite(t)&&t>10&&t<30));
  console.log('Qualifying realism',level,'fastest',Math.min(...times),'slowest',Math.max(...times));
 }
})().catch(e=>{console.error(e);process.exitCode=1});

// Tire usage is monotonic, clean driving preserves grip, and race profiles
// are independent of qualifying and off below the requested realism threshold.
{
 after.setRealism(1);
 const make=(id,level,player=false,seed=123456)=>after.raceWearProfile(seed,id,level,track.totalLength,8,player);
 const clean=make(39,1,true),hard=make(39,1,true);
 for(let i=0;i<8*60;i++){after.advanceRaceWear(clean,1/60,track.totalLength,.35);after.advanceRaceWear(hard,1/60,track.totalLength,1.25);}
 assert(after.raceGrip(clean)>after.raceGrip(hard));
 assert(after.raceSpeed(clean)>after.raceSpeed(hard));
 assert(after.raceGrip(clean)<1);
 for(let id=0;id<39;id++){const p=make(id,.2);after.advanceRaceWear(p,100,86,1);assert.equal(after.rivalRacePace(p),1)}
 const profiles=Array.from({length:39},(_,id)=>make(id,1));
 const before=profiles.map(p=>after.rivalRacePace(p));
 for(const p of profiles)after.advanceRaceWear(p,160,track.totalLength*8/160,.55);
 const afterPace=profiles.map(p=>after.rivalRacePace(p));
 const losses=before.map((v,i)=>v-afterPace[i]);
 assert(Math.max(...losses)-Math.min(...losses)>.020);
 assert(Math.min(...afterPace)>.91&&Math.max(...afterPace)<1.04);
 const typical=make(39,1,true);after.advanceRaceWear(typical,160,track.totalLength*8/160,.65);
 const playerLoss=1-after.raceSpeed(typical),medianLoss=losses.slice().sort((a,b)=>a-b)[19];
 assert(Math.abs(medianLoss-playerLoss)<.015,"Typical AI/player speed loss must be close");
 assert(Math.max(...losses)-playerLoss<.035,"No excessive AI-only fade");
 console.log("Typical player vs median AI loss",playerLoss,medianLoss);
 console.log("Full-distance AI pace loss range",Math.min(...losses),Math.max(...losses));
 console.log("Player grip clean vs hard",after.raceGrip(clean),after.raceGrip(hard));
 // Exercise actual player update with equal conditions and a worn set.
 function speed(wear){
  const p=new after.Zc;p.resetForRollingStart(track,"MT");p.s=p.totalDistance=straight.s;p.lateral=0;p.speed=88;p.gear=4;p.raceWear=make(39,1,true);p.raceWear.wear=wear;
  for(let i=0;i<120;i++)p.update(1/120,{gasAmount:1,steerAxis:0},track,false,0);
  return p.speed;
 }
 assert(speed(.8)<speed(0));
 console.log("Actual player speed fresh vs worn",speed(0),speed(.8));
 fieldPace(after,1,true);
}

(async()=>{
 const {RaceResults,crossingTime}=await import('../race-results.js');
 assert.equal(crossingTime(98,102,100,10,1),10.5);
 after.setRealism(1);
 const pack=Object.create(after.el.prototype),damage={reset(){},contact(){}};
 const player=new after.Zc;player.resetForRollingStart(track,'AT');
 const line=track.totalLength*8;
 const cars=Array.from({length:39},(_,id)=>({id,baseMaxSpeed:80+id/4,s:0,totalDistance:0,speed:80,lateral:id%2?3.5:-3.5,targetLateral:0,laneTimer:1,crash:new after.Zc().crash,visual:{damage},raceWear:after.raceWearProfile(21,id,1,track.totalLength)}));
 Object.assign(pack,{cars,count:39,tow:new Float64Array(39),lateralSpeed:new Float64Array(39),slowing:new Array(39),contactTimer:new Float64Array(39),variation:.5,incidentAt:Infinity,skid:-1,mistake:-1,syncCarVisual(){}});
 pack.resetForRollingStart(track,.5);
 cars.forEach((c,id)=>{c.totalDistance=line-10-id*8;c.s=track.wrapS(c.totalDistance);c.speed=80;});
 player.totalDistance=line-2;player.s=track.wrapS(player.totalDistance);
 const game={player,aiPack:pack,track,totalRaceTime:140};
 const result=new RaceResults(game);result.start();
 result.beforeStep();cars[0].totalDistance=line+1;player.totalDistance=line+2;result.afterStep(.1,140);
 for(const c of cars)c.draftRun=require('../drafting.js').create(1,c.id);
 const positions=cars.map(c=>c.totalDistance);
 const states=JSON.stringify(cars.map(c=>c.draftRun));
 const rows=result.finish(false);
 assert.equal(rows.length,40);assert(rows.every(r=>Number.isFinite(r.time)));
 assert.equal(rows[0].id,39);assert.equal(rows[1].id,0);
 assert(rows.every((r,i)=>i===0||r.time>=rows[i-1].time));
 assert.deepEqual(cars.map(c=>c.totalDistance),positions);
 assert.strictEqual(result.finish(false),rows);
 assert.equal(JSON.stringify(cars.map(c=>c.draftRun)),states);
 console.log('Actual AI physics: 40 finish times, interpolated line crossings and non-mutating continued race passed');
})().catch(e=>{console.error(e);process.exitCode=1});

// Run the actual start/title hooks with a lightweight race controller.
{
 const start=changed.indexOf('const oldRaceTitle=realismGame.returnToTitle');
 const end=changed.indexOf('return oldRaceTitle()};',start)+'return oldRaceTitle()};'.length;
 const game={player:{totalLaps:8},aiPack:{cars:Array.from({length:39},(_,id)=>({id}))},season:{},track,phase:'countdown',returnToTitle(){}};
 const ctx={realismGame:game,realism:0,slipstream:require('../drafting.js'),raceWearProfile:after.raceWearProfile};
 vm.runInNewContext(changed.slice(start,end),ctx);
 for(const level of [0,.2,.25,1]){
  ctx.realism=level;
  game.season.qualifying=false;game.season.onRaceStarted(false);
  assert(game.player.draftRun&&game.aiPack.cars.every(c=>c.draftRun));
  assert.equal(!!game.player.raceWear,level>=.25);
  game.player.draftRun.charge=1;game.season.onRaceStarted(false);assert.equal(game.player.draftRun.charge,0);
  game.season.qualifying=true;game.season.onRaceStarted(false);assert(!game.player.draftRun&&game.aiPack.cars.every(c=>!c.draftRun));
  game.season.qualifying=false;game.season.onRaceStarted(true);assert(!game.player.draftRun);
  game.season.onRaceStarted(false);game.returnToTitle();assert(!game.player.draftRun);
 }
 console.log('Race starts, resets, solo sessions and season wear threshold passed');
}
