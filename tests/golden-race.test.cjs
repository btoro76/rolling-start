const assert=require('node:assert/strict');
const {api,makePack}=require('./race-fixture.cjs');
const {RaceResults}=require('../race-results.js');
const draft=require('../drafting.js');
const track=require('../tour.js').circuit(api,api.Rl.prototype,'golden');
const pack=makePack(track),cars=pack.cars;
const {newSeason,qualify,recordRace,placeGrid,benchmarkRivals}=require('../season.js');
const {realCheckpoint,realLap}=api;
const laps=5,dt=1/60;
let start;
for(const level of [0,.65,1]){
  api.level(level);
  const rivals=benchmarkRivals(pack,track,'AT',3),sorted=[...rivals].sort((a,b)=>a-b);
  const rank=sorted.filter(t=>t<30.8).length+1;
  console.log('Golden State AT',level,'pole, P10, P20, last',...[0,9,19,38].map(i=>sorted[i].toFixed(3)),'30.8 grid',rank);
  assert(sorted.length===39&&sorted.every(v=>v>28&&v<40));
  if(level===.65){
    assert(rank>1&&rank<=10);
    let season=newSeason(level,'AT');
    for(const time of [17,13]){
      const prior=qualify(season,[time,time+.1],Array(39).fill(time));
      season=recordRace(prior,prior.grid,false);
    }
    start=qualify(season,[31.6,30.8],rivals);
  }
}
const level=.65;
api.level(level);
const player=new api.Zc();player.resetForRollingStart(track,'AT');player.totalLaps=laps;
const game={track,player,aiPack:pack,totalRaceTime:0,syncPlayerVisual(){}};
const results=new RaceResults(game);
placeGrid(game,start.grid);
assert.equal(start.grid.indexOf(39)+1,start.qualifying.position);
assert.equal(cars.filter(c=>c.totalDistance>player.totalDistance).length+1,start.qualifying.position);
for(let i=0;i<192;i++){pack.update(dt,track,player,false);player.update(dt,{},track,true,0)}
for(const c of [...cars,player]){
  const id=c===player?39:c.id;
  c.draftRun=draft.create(level,id);c.raceWear=api.raceWearProfile(123456,id,level,track.totalLength,laps,id===39);
}
results.start();let shots=0,splits=0,remaining=api.realStart(track),hits=0;
while(player.lap<=laps&&game.totalRaceTime<245){
  results.beforeStep();
  const {draftFactor}=pack.update(dt,track,player,true);
  const r=track.sampleAt(player.s+14);
  const steer=(r.curvature*.3*player.speed**2+Math.sin(r.bank)*9.81)/16.72-player.lateral*.17-player.lateralVel*.19;
  const limit=Math.abs(track.sampleAt(player.s+45).curvature)>.007?77:90;
  const event=player.update(dt,{gasAmount:Math.max(0,Math.min(1,limit-player.speed)),steerAxis:Math.max(-1,Math.min(1,steer)),brakeAmount:Math.min(.16,Math.max(0,(player.speed-limit)*.08))},track,false,draftFactor);
  game.totalRaceTime+=dt;results.afterStep(dt,game.totalRaceTime);
  remaining-=dt;assert(remaining>0);
  if(event.checkpointReached){remaining+=realCheckpoint(track);splits++}
  if(event.lapCompleted&&player.lap<=laps)remaining+=realLap(track);
  if(event.wallHitIntensity)hits++;
  for(const car of cars)if(car.draftRun.remaining===car.draftRun.duration)shots++;
}
const finish=results.finish(false);
console.log('Golden State race winner, player, last',finish[0].time,game.totalRaceTime,finish.at(-1).time,'AI slingshots',shots,{remaining,splits,hits});
assert.equal(player.lap,6);assert.equal(splits,5);assert(remaining>0);assert(shots>0);
assert.equal(finish.length,40);assert(finish.every(r=>Number.isFinite(r.time)));
assert.equal(new Set(finish.map(r=>r.id)).size,40);
const saved=recordRace(start,finish.map(r=>r.id),false,finish);
assert.equal(saved.results[2].track,'golden');assert.equal(saved.results[2].grid,start.qualifying.position);
assert.equal(Object.keys(saved.results[2].times).length,40);
assert.equal(qualify(saved,[17,18],Array(39).fill(18)).qualifying.track,'parkway');
