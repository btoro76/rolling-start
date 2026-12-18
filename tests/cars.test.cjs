// Exercise the game's real indexed mesh builder without starting a browser.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const path=require('node:path');
const read=file=>require('node:fs').readFileSync(path.join(__dirname,'..',file),'utf8');
const engine=read('arcade.html').split('<script type="module">')[1].split('</script>')[0];
const {source}=require('./race-fixture.cjs');
const builder=engine.slice(engine.indexOf('class wa{'),engine.indexOf('function fQ('));
const uv=engine.slice(engine.indexOf('const $A='),engine.indexOf(',dA=',engine.indexOf('const $A=')));
const ctx={v:(object,key,value)=>object[key]=value,
  kA:{lerp:(a,b,t)=>a+(b-a)*t,clamp:(v,l,h)=>Math.max(l,Math.min(h,v))}};
vm.createContext(ctx);
vm.runInContext(read('cars/body.js')+';'+uv+';'+builder+';wa.prototype.geometry=function(){return this}',ctx);
const {FeverCars,tl}=ctx;

test('the same complete car library is wired into both game modes',()=>{
  assert.deepEqual(Object.keys(FeverCars.editions),['1','3','41','44']);
  for(const html of [read('index.html'),read('arcade.html')]){
    const scripts=Array.from(html.matchAll(/src="\.\/cars\/([a-z]+)\.js/g),m=>m[1]);
    assert.deepEqual(scripts,['logos','liveries','paint','body']);
  }
  for(const s of [engine,source]){
    assert(s.includes('globalThis.FeverCars.forEntry(r,al??(al=rl()),tl,JB)'));
    assert(s.includes('const e=A.paint??_c(r)'));
    assert(s.includes('portrait:A.portrait'));
  }
});

test('40 unique cars, 22 team identities and two levels of detail per make',()=>{
  const {drivers,teams,field}=require('../ui/roster.js');
  vm.runInContext(read('cars/logos.js')+';'+read('cars/liveries.js'),ctx);
  const {FeverLogos,FeverLiveries}=ctx;
  const cars=drivers.map(d=>({number:String(d.number),primary:'#123456'}));
  field(cars);
  const artNumbers=cars.map(c=>c.number).filter(n=>!FeverCars.editions[n]).sort();
  assert.equal(artNumbers.length,36);
  assert.deepEqual(Object.keys(FeverLiveries.entries).sort(),artNumbers);
  assert.deepEqual(Object.keys(FeverLogos.drawings).sort(),artNumbers);
  assert.equal(new Set(Object.values(FeverLogos.drawings)).size,36);
  assert.equal(new Set(teams.map(t=>FeverLiveries.teams[t.numbers[0]].cue)).size,22);
  const tyre={clone:()=>({})};
  const stock={hero:{},rival:{},tyreMaterial:tyre,spinning:tyre};
  ctx.FeverPaint={
    wheels:id=>({still:id,spinning:id}),
    car:(entry,scale)=>({number:entry.number,scale})
  };
  const shells=new Map();
  for(const [index,entry] of cars.entries()){
    const pilot=FeverCars.reference[entry.model];
    const kit=FeverCars.forEntry(entry,stock,tl,map=>map);
    const mesh=entry.number==='41'?kit.hero:kit.rival;
    assert.equal(kit.paint.number,entry.number);
    assert.equal(kit.tyreMaterial.map,pilot);
    assert.equal(kit.spinning.map,pilot);
    let full=mesh;
    if(+entry.number!==pilot){
      const style=FeverLiveries.get(entry);
      assert.equal(style.group,FeverLiveries.teams[drivers[index].team.numbers[0]]);
      assert.equal(style.base,entry.primary);
      const detail=kit.portrait();
      full=detail.mesh;
      assert.deepEqual(detail.map,{number:entry.number,scale:1});
      assert(mesh.body.indices.length<full.body.indices.length);
    }else assert.equal(kit.portrait,null);
    const known=shells.get(entry.model);
    if(known){
      assert.equal(known.full,full);
      assert.equal(known.tyre,kit.tyreMaterial);
      if(kit.portrait&&known.traffic)assert.equal(known.traffic,mesh);
    }
    shells.set(entry.model,{full,traffic:kit.portrait?mesh:known?.traffic,tyre:kit.tyreMaterial});
  }
  for(const detail of ['traffic','full']){
    assert.equal(new Set([...shells.values()].map(kit=>kit[detail].body)).size,4);
  }
});

for(const compact of [false,true])test((compact?'traffic':'garage')+' shells preserve wheel openings, brake lights and valid atlas geometry',()=>{
  const reference=tl(compact),signatures=new Set();
  for(const [id,spec] of Object.entries(FeverCars.editions)){
    const car=tl(compact,(...parts)=>FeverCars.shape(+id,spec,...parts,compact));
    for(const mesh of Object.values(car)){
      const n=mesh.positions.length/3;
      assert.equal(mesh.colors.length,n*3);
      assert.equal(mesh.uvs.length,n*2);
      assert(mesh.uvs.every(v=>v>=0&&v<=1));
      assert(mesh.indices.every(i=>Number.isInteger(i)&&i>=0&&i<n));
      assert(mesh.positions.every(Number.isFinite));
      for(let i=0;i<n;i++){
        const [x,y,z]=mesh.positions.slice(i*3,i*3+3);
        assert(Math.abs(x)<1.16&&y>=0&&y<1.56&&Math.abs(z)<2.7,'#'+id+' outside the stock envelope');
      }
    }
    assert.equal(car.brakes.indices.length,reference.brakes.indices.length);
    for(let i=0;i<reference.body.positions.length;i+=3){
      const [x,y,z]=reference.body.positions.slice(i,i+3);
      if(Math.abs(Math.abs(z)-1.45)<=.47&&y<.82&&Math.abs(x)>.95){
        assert.deepEqual([...car.body.positions.slice(i,i+3)],[x,y,z]);
      }
    }
    signatures.add(Math.max(...car.glass.positions.filter((v,i)=>i%3===1)));
  }
  assert.equal(signatures.size,4);
});
