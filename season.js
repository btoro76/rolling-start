import {tour} from "./tour.js?v=4";
import {RaceResults} from "./race-results.js?v=2";
// Season state and controller, kept separate from the upstream game bundle.
export const PLAYER=39, ROUNDS=5, STORAGE="rollingstart.season.v1";
const schedule=["parkway","iron","golden","parkway","parkway"];
const raceTracks=[...new Set(schedule)];
const courses={parkway:{name:"360 Parkway",laps:8},iron:{name:"Ironworks Speedway",laps:12},...tour};
function nextTrack(s){
  // A grid saved before multi-track seasons was already earned at Parkway.
  if(s?.stage==="race")return s.qualifying.track||"parkway";
  return schedule[s?.results.length||0]||"parkway";
}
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
  return {...s,stage:"race",grid,qualifying:{track:nextTrack(s),laps: [...laps],best,position:grid.indexOf(PLAYER)+1}};
}
export function recordRace(s,order,dnf=false,rows=null){
  if(s.stage!=="race"||!validOrder(order))throw Error("Invalid race result");
  if(dnf)order=order.filter(id=>id!==PLAYER).concat(PLAYER);
  const results=[...s.results,{order:[...order],dnf,track:nextTrack(s),grid:s.grid.indexOf(PLAYER)+1,...(rows?{times:Object.fromEntries(rows.map(r=>[r.id,r.time]))}:{})}];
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
      const prev=car.totalDistance;
      if(track.ironworks&&solo.advance)solo.advance(car,track,dt);
      else{car.totalDistance+=car.speed*dt;car.s=track.wrapS(car.totalDistance);}
      elapsed+=dt;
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

export function installSeason(game,{getRealism,setRealism,format,ordinal,rivals,formatSpeed=mph=>Math.round(mph)+" MPH",selectTrack=()=>{},storage=localStorage,doc=document}){
  let saved=readSeason(storage),active=false,stage=null,laps=[],scored=false,menu=null,confirmRestart=false,focusIndex=0;
  let practiceVenue="parkway",quickVenue="parkway";
  const practiceLaps=()=>courses[practiceVenue].laps;
  function venue(id,kind){
    const iron=id==="iron",course=courses[id];
    selectTrack(tour[id]?id:iron);
    game.timing.tourVenue=tour[id]?id:null;
    game.timing.tourMode=kind==="track"?"practice":kind;
    doc.body.classList.toggle("tour-practice",!!tour[id]);
    doc.body.classList.toggle("iron-practice",iron&&kind==="track");
    doc.body.classList.toggle("long-race",course.laps===12&&kind!=="qualify");
    game.timing.ironRace=iron&&kind==="race";
    $("finish-venue").textContent=course.name.toUpperCase();
    $("game-canvas").setAttribute?.("aria-label",course.name+" "+kind);
  }
  const origStart=game.startRace.bind(game),origFinish=game.finishRace.bind(game),origTitle=game.returnToTitle.bind(game);
  const tracker=game.raceResults=new RaceResults(game);
  const $=id=>doc.getElementById(id),visible=(id,on)=>$(id).classList.toggle("hidden",!on);
  const name=id=>id===PLAYER?"#41 REDLINE (YOU)":"#"+rivals[id].number+" "+rivals[id].sponsor;
  const persist=()=>{try{storage.setItem(STORAGE,JSON.stringify(saved))}catch{}};
  const titleLabel=()=>{
    $("season-label").textContent="Season";
    $("season-subtitle").textContent=saved?saved.stage==="complete"?"Season complete":"Race "+(saved.results.length+1)+"/5 · "+(saved.stage==="race"?"Grid set":"Qualifying"):"5 races · 2-lap qualifying";
  };
  const nextLabel=()=>!saved?"Start qualifying":saved.stage==="complete"?"Season complete":saved.stage==="race"?"Start race":"Start qualifying";
  function settings(){
    if(game.setup){
      game.setup.apply();
      if(saved&&(saved.realism!==getRealism()||saved.transmission!==game.transmission)){
        saved={...saved,realism:getRealism(),transmission:game.transmission};persist();
      }
      return;
    }
    if(saved){setRealism(saved.realism);$(saved.transmission==="AT"?"btn-at":"btn-mt").click();}
  }
  function setQualifying(on){
    game.season.qualifying=on;game.aiPack.group.visible=!on;
    doc.body.classList.toggle("qualifying",on);$("hud-time-label").textContent=on?"ELAPSED":"TIME";
  }
  function restoreNormal(){
    tracker.clear();setQualifying(false);game.player.totalLaps=8;
    visible("season-summary",false);visible("race-results-panel",false);visible("btn-finish-practice",true);
    $("btn-restart").querySelector("span").textContent="Race again";
    $("btn-finish-title").querySelector("span").textContent="Title screen";
    $("finish-screen").classList.remove("season-results","full-results","personal-results");
    game.timing.record.classList.remove("hidden");
  }
  function pageTable(prefix,rows,value){
    const size=8,rank=rows.findIndex(r=>r.id===PLAYER);let page=Math.max(0,Math.floor(rank/size));
    const count=Math.max(1,Math.ceil(rows.length/size));
    function render(){
      const holder=$(prefix+"-rows");holder.replaceChildren();
      rows.slice(page*size,(page+1)*size).forEach((row,index)=>{
        const line=doc.createElement("div");line.className="result-row"+(row.id===PLAYER?" season-you":"");
        for(const content of [String(page*size+index+1),name(row.id),value(row)]){
          const item=doc.createElement("span");item.textContent=content;line.append(item);
        }
        holder.append(line);
      });
      $(prefix+"-page").textContent=(page+1)+" / "+count;
      $(prefix+"-prev").disabled=page===0;$(prefix+"-next").disabled=page===count-1;
    }
    $(prefix+"-prev").onclick=()=>{if(page>0){page--;render();}};
    $(prefix+"-next").onclick=()=>{if(page<count-1){page++;render();}};
    render();
  }
  function showRaceRows(rows){
    $("finish-screen").classList.add("full-results");visible("race-results-panel",true);
    $("race-results-heading").textContent="FINAL CLASSIFICATION";
    $("race-lap-toggle").textContent="My laps";
    let personal=false;
    $("race-lap-toggle").onclick=()=>{personal=!personal;$("finish-screen").classList.toggle("personal-results",personal);$("race-lap-toggle").textContent=personal?"Race results":"My laps";$("race-results-heading").textContent=personal?"MY LAP TIMES":"FINAL CLASSIFICATION";};
    pageTable("race-results",rows,r=>r.time===null?"DNF":format(r.time));
  }
  const tourIds=Object.keys(tour);
  const trackButtons=()=>[...(menu==="tracks"?Object.keys(courses):raceTracks).map(id=>"practice-"+id),"practice-back"];
  function showMenu(view="home"){
    menu=view;active=view!=="quick";confirmRestart=false;focusIndex=0;
    visible("title-screen",false);visible("season-screen",true);visible("season-home",view==="home");visible("season-history",view==="history");
    $("season-menu-status").textContent=saved?saved.stage==="complete"?"5 / 5 RACES COMPLETE":"RACE "+(saved.results.length+1)+" / 5 · "+(saved.stage==="race"?"GRID SET":"QUALIFYING"):ROUNDS+" RACES · "+raceTracks.length+" TRACKS";
    const picking=view==="tracks"||view==="quick";
    visible("practice-tracks",picking);
    for(const id of tourIds)visible("practice-"+id,view==="tracks"||(view==="quick"&&raceTracks.includes(id)));
    $("practice-tracks").classList.toggle("all-tracks",view==="tracks");
    $("mode-heading").textContent=view==="quick"?"QUICK RACE":"SEASON MODE";
    $("venue-label").textContent=view==="quick"?"40 CARS":view==="tracks"?"TRACK PRACTICE":view==="history"||saved?.stage==="complete"?"CHAMPIONSHIP":courses[nextTrack(saved)].name.toUpperCase();
    $("practice-back").textContent=view==="quick"?"Main menu":"Season menu";
    if(picking)$("season-menu-status").textContent="SELECT A TRACK";
    $("season-continue").textContent=nextLabel();$("season-continue").disabled=saved?.stage==="complete";
    $("season-restart").textContent="Restart season";
    if(view==="history"){
      const select=$("season-history-select");select.replaceChildren();
      for(const [value,label] of [["standings","Championship standings"],...(saved?.results||[]).map((_,i)=>[String(i),"Race "+(i+1)+" · "+courses[saved.results[i].track||"parkway"].name])]){
        const option=doc.createElement("option");option.value=value;option.textContent=label;select.append(option);
      }
      select.value="standings";showHistory();
    }
  }
  function showHistory(){
    const which=$("season-history-select").value;
    if(which==="standings"){
      const rows=standings(saved||newSeason(getRealism(),game.transmission));
      $("history-heading").textContent="POINTS";
      pageTable("history",rows,r=>r.points+" pts");
    }else{
      const r=saved.results[Number(which)];
      $("history-heading").textContent="FINISH TIME";
      pageTable("history",r.order.map(id=>({id,time:r.times?.[id]})),r=>r.time===undefined?"—":r.time===null?"DNF":format(r.time));
    }
  }
  function closeMenu(){menu=null;visible("season-screen",false);}
  function mainMenu(){closeMenu();active=false;stage=null;visible("title-screen",true);titleLabel();}
  function launch(kind){
    if(kind==="continue"){
      if(!saved){saved=newSeason(getRealism(),game.transmission);persist();}
      if(saved.stage==="complete")return;
      settings();stage=saved.stage;
    }else{if(kind!=="track"||practiceVenue==="parkway")settings();stage=kind;}
    const id=stage==="track"?practiceVenue:stage==="drift"?"parkway":nextTrack(saved);
    venue(id,stage);
    active=true;closeMenu();scored=false;laps=[];restoreNormal();
    if(stage==="drift"){origStart(true);game.season.onRaceStarted?.(true);return;}
    setQualifying(stage==="qualify"||stage==="track");
    game.player.totalLaps=stage==="qualify"?2:courses[id].laps;
    $("hud-time-label").textContent=stage==="track"?(tour[id]?.short||(practiceVenue==="iron"?"IRONWORKS":"PRACTICE")):(saved.results.length+1)+"/5 · "+(stage==="qualify"?"QUALIFY":"TIME");
    origStart(false);
    if(game.season.qualifying){game.raceTimer=0;game.player.lateral=0;game.player.syncTransform(game.track);game.aiPack.group.visible=false;}
    else{placeGrid(game,saved.grid);tracker.start();}
    game.season.onRaceStarted?.(false);
  }
  function quick(id){
    quickVenue=id;active=false;stage=null;scored=false;closeMenu();restoreNormal();venue(id,"race");
    game.player.totalLaps=courses[id].laps;
    origStart(false);tracker.start();game.season.onRaceStarted?.(false);
  }
  function pickTrack(id){
    if(menu==="quick"){if(raceTracks.includes(id))quick(id);return;}
    practiceVenue=id;launch("track");
  }
  function back(){if(menu==="tracks"||menu==="history")showMenu();else mainMenu();}
  function begin(){if(game.phase==="title")showMenu();}
  function showSummary(kind){
    visible("season-summary",true);visible("btn-finish-practice",false);
    $("finish-screen").classList.add("season-results");
    $("btn-finish-title").querySelector("span").textContent="Season menu";
    if(kind==="qualify"){
      $("season-result-title").textContent="RACE "+(saved.results.length+1)+" / 5 · QUALIFYING COMPLETE";
      $("season-result-detail").textContent="Grid position "+saved.qualifying.position+" / 40 · Best of 2 laps";
      $("btn-restart").querySelector("span").textContent="Start race";
    }else if(kind==="track"){
      $("season-result-title").textContent="TRACK PRACTICE COMPLETE";
      $("season-result-detail").textContent=practiceLaps()+" timed laps · Season unaffected";
      $("btn-restart").querySelector("span").textContent="Practice again";
    }else{
      const rows=standings(saved),rank=rows.findIndex(r=>r.id===PLAYER),result=saved.results.at(-1);
      $("season-result-title").textContent=saved.stage==="complete"?"SEASON COMPLETE":"RACE "+saved.results.length+" / 5";
      $("season-result-detail").textContent="+"+(result.dnf?0:40-result.order.indexOf(PLAYER))+" pts · Championship "+(rank+1)+"/40 · "+rows[rank].points+" pts";
      $("btn-restart").querySelector("span").textContent=saved.stage==="complete"?"Season menu":"Next qualifying";
    }
  }
  game.season={
    qualifying:false,begin,savedGear:()=>saved?.transmission,
    menuKey(e){
      if(e.repeat)return !!menu;
      if(menu){
        if((menu==="tracks"||menu==="quick")&&["ArrowUp","ArrowDown"].includes(e.code)){
          e.preventDefault();
          const buttons=trackButtons().map($);
          const pos=buttons.indexOf(doc.activeElement);
          focusIndex=pos<0?0:(pos+(e.code==="ArrowDown"?1:buttons.length-1))%buttons.length;buttons[focusIndex].focus();return true;
        }
        if(e.code==="Escape"){e.preventDefault();back();return true;}
        if(e.code==="Enter"&&!["BUTTON","SELECT"].includes(e.target?.tagName)){e.preventDefault();if(menu==="home")launch("continue");else if(menu==="tracks"||menu==="quick")$("practice-parkway").click();return true;}
        return true;
      }
      if(game.phase==="finished"&&e.target?.tagName==="BUTTON"&&e.code==="Enter")return true;
      if(game.phase==="finished"&&["ArrowLeft","ArrowRight"].includes(e.code)&&!$("race-results-panel").classList.contains("hidden")){
        $(e.code==="ArrowLeft"?"race-results-prev":"race-results-next").click();return true;
      }
      return false;
    },
    menuPad(A){
      if(menu){
        if(A.pressed(1)){back();return true;}
        const buttons=(menu==="home"?["season-continue","season-view","season-track","season-drift","season-settings","season-restart","season-main"]:(menu==="tracks"||menu==="quick")?trackButtons():["history-prev","history-next","season-history-back"]).map($).filter(x=>!x.disabled);
        if(A.pressed(12)||A.pressed(13)){focusIndex=(focusIndex+(A.pressed(12)?-1:1)+buttons.length)%buttons.length;buttons[focusIndex]?.focus();}
        if(A.pressed(0))buttons[focusIndex]?.click();
        if(menu==="history"&&(A.pressed(4)||A.pressed(5))){const select=$("season-history-select");select.selectedIndex=Math.max(0,Math.min(select.options.length-1,select.selectedIndex+(A.pressed(5)?1:-1)));showHistory();}
        return true;
      }
      if(game.phase==="finished"&&!$("race-results-panel").classList.contains("hidden")&&(A.pressed(14)||A.pressed(15))){$(A.pressed(14)?"race-results-prev":"race-results-next").click();return true;}
      return false;
    },
    green(){
      if(!this.qualifying)return;
      const p=game.player;p.s=p.totalDistance=0;p.lateral=p.lateralVel=0;p.checkpointPassed=false;p.lap=1;p.speed=64;p.syncTransform(game.track);
      game.totalRaceTime=game.currentLapTime=game.raceTimer=0;game.syncPlayerVisual();
      game.hud.showCallout(stage==="track"?"TRACK PRACTICE":"QUALIFYING",stage==="track"?practiceLaps()+" TIMED LAPS":"2 TIMED LAPS · FASTEST LAP COUNTS",1600);
    },
    tick(event){
      if(!this.qualifying||scored)return;
      if(event.checkpointReached)game.timing.split(game.totalRaceTime);
      if(!event.lapCompleted)return;
      const lap=game.currentLapTime;laps.push(lap);game.timing.split(game.totalRaceTime,lap);game.currentLapTime=0;
      if(laps.length<(stage==="track"?practiceLaps():2))return;
      scored=true;
      if(stage==="qualify"){saved=qualify(saved,laps,benchmarkRivals(game.aiPack,game.track,saved.transmission,saved.results.length+1));persist();titleLabel();}
      game.timing.finish(false,game.transmission);game.timing.record.classList.add("hidden");
      game.haptics.stop();game.stopRaceAudio();game.completedRace=false;game.phase="finished";game.hud.setVisible(false);
      game.finishHeader.textContent=stage==="track"?"PRACTICE":"QUALIFYING";
      game.finishPosition.textContent=stage==="track"?practiceLaps()+" LAPS":ordinal(saved.qualifying.position);
      game.statTotalTime.textContent=format(game.totalRaceTime);game.statBestLap.textContent=format(Math.min(...laps));game.statTopSpeed.textContent=stage==="track"&&(game.track.ironworks||tour[practiceVenue])?formatSpeed(game.player.topSpeedMph):"—";
      showSummary(stage);game.finishScreen.classList.remove("hidden");
    }
  };
  game.startRace=function(practice=false){
    if(practice){if(active)return launch("drift");stage=null;venue("parkway","drift");restoreNormal();const result=origStart(true);game.season.onRaceStarted?.(true);return result;}
    if(active){
      if(stage==="track"||stage==="drift")return launch(stage);
      if(saved?.stage==="complete"){game.returnToTitle();return;}
      return launch("continue");
    }
    if(game.phase==="title")return showMenu("quick");
    quick(quickVenue);
  };
  game.finishRace=function(dnf){
    if(scored)return;
    const rows=tracker.finish(dnf);
    if(active&&stage==="race"&&rows){
      scored=true;saved=recordRace(saved,rows.map(r=>r.id),dnf,rows);persist();titleLabel();
    }
    origFinish(dnf);
    if(rows){const place=rows.findIndex(r=>r.id===PLAYER)+1;game.finishPosition.textContent=dnf?"DNF":ordinal(place);showRaceRows(rows);}
    if(active&&stage==="race")showSummary("race");
  };
  game.returnToTitle=function(){const wasActive=active;stage=null;scored=false;venue("parkway","race");restoreNormal();origTitle();titleLabel();if(wasActive)showMenu();else mainMenu();};
  $("btn-season").addEventListener("click",begin);
  $("season-continue").onclick=()=>launch("continue");
  $("season-restart").onclick=()=>{if(saved&&!confirmRestart){confirmRestart=true;$("season-restart").textContent="Confirm restart · clears results";return;}saved=newSeason(getRealism(),game.transmission);persist();titleLabel();showMenu();};
  $("season-view").onclick=()=>showMenu("history");
  $("season-track").onclick=()=>showMenu("tracks");
  $("practice-parkway").onclick=()=>pickTrack("parkway");
  $("practice-iron").onclick=()=>pickTrack("iron");
  for(const id of tourIds)$("practice-"+id).onclick=()=>pickTrack(id);
  $("practice-back").onclick=back;
  $("season-drift").onclick=()=>launch("drift");
  $("season-main").onclick=mainMenu;
  $("season-history-back").onclick=()=>showMenu();
  $("season-history-select").onchange=showHistory;
  titleLabel();return game.season;
}
