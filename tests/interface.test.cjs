// Node-only checks for the public pages and the shared five-track guide.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve,dirname}=require('node:path');
const {map,courses}=require('../ui/practice.js');
const planned=require('../ui/planned-courses.js');
const read=file=>readFileSync(resolve(__dirname,'..',file));
const name='Stock Car Fever';

for(const file of ['index.html','arcade.html']){
  const page=read(file).toString();
  assert.match(page,/<title>Stock Car Fever(?:[^<]*)<\/title>/,file);
  assert.doesNotMatch(page,/\brolling\s+start\b/i,file);
  assert.match(page,/src="\.\/ui\/screenshot\.js[^"]*".*?src="\.\/ui\/menus\.js/s);
  const links=Array.from(page.matchAll(/<link rel="(?:apple-touch-icon|icon)"[^>]*href="([^"]+)"/g),
    ([,href])=>resolve(__dirname,'..',dirname(file),href));
  for(const asset of ['favicon.svg','favicon.ico','favicon-16.png','favicon-32.png','apple-touch-icon.png']){
    assert(links.includes(resolve(__dirname,'..',asset)),file+' needs '+asset);
  }
}
// Switching to a different circuit also sets the browser title.
assert.doesNotMatch(read('ironworks.js').toString(),/document\.title\s*=.*rolling\s+start/i);
const manifest=JSON.parse(read('site.webmanifest'));
assert.equal(manifest.name,name);
assert.equal(manifest.short_name,name);
assert(read('favicon.svg').includes('<title>'+name+'</title>'));
const ico=read('favicon.ico');
assert.equal(ico.readUInt16LE(2),1);
assert.deepEqual(Array.from({length:ico.readUInt16LE(4)},(_,i)=>ico[6+i*16]),[16,32,48]);
for(const [file,size] of [['favicon-16.png',16],['favicon-32.png',32],['apple-touch-icon.png',180],
  ...manifest.icons.map(({src,sizes})=>[src,parseInt(sizes,10)])]){
  const png=read(file);
  assert.equal(png.toString('ascii',1,4),'PNG');
  assert.equal(png.readUInt32BE(16),size,file);
  assert.equal(png.readUInt32BE(20),size,file);
}

assert.deepEqual(courses.map(c=>c.key),['parkway','iron','golden','silver','black']);
assert.match(read('index.html').toString(),/src="\.\/ui\/planned-courses\.js[^"]*".*?src="\.\/ui\/menus\.js/s);
assert.deepEqual(planned.map(c=>c.name),[
  'Moonshine Run','Motor City Mile','Stampede Speedway','Three Pines Raceway',
  'Coconut Beach Speedway','Red Rock Canyon','Port Liberty Circuit','Carolina Crown Speedway','Glacier Raceway'
]);
assert.equal(courses.length+planned.length,14);
assert.equal(new Set(planned.map(c=>c.path)).size,planned.length);
assert.equal(new Set(planned.map(c=>c.pitch)).size,planned.length);
for(const layout of planned){
  assert.match(layout.path,/^M[0-9 .ACQHLV-]+Z$/,layout.name);
  assert(layout.miles>0 && layout.state && layout.type);
  assert.match(layout.pitch,/^[^\r\n]+[.!?]$/,layout.name);
}
// Glacier's tight bends lean into the turn. The broad climbing bends stay level.
const glacier=planned.find(c=>c.name==='Glacier Raceway');
assert.deepEqual(glacier.banking.map(z=>Math.sign(z.degrees)),[1,-1,1,1,-1,1]);
let lastExit=0;
for(const {start,full,release,end,degrees} of glacier.banking){
  assert(lastExit<start && start<full && full<release && release<end && end<1);
  for(const f of [(lastExit+start)/2,start,end])assert(glacier.bankAt(f)===0);
  for(const f of [full,(full+release)/2,release])assert.equal(glacier.bankAt(f),degrees);
  for(const f of [(start+full)/2,(release+end)/2])assert(Math.abs(glacier.bankAt(f)-degrees/2)<1e-9);
  lastExit=end;
}
for(const f of [0,.49,.57,.95,1])assert.equal(glacier.bankAt(f),0);
assert.equal(glacier.bankAt(1.75),glacier.bankAt(.75));

assert.equal(new Set(courses.map(c=>c.pitch)).size,courses.length);
for(const {key,length,sectors,pitch} of courses){
  assert.match(pitch,/^[^\r\n]+[.!?]$/,key);
  assert(read('tracks/'+key+'.webp').length>0);
  assert.equal(sectors.length,8,key);
  let distance=0;
  for(const {start,end,name,tip,detail,line,pin:[x,y]} of sectors){
    assert.equal(start,distance,key);
    assert(start<end && line.length>=2 && name && tip && detail,key);
    assert(x>=map.x && x<=map.x+map.w && y>=map.y && y<=map.y+map.h,key);
    distance=end;
  }
  assert.equal(distance,length,key);
}
console.log('Stock Car Fever branding, icon sizes and five complete eight-section practice guides passed.');
