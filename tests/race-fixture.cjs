// Run the compiled physics and track geometry with graphics disconnected.
const fs=require('fs'),vm=require('vm');
const read=p=>fs.readFileSync(require('path').join(__dirname,'..',p),'utf8');
let code=read('arcade.html').split('<script type="module">')[1].split('</script>')[0];
const patch=read('realism.js');
const edits=eval(patch.slice(patch.indexOf('const edits = ')+14,patch.indexOf('\n\nasync function load')).trim().replace(/;$/,''));
for(const [a,b] of edits)code=code.replace(a,()=>b);
const ai=code.slice(code.indexOf('const{clamp:Qs,damp:qi,smoothstep:Ps}'),code.indexOf('syncCarVisual(A,t,s){'))+'syncCarVisual(){}}';
const header=code.slice(0,code.indexOf('class pr extends rt'));
const physics=code.slice(code.indexOf('const Wr=2.23694'),code.indexOf('const bB="rollingstart.speedUnit"'));
const circuit=code.slice(code.indexOf('class Rl{'),code.indexOf('buildMeshes(){this.buildSkyAndGround()'))+'buildMeshes(){}}';
const draft=require('../drafting.js');
const ctx={Tl:()=>null,console,window:{},self:{},performance,RollingDraft:draft,localStorage:{getItem:()=>null},document:{createElement:()=>({relList:{supports:()=>true}})}};
vm.createContext(ctx);vm.runInContext(header+';'+physics+';'+circuit+';'+ai+';globalThis.api={Rl,Zc,el,Vec:N,Group:zt,raceWearProfile,realStart,realCheckpoint,realLap,level(x){realism=x}}',ctx);
const api=ctx.api;
function makePack(track){
  const order=JSON.parse(code.match(/OQ=(\[[0-9,]+\])/)[1]);
  const pack=Object.create(api.el.prototype),damage={reset(){},contact(){}};
  const cars=order.map((rank,id)=>({id,baseMaxSpeed:79+13.35*rank/38+(id%4-1.5)*.55,crash:new api.Zc().crash,visual:{damage}}));
  Object.assign(pack,{cars,count:39,tow:new Float64Array(39),lateralSpeed:new Float64Array(39),contactTimer:new Float64Array(39),slowing:Array(39)});
  pack.resetForRollingStart(track,.5);
  return pack;
}
module.exports={api,makePack};
