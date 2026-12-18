import {installSettings} from "./settings.js?v=7";
import {trackSelector} from "./ironworks.js?v=7";
import * as Drafting from "./drafting.js?v=2";
import {installSeason} from "./season.js?v=19";
// The upstream standalone game contains embedded assets and a compiled module.
// Keep that bundle intact; apply the exact, checked changes below before it runs.
const edits = [
  ['class Zc{', `
// 0 = original arcade physics; 1 = grip-limited, speed-sensitive handling.
const slipstream=globalThis.RollingDraft;
let realism=.5;
try{
  const level=localStorage.getItem("rollingstart.realism");
  if(level?.trim()&&Number.isFinite(Number(level)))realism=Nt(Number(level),0,1);
}catch{}
const realMix=(arcade,sim)=>Ds(arcade,sim,realism);
// On Ironworks the shorter low line scrubs speed sooner in a drift.
// Ease into the change with banking, and cap the outside benefit before the wall.
function ironDriftSpeed(sample,lateral,gas){
  const lane=Nt(lateral,-9,8);
  const inside=JA(-lane,1,9);
  const offset=lane*.37+inside*(1.05-1.55*JA(gas,.82,1));
  return 81.25+JA(sample.bank,.10,.51)*offset;
}
// Silver State has two linked corners on the return leg. The first pair
// is faster. Blend the extra load in by arc length and local curvature.
function silverLoad(track,e,level){
  const lap=e.s/track.totalLength,k=Math.abs(e.curvature);
  const back=JA(lap,.625,.68)*(1-JA(lap,.87,.915));
  return Ds(.29+.32*level,1,back)*(.70*JA(k,.0029,.0057)+.30*JA(k,.0057,.0085));
}
// A brake tap alone earns nothing. The rear must actually step out into
// the corner. Too little yaw or too much sideways travel still scrubs speed.
function silverSlide(car,e,angle){
  if(!car.isDrifting||car.slideDirection*e.curvature<=0)return 0;
  const yaw=-angle*car.slideDirection;
  return JA(car.rearSlip,.23,.56)*JA(yaw,.07,.19)*(1-JA(yaw,.46,.66));
}
// Fourth-gear speed in clean air. Blackwater's long banks build sustained
// drag progressively, with the largest loss at the two tightest apexes.
const blackTop=205/Wr;
function blackScrub(sample){
  const k=Math.abs(sample.curvature);
  return (8.5*JA(k,.00085,.00215)+5.5*JA(k,.0025,.0045))/Wr;
}
function blackTarget(car,sample){
  const deficit=Math.max(0,92.5-realRivalBase(car.baseMaxSpeed));
  // Keep rival variation on the straights and let the banking compress the pack.
  const drag=blackScrub(sample);
  return blackTop-drag-Ds(.37,.035,JA(drag,0,6))*deficit;
}
function realGrip(sample){return 15.2*Math.cos(sample.bank)}
// Track coordinates are compressed compared with full-size racing circuits.
// Calibrate the lateral demand to the existing game's world scale, not raw SI metres.
const realCurveDemand=sample=>sample.curvature*.30;
// Preserve the arcade field below 25%. At 25% close 30% of the gap to
// the front runners; at 100% close 65%, primarily by lifting the backmarkers.
const realFieldCompression=()=>realism<.25?0:.30+.35*(realism-.25)/.75;
const realRivalBase=pace=>pace+Math.max(0,92.5-pace)*realFieldCompression();
// Ironworks: spread rivals across three grooves, with more speed on the
// longer outside arc. The same controller runs qualifying and race traffic.
function ironTarget(car,turn,autoPenalty){
  const level=JA(realism,.65,1);
  const deficit=Math.max(0,92.5-realRivalBase(car.baseMaxSpeed));
  const straight=92.8-autoPenalty-.62*deficit;
  const apex=84.45-autoPenalty-.62*deficit-7.4*level+
    Nt(car.lateral,-9,9)*.37+(car.id%5-2)*.22;
  return Ds(straight,apex,turn);
}
function ironLine(car,variation){
  const groove=[-7.2,.1,7.2][(car.id*7+Math.floor(car.id/4))%3];
  return groove+1.15*Math.sin(car.totalDistance*.007+variation+car.id*3.1);
}
// Golden State: preserve straight-line pace, then lift progressively for
// the coastal esses and inland right. Both qualifying and race AI look ahead.
function goldenTarget(car,sample,turn,autoPenalty){
  const bend=JA(Math.abs(sample.curvature),.0045,.010);
  return realRivalBase(car.baseMaxSpeed)-autoPenalty-turn*(7+car.id%4*1.6)-bend*5.6;
}
function realCurveSpeed(sample){
  const k=Math.abs(realCurveDemand(sample));
  return k<.00005?98:Math.min(98,Math.sqrt(Math.max(5,realGrip(sample)-Math.sign(sample.curvature)*Math.sin(sample.bank)*9.81)/k));
}
// Race-only tire condition and sustainable pace. Every AI has an independent
// race-day profile; driver-induced wear for the player is deterministic.
function raceWearProfile(seed,id,level,length,laps=8,player=false){
  let state=(seed^Math.imul(id+1,0x9e3779b9))>>>0;
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  const strength=level<.25?0:.38+.62*(level-.25)/.75;
  const form=(random()-.5)*.034*strength;
  const durability=.82+random()*.36;
  const phase=random()*Math.PI*2,period=1.1+random()*1.6;
  const fadeStart=.28+random()*.36;
  const fadeChance=random();
  const fade=(fadeChance<.34?.008+random()*.010:.001+random()*.004)*strength;
  return {strength,length:length*laps,distance:0,wear:0,player,
    form:player?0:form,durability:player?1:durability,phase,period,fadeStart,fade:player?0:fade};
}
function advanceRaceWear(p,dt,speed,load){
  if(!p||!p.strength||dt<=0)return;
  const distance=Math.max(0,speed)*dt;
  p.distance+=distance;
  p.wear=Nt(p.wear+distance/p.length*(.24+.66*Nt(load,0,1.5))*p.durability*p.strength,0,1);
}
const raceGrip=p=>p?1-.16*p.wear:1;
const raceSpeed=p=>p?1-.070*p.wear:1;
const racePower=p=>p?1-.08*p.wear:1;
function rivalRacePace(p){
  if(!p||!p.strength)return 1;
  const progress=Nt(p.distance/p.length,0,1);
  const fade=JA(progress,p.fadeStart,1)*p.fade;
  const wave=Math.sin(progress*Math.PI*2*p.period+p.phase)*.006*p.strength;
  return raceSpeed(p)+p.form+wave-fade;
}
class Zc{`],
  ['this.gasAmount=i?0:g;const E=', 'this.gasAmount=i?0:g;if(!i&&this.draftRun)slipstream.advance(this.draftRun,this,A,g,w,this.crash.landed||this.wallRecovery>0);if(!i&&this.raceWear){const load=.26+.18*g+.42*w+.55*this.rearSlip+.14*Math.abs(this.steerInput)+.28*Math.min(1,Math.abs(realCurveDemand(e)*this.speed*this.speed)/15.2)+.24*Math.min(1,Math.abs(this.lateralVel)/12);advanceRaceWear(this.raceWear,A,this.speed,load)}const E='],
  ['this.steerInput=Pt(this.steerInput,B,D,A)', 'this.steerInput=Pt(this.steerInput,B,realMix(D,E?6.5:B===0?5:6),A)'],
  ['this.rotationImpulse=1.25+1.65*this.frontLoad+2.45*this.shiftKick', 'this.rotationImpulse=(1.25+1.65*this.frontLoad+2.45*this.shiftKick)*realMix(1,.55)'],
  ['(1-.65*Rt)*this.rearSlip*(5*VA*bA+4.7*this.shiftKick+4*w)', '(1-.65*Rt)*this.rearSlip*(5*VA*bA+4.7*this.shiftKick+4*w)*realMix(1,.45)'],
  ['(this.isDrifting?12:8.5)*Math.min(1,this.speed/6)', 'realMix(this.isDrifting?12:8.5,this.isDrifting?3.4:1.8)*Math.min(1,this.speed/6)'],
  ['const oA=38-25*Math.max(0,W-this.frontLoad)', 'const oA=realMix(38-25*Math.max(0,W-this.frontLoad),13.5-3*Math.abs(this.steerInput))*raceGrip(this.raceWear)'],
  ['Ds(oA,18,h)*A', 'Ds(oA,realMix(18,8),h)*A'],
  // The game compresses extra distance around the outside. Scale the lane
  // radius difference too, so a grip-limited high line cannot dominate.
  // Only the Ironworks player sample changes, never the track or its timing.
  ['const e=s.sampleAt(this.s),Q=(t.right?', 'const e=s.sampleAt(this.s);if(s.ironworks)e.curvature/=1-.64*e.curvature*this.lateral*Math.cos(e.bank);const Q=(t.right?'],
  // Retain the outside lane's extra distance all the way to the wall.
  ['*(1-JA(X,s.roadHalfWidth-2,s.roadHalfWidth));return this.advance', '*(s.ironworks&&this.lateral>0?1:1-JA(X,s.roadHalfWidth-2,s.roadHalfWidth));return this.advance'],
  ['this.gear===4?yB[this.transmission]/3.6:bc[this.gear]', 'this.gear===4?(this.blackwater?blackTop:yB[this.transmission]/3.6):bc[this.gear]'],
  ['resetForRollingStart(A,t){this.crash.reset()', 'resetForRollingStart(A,t){this.blackwater=A.id==="black";this.crash.reset()'],
  // Scale down drift assistance above 55%. At high throttle, rear slip
  // consumes lateral grip and reduces the arcade steering correction.
  ['q=V*Math.max(0,this.speed-81.25)*2.15', `silverLevel=s.id==="silver"?JA(realism,.55,.90):0,
    silver=s.id==="silver"?silverLoad(s,e,silverLevel):0,
    power=silver?JA(g,.8,1):0,
    wheelspin=power?JA(silver,.04,.49)*silverLevel*power*this.rearSlip*JA(this.speed,64,78):0,
    slide=silver?silverSlide(this,e,F)*(1-silverLevel*(.20+.30*power)):0,
    push=silver*g*g*(1-slide)*JA(this.speed,68,81),
    q=V*Math.max(0,this.speed-(s.ironworks?ironDriftSpeed(e,this.lateral,g):81.25+slide*(7-3*silverLevel)))*2.15`],
  // The manual gearbox retains its extra top speed on the straights.
  ['cA=_*8.8*(1-T)', `cA=s.id==="black"?blackScrub(e):Math.max(
    _*(8.8*(1-T)*(1-realism)+(s.ironworks?Nt((7-this.lateral)*.32,0,5.5):0)),
    silver*((9+5*g*g)*(1-.93*slide)+silverLevel*Math.max(0,LA-yB.AT/3.6)))`],
  // Less steering authority under power when the front tires are overloaded.
  ['const vA=this.steerInput*W*20.5','const vA=this.steerInput*W*20.5*(1-.16*push)'],
  ['this.gear===4?1.25:1.7*z','this.gear===4?(this.blackwater?2:1.25):1.7*z'],
  ['LA-cA+7*this.wake', 'LA*raceSpeed(this.raceWear)-cA+(this.draftRun?slipstream.bonus(this.draftRun,this.wake):realMix(7,2.2)*this.wake)'],
  ['(VA+6*this.wake)*(1-.53*V)*A', '(VA*realMix(1,.55)*racePower(this.raceWear)+(this.draftRun?.remaining>0?7*this.draftRun.boostScale:realMix(6,2.6)*this.wake*(this.draftRun?.draftScale??1)))*(1-.53*V)*A'],
  // Raise the original 98 m/s ceiling just enough for manual fourth at +20 mph.
  ['this.speed=Nt(this.speed,0,98);const gA=', 'this.speed=Nt(this.speed,0,this.draftRun?100+10*Math.max(0,this.draftRun.boostScale-1):98);const gA='],
  ['this.crash.flying)return this.isDrifting=this.isDrafting=', 'this.crash.flying)return this.draftRun&&slipstream.reset(this.draftRun),this.isDrifting=this.isDrafting='],
  ['-rA*A}', '-rA*realMix(1,1.4)*A}'],
  ['this.lateralVel=Pt(this.lateralVel,u,$,A),this.lateral+=this.lateralVel*A', `if(i||realism===0)this.lateralVel=Pt(this.lateralVel,u,$,A);else{
    const arcadeVelocity=Pt(this.lateralVel,u,$,A);
    const grip=realGrip(e)*raceGrip(this.raceWear)*Math.sqrt(Math.max(.18,1-(.78*w)**2-(.22*g)**2))*(1-.38*this.rearSlip*(1-slide))
      *(1-.39*push)*(1-.19*wheelspin);
    const roadDemand=realCurveDemand(e)*this.speed*this.speed+Math.sin(e.bank)*9.81;
    const steer=this.steerInput/(1+Math.max(0,this.speed-25)*.003);
    const tyre=Nt(steer*grip*1.36-this.lateralVel*1.35,-grip,grip);
    const simVelocity=Nt(this.lateralVel+(tyre-roadDemand)*A,-32,32);
    this.lateralVel=Ds(arcadeVelocity,simVelocity,realism+(1-realism)*wheelspin);
    this.speed=Math.max(0,this.speed-realism*Math.max(0,Math.abs(roadDemand)-grip)*.24*A);
  }this.lateral+=this.lateralVel*A`],
  ['this.speed*=1-Nt(.07+iA*.011,.07,.36)', 'this.speed*=1-Nt(realMix(.07,.12)+iA*realMix(.011,.016),realMix(.07,.12),realMix(.36,.58))'],
  ['X>s.roadHalfWidth&&(this.speed-=8*A)', 'X>s.roadHalfWidth&&(this.speed-=realMix(8,13)*A)'],
  // Observe before advancing the field so the player and rivals use the same snapshot.
  ['update(A,t,s,i){this.wallStrike=null,i&&', 'update(A,t,s,i){if(i&&s.draftRun)slipstream.scan(s.draftRun,s,this.cars,null,t.totalLength);this.wallStrike=null,i&&'],
  ['playerCollisionIntensity:a,draftFactor:M', 'playerCollisionIntensity:a,draftFactor:s.draftRun?s.draftRun.strength:M'],
  ['const E=this.resolveContact(s,Q,g,t,e,A);a=Math.max(a,E)', 'const E=this.resolveContact(s,Q,g,t,e,A);if(E>0&&Q.draftRun)slipstream.reset(Q.draftRun);a=Math.max(a,E)'],
  ['this.slowing[B]=!1;const E=this.lateralSpeed[B]', 'this.slowing[B]=!1;Q.draftRun&&slipstream.reset(Q.draftRun);const E=this.lateralSpeed[B]'],
  ['S=0,c=1/0;for(const l of this.cars)', 'S=0,c=1/0;if(t.draftRun)D=slipstream.rival(t.draftRun,t,this.cars,s,a,A,D,M);for(const l of this.cars)'],
  ['this.tow[e]=qi(this.tow[e],S,S>this.tow[e]?3:.9,A),C=Math.min(c,C+this.tow[e]*2.8)', 'if(t.draftRun){S=t.draftRun.strength;this.tow[e]=qi(this.tow[e],S,S>this.tow[e]?7:2.4,A);C=Math.min(c,C+slipstream.bonus(t.draftRun,this.tow[e]))}else{this.tow[e]=qi(this.tow[e],S,S>this.tow[e]?3:.9,A),C=Math.min(c,C+this.tow[e]*2.8)}'],
  ['n=qi(t.speed,Math.max(0,C),m?2.9:1.55,A)', 'n=qi(t.speed,Math.max(0,C),m?2.9:t.draftRun?.remaining>0?4:1.55,A)'],
  ['+t.baseMaxSpeed-w-B*(7+e%4*1.6)', '+(a.id==="golden"?goldenTarget(t,Q,B,w):a.id==="black"?blackTarget(t,Q):a.ironworks?ironTarget(t,B,w):realRivalBase(t.baseMaxSpeed)-w-B*(7+e%4*1.6))'],
  ['let D=t.targetLateral+Math.sign(Q.curvature)*B*(2+e%3),S=0', 'let D=a.ironworks?ironLine(t,this.variation):t.targetLateral+Math.sign(Q.curvature)*B*(2+e%3),S=0'],
  ['advance(A,t,s){A.totalDistance+=A.speed*s,A.s=t.wrapS(A.totalDistance)', 'advance(A,t,s){let ratio=1;if(t.ironworks){const sample=t.sampleAt(A.s);const k=sample.curvature/(1-.64*sample.curvature*A.lateral*Math.cos(sample.bank));ratio+=Nt(k*A.lateral*.48,-.04,.04)}A.totalDistance+=A.speed*s*ratio,A.s=t.wrapS(A.totalDistance)'],
  ['C+=1.1*Ps(-g,100,290)-1.5*Ps(g,250,480)', 'C+=a.id==="black"?0:(1-realism)*(1.1*Ps(-g,100,290)-1.5*Ps(g,250,480))+realism*.8,t.raceWear&&advanceRaceWear(t.raceWear,A,t.speed,.23+.48*B+.22*Ps(t.speed-C,0,8)),C*=rivalRacePace(t.raceWear)*(a.rivalPace??1)'],
  ['this.key="rollingstart.777.8laps.v1."+A', 'this.key=(this.tourVenue?"rollingstart."+this.tourVenue+"."+(this.tourMode||"practice")+".v1.":t===12?(this.ironRace?"rollingstart.ironworks.race.12.v1.":"rollingstart.ironworks.practice.12.v1."):"rollingstart.777.8laps.v1.")+A+(realism?(".realism."+Math.round(realism*100)):"")+(this.setupKey||"")'],
  ['Array.isArray(s)&&s.length===16&&s.every((i,a)=>Number.isFinite(i)', 'Array.isArray(s)&&s.length===2*t&&s.every((i,a)=>Number.isFinite(i)'],
  ['const s=!A&&this.splits.length===16&&(!this.best.length||this.splits[15]<this.best[15])','const last=this.rows.length*2-1,s=!A&&last>=7&&this.splits.length===last+1&&(!this.best.length||this.splits[last]<this.best[last])'],
  ['this.best.length?Gr(this.best[15]):','this.best.length?Gr(this.best[last]):'],
  // One elapsed clock for races, qualifying and practice. Keep halfway
  // splits for personal records without stopping play or triggering a banner.
  ["v(this,\"raceTimer\",45);", ""],
  ["this.raceTimer=45,this.totalRaceTime=0", "this.totalRaceTime=0"],
  ["this.raceTimer,this.currentLapTime", "this.totalRaceTime,this.currentLapTime"],
  ["yQ(this.timerEl,e.toFixed(2)),this.timerEl.classList.toggle(\"low-time\",e<=10)", "yQ(this.timerEl,Gr(e))"],
  ["timeLeft:this.raceTimer,", ""],
  ["timeLeft:g,", ""],
  ["&&g>4)return this.closing", ")return this.closing"],
  ["||g<=3.5&&!w", ""],
  ["g.checkpointReached){const c=this.timing.split(this.totalRaceTime);this.raceTimer+=12;const o=c!==null?`+12s  ·  ${zQ(c)} VS BEST`:\"TIME EXTENSION  +12s\";this.hud.showCallout(\"CHECKPOINT!\",o,1350,c!==null&&c<=0?\"flash-fast\":\"flash\"),this.audio.playCheckpointJingle()}", "g.checkpointReached)this.timing.split(this.totalRaceTime);"],
  ["this.raceTimer+=15;const o=", "const o="],
  ["Y=c!==null?`+15s  ·  ${zQ(c)} VS BEST`:\"TIME EXTENSION  +15s\"", "Y=c!==null?`${zQ(c)} VS BEST`:\"\""],
  [",this.audio.playCheckpointJingle()}}this.raceTimer<=0&&this.phase===\"racing\"&&(this.raceTimer=0,this.finishRace(!0))", "}}"],
  ['A.speed=88,A.syncTransform', 'A.speed=realMix(88,67),A.syncTransform'],
  ['this.currentLapTime>12)', 'this.currentLapTime>realMix(12,22))'],
  // The pause help opens on the active device. Preserve the original credits.
  ['["Title units","U"]]),', '["Title units","U"]]),RQ([["Steer","◀|▶"],["Throttle","Gas"],["Slow down","Brake"],["Camera","Cam"],["Shift down","−"],["Shift up","+"],["Pause","Ⅱ"],["Retry","Ⅱ|Retry"]]),'],
  ['<button>Keyboard</button><button>Credits</button>', '<button>Keyboard</button><button>Touch</button><button>Credits</button>'],
  ['this.showPage(document.body.classList.contains("gamepad")?0:1)', 'this.showPage(document.body.classList.contains("touch-layout")?2:document.body.classList.contains("gamepad")?0:1)'],
  ['a=this.pad.connected?"R1":"S",M=A.s', 'a=this.setup?.mode()==="Touch"?"+":this.pad.connected?"R1":"S",M=A.s'],
  ['this.lastRun.textContent=t+"  RETRY', 'this.lastRun.textContent=this.setup?.mode()==="Touch"?"Ⅱ  MENU  /  RETRY CORNER":t+"  RETRY'],
  ['this.lastFrameTime=A,this.pause.open)return','this.lastFrameTime=A,this.pause.open||this.setup?.isOpen)return'],
  // Route inputs at the same fixed timestep as the original keyboard and gamepad.
  ['this.transmission=e,s.setAttribute','this.transmission=e,this.setup?.gear(e),s.setAttribute'],
  ['this.practice=A,this.completedRace=!1','this.practice=A,this.setup?.apply(),this.completedRace=!1'],
  ['this.phase="title",this.cameraMode=0,this.resetWorld()', 'this.phase="title",this.setup?.apply(),this.cameraMode=0,this.resetWorld()'],
  ['resetCorner(){this.resetWorld();','resetCorner(){this.setup?.apply();this.resetWorld();'],
  ['this.track.updateScenery(t),this.track.shutter','this.setup?.frame(),this.track.updateScenery(t),this.track.shutter'],
  ['const a=A.pressed(0)||A.pressed(9);if(this.pause.open)', 'if(this.setup?.padMenu(A))return;const a=A.pressed(0)||A.pressed(9);if(this.pause.open)'],
  ['if(A.pressed(9))return this.pauseRace();if(this.practice','if(A.pressed(9))return this.pauseRace();if(this.setup&&this.setup.mode()!=="Controller"){A.steer=A.gas=A.brake=0;return}if(this.practice'],
  ['get gas(){return this.keys.has','get gas(){return this.setup?.drive.has("gas")||this.keys.has'],
  ['get brake(){return this.brakeTap','get brake(){return this.setup?.drive.has("brake")||this.brakeTap'],
  ['readInput(){const A=this.keys.has("ArrowLeft"),t=this.keys.has("ArrowRight")','readInput(){const A=this.keys.has("ArrowLeft")||!!this.setup?.drive.has("left"),t=this.keys.has("ArrowRight")||!!this.setup?.drive.has("right")'],
  ['this.pad.connected?"HOLD R2 FOR GAS"','this.setup?.mode()==="Touch"?"HOLD GAS":this.setup?.mode()==="Controller"&&this.pad.connected?"HOLD R2 FOR GAS"'],
  ['if(this.phase==="racing"){const s=this.player.crash.flying', 'if(this.phase==="racing"){this.raceResults?.beforeStep();const s=this.player.crash.flying'],
  ['this.practice?{draftFactor:0,playerCollisionIntensity:0}:this.aiPack.update', '(this.practice||this.season?.qualifying)?{draftFactor:0,playerCollisionIntensity:0}:this.aiPack.update'],
  ['this.draft=M.draftFactor,this.currentLapTime+=A', 'if(this.player.draftRun&&(g.wallHitIntensity>0||M.playerCollisionIntensity>0))slipstream.reset(this.player.draftRun);this.draft=M.draftFactor,this.currentLapTime+=A'],
  ['this.practice||(this.raceTimer-=A,this.totalRaceTime+=A)', 'this.practice||(this.totalRaceTime+=A),this.raceResults?.afterStep(A,this.totalRaceTime)'],
  ['this.audio.announce("Green flag! And we’re off!")', 'this.audio.announce("Green flag! And we’re off!"),this.season?.green()'],
  ['const D=this.aiPack.getPlayerRank(this.player),S=this.commentary.update', 'if(this.season?.qualifying){this.season.tick(g);return}const D=this.aiPack.getPlayerRank(this.player),S=this.commentary.update'],
  ['this.practice?[]:this.aiPack.cars', '(this.practice||this.season?.qualifying)?[]:this.aiPack.cars'],
  ['this.audio.announce("Eight laps! Fire it up!")', '[2,8].includes(this.player.totalLaps)&&this.audio.announce(this.player.totalLaps===2?"Two laps! Fire it up!":"Eight laps! Fire it up!")'],
  ['const Q=e.code;if(', 'const Q=e.code;if(this.setup?.isOpen)return;if(this.phase==="title"&&Q==="KeyS"&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();this.setup?.open();return}if(this.phase!=="title"&&this.setup&&!this.setup.keyboard&&/^(Arrow|Key[ZXAS]|Digit[1-4])/.test(Q))return;if('],
  ['if(Q==="Escape"&&!e.repeat)', 'if(Q==="KeyQ"&&!e.repeat&&this.phase==="title"){e.preventDefault();this.season?.begin();return}if(Q==="Escape"&&!e.repeat)'],
  ['if(this.phase==="title"||this.phase==="finished"){if(this.phase==="title")A.pressed', 'if(this.phase==="title"||this.phase==="finished"){if(this.season?.menuPad(A))return;if(this.phase==="title")A.pressed'],
  ['if(this.phase==="title")A.pressed(3)&&this.switchUnits()', 'if(this.phase==="title"&&A.pressed(4)){this.season?.begin();return}if(this.phase==="title")A.pressed(3)&&this.switchUnits()'],
  // Settings owns the units selector. Shortcuts still work without button keycaps.
  [",document.getElementById(\"unit-toggle\").setAttribute(\"aria-pressed\",String(A===\"KM/H\"))", ""],
  ["const a=document.getElementById(\"unit-toggle\");a.onclick=e=>{e.detail>0&&a.blur(),!(e.target instanceof HTMLSpanElement&&e.target.textContent===yi())&&this.switchUnits()};", ""],
  ["document.querySelectorAll(\".start-btn kbd\").forEach(e=>e.textContent=A.connected?\"✕\":\"Enter ↵\"),", ""],
  ['v(this,"timerEl",document.getElementById("hud-timer"));', 'v(this,"timerEl",document.getElementById("hud-timer"));v(this,"gripEl",document.getElementById("race-grip"));v(this,"draftEl",document.getElementById("draft-meter"));'],
  ['Ni(this.transModeEl,A.transmission),this.needle.style.transform', 'Ni(this.transModeEl,A.transmission),slipstream.render(this.draftEl,A.draftRun),this.gripEl.classList.toggle("hidden",!A.raceWear),A.raceWear&&Ni(this.gripEl,"GRIP "+Math.round(100*raceGrip(A.raceWear))+"%"),this.needle.style.transform'],
  ['const singleGame=new Jl;globalThis.FeverMenus.single(singleGame,yi);', `const realismGame=new Jl;
globalThis.FeverMenus.install(realismGame);
function setLevel(value){
  realism=value;
  try{localStorage.setItem("rollingstart.realism",String(value))}catch{}
}
globalThis.RollingSeasonInstall(realismGame,{
  getRealism:()=>realism,
  setRealism:setLevel,
  format:Gr,ordinal:bQ,formatSpeed:mph=>lr(mph/Wr)+" "+yi(),
  selectTrack:globalThis.RollingIronworks(realismGame,{
    Vec:N,Group:zt,Mesh:jA,Geometry:rt,Attribute:pA,Texture:jt,Lit:js,Basic:Kt,
    Plane:Hs,Sphere:ne,Box:sr,Cylinder:pr,Instances:ce,Node:pt,Color:GA,Fog:De,
    srgb:Ct,repeat:Cs,double:ct,back:qt
  })
});
globalThis.RollingSettingsInstall(realismGame,{Geometry:rt,Attribute:pA,Basic:Kt,Mesh:jA,Color:GA,double:ct},yi,setLevel,()=>realism);
// Install outside the season controller so both race modes receive fresh
// profiles, but solo qualifying and drift practice never receive them.
const oldRaceTitle=realismGame.returnToTitle.bind(realismGame);
const clearRaceProfiles=()=>{
  for(const car of [realismGame.player,...realismGame.aiPack.cars]){
    delete car.raceWear;
    delete car.draftRun;
  }
};
realismGame.season.onRaceStarted=function(practice=false){
  clearRaceProfiles();
  if(!practice&&!realismGame.season.qualifying&&realismGame.phase==="countdown"){
    realismGame.player.draftRun=slipstream.create(realism,39,realismGame.track.tuning);
    for(const car of realismGame.aiPack.cars)car.draftRun=slipstream.create(realism,car.id,realismGame.track.tuning);
    if(realism<.25)return;
    const seed=Math.floor(Math.random()*4294967296)>>>0;
    const length=realismGame.track.totalLength,laps=realismGame.player.totalLaps;
    realismGame.player.raceWear=raceWearProfile(seed,39,realism,length,laps,true);
    for(const car of realismGame.aiPack.cars)car.raceWear=raceWearProfile(seed,car.id,realism,length,laps);
  }
};
realismGame.returnToTitle=function(){clearRaceProfiles();return oldRaceTitle()};`]
];

async function load(){
  globalThis.RollingSettingsInstall=installSettings;
  globalThis.RollingIronworks=trackSelector;
  globalThis.RollingDraft=Drafting;
  globalThis.RollingSeasonInstall=installSeason;
  // Offer the same solo hot laps on GitHub Pages and local test servers.
  if(['127.0.0.1','localhost','[::1]','btoro76.github.io'].includes(location.hostname)){
    const {localCourses,wrapSelector}=await import('./hot-laps.js?v=1');
    const hotLaps=localCourses(plannedCourses);
    globalThis.RollingIronworks=(game,T)=>wrapSelector(game,T,trackSelector(game,T),hotLaps);
    globalThis.RollingSeasonInstall=(game,options)=>installSeason(game,{...options,hotLaps});
  }
  const response=await fetch("./arcade.html?v=scf8");
  if(!response.ok)throw Error("Game bundle: "+response.status);
  const html=await response.text();
  const start='<script type="module">';
  const from=html.indexOf(start);
  const to=html.indexOf('</script>',from);
  if(from<0||to<0)throw Error("Missing upstream game module");
  let moduleSource=html.slice(from+start.length,to);
  for(const [before,after] of edits){
    const first=moduleSource.indexOf(before);
    if(first<0||moduleSource.indexOf(before,first+before.length)>=0)
      throw Error("Game bundle mismatch: "+before.slice(0,80));
    moduleSource=moduleSource.slice(0,first)+after+moduleSource.slice(first+before.length);
  }
  const url=URL.createObjectURL(new Blob([moduleSource],{type:"text/javascript"}));
  try{
    await import(url);
    document.getElementById("game-loading").remove();
    if(location.hash==="#hot-laps")document.getElementById("btn-start").click();
    if(location.hash==="#practice"){
      history.replaceState(null,"",location.pathname+location.search);
      document.getElementById("btn-track-practice").click();
    }
  }
  finally{URL.revokeObjectURL(url)}
}
load().catch(error=>{
  console.error(error);
  globalThis.FeverMenus.failure();
});
