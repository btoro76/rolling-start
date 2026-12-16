const fs=require('fs'),vm=require('vm'),assert=require('assert');
const original=fs.readFileSync(require("path").join(__dirname,"../arcade.html"),'utf8');
const patch=fs.readFileSync(require("path").join(__dirname,"../realism.js"),'utf8');
const edits=eval(patch.slice(patch.indexOf('const edits = ')+14,patch.indexOf('\n\nasync function load')).trim().replace(/;$/,''));
let changed=original;
for(const [before,after] of edits){assert.equal(changed.split(before).length,2,before);changed=changed.replace(before,()=>after)}
function load(s,patched){
 let start=s.indexOf('<script type="module">')+22;
 const prefix=s.slice(start,s.indexOf('class pr extends rt'));
 const track=s.slice(s.indexOf('class Rl{'),s.indexOf('buildMeshes(){this.buildSkyAndGround()'))+'buildMeshes(){}}';
 const physics=s.slice(s.indexOf('const Wr=2.23694'),s.indexOf('const bB="rollingstart.speedUnit"'));
 const ai=s.slice(s.indexOf('const{clamp:Qs,damp:qi,smoothstep:Ps}'),s.indexOf('const{clamp:Qs,damp:qi,smoothstep:Ps}')+10000);
 // Extract class without trailing definitions; stub visual creation.
 const aiEnd=ai.indexOf('}}',ai.indexOf('syncCarVisual(A,t,s){'))+2;
 const script=prefix+';\n'+physics+';\nconst Tl=()=>null;'+track+';\n'+ai.slice(0,aiEnd)+';\n globalThis.test={Zc,Rl,el,'+(patched?'setRealism(v){realism=v},realCurveSpeed,realRivalLimit':'setRealism(){}')+'};';
 const ctx={console,document:{createElement(){return{relList:{supports(){return true}}}}},window:{},self:{},performance,localStorage:{getItem(){return null}},Al:Array(39).fill({}),ZB:()=>({root:{},damage:{reset(){}}})};
 vm.createContext(ctx);vm.runInContext(script,ctx);
 return ctx.test;
}
const before=load(original,false),after=load(changed,true);
const track=new after.Rl;
const max=track.samples.reduce((a,b)=>Math.abs(a.curvature)>Math.abs(b.curvature)?a:b);
const straight=track.samples.reduce((a,b)=>Math.abs(a.curvature)<Math.abs(b.curvature)?a:b);
console.log('Track length',track.totalLength,'tightest corner',max.s,max.curvature,max.bank,'limit',after.realCurveSpeed(max));
function run(api,level){
 api.setRealism(level);
 const make=(pos,speed)=>{let p=new api.Zc;p.resetForRollingStart(track,'MT');p.s=p.totalDistance=pos;p.lateral=0;p.speed=speed;p.gear=4;return p};
 const metrics={};
 for(const [name,pos,speed,input] of [['accel',straight.s,60,{gasAmount:1}],['brake',straight.s,80,{brakeAmount:1}],['corner',max.s,68,{gasAmount:1}],['wall',straight.s,75,{gasAmount:1,steerAxis:1}]]){
  let p=make(pos,speed);for(let n=0;n<(name==='wall'?240:60);n++)p.update(1/120,input,track,false,0);
  metrics[name]=[p.speed,p.lateral,p.driftAngle,p.s];
 }
 return metrics;
}
let prev=run(before,0);assert.deepStrictEqual(run(after,0),prev);
console.log('Arcade exact match');
for(const level of [0,.25,.5,.75,1])console.log(level,JSON.stringify(run(after,level)));
for(const level of [.25,.5,1]){
 after.setRealism(level);let p=new after.Zc;p.resetForRollingStart(track,'AT');p.lateral=0;
 let hits=0,t=0,maxLat=0;
 for(;t<180 && p.lap<3;t+=1/120){
  let sample=track.sampleAt(p.s),target=90;
  for(let d=0;d<=240;d+=15){let v=after.realCurveSpeed(track.sampleAt(p.s+d))*.85;target=Math.min(target,Math.sqrt(v*v+2*8*d));}
  const demand=sample.curvature*p.speed*p.speed+Math.sin(sample.bank)*9.81;
  const steer=Math.max(-1,Math.min(1,demand/(15.2*1.1)-p.lateral*.13-p.lateralVel*.15));
  let result=p.update(1/120,{steerAxis:steer,gasAmount:Math.max(0,Math.min(1,(target-p.speed)*.5)),brakeAmount:Math.max(0,Math.min(1,(p.speed-target)*.4))},track,false,0);
  if(result.wallHitIntensity)hits++;maxLat=Math.max(maxLat,Math.abs(p.lateral));assert(Number.isFinite(p.speed)&&Number.isFinite(p.lateral));
 }
 console.log('lap test',level,'lap',p.lap,'time',t,'hits',hits,'maxLat',maxLat);
}

// Compare opponent target pace on the real circuit near its tightest corner.
function rival(api,level){
 api.setRealism(level);
 const pack=Object.create(api.el.prototype), car={id:0,s:max.s-55,totalDistance:max.s-55,speed:72,baseMaxSpeed:89,lateral:0,targetLateral:0,laneTimer:60,crash:{height:0}};
 Object.assign(pack,{cars:[car],variation:0,tow:new Float64Array(39),lateralSpeed:new Float64Array(39),mistake:-1,incidentAt:Infinity});
 const player={s:car.s-250,totalDistance:car.s-250,lateral:8,lateralVel:0,speed:70,transmission:'MT'};
 for(let i=0;i<120;i++){pack.driveRival(1/120,car,player,-250,track,track.roadHalfWidth-2);car.s=track.wrapS(car.s+car.speed/120);}
 return car.speed;
}
assert.equal(rival(before,0),rival(after,0));
const rivalSpeeds=[0,.25,.5,.75,1].map(level=>rival(after,level));
console.log('Rival corner-entry speeds',rivalSpeeds);
assert(rivalSpeeds[4]<rivalSpeeds[0]);
let accel=[],brake=[];
for(const level of [0,.25,.5,.75,1]){const m=run(after,level);accel.push(m.accel[0]);brake.push(m.brake[0]);}
for(let i=1;i<accel.length;i++){assert(accel[i]<accel[i-1]);assert(brake[i]>brake[i-1]);}
console.log('All physics assertions passed.');
