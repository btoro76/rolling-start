import assert from 'node:assert/strict';
import {PLAYER,newSeason,qualify,recordRace,standings,readSeason,placeGrid,benchmarkRivals,installSeason,STORAGE} from '../season.js';
const times=Array.from({length:39},(_,i)=>16+i/10);
const expected=Array.from({length:40},(_,i)=>i);
let season=newSeason(.5,'AT');
for(let round=0;round<5;round++){
  season=qualify(season,[17.05,16.65],times);
  assert.equal(season.qualifying.position,8);
  assert.equal(season.qualifying.best,16.65);
  assert.equal(season.stage,'race');
  const result=[PLAYER,...expected.slice(0,39)];
  season=recordRace(season,result,round===4);
  assert.throws(()=>recordRace(season,result));
}
assert.equal(season.stage,'complete');
assert.equal(season.results.length,5);
assert.equal(standings(season).find(x=>x.id===PLAYER).points,160);
assert.equal(standings(season).find(x=>x.id===PLAYER).wins,4);
const storage={getItem:()=>JSON.stringify(season)};
assert.deepEqual(readSeason(storage),season);
assert.equal(readSeason({getItem:()=>'{'}),null);
assert.throws(()=>qualify(newSeason(0,'AT'),[10],times));
assert.throws(()=>qualify(newSeason(0,'AT'),[10,11],times.slice(1)));
console.log('Pure qualification, grid, points and five-round season passed');

// Test the controller's real sequence with a minimal UI and game facade.
const el=()=>({textContent:'',dataset:{},style:{setProperty(){}},parentElement:{},lastChild:{},setAttribute(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelector(){return this.span??=el()},addEventListener(type,fn){this[type]=fn},click(){this.clickHandler?.();this.onclick?.()},append(){},replaceChildren(){},});
const elements=new Map();
const doc={getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el,body:el()};
const mem=new Map(),save={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
const track={totalLength:1000,roadHalfWidth:13.5,wrapS:s=>(s%1000+1000)%1000};
const cars=Array.from({length:39},(_,id)=>({id,baseMaxSpeed:70+id/2,totalDistance:id-39,s:id-39,lateral:id%2?3.5:-3.5,speed:64,crash:{height:0}}));
const pack=Object.assign(Object.create({driveRival(dt,car){car.speed=car.baseMaxSpeed},update(dt){for(const car of this.cars)car.totalDistance+=car.speed*dt}}),{cars,group:{visible:true},tow:new Float64Array(39),lateralSpeed:new Float64Array(39),contactTimer:new Float64Array(39),slowing:new Array(39),syncCarVisual(){}});
const player={totalDistance:-40,s:960,lateral:3.5,speed:64,lap:1,totalLaps:8,syncTransform(){}};
const noop=()=>{};
const game={menus:{courses:noop,banner:noop,focus:noop,stats:noop,pad:noop,overview(id){this.lastGuide=id}},phase:'title',transmission:'AT',player,aiPack:pack,track,
 timing:{split:noop,finish:noop,record:el()},hud:{setVisible:noop,showCallout:noop},haptics:{stop:noop},
 stopRaceAudio:noop,syncPlayerVisual:noop,finishScreen:el(),finishHeader:el(),finishPosition:el(),statTotalTime:el(),statBestLap:el(),statTopSpeed:el(),
 startRace(){this.phase='countdown';this.player.totalDistance=-40;this.player.s=960;this.player.lateral=3.5;cars.forEach((c,i)=>{c.totalDistance=i-39;c.s=track.wrapS(c.totalDistance);c.lateral=i%2?3.5:-3.5;});},
 finishRace(){this.phase='finished'},returnToTitle(){this.phase='title'}};
doc.getElementById('btn-at').clickHandler=()=>game.transmission='AT';
doc.getElementById('btn-mt').clickHandler=()=>game.transmission='MT';
let realism=.5;
game.field=Array.from({length:40},(_,id)=>({number:id,name:'Driver '+id,car:'Car '+id,team:{name:'Team'}}));
installSeason(game,{getRealism:()=>realism,setRealism:v=>realism=v,format:v=>String(v),ordinal:v=>String(v),selectTrack:choice=>{track.id=typeof choice==="string"?choice:null;track.ironworks=choice===true},storage:save,doc});
game.season.begin();assert.equal(game.phase,"title");
assert.equal(doc.getElementById('season-menu-status').textContent,'5 RACES · 5 TRACKS');
doc.getElementById("season-continue").click();
const calendar=[['parkway',8],['iron',12],['golden',5],['silver',8],['black',4]];
for(const [round,[id,laps]] of calendar.entries()){
  const selected=()=>track.id??(track.ironworks?'iron':'parkway');
  assert.equal(selected(),id);
  assert.equal(game.timing.tourMode,'qualify');
  assert.equal(game.player.totalLaps,2);assert.equal(pack.group.visible,false);assert.equal(game.season.qualifying,true);
  game.season.green();assert.equal(player.totalDistance,0);
  game.currentLapTime=12;game.totalRaceTime=12;game.season.tick({lapCompleted:true});
  game.currentLapTime=11;game.totalRaceTime=23;game.season.tick({lapCompleted:true});
  const stored=readSeason(save);assert.equal(stored.stage,'race');assert.equal(stored.qualifying.best,11);
  assert.equal(stored.qualifying.track,id);
  if(round>=2){
    // An older save may already have a grid at Parkway for this round.
    const oldGrid={...stored,qualifying:{...stored.qualifying,track:"parkway"}};
    const oldResult=recordRace(oldGrid,expected);
    assert.equal(oldResult.results[round].track,"parkway");
    if(round<4)assert.equal(qualify(oldResult,[17,18],times).qualifying.track,calendar[round+1][0]);
  }
  if(round===0){game.returnToTitle();realism=.1;doc.getElementById("season-continue").click();assert.equal(realism,.5)}
  else game.startRace();
  if(round>0){game.returnToTitle();doc.getElementById('season-continue').click();}
  assert.equal(selected(),id);
  assert.equal(game.timing.tourMode,'race');
  assert.equal(game.raceResults.line,laps*track.totalLength);
  assert.equal(game.player.totalLaps,laps);
  assert.equal(pack.group.visible,true);assert.equal(game.season.qualifying,false);
  const order=[...cars.map(c=>({id:c.id,d:c.totalDistance})),{id:PLAYER,d:player.totalDistance}].sort((a,b)=>b.d-a.d).map(x=>x.id);
  assert.deepEqual(order,stored.grid);
  player.totalDistance=player.totalLaps*1000;game.finishRace(false);assert.equal(Object.keys(readSeason(save).results.at(-1).times).length,40);
  assert.equal(readSeason(save).results.length,round+1);assert.equal(readSeason(save).results.at(-1).track,stored.qualifying.track);
  if(round<4)game.startRace();
}
assert.equal(readSeason(save).stage,'complete');
assert.equal(standings(readSeason(save))[0].id,PLAYER);
game.returnToTitle();doc.getElementById("season-main").click();game.startRace();doc.getElementById("practice-parkway").click();assert.equal(player.totalLaps,8);assert.equal(game.season.qualifying,false);
console.log('Five qualifier/race transitions, save/resume, grid placement and quick-race isolation passed');

game.returnToTitle();game.season.begin();doc.getElementById("season-view").click();doc.getElementById("season-history-back").click();doc.getElementById("season-track").click();assert.equal(game.phase,"title");doc.getElementById("practice-parkway").click();assert.equal(game.season.view,"guide");assert.equal(game.menus.lastGuide,"parkway");doc.getElementById("guide-go").click();assert.equal(game.season.qualifying,true);assert.equal(game.player.totalLaps,8);game.season.green();for(let i=0;i<8;i++){game.currentLapTime=17;game.totalRaceTime=17*(i+1);game.season.tick({lapCompleted:true});}assert.equal(readSeason(save).results.length,5);game.returnToTitle();doc.getElementById("season-restart").click();assert.equal(readSeason(save).results.length,5);doc.getElementById("season-keep").click();assert.equal(readSeason(save).results.length,5);doc.getElementById("season-restart").click();doc.getElementById("season-clear").click();assert.equal(readSeason(save).results.length,0);console.log("Season menu, practice isolation and confirmed restart passed");

const untouched=save.getItem(STORAGE);
doc.getElementById('season-track').click();doc.getElementById('practice-iron').click();
assert.equal(game.phase,'title');assert.equal(game.season.view,'guide');assert.equal(game.menus.lastGuide,'iron');
doc.getElementById('guide-back').click();assert.equal(game.season.view,'tracks');
doc.getElementById('practice-iron').click();doc.getElementById('guide-go').click();
assert.equal(game.phase,'countdown');assert.equal(track.ironworks,true);assert.equal(player.totalLaps,12);
assert(!pack.group.visible);assert(!game.raceResults.enabled);game.season.green();
for(let i=1;i<=12;i++){
  game.currentLapTime=13;game.totalRaceTime=13*i;game.season.tick({lapCompleted:true});
  assert.equal(game.phase==='finished',i===12);
}
assert.equal(game.finishPosition.textContent,'13');
assert.equal(doc.getElementById('result-caption').textContent,'Best lap');
game.startRace();assert.equal(player.totalLaps,12);assert(track.ironworks);
game.returnToTitle();assert(!track.ironworks);assert.equal(save.getItem(STORAGE),untouched);
doc.getElementById('season-continue').click();assert.equal(player.totalLaps,2);assert(!track.ironworks);
game.returnToTitle();doc.getElementById('season-main').click();game.startRace();doc.getElementById('practice-parkway').click();
assert.equal(player.totalLaps,8);assert(!track.ironworks);assert(pack.group.visible);
console.log('Ironworks 12-lap solo finish, retry, season save and Parkway restoration passed');

game.returnToTitle();game.startRace();assert.equal(game.phase,'title');
doc.getElementById('practice-iron').click();
assert.equal(player.totalLaps,12);assert(track.ironworks&&pack.group.visible&&game.raceResults.enabled);
assert.equal(game.raceResults.line,12000);assert(game.timing.ironRace);
player.totalDistance=12000;game.totalRaceTime=153;game.finishRace(false);
assert.equal(game.raceResults.final.length,40);
game.startRace();assert.equal(player.totalLaps,12);assert(track.ironworks);
game.returnToTitle();assert(!track.ironworks);assert.equal(save.getItem(STORAGE),untouched);
console.log('Quick Race selection, 12-lap race, results and rematch passed');

for(const [id,n] of [['golden',5],['silver',8],['black',4]]){
  game.season.begin();doc.getElementById('season-track').click();
  doc.getElementById('practice-'+id).click();
  assert.equal(game.phase,'title');assert.equal(game.season.view,'guide');assert.equal(game.menus.lastGuide,id);
  doc.getElementById('guide-go').click();
  assert.equal(game.timing.tourVenue,id);assert.equal(player.totalLaps,n);
  assert(!pack.group.visible);assert(!game.raceResults.enabled);
  game.season.green();
  for(let i=1;i<=n;i++){
    game.currentLapTime=32;game.totalRaceTime=32*i;game.season.tick({lapCompleted:true});
    assert.equal(game.phase==='finished',i===n);
  }
  game.startRace();assert.equal(player.totalLaps,n);
  game.returnToTitle();assert.equal(game.timing.tourVenue,null);
  assert.equal(save.getItem(STORAGE),untouched);
  doc.getElementById('season-main').click();game.startRace();
  doc.getElementById('practice-'+id).click();
  assert.equal(game.phase,'countdown');assert.equal(game.timing.tourMode,'race');
  assert.equal(game.player.totalLaps,n);assert(pack.group.visible&&game.raceResults.enabled);
  assert.equal(game.raceResults.line,n*track.totalLength);
  player.totalDistance=n*track.totalLength;game.totalRaceTime=160;game.finishRace(false);
  assert.equal(game.raceResults.final.length,40);
  game.startRace();assert.equal(track.id,id);assert.equal(player.totalLaps,n);
  game.returnToTitle();assert.equal(save.getItem(STORAGE),untouched);
}
console.log('Golden State, Silver State and Blackwater practice, full grids, retries and season isolation passed');

const click=id=>doc.getElementById(id).click();
click('btn-track-practice');
assert.equal(game.season.view,'tracks');
assert.equal(doc.getElementById('btn-practice').hidden,false);
click('practice-back');
assert.equal(game.season.view,null);
game.startRace();
assert.equal(game.season.view,'quick');
assert.equal(doc.getElementById('btn-practice').hidden,true);
game.startRace(true);
assert.equal(game.season.view,'quick');
click('practice-back');
for(const fromSeason of [false,true]){
  if(fromSeason)game.season.begin();
  click(fromSeason?'season-track':'btn-track-practice');
  game.startRace(true);
  assert.equal(game.season.view,null);
  assert.equal(game.season.exitLabel(),'Track Practice');
  assert(!game.season.qualifying&&!game.raceResults.enabled);
  game.returnToTitle();
  assert.equal(game.season.view,'tracks');
  click('practice-golden');click('guide-go');
  assert.equal(game.season.exitLabel(),fromSeason?'Season Menu':'Main Menu');
  assert.equal(game.timing.tourVenue,'golden');
  game.season.green();
  for(let lap=1;lap<=5;lap++){
    game.currentLapTime=32;game.totalRaceTime=lap*32;game.season.tick({lapCompleted:true});
  }
  assert.equal(game.phase,'finished');
  click('change-track');
  assert.equal(game.season.view,'tracks');
  click('practice-back');
  assert.equal(game.season.view,fromSeason?'home':null);
  if(fromSeason)click('season-main');
  assert.equal(save.getItem(STORAGE),untouched);
}
console.log('Main and Season practice, drift drill and return navigation passed');
