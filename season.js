import {tour} from "./tour.js?v=4";
import {RaceResults} from "./race-results.js?v=2";
// Season state and controller, kept separate from the upstream game bundle.
const schedule=["parkway","iron","golden","silver","black"];
export const PLAYER=39, ROUNDS=schedule.length, STORAGE="rollingstart.season.v1";
const seasonTrackCount=new Set(schedule).size;
const standardCourses={parkway:{name:"360 Parkway",laps:8},iron:{name:"Ironworks Speedway",laps:12},...tour};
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
// A rivalry is scored by finishing order, including old saves without times.
// Two non-finishers get no head-to-head decision. Points use the official table.
export function driverStats(results,id,rival){
  const {points,wins}=standings({results}).find(row=>row.id===id);
  const stats={starts:results.length,wins,points,top5:0,top10:0,ahead:0,behind:0};
  for(const race of results){
    const position=driver=>(driver===PLAYER&&race.dnf)||race.times?.[driver]===null
      ?Infinity:race.order.indexOf(driver)+1;
    const place=position(id),other=position(rival);
    if(place<=5)stats.top5++;
    if(place<=10)stats.top10++;
    if(place<other)stats.ahead++;
    if(place>other)stats.behind++;
  }
  return stats;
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
// Apply the qualifying order to the original starting slots.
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

export function installSeason(game,{getRealism,setRealism,format,ordinal,formatSpeed=mph=>Math.round(mph)+" MPH",selectTrack=()=>{},storage=localStorage,doc=document,hotLaps={}}){
  const courses={...standardCourses,...hotLaps};
  let saved=readSeason(storage),active=false,stage=null,laps=[],scored=false,menu=null,currentCourse="parkway";
  let practiceVenue="parkway",quickVenue="parkway",practiceFromSeason=false;
  const practiceLaps=()=>courses[practiceVenue].laps;
  function venue(id,kind){
    const iron=id==="iron",course=courses[id];
    const custom=!!(tour[id]||hotLaps[id]);
    selectTrack(custom?id:iron);
    game.timing.tourVenue=custom?id:null;
    game.timing.tourMode=kind==="track"?"practice":kind;
    doc.body.classList.toggle("tour-practice",custom);
    doc.body.classList.toggle("iron-practice",iron&&kind==="track");
    doc.body.classList.toggle("long-race",course.laps===12&&kind!=="qualify");
    game.timing.ironRace=iron&&kind==="race";
    currentCourse=id;
    $("game-canvas").setAttribute?.("aria-label",course.name+" "+({track:"track practice",qualify:"qualifying",drift:"drift practice",race:"race"}[kind]));
  }
  const origStart=game.startRace.bind(game),origFinish=game.finishRace.bind(game),origTitle=game.returnToTitle.bind(game);
  const tracker=game.raceResults=new RaceResults(game);
  const $=id=>doc.getElementById(id),visible=(id,on)=>$(id).classList.toggle("hidden",!on);

  const ui=game.menus;
  ui.courses(courses,hotLaps);
  const name=id=>"#"+game.field[id].number+" "+game.field[id].name;
  const persist=()=>{try{storage.setItem(STORAGE,JSON.stringify(saved))}catch{}};
  const completed=()=>saved?.results.length||0;
  const gridPos=()=>saved.grid.indexOf(PLAYER)+1;
  const rankLabel=position=>ordinal(position).replace(/\s+place$/i,"");
  const grid=()=>saved?.stage==="race";
  const done=()=>saved?.stage==="complete";
  const titleLabel=()=>{
    $("season-label").textContent=done()?"Season Results":"Season";
    $("season-subtitle").textContent=saved&&!done()?
      "Round "+(completed()+1)+" / 5 · "+(grid()?"Starting "+rankLabel(gridPos()):courses[nextTrack(saved)].name):"";
  };
  const nextLabel=()=>done()?"View Standings":grid()?"Start Race":"Start Qualifying";
  function score(){
    const rows=standings(saved),rank=rows.findIndex(r=>r.id===PLAYER);
    return {rank:rank+1,...rows[rank]}
  }
  function session(){
    const isSeason=stage==="qualify"||stage==="race";
    return {key:currentCourse,name:courses[currentCourse].name,mode:stage==="track"?"Practice":stage==="qualify"?"Qualifying":"Race",
      round:isSeason?completed()+1:0};
  }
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
    doc.body.classList.toggle("qualifying",on);$("hud-time-label").textContent="ELAPSED";
  }

  function restoreNormal(){
    tracker.clear();setQualifying(false);game.player.totalLaps=8;
    visible("season-summary",false);visible("race-results-panel",false);visible("race-result-tabs",false);
    visible("laps-band",true);visible("lap-results",true);visible("change-track",true);
    $("btn-restart").querySelector("span").textContent="Race Again";
    $("btn-finish-title").querySelector("span").textContent="Main Menu";
    $("finish-panel").classList.remove("solo-results","practice-results","season-results","finale");
    $("next-round").textContent="";$("result-caption").textContent="";
    $("stats-heading").textContent="Race stats";
    game.timing.record.classList.remove("hidden");
  }
  function pageTable(prefix,rows,value){
    const size=8,rank=rows.findIndex(r=>r.id===PLAYER);let page=Math.max(0,Math.floor(rank/size));
    const count=Math.max(1,Math.ceil(rows.length/size));
    function render(){
      const holder=$(prefix+"-rows");holder.replaceChildren();
      rows.slice(page*size,(page+1)*size).forEach((row,index)=>{
        const line=doc.createElement("button");line.className="result-row"+(row.id===PLAYER?" season-you":"");
        line.setAttribute("aria-haspopup","dialog");
        line.onclick=()=>ui.profile(row.id);
        const driver=game.field[row.id],details=prefix==="history"?[driver.car,driver.team.name]:[];
        for(const content of [String(page*size+index+1),name(row.id)+(row.id===PLAYER?" · You":""),...details,value(row)]){
          const item=doc.createElement("span");item.textContent=content;line.append(item);
        }
        holder.append(line);
      });
      $(prefix+"-page").textContent=(page+1)+" / "+count;
      $(prefix+"-prev").disabled=page===0;
      $(prefix+"-next").disabled=page===count-1;
    }
    $(prefix+"-prev").onclick=()=>{if(page>0){page--;render()}};
    $(prefix+"-next").onclick=()=>{if(page<count-1){page++;render()}};
    render();
  }
  function showRaceRows(rows){
    visible("race-result-tabs",true);visible("laps-band",false);
    function switchResults(personal){
      visible("race-results-panel",!personal);visible("lap-results",personal);
      $("race-order").setAttribute("aria-pressed",String(!personal));
      $("race-lap-toggle").setAttribute("aria-pressed",String(personal));
    }
    $("race-order").onclick=()=>switchResults(false);
    $("race-lap-toggle").onclick=()=>switchResults(true);
    switchResults(false);
    pageTable("race-results",rows,r=>r.time===null?"DNF":format(r.time));
  }
  let selectedRound=-1;
  function showHistory(which=-1){
    selectedRound=which;
    const count=completed(),race=saved?.results[which];
    $("rounds").replaceChildren();
    $("history-empty").hidden=!!count;
    $("history-start").hidden=!!count;
    $("history-start").querySelector("span").textContent=nextLabel();
    $("history-table").hidden=!count;
    $("history-page").parentElement.hidden=!count;
    if(!count){
      ui.banner("mode-heading","Standings");
      ui.focus("history-start");return
    }
    for(let j=-1;j<count;j++){
      const b=doc.createElement("button");b.textContent=j===-1?"Standings":"Race "+(j+1);
      b.setAttribute("aria-pressed",String(j===which));b.id="round-"+(j+1);
      b.onclick=()=>showHistory(j);$("rounds").append(b)
    }
    $("history-table").classList.toggle("positions-only",!!race&&!race.times);
    if(race){
      const key=race.track||"parkway";
      ui.banner("mode-heading","Past Race",{course:key,context:courses[key].name});
      $("history-heading").textContent="Finish time";
      pageTable("history",race.order.map(id=>({id,time:race.times?.[id]})),r=>r.time===undefined?"—":r.time===null?"DNF":format(r.time));
    }else{
      ui.banner("mode-heading","Standings");
      $("history-heading").textContent="Points";
      pageTable("history",standings(saved),r=>r.points);
    }
    ui.focus("round-"+(which+1))
  }
  function showMenu(view="home"){
    menu=view;active=view!=="quick";
    visible("title-screen",false);visible("season-screen",true);
    for(const [id,kind] of Object.entries({"season-home":"home","season-history":"history","course-guide":"guide","season-confirm":"confirm"}))visible(id,view===kind);
    const picking=view==="tracks"||view==="quick";
    visible("practice-tracks",picking);
    $("season-panel").dataset.view=view;
    if(picking){
      const quick=view==="quick";
      ui.banner("mode-heading",quick?"Quick Race":"Track Practice");
      $("btn-practice").hidden=quick;
      $("practice-back").querySelector("span").lastChild.textContent=quick||!practiceFromSeason?"Main Menu":"Season Menu";
      ui.focus("practice-"+(quick?quickVenue:practiceVenue));return
    }
    if(view==="guide"){
      ui.overview(practiceVenue,courses[practiceVenue]);ui.focus("guide-go");return
    }
    if(view==="history"){showHistory();return}
    const count=completed(),key=done()?schedule[ROUNDS-1]:nextTrack(saved);
    const race=courses[key],standing=count?score():null;
    const title=done()?(standing.rank===1?"Season Champion":rankLabel(standing.rank)+" overall"):race.name;
    const tag=done()?"":"Round "+(count+1)+" / 5";
    if(view==="confirm"){
      ui.banner("mode-heading",done()?"New Season":"Restart Season",{hero:true,course:key,name:title,tag});
      $("loss").textContent=done()?"This replaces the final standings and all five results.":grid()?"This clears the saved grid"+(count?" and all completed races.":"."):"This clears all completed races.";
      $("season-keep").textContent=done()?"Keep Results":"Keep Season";
      $("season-clear").textContent=done()?"New Season":"Restart Season";
      ui.focus("season-keep");return
    }
    const context=grid()?"Starting "+rankLabel(gridPos()):"";
    ui.banner("mode-heading","Season",{hero:true,course:key,name:title,tag,context});
    $("season-menu-status").textContent=done()?"Season complete":saved?tag:ROUNDS+" RACES · "+seasonTrackCount+" TRACKS";
    $("season-continue").querySelector("span").textContent=nextLabel();
    $("season-view").hidden=done();
    $("season-track").hidden=done();
    $("season-restart").hidden=!(count||grid());
    $("season-restart").textContent=done()?"New Season":"Restart Season";
    $("season-home").classList.toggle("complete",!!done());
    ui.focus("season-continue");
  }
  function closeMenu(){menu=null;visible("season-screen",false)}
  function mainMenu(){closeMenu();active=false;stage=null;visible("title-screen",true);titleLabel();ui.focus("btn-start")}
  function launch(kind){
    if(kind==="continue"){
      if(!saved){saved=newSeason(getRealism(),game.transmission);persist();}
      if(saved.stage==="complete")return;
      settings();stage=saved.stage;
    }else{if(kind!=="track")settings();stage=kind;}
    const id=stage==="track"?practiceVenue:nextTrack(saved);
    venue(id,stage);
    active=true;closeMenu();scored=false;laps=[];restoreNormal();
    setQualifying(stage==="qualify"||stage==="track");
    game.player.totalLaps=stage==="qualify"?2:courses[id].laps;
    $("hud-time-label").textContent=stage==="track"?(courses[id].short||(practiceVenue==="iron"?"IRONWORKS":"PRACTICE")):(saved.results.length+1)+"/5 · "+(stage==="qualify"?"QUALIFY":"RACE");
    origStart(false);
    if(game.season.qualifying){game.player.lateral=0;game.player.syncTransform(game.track);game.aiPack.group.visible=false;}
    else{placeGrid(game,saved.grid);tracker.start();}
    game.season.onRaceStarted?.(false);
  }
  function quick(id){
    quickVenue=id;active=false;stage=null;scored=false;closeMenu();restoreNormal();venue(id,"race");
    game.player.totalLaps=courses[id].laps;
    origStart(false);tracker.start();game.season.onRaceStarted?.(false);
  }

  function practiceMenu(fromSeason){
    practiceFromSeason=fromSeason;
    showMenu("tracks");
  }
  function exitView(){
    if(stage==="drift")return "tracks";
    return (stage==="track"?practiceFromSeason:active)?"home":"title";
  }
  function exitLabel(){
    return {tracks:"Track Practice",home:"Season Menu",title:"Main Menu"}[exitView()];
  }
  function back(){
    if(menu==="guide")showMenu("tracks");
    else if((menu==="tracks"&&practiceFromSeason)||menu==="history"||menu==="confirm")showMenu();
    else mainMenu();
  }
  function begin(){if(game.phase==="title")showMenu()}
  function finishHeading(title,round=""){
    const course=courses[currentCourse];
    ui.banner("results-heading",title,{course:currentCourse,context:round+course.name});
  }
  function showSummary(kind){
    visible("change-track",kind==="track");
    $("btn-finish-title").querySelector("span").textContent=exitLabel();
    const start=$("btn-restart").querySelector("span");
    if(kind==="qualify"||kind==="track"){
      const qual=kind==="qualify";
      $("finish-panel").classList.add("solo-results");
      finishHeading(qual?"Qualifying":"Track Practice",qual?"Round "+(completed()+1)+" / 5   ·   ":"");
      $("finish-panel").classList.toggle("practice-results",!qual);
      start.textContent=qual?"Start Race":"Retry";
      $("result-caption").textContent=qual?"Starting position":"Best lap";
      $("stats-heading").textContent=qual?"Best of two":"Practice stats";
      return;
    }
    const {rank,points,wins}=score(),last=saved.results.at(-1);
    const place=last.order.indexOf(PLAYER)+1;
    $("finish-panel").classList.add("season-results");
    visible("season-summary",true);
    $("stats-heading").textContent="Championship";
    ui.stats("season-summary",[["Rank",rankLabel(rank)],["Points",points],["Wins",wins]]);
    $("result-caption").textContent=last.dnf?"0 pts":format(game.totalRaceTime)+"   /   +"+(41-place)+" pts";
    if(done()){
      $("finish-panel").classList.add("finale");
      finishHeading(rank===1?"Season Champion":"Season Results");
    }else{
      finishHeading("Race Results","Round "+completed()+" / 5   ·   ");
      $("next-round").textContent="Next   /   "+courses[nextTrack(saved)].name;
    }
    start.textContent=done()?"View Standings":"Next Qualifying";
  }
  game.season={
    qualifying:false,begin,exitLabel,savedGear:()=>saved?.transmission,session,back,
    driverStats:(id,rival)=>driverStats(saved?.results||[],id,rival),
    get view(){return menu},
    changeRound(step){
      if(menu==="history"&&completed())showHistory(Math.max(-1,Math.min(completed()-1,selectedRound+step)))
    },
    menuPad:ui.pad,
    green(){
      if(!this.qualifying)return;
      const p=game.player;p.s=p.totalDistance=0;p.lateral=p.lateralVel=0;p.checkpointPassed=false;p.lap=1;p.speed=64;p.syncTransform(game.track);
      game.totalRaceTime=game.currentLapTime=0;game.syncPlayerVisual();
      game.hud.showCallout(stage==="track"?(hotLaps[practiceVenue]?"HOT LAPS":"TRACK PRACTICE"):"QUALIFYING",stage==="track"?practiceLaps()+" TIMED LAPS":"2 TIMED LAPS · FASTEST LAP COUNTS",1600);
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
      const bestLap=format(Math.min(...laps));
      game.finishPosition.textContent=stage==="track"?bestLap:ordinal(saved.qualifying.position);
      game.statTotalTime.textContent=format(game.totalRaceTime);game.statBestLap.textContent=bestLap;game.statTopSpeed.textContent=stage==="track"?formatSpeed(game.player.topSpeedMph):"";
      showSummary(stage);game.finishScreen.classList.remove("hidden");
    }
  };
  game.startRace=function(practice=false){
    if(practice){
      if(menu!=="tracks")return;
      closeMenu();active=false;stage="drift";scored=false;
      venue("parkway","drift");restoreNormal();
      const result=origStart(true);game.season.onRaceStarted?.(true);return result;
    }
    if(active){
      if(stage==="track")return launch(stage);
      if(done()){game.returnToTitle();showMenu("history");return;}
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
    else{
      finishHeading("Race Results");
    }
  };
  game.returnToTitle=function(){
    const destination=exitView();
    if(hotLaps[practiceVenue])practiceVenue="parkway";
    stage=null;scored=false;venue("parkway","race");restoreNormal();origTitle();titleLabel();
    if(destination==="tracks"){showMenu("tracks");ui.focus("btn-practice")}
    else if(destination==="home")showMenu();
    else mainMenu();
  };
  $("btn-season").addEventListener("click",begin);
  $("season-continue").onclick=()=>done()?showMenu("history"):launch("continue");
  $("season-restart").onclick=()=>showMenu("confirm");
  $("season-keep").onclick=()=>showMenu();
  $("season-clear").onclick=()=>{saved=newSeason(getRealism(),game.transmission);persist();titleLabel();showMenu()};
  $("season-view").onclick=()=>showMenu("history");
  $("history-start").onclick=()=>launch("continue");
  $("btn-track-practice").onclick=()=>practiceMenu(false);
  $("season-track").onclick=()=>practiceMenu(true);
  for(const id of schedule)$("practice-"+id).onclick=()=>{
    if(menu==="quick")quick(id);
    else{practiceVenue=id;showMenu("guide")}
  };
  for(const id of Object.keys(hotLaps))$("practice-"+id).onclick=()=>{
    if(menu!=="quick")return;
    practiceFromSeason=false;
    practiceVenue=quickVenue=id;
    launch("track");
  };
  $("guide-back").onclick=back;
  $("guide-go").onclick=()=>launch("track");
  $("practice-back").onclick=back;
  $("change-track").onclick=()=>{
    const view=stage==="track"&&!hotLaps[practiceVenue]?"tracks":"quick";
    game.returnToTitle();showMenu(view);
  };
  $("season-main").onclick=mainMenu;
  $("season-history-back").onclick=back;
  titleLabel();return game.season;
}
