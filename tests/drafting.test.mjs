import assert from 'node:assert/strict';
import * as draft from '../drafting.js';

function scenario(rate=120) {
  const driver={s:995,lateral:0,speed:82};
  const leader={id:11,s:6,lateral:0,speed:82};
  const d=draft.create(.5);
  function run(seconds,{gas=1,brake=0,hit=false,field=[leader]}={}) {
    for(let i=0;i<Math.round(seconds*rate);i++){
      draft.scan(d,driver,field,null,1000);
      draft.advance(d,driver,1/rate,gas,brake,hit);
    }
  }
  return {d,driver,leader,run};
}
for(const rate of [30,60,120]){
  const {d,driver,leader,run}=scenario(rate);
  run(1);assert(Math.abs(d.charge-.5)<1e-8);
  run(1);assert.equal(d.charge,1);
  run(1);assert.equal(d.remaining,0);
  leader.lateral=-3;run(.1);assert.equal(d.remaining,0,'leader alone cannot trigger');
  leader.lateral=0;driver.lateral=-2.6;run(1/rate);
  assert.equal(d.remaining,2);assert.equal(d.charge,0);
  driver.lateral=0;run(1);assert.equal(d.charge,0,'no charging during a boost');
  run(.2,{brake:1});assert.equal(d.remaining,0);
  run(2);run(.1,{hit:true});assert.equal(d.charge,0);
  run(2);driver.lateral=3;run(1,{field:[{...leader,id:13}]});
  assert.equal(d.remaining,0,'car switching cannot trigger');
  assert.equal(d.charge,0);
}
{
  const {d,leader,driver,run}=scenario();
  leader.s=25;run(2);assert(d.charge>0&&d.charge<.5);
  driver.lateral=4;run(1);assert.equal(d.charge,0);
  driver.lateral=0;leader.s=6;run(1);run(.1,{brake:.4});assert.equal(d.charge,0);
  driver.speed=40;run(4);assert.equal(d.charge,0);
  driver.speed=80;run(2);driver.lateral=3;run(1,{gas:0});assert.equal(d.remaining,0);
}
{
  const ai=draft.create(1,3),car={id:3,s:18,speed:84,lateral:0,crash:{flying:false}};
  const player={s:30,speed:84,lateral:0};
  for(let i=0;i<120;i++)draft.rival(ai,car,[car],player,{totalLength:1000},1/60,0,12);
  assert.equal(ai.target,39);assert.equal(ai.charge,1);assert(Math.abs(ai.passLane)>2.35);
  car.lateral=ai.passLane;draft.rival(ai,car,[car],player,{totalLength:1000},1/60,0,12);
  assert.equal(ai.remaining,1.5);
}
{
  const panel={classList:{toggle(k,v){panel.hidden=v}},style:{setProperty(k,v){panel.fill=v}},dataset:{},firstElementChild:{},lastElementChild:{setAttribute(){}}};
  const {d,driver,run}=scenario();
  draft.render(panel);assert(panel.hidden);
  run(1);draft.render(panel,d);assert.equal(panel.fill,'50%');assert.equal(panel.dataset.mode,'draft');
  run(1);draft.render(panel,d);assert.equal(panel.dataset.mode,'ready');
  driver.lateral=3;run(.5);draft.render(panel,d);assert.equal(panel.dataset.mode,'active');assert.equal(panel.fill,'75%');
  draft.render(panel);assert(panel.hidden);
}
console.log('Drafting passed at 30/60/120 Hz, including wrap, partial charge, braking, pull-out, AI, HUD and solo mode.');
