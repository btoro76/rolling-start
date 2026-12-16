// Run the actual race loop without WebGL. A slow start must never end a race.
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {api,makePack,source}=require('./race-fixture.cjs');
const {RaceResults}=require('../race-results.js');
const {tour,circuit}=require('../tour.js');
const draft=require('../drafting.js');
assert.doesNotMatch(source,/raceTimer|TIME EXTENSION|low-time|timeLeft|this\.finishRace\(!0\)/);
const step=source.slice(source.lastIndexOf('step(A){if(this.phase'),source.indexOf('const realismGame=new Jl;'));
const Race=vm.runInNewContext('class Race{'+step+';Race',{slipstream:draft,kA:{clamp:(x,a,b)=>Math.max(a,Math.min(x,b))}});
const noop=()=>{};
const dt=1/60;
api.level(.65);
for(const id of ['silver','black']){
  const track=circuit(api,api.Rl.prototype,id);
  const aiPack=makePack(track),player=new api.Zc();
  player.resetForRollingStart(track,'AT');
  player.totalLaps=tour[id].laps;
  const banners=[],splits=[];
  const game=Object.assign(new Race(),{
    player,track,aiPack,phase:'racing',currentLapTime:0,totalRaceTime:0,
    readInput(){
      const r=track.sampleAt(player.s+14);
      const steer=(r.curvature*.3*player.speed**2+Math.sin(r.bank)*9.81)/16.72-player.lateral*.17-player.lateralVel*.19;
      return {gasAmount:this.totalRaceTime<75?0:1,steerAxis:Math.max(-1,Math.min(1,steer)),brakeAmount:0};
    },
    reducedMotion:{matches:true},particles:{barrier:noop,update:noop},playerVisual:{damage:{contact:noop}},
    haptics:{update:noop},commentary:{update:noop},audio:{playCollision:noop,startFinalLap:noop},
    timing:{split(time){splits.push(time);return null}},
    hud:{showCallout(label,detail){banners.push([label,detail])}},
    finishRace(dnf){assert.equal(dnf,false);this.phase='finished'}
  });
  for(let i=0;i<192;i++){aiPack.update(dt,track,player,false);player.update(dt,{},track,true,0)}
  for(const [n,car] of [...aiPack.cars,player].entries()){
    car.draftRun=draft.create(.65,n);
    car.raceWear=api.raceWearProfile(123456,n,.65,track.totalLength,player.totalLaps,n===39);
  }
  const results=game.raceResults=new RaceResults(game);
  results.start();
  let frames=0;
  while(game.phase==='racing'&&frames<360/dt){game.step(dt);frames++}
  assert.equal(game.phase,'finished');
  assert(Math.abs(game.totalRaceTime-frames*dt)<1e-6);
  assert.equal(player.lap,player.totalLaps+1);
  assert.equal(splits.length,player.totalLaps*2);
  assert.equal(banners.length,player.totalLaps-1);
  assert.deepEqual(banners.at(-1),['FINAL LAP!','']);
  const rows=results.finish();
  assert.equal(rows.length,40);
  assert(rows.every(r=>Number.isFinite(r.time)));
  console.log(id,player.totalLaps,'laps, 40 finishes and a 75-second delay passed');
}
