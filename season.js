// Season state and controller, kept separate from the upstream game bundle.
export const PLAYER=39, ROUNDS=5, STORAGE="rollingstart.season.v1";
const ids=Array.from({length:40},(_,i)=>i);
const validOrder=order=>Array.isArray(order)&&order.length===40&&new Set(order).size===40&&order.every(id=>Number.isInteger(id)&&id>=0&&id<40);
export function newSeason(realism,transmission){
  return {version:1,realism,transmission,stage:"qualify",results:[],grid:null,qualifying:null};
}
export function readSeason(storage){
  try{
    const s=JSON.parse(storage.getItem(STORAGE));
    if(s?.version===1&&Number.isFinite(s.realism)&&s.realism>=0&&s.realism<=1&&["AT","MT"].includes(s.transmission)&&Array.isArray(s.results)&&s.results.length<=ROUNDS&&s.results.every(r=>validOrder(r.order)&&typeof r.dnf==="boolean")&&
       ((s.stage==="qualify"&&s.results.length<ROUNDS)||(s.stage==="race"&&s.results.length<ROUNDS&&validOrder(s.grid)&&Array.isArray(s.qualifying?.laps)&&s.qualifying.laps.length===2&&s.qualifying.laps.every(x=>Number.isFinite(x)&&x>0))||(s.stage==="complete"&&s.results.length===ROUNDS)))return s;
  }catch{}
  return null;
}
export function qualify(s,laps,rivalTimes){
  if(s.stage!=="qualify"||laps.length!==2||laps.some(x=>!Number.isFinite(x)||x<=0)||rivalTimes.length!==39||rivalTimes.some(x=>!Number.isFinite(x)||x<=0))throw Error("Invalid qualifying result");
  const best=Math.min(...laps);
  const grid=ids.slice().sort((a,b)=>(a===PLAYER?best:rivalTimes[a])-(b===PLAYER?best:rivalTimes[b])||a-b);
  return {...s,stage:"race",grid,qualifying:{laps: [...laps],best,position:grid.indexOf(PLAYER)+1}};
}
export function recordRace(s,order,dnf=false){
  if(s.stage!=="race"||!validOrder(order))throw Error("Invalid race result");
  if(dnf)order=order.filter(id=>id!==PLAYER).concat(PLAYER);
  const results=[...s.results,{order:[...order],dnf,grid:s.grid.indexOf(PLAYER)+1}];
  return {...s,results,stage:results.length===ROUNDS?"complete":"qualify",grid:null,qualifying:null};
}
export function standings(s){
  const rows=ids.map(id=>({id,points:0,wins:0,best:41,last:41}));
  for(const race of s.results)race.order.forEach((id,index)=>{
    const row=rows[id]; const place=index+1;
    if(id===PLAYER&&race.dnf)return;
    row.points+=40-index;row.wins+=Number(index===0);row.best=Math.min(row.best,place);row.last=place;
  });
  return rows.sort((a,b)=>b.points-a.points||b.wins-a.wins||a.best-b.best||a.last-b.last||a.id-b.id);
}
// The AI uses the same solo-racing pace controller as the main game.
// A flying start and two independent timed laps match the player's qualifier.
export function benchmarkRivals(pack,track,transmission,round){
  const dt=1/60;
  return pack.cars.map(source=>{
    const car={id:source.id,baseMaxSpeed:source.baseMaxSpeed,s:0,totalDistance:0,speed:64,lateral:0,targetLateral:0,laneTimer:1e6,crash:{height:0}};
    const solo=Object.create(Object.getPrototypeOf(pack));
    Object.assign(solo,{cars:[car],variation:round*.9,incidentAt:Infinity,mistake:-1,tow:new Float64Array(39),lateralSpeed:new Float64Array(39)});
    const dummy={s:0,totalDistance:0,speed:64,lateral:100,lateralVel:0,transmission};
    let best=Infinity,last=0,elapsed=0,completed=0;
    while(completed<2&&elapsed<180){
      dummy.s=car.s;dummy.totalDistance=car.totalDistance;dummy.speed=car.speed;
      solo.driveRival(dt,car,dummy,0,track,track.roadHalfWidth-2);
      const prev=car.totalDistance;car.totalDistance+=car.speed*dt;car.s=track.wrapS(car.totalDistance);elapsed+=dt;
      const line=(completed+1)*track.totalLength;
      if(car.totalDistance>=line){const crossing=elapsed-dt+dt*(line-prev)/(car.totalDistance-prev);best=Math.min(best,crossing-last);last=crossing;completed++;}
    }
    if(completed!==2||!Number.isFinite(best))throw Error("Unable to calculate AI qualifying lap");
    return best;
  });
}
// Apply the qualifying order to the exact original rolling-start slots.
export function placeGrid(game,order){
  const entries=[...game.aiPack.cars.map(car=>({id:car.id,car})),{id:PLAYER,car:game.player}];
  const slots=entries.map(({car})=>({distance:car.totalDistance,lateral:car.lateral})).sort((a,b)=>b.distance-a.distance);
  const map=new Map(entries.map(e=>[e.id,e.car]));
  order.forEach((id,i)=>{
    const car=map.get(id),slot=slots[i];
    car.totalDistance=slot.distance;car.s=game.track.wrapS(slot.distance);car.lateral=slot.lateral;
    if(id===PLAYER){car.lateralVel=0;car.syncTransform(game.track);}
    else{car.targetLateral=slot.lateral;game.aiPack.syncCarVisual(car,game.track,false);}
  });
  game.syncPlayerVisual();
}

export function installSeason(game,{getRealism,setRealism,format,ordinal,rivals,storage=localStorage,doc=document}){
  let saved=readSeason(storage),active=false,stage=null,laps=[],scored=false;
  const origStart=game.startRace.bind(game),origFinish=game.finishRace.bind(game),origTitle=game.returnToTitle.bind(game);
  const $=id=>doc.getElementById(id);
  const name=id=>id===PLAYER?"#41 REDLINE (YOU)":"#"+rivals[id].number+" "+rivals[id].sponsor;
  const persist=()=>{try{storage.setItem(STORAGE,JSON.stringify(saved))}catch{}};
  function titleLabel(){
    $("season-label").textContent=saved&&saved.stage!=="complete"?"Resume season":"Season";
    const next=saved&&saved.stage!=="complete"?"Race "+(saved.results.length+1)+"/5 · "+(saved.stage==="race"?"Grid set":"Qualifying"):"5 races · 2-lap qualifying";
    $("season-subtitle").textContent=next;
  }
  function setQualifying(on){
    game.season.qualifying=on;
    game.aiPack.group.visible=!on;
    doc.body.classList.toggle("qualifying",on);
    $("hud-time-label").textContent=on?"ELAPSED":"TIME";
  }
  function restoreNormal(){
    setQualifying(false);
    game.player.totalLaps=8;
    $("season-summary").classList.add("hidden");
    $("btn-finish-practice").classList.remove("hidden");
    $("btn-restart").querySelector("span").textContent="Race again";
    $("finish-screen").classList.remove("season-results");
    game.timing.record.classList.remove("hidden");
  }
  function renderRows(rows,playerRank){
    const holder=$("season-standings");holder.replaceChildren();
    const visible=rows.slice(0,5);
    if(playerRank>=5)visible.push(rows[playerRank]);
    for(const row of visible){
      const line=doc.createElement("div");line.className="season-row"+(row.id===PLAYER?" season-you":"");
      const label=doc.createElement("span"),score=doc.createElement("b");
      label.textContent=(rows.indexOf(row)+1)+". "+name(row.id);score.textContent=row.points+" pts";line.append(label,score);holder.append(line);
    }
  }
  function showSummary(kind){
    const panel=$("season-summary");panel.classList.remove("hidden");
    $("finish-screen").classList.add("season-results");
    $("btn-finish-practice").classList.add("hidden");
    const holder=$("season-standings");holder.replaceChildren();
    if(kind==="qualify"){
      $("season-result-title").textContent="RACE "+(saved.results.length+1)+" / 5 · QUALIFYING COMPLETE";
      $("season-result-detail").textContent="Grid position "+saved.qualifying.position+" / 40 · Best of 2 laps";
      $("btn-restart").querySelector("span").textContent="Start race";
    }else{
      const rows=standings(saved),rank=rows.findIndex(row=>row.id===PLAYER);
      $("season-result-title").textContent=saved.stage==="complete"?"SEASON COMPLETE":"RACE "+saved.results.length+" / 5 · CHAMPIONSHIP";
      const result=saved.results.at(-1),points=result.dnf?0:40-result.order.indexOf(PLAYER);
      $("season-result-detail").textContent="+"+points+" pts this race · Championship "+(rank+1)+"/40 · "+rows[rank].points+" pts";
      renderRows(rows,rank);
      $("btn-restart").querySelector("span").textContent=saved.stage==="complete"?"New season":"Next qualifying";
    }
  }
  function begin(){
    if(game.phase!=="title")return;
    if(!saved||saved.stage==="complete"){saved=newSeason(getRealism(),game.transmission);persist();}
    else{
      setRealism(saved.realism);
      $(saved.transmission==="AT"?"btn-at":"btn-mt").click();
    }
    active=true;game.startRace();
  }
  game.season={
    qualifying:false,begin,
    green(){
      if(!this.qualifying)return;
      const p=game.player;p.s=p.totalDistance=0;p.lateral=p.lateralVel=0;p.checkpointPassed=false;p.lap=1;p.speed=64;p.syncTransform(game.track);
      game.totalRaceTime=game.currentLapTime=game.raceTimer=0;game.syncPlayerVisual();
      game.hud.showCallout("QUALIFYING","2 TIMED LAPS · FASTEST LAP COUNTS",1600);
    },
    tick(event){
      if(!this.qualifying||scored)return;
      if(event.checkpointReached)game.timing.split(game.totalRaceTime);
      if(!event.lapCompleted)return;
      const lap=game.currentLapTime;laps.push(lap);game.timing.split(game.totalRaceTime,lap);game.currentLapTime=0;
      if(laps.length===1){game.hud.showCallout("FINAL LAP",format(lap)+" · LAP 1",1200);return;}
      scored=true;
      const times=benchmarkRivals(game.aiPack,game.track,saved.transmission,saved.results.length+1);
      saved=qualify(saved,laps,times);persist();titleLabel();
      game.timing.finish(false,saved.transmission);
      game.timing.record.classList.add("hidden");
      game.haptics.stop();game.stopRaceAudio();game.completedRace=false;game.phase="finished";game.hud.setVisible(false);
      game.finishHeader.textContent="QUALIFYING";
      game.finishPosition.textContent=ordinal(saved.qualifying.position);
      game.statTotalTime.textContent=format(game.totalRaceTime);
      game.statBestLap.textContent=format(saved.qualifying.best);
      game.statTopSpeed.textContent="—";
      showSummary("qualify");game.finishScreen.classList.remove("hidden");
    }
  };
  game.startRace=function(practice=false){
    if(practice){active=false;stage=null;restoreNormal();return origStart(true);}
    if(!active){stage=null;restoreNormal();return origStart(false);}
    if(saved.stage==="complete"){saved=newSeason(saved.realism,saved.transmission);persist();}
    stage=saved.stage;scored=false;laps=[];restoreNormal();
    setQualifying(stage==="qualify");
    game.player.totalLaps=stage==="qualify"?2:8;
    $("hud-time-label").textContent=(saved.results.length+1)+"/5 · "+(stage==="qualify"?"QUALIFY":"TIME");
    origStart(false);
    if(stage==="qualify"){
      game.raceTimer=0;game.player.lateral=0;game.player.syncTransform(game.track);
      game.aiPack.group.visible=false;
    }else placeGrid(game,saved.grid);
  };
  game.finishRace=function(dnf){
    if(active&&stage==="race"&&!scored){
      scored=true;
      const order=[...game.aiPack.cars.map(car=>({id:car.id,distance:car.totalDistance})),{id:PLAYER,distance:game.player.totalDistance}].sort((a,b)=>b.distance-a.distance).map(x=>x.id);
      saved=recordRace(saved,order,dnf);persist();titleLabel();
      origFinish(dnf);
      if(dnf)game.finishPosition.textContent="DNF";
      showSummary("race");
      return;
    }
    return origFinish(dnf);
  };
  game.returnToTitle=function(){active=false;stage=null;restoreNormal();origTitle();titleLabel();};
  $("btn-season").addEventListener("click",begin);
  titleLabel();
  return game.season;
}
