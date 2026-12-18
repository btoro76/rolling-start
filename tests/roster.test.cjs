const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const {drivers,teams,rivalries,field}=require('../ui/roster.js');
const {driverStats,PLAYER,standings}=require('../season.js');

test('40 fully described drivers share 22 teams, with a reciprocal rival outside each team',()=>{
  assert.equal(drivers.length,40);
  for(const key of ['number','name','nickname','car','bio','quote','rival']){
    assert.equal(new Set(drivers.map(d=>d[key])).size,40,key);
  }
  assert.equal(new Set(teams.map(t=>t.name)).size,22);
  const makes={Riptide:'Colt',Highborn:'Sterling',Stormwing:'Talon',Hellion:'Hart'};
  assert.deepEqual(Object.fromEntries(teams.map(t=>[t.model,t.make])),makes);
  assert.deepEqual([1,2,3].map(size=>teams.filter(t=>t.numbers.length===size).length),[8,10,4]);
  const numbers=drivers.map(d=>d.number).sort((a,b)=>a-b);
  assert.deepEqual(teams.flatMap(t=>t.numbers).sort((a,b)=>a-b),numbers);
  assert.equal(rivalries.length,20);
  assert.deepEqual(rivalries.flatMap(r=>[r.a,r.b]).sort((a,b)=>a-b),numbers);
  for(const d of drivers){
    const other=drivers.find(r=>r.number===d.rival);
    assert.equal(other.rival,d.number);
    assert.equal(other.feud,d.feud);
    assert.notEqual(d.team,other.team);
    assert(d.team.numbers.includes(d.number));
    assert.equal(d.car,d.mark+' '+d.team.model);
    assert(d.age>=18 && d.seasons>=1 && d.age-d.seasons>=16);
    for(const s of [d.name,d.nickname,d.mark,d.hometown,d.specialty,d.style,d.bio,d.quote,d.feud.title,d.feud.story]){
      assert(s?.trim(),d.name);
    }
  }
});

test('both pages load the same field and keep the engine and saved grid order',()=>{
  const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
  const arcade=read('arcade.html');
  for(const page of [arcade,read('index.html')]){
    assert.match(page,/ui\/roster\.js[^>]*><\/script>\s*<script src="\.\/ui\/profiles\.js[^>]*><\/script>\s*<script src="\.\/ui\/menus\.js/);
    assert(page.includes('ui/profiles.css'));
  }
  const paint=arcade.slice(arcade.indexOf('const PB='),arcade.indexOf(';class wa',arcade.indexOf('const PB=')));
  const [player,...cars]=Array.from(paint.matchAll(/number:"(\d+)",primary:"(#[\da-f]+)",secondary:"(#[\da-f]+)"/gi),
    ([,number,primary,secondary])=>({number,primary,secondary}));
  cars.push(player);
  const entries=field(cars);
  assert.deepEqual(entries.map(d=>d.number),[7,12,23,88,3,99,24,5,17,64,9,82,16,30,2,66,49,53,95,11,77,28,6,44,15,71,37,19,50,86,26,8,32,90,57,4,63,21,1,41]);
  for(const [id,d] of entries.entries()){
    assert.equal(d.id,id);
    assert.equal(d.primary,cars[id].primary);
    assert.equal(cars[id].teamLead,d.team.numbers[0]);
    assert.equal(cars[id].mark,d.mark.toUpperCase());
    assert.equal(cars[id].model,d.team.model);
    assert.equal(cars[id].make,d.team.make);
    assert(cars[id].windowName.endsWith(d.name.split(' ').at(-1).toUpperCase()));
  }
  assert.equal(entries[PLAYER].name,'Clay Mercer');
  assert.equal(entries[PLAYER].car,'Red Jack Riptide');
  assert.equal(entries[PLAYER].team.name,'Mercer Motorsports');
  assert.equal(entries[PLAYER].rival,99);
  assert.equal(cars[PLAYER].windowName,'C. MERCER');
  assert.equal(cars[5].windowName,'T. MERCER');
});

test('profiles use official points, older results, top-five and top-ten boundaries and DNFs',()=>{
  const rival=5;
  const ids=Array.from({length:40},(_,id)=>id).filter(id=>id!==PLAYER&&id!==rival);
  function result(mine,theirs){
    const order=ids.slice();
    if(mine<theirs){order.splice(mine-1,0,PLAYER);order.splice(theirs-1,0,rival)}
    else{order.splice(theirs-1,0,rival);order.splice(mine-1,0,PLAYER)}
    return {order,dnf:mine===40};
  }
  const results=[result(1,6),result(5,2),result(10,11),result(40,1),{...result(40,39),times:{5:null,39:null}}];
  assert.deepEqual(driverStats([],PLAYER,rival),{starts:0,wins:0,top5:0,top10:0,points:0,ahead:0,behind:0});
  assert.deepEqual(driverStats(results,PLAYER,rival),{starts:5,wins:1,top5:2,top10:3,points:107,ahead:2,behind:2});
  const troy=driverStats(results,rival,PLAYER);
  assert.equal(troy.points,standings({results}).find(row=>row.id===rival).points);
  assert.equal(troy.top10,3);
  assert.equal(troy.top5,2);
  assert.equal(driverStats(results.slice(0,1),rival,PLAYER).behind,1);
});
