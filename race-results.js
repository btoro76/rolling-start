// Record real line crossings while the player races. If they finish before
// the rest, continue a copy of the AI simulation to the finish without
// changing the cinematic or the live cars. Never extrapolate from distances.
const PLAYER=39;
const ids=Array.from({length:40},(_,id)=>id);
export function crossingTime(before,after,line,start,dt){
  return before<line&&after>=line&&after>before?start+dt*(line-before)/(after-before):null;
}
export class RaceResults{
  constructor(game){this.game=game;this.clear();}
  clear(){this.enabled=false;this.times=new Array(40).fill(null);this.previous=[];this.final=null;}
  start(){this.clear();this.enabled=true;this.line=this.game.track.totalLength*this.game.player.totalLaps;}
  cars(){return [...this.game.aiPack.cars.map(car=>({id:car.id,car})),{id:PLAYER,car:this.game.player}];}
  beforeStep(){if(this.enabled&&!this.final)this.previous=this.cars().map(({id,car})=>[id,car.totalDistance]);}
  afterStep(dt,time){
    if(!this.enabled||this.final)return;
    const before=new Map(this.previous);
    for(const {id,car} of this.cars()){
      if(this.times[id]!==null)continue;
      const hit=crossingTime(before.get(id),car.totalDistance,this.line,time-dt,dt);
      if(hit!==null)this.times[id]=hit;
    }
  }
  finish(dnf=false){
    if(this.final)return this.final;
    if(!this.enabled)return null;
    const game=this.game,track=game.track;
    if(dnf)this.times[PLAYER]=null;
    else if(this.times[PLAYER]===null)this.times[PLAYER]=game.totalRaceTime;
    // Copy plain per-car physics, wear and crash state; replace only graphics.
    const damage={reset(){},contact(){}};
    const pack=Object.create(Object.getPrototypeOf(game.aiPack));
    Object.assign(pack,game.aiPack,{
      cars:game.aiPack.cars.filter(c=>this.times[c.id]===null).map(c=>({...c,
        draftRun:c.draftRun?{...c.draftRun}:undefined,
        raceWear:c.raceWear?{...c.raceWear}:undefined,
        crash:Object.assign(Object.create(Object.getPrototypeOf(c.crash)),c.crash),
        visual:{damage}})),
      tow:Float64Array.from(game.aiPack.tow),lateralSpeed:Float64Array.from(game.aiPack.lateralSpeed),
      contactTimer:Float64Array.from(game.aiPack.contactTimer),slowing:[...game.aiPack.slowing],
      playerDamage:null,incidentAt:Infinity,mistake:-1,skid:-1,wallStrike:null,syncCarVisual(){}
    });
    // The player has left the competing field. Preserve relative race pace
    // without a phantom player collision or a huge artificial gap correction.
    const dummy={finished:true,s:0,totalDistance:game.player.totalDistance,speed:game.player.speed,lateral:100,lateralVel:0,transmission:game.player.transmission,crash:{height:0}};
    let elapsed=game.totalRaceTime;
    const dt=1/30,deadline=elapsed+240;
    while(pack.cars.length&&elapsed<deadline){
      const old=pack.cars.map(c=>c.totalDistance);
      const leader=Math.max(...pack.cars.map(c=>c.totalDistance));
      dummy.totalDistance=leader;dummy.s=track.wrapS(leader);
      pack.update(dt,track,dummy,true);
      pack.cars.forEach((c,i)=>{
        const hit=crossingTime(old[i],c.totalDistance,this.line,elapsed,dt);
        if(hit!==null)this.times[c.id]=hit;
      });
      pack.cars=pack.cars.filter(c=>this.times[c.id]===null);
      elapsed+=dt;
    }
    const remaining=new Map(pack.cars.map(c=>[c.id,c.totalDistance]));
    remaining.set(PLAYER,game.player.totalDistance);
    this.final=ids.map(id=>({id,time:this.times[id]})).sort((a,b)=>{
      if(a.time!==null&&b.time!==null)return a.time-b.time||a.id-b.id;
      if(a.time!==null)return -1;if(b.time!==null)return 1;
      return (remaining.get(b.id)||0)-(remaining.get(a.id)||0)||a.id-b.id;
    });
    return this.final;
  }
}
