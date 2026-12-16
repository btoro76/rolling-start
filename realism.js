// The upstream standalone game contains embedded assets and a compiled module.
// Keep that bundle intact; apply the exact, checked changes below before it runs.
const edits = [
  ['class Zc{', `
// 0 = original arcade physics; 1 = grip-limited, speed-sensitive handling.
let realism=0;
try{realism=Nt(Number(localStorage.getItem("rollingstart.realism"))||0,0,1)}catch{}
const realMix=(arcade,sim)=>Ds(arcade,sim,realism);
const realCheckpoint=()=>12+Math.round(5*realism);
const realLap=()=>15+Math.round(6*realism);
function realGrip(sample){return 15.2*Math.cos(sample.bank)}
function realCurveSpeed(sample){
  const k=Math.abs(sample.curvature);
  return k<.00015?98:Math.sqrt(Math.max(5,realGrip(sample)-Math.sign(sample.curvature)*Math.sin(sample.bank)*9.81)/k);
}
const realRivalCache=new WeakMap();
function realRivalLimit(track,car){
  const old=realRivalCache.get(car);
  if(old&&old.track===track&&Math.abs(car.s-old.s)<8)return old.limit;
  let limit=98;
  for(let d=0;d<=260;d+=20){
    const speed=realCurveSpeed(track.sampleAt(car.s+d))*.97;
    limit=Math.min(limit,Math.sqrt(speed*speed+2*9*d));
  }
  realRivalCache.set(car,{track,s:car.s,limit});
  return limit;
}
class Zc{`],
  ['this.steerInput=Pt(this.steerInput,B,D,A)', 'this.steerInput=Pt(this.steerInput,B,realMix(D,E?9:B===0?7:7.5),A)'],
  ['this.rotationImpulse=1.25+1.65*this.frontLoad+2.45*this.shiftKick', 'this.rotationImpulse=(1.25+1.65*this.frontLoad+2.45*this.shiftKick)*realMix(1,.55)'],
  ['(1-.65*Rt)*this.rearSlip*(5*VA*bA+4.7*this.shiftKick+4*w)', '(1-.65*Rt)*this.rearSlip*(5*VA*bA+4.7*this.shiftKick+4*w)*realMix(1,.45)'],
  ['(this.isDrifting?12:8.5)*Math.min(1,this.speed/6)', 'realMix(this.isDrifting?12:8.5,this.isDrifting?3.4:1.8)*Math.min(1,this.speed/6)'],
  ['const oA=38-25*Math.max(0,W-this.frontLoad)', 'const oA=realMix(38-25*Math.max(0,W-this.frontLoad),13.5-3*Math.abs(this.steerInput))'],
  ['Ds(oA,18,h)*A', 'Ds(oA,realMix(18,8),h)*A'],
  ['cA=_*8.8*(1-T)', 'cA=_*8.8*(1-T)*(1-realism)'],
  ['LA-cA+7*this.wake', 'LA-cA+realMix(7,2.2)*this.wake'],
  ['(VA+6*this.wake)*(1-.53*V)*A', '(VA*realMix(1,.42)+realMix(6,1.4)*this.wake)*(1-.53*V)*A'],
  ['-rA*A}', '-rA*realMix(1,1.4)*A}'],
  ['this.lateralVel=Pt(this.lateralVel,u,$,A),this.lateral+=this.lateralVel*A', `if(i||realism===0)this.lateralVel=Pt(this.lateralVel,u,$,A);else{
    const arcadeVelocity=Pt(this.lateralVel,u,$,A);
    const grip=realGrip(e)*Math.sqrt(Math.max(.18,1-(.78*w)**2-(.22*g)**2))*(1-.38*this.rearSlip);
    const roadDemand=e.curvature*this.speed*this.speed+Math.sin(e.bank)*9.81;
    const steer=this.steerInput/(1+Math.max(0,this.speed-25)*.005);
    const tyre=Nt(steer*grip*1.36-this.lateralVel*1.35,-grip,grip);
    const simVelocity=Nt(this.lateralVel+(tyre-roadDemand)*A,-32,32);
    this.lateralVel=realMix(arcadeVelocity,simVelocity);
  }this.lateral+=this.lateralVel*A`],
  ['this.speed*=1-Nt(.07+iA*.011,.07,.36)', 'this.speed*=1-Nt(realMix(.07,.12)+iA*realMix(.011,.016),realMix(.07,.12),realMix(.36,.58))'],
  ['X>s.roadHalfWidth&&(this.speed-=8*A)', 'X>s.roadHalfWidth&&(this.speed-=realMix(8,13)*A)'],
  ['C+=1.1*Ps(-g,100,290)-1.5*Ps(g,250,480)', 'C+=(1-realism)*(1.1*Ps(-g,100,290)-1.5*Ps(g,250,480)),C=realism===0?C:realMix(C,Math.min(t.baseMaxSpeed+realism*1.5,realRivalLimit(a,t)))'],
  ['C+this.tow[e]*2.8', 'C+this.tow[e]*realMix(2.8,1.1)'],
  ['m?2.9:1.55,A);return t.speed=Math.min(t.speed+11*A,n)', 'm?realMix(2.9,3.6):realMix(1.55,.85),A);return t.speed=realism===0?Math.min(t.speed+11*A,n):Math.max(t.speed-realMix(100,13.5)*A,Math.min(t.speed+realMix(11,4.8)*A,n))'],
  ['this.key="rollingstart.777.8laps.v1."+A', 'this.key="rollingstart.777.8laps.v1."+A+(realism?(".realism."+Math.round(realism*100)):"")'],
  ['this.raceTimer=45,this.totalRaceTime=0', 'this.raceTimer=45+Math.round(15*realism),this.totalRaceTime=0'],
  ['this.raceTimer+=12;const o=c!==null?`+12s  ·  ${zQ(c)} VS BEST`:"TIME EXTENSION  +12s"', 'this.raceTimer+=realCheckpoint();const o=c!==null?`+${realCheckpoint()}s  ·  ${zQ(c)} VS BEST`:"TIME EXTENSION  +"+realCheckpoint()+"s"'],
  ['this.raceTimer+=15;const o=', 'this.raceTimer+=realLap();const o='],
  ['`+15s  ·  ${zQ(c)} VS BEST`:"TIME EXTENSION  +15s"', '`+${realLap()}s  ·  ${zQ(c)} VS BEST`:"TIME EXTENSION  +"+realLap()+"s"'],
  ['A.speed=88,A.syncTransform', 'A.speed=realMix(88,67),A.syncTransform'],
  ['this.currentLapTime>12)', 'this.currentLapTime>realMix(12,22))'],
  ['if(!(this.pause.open||e.metaKey||e.altKey||e.ctrlKey))', 'if(e.target instanceof HTMLInputElement&&e.target.id==="realism-slider")return;if(!(this.pause.open||e.metaKey||e.altKey||e.ctrlKey))'],
  ['A.pressed(3)&&this.switchUnits(),A.pressed(14)', 'A.pressed(3)&&this.switchUnits(),(A.pressed(12)||A.pressed(13))&&changeRealism(A.pressed(12)?5:-5),A.pressed(14)'],
  ['new Jl;', `const realismGame=new Jl;
const realismSlider=document.getElementById("realism-slider");
const realismValue=document.getElementById("realism-value");
const realismHint=document.getElementById("realism-hint");
function displayRealism(){
  const percent=Math.round(realism*100);
  realismSlider.value=String(percent);
  realismValue.textContent=percent+"%";
  realismSlider.setAttribute("aria-valuetext",percent+"% realism");
  realismHint.textContent=percent===0?"Original arcade handling":percent<40?"Arcade with more weight and grip limits":percent<75?"Progressive grip, longer braking and tougher rivals":"Brake early, manage grip and race the same corner limits";
}
function changeRealism(delta){realismSlider.value=String(Nt(Number(realismSlider.value)+delta,0,100));realismSlider.dispatchEvent(new Event("input"));}
realismSlider.addEventListener("input",()=>{
  realism=Nt(Number(realismSlider.value)/100,0,1);
  try{localStorage.setItem("rollingstart.realism",String(realism))}catch{}
  displayRealism();
});
realismSlider.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();realismSlider.blur();realismGame.startRace()}});
displayRealism();`]
];

async function load(){
  const response=await fetch("./arcade.html?v=c98a3cd");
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
  try{await import(url);document.getElementById("game-loading").remove()}
  finally{URL.revokeObjectURL(url)}
}
load().catch(error=>{
  console.error(error);
  document.getElementById("game-loading").textContent="Unable to load the game. Refresh to retry.";
});
