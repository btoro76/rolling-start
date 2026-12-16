// Run the compiled physics and track geometry with graphics disconnected.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(require('path').join(__dirname,'..',p),'utf8');
let code=read('arcade.html').split('<script type="module">')[1].split('</script>')[0];
const patch=read('realism.js');
const edits=eval(patch.slice(patch.indexOf('const edits = ')+14,patch.indexOf('\n\nasync function load')).trim().replace(/;$/,''));
for(const [a,b] of edits)code=code.replace(a,()=>b);
const ai=code.slice(code.indexOf('const{clamp:Qs,damp:qi,smoothstep:Ps}'),code.indexOf('syncCarVisual(A,t,s){'))+'syncCarVisual(){}}';
const header=code.slice(0,code.indexOf('class pr extends rt'));
const physics=code.slice(code.indexOf('const Wr=2.23694'),code.indexOf('const bB="rollingstart.speedUnit"'));
const circuit=code.slice(code.indexOf('class Rl{'),code.indexOf('buildMeshes(){this.buildSkyAndGround()'))+'buildMeshes(){}}';
const draft=require('../drafting.js'),{benchmarkRivals}=require('../season.js'),{RaceResults}=require('../race-results.js');
const ctx={console,window:{},self:{},performance,RollingDraft:draft,localStorage:{getItem:()=>null},document:{createElement:()=>({relList:{supports:()=>true}})}};
vm.createContext(ctx);vm.runInContext(header+';'+physics+';'+circuit+';'+ai+';globalThis.api={Rl,Zc,el,Vec:N,Group:zt,raceWearProfile,level(x){realism=x}}',ctx);
const api=ctx.api,track=require('../ironworks.js').oval(api,api.Rl.prototype);
const order=JSON.parse(code.match(/OQ=(\[[0-9,]+\])/)[1]);
const pack=Object.create(api.el.prototype),damage={reset(){},contact(){}};
const cars=order.map((rank,id)=>({id,baseMaxSpeed:79+13.35*rank/38+(id%4-1.5)*.55,crash:new api.Zc().crash,visual:{damage}}));
Object.assign(pack,{cars,count:39,tow:new Float64Array(39),lateralSpeed:new Float64Array(39),contactTimer:new Float64Array(39),slowing:Array(39)});
pack.resetForRollingStart(track,.5);
for(const level of [0,.65,1]){
 api.level(level);
 const times=benchmarkRivals(pack,track,'AT',2).sort((a,b)=>a-b);
 assert(times.length===39&&times.every(v=>v>10&&v<17));
 console.log('Ironworks AT qualifying',level,'pole, P10, P20, last',...[0,9,19,38].map(i=>times[i].toFixed(3)));
}
api.level(.65);
const player=new api.Zc();player.resetForRollingStart(track,'AT');player.totalLaps=12;
const game={track,player,aiPack:pack,totalRaceTime:0};
const results=new RaceResults(game),dt=1/60;
for(let i=0;i<192;i++){pack.update(dt,track,player,false);player.update(dt,{},track,true,0)}
for(const c of [...cars,player]){
 const id=c===player?39:c.id;
 c.draftRun=draft.create(.65,id);c.raceWear=api.raceWearProfile(123456,id,.65,track.totalLength,12,id===39);
}
results.start();let shots=0,lanes=new Set();
while(player.lap<=12&&game.totalRaceTime<250){
 results.beforeStep();
 const {draftFactor}=pack.update(dt,track,player,true);
 const loc=player.s%track.checkpointS,curve=track.sampleAt(player.s+15);
 const steer=(curve.curvature*.3*player.speed**2+Math.sin(curve.bank)*9.81)/16.72-player.lateral*.17-player.lateralVel*.19;
 player.update(dt,{gasAmount:1,steerAxis:Math.max(-1,Math.min(1,steer)),brakeAmount:loc>=96&&loc<103?.6:0},track,false,draftFactor);
 game.totalRaceTime+=dt;results.afterStep(dt,game.totalRaceTime);
 for(const car of cars){
  if(car.draftRun.remaining===car.draftRun.duration)shots++;
  if(game.totalRaceTime>12&&track.sampleAt(car.s).bank>.53)lanes.add(car.lateral<-4?'low':car.lateral>4?'high':'middle');
 }
}
assert.equal(player.lap,13);assert.equal(lanes.size,3);assert( shots>0);
const finish=results.finish(false);
assert.equal(finish.length,40);assert(finish.every(r=>Number.isFinite(r.time)));
assert.equal(new Set(finish.map(r=>r.id)).size,40);
console.log('Ironworks 40-car finish, winner / player / last',finish[0].time,game.totalRaceTime,finish.at(-1).time,'AI slingshots',shots);
