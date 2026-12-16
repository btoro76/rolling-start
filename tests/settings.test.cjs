const assert=require('node:assert/strict');
const {api,makePack}=require('./race-fixture.cjs');
const draft=require('../drafting.js');
const {pace,preferences}=require('../settings.js');
const {offset,action}=require('../guide.js');
const {benchmarkRivals}=require('../season.js');
const saved={line:'On',mode:'Touch',realism:85,difficulty:'Expert',transmission:'MT',draft:0,slingshot:150};
assert.deepEqual(preferences({getItem:()=>JSON.stringify(saved)}),saved);
assert.equal(preferences({getItem(){throw Error('Denied')}},.65).realism,65);
assert.deepEqual(preferences({getItem:()=>'{"realism":110,"mode":"wrong","slingshot":-1}'}),preferences());
for(const id of [1,39]){
  const base=draft.create(.65,id);
  const d=draft.create(.65,id,{draft:50,slingshot:125});
  assert.equal(d.tow,base.tow*.5);assert(Math.abs(d.boost-base.boost*1.25)<1e-9);
  const car={id,s:0,speed:80,lateral:0},lead={id:12,s:9,speed:80,lateral:0};
  for(const [draftPct,boost] of [[0,0],[0,100],[100,0]]){
    const run=draft.create(.65,id,{draft:draftPct,slingshot:boost});
    draft.scan(run,car,[lead],null,1555);draft.advance(run,car,2.1,1,0);
    assert.equal(draft.bonus(run,run.strength),draftPct?base.tow:0);
    assert.equal(run.charge,boost?1:0);
    car.lateral=3;draft.scan(run,car,[lead],null,1555);draft.advance(run,car,.1,1,0);
    assert.equal(!!run.remaining,!!boost);car.lateral=0;
  }
}
console.log('Preference validation and independent player / AI bonus settings passed');
const park=new api.Rl();
for(const [name,t] of [['parkway',park],['iron',require('../ironworks.js').oval(api,api.Rl.prototype)],
    ...['golden','silver','black'].map(id=>[id,require('../tour.js').circuit(api,api.Rl.prototype,id)])]){
  const cues=new Set();
  for(let s=0;s<t.totalLength;s+=.75){
    const x=offset(t,s);
    assert(Math.abs(x)<t.roadHalfWidth-2);
    assert(Math.abs(x-offset(t,s-.75))<.17,name+' step at '+s);
    assert(Math.abs(x-offset(t,s+t.totalLength))<1e-8);
    cues.add(action(t,s,90,.85));
    assert.equal(action(t,s,20,.85),'gas');
  }
  for(const cue of name==='black'?['gas']:['gas','start','hold','exit','brake','lift'])assert(cues.has(cue),name+' '+cue);
  if(name==='black')assert.deepEqual([...cues],['gas']);
  console.log(name,'line continuity and cues passed');
}
const pack=makePack(park);
let previous=Infinity;
for(const [name,scale] of Object.entries(pace)){
  park.rivalPace=scale;
  const laps=benchmarkRivals(pack,park,'AT',1).sort((a,b)=>a-b);
  assert(laps[19]<previous);previous=laps[19];
  console.log(name,'20th rival flying lap',previous.toFixed(3));
}
