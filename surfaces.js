// All artwork is painted once, on entry to the circuit. Each texture has an
// independent seed so a change to the art never moves an existing landmark.
export function artwork(T,id){
  const iron=id==='iron',coast=id==='golden',night=id==='silver',bay=id==='black';
  const primary=iron?'#a22d17':coast?'#087658':night?'#f12d89':'#176054';
  const accent=iron?'#ffb537':coast?'#ffd641':night?'#5efffe':'#ffbd42';
  const name=iron?'IRONWORKS':coast?'GOLDEN STATE':night?'SILVER STATE':'BLACKWATER';
  const cache=new Map(),tau=Math.PI*2;
  function texture(key,w,h,draw){
    if(cache.has(key))return cache.get(key);
    let seed=89342;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');
    const rect=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
    const dot=(x,y,r,col,ry=r,angle=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,ry,angle,0,tau);g.fill()};
    const poly=(col,...pts)=>{g.fillStyle=col;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
    const text=(str,x,y,size,col,width)=>{g.fillStyle=col;g.textBaseline='middle';g.textAlign='center';g.font='italic 1000 '+size+'px Impact, Arial Black, sans-serif';g.fillText(str,x,y,width)};
    const gradient=(stops,y=0,end=h)=>{const ramp=g.createLinearGradient(0,y,0,end);for(const [k,v] of stops)ramp.addColorStop(k,v);return ramp};
    const checks=(x,y,w,h,d)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)rect(x+i*d,y+j*d,d,d,(i+j)%2?'#102039':'#fffbe8')};
    draw({g,w,h,rand,rect,dot,poly,text,checks,gradient});
    const map=new T.Texture(c);map.name=id+'-'+key;map.colorSpace=T.srgb;
    map.wrapS=map.wrapT=T.repeat;map.anisotropy=4;
    cache.set(key,map);return map;
  }
  function pavement(){
    return texture('pavement',1024,1024,({g,w,h,rand,rect,gradient})=>{
      // Tile the noise in both axes and wrap the rubber marks past the seam.
      const base=iron?[173,167,156]:night?[66,60,82]:coast?[95,93,95]:[82,83,87];
      if(g.getImageData&&g.putImageData){
        const pixels=g.createImageData(w,h);
        if(pixels){
          const a=pixels.data;
          for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
            const n=(rand()+rand()-1)*48+Math.sin(12*tau*x/w)*3+Math.sin(4*tau*y/h+Math.sin(tau*x/w))*3;
            for(let j=0;j<3;j++)a[i+j]=base[j]+n;
            a[i+3]=255;
          }
          g.putImageData(pixels,0,0);
        }
      }
      if(iron)for(let j=0;j<6;j++)for(let i=0;i<8;i++){
        rect(i*128,j*h/6,128,h/6,'rgba(53,42,34,'+rand()*.11+')');
        rect(i*128,j*h/6,1.7,h/6,'#312f3255');rect(i*128,j*h/6,128,2,'#312f3255');
      }
      for(const groove of (bay?[205,408,616,819]:[253,512,771])){
        for(let j=0;j<820;j++){
          const x=groove+(rand()+rand()+rand()-1.5)*92,y=rand()*h,b=54+rand()*340;
          const col=rand()<.78?'#16132310':'#fff2e107';
          for(const q of [y,y-h])rect(x,q,1+rand()*3,b,col);
        }
      }
      for(let i=0;i<2600;i++){
        const x=rand()*w;
        if(x<160||x>865)rect(x,rand()*h,1+rand()*3,2+rand()*5,'#14132258');
      }
      if(!coast)for(const x of bay?[305,512,718]:[371,653])for(let y=0;y<h;y+=256)rect(x,y+12,5,93,'#fef7eae8');
      for(const x of [0,964]){
        if(iron)rect(x,0,60,h,'#777471');
        else for(let j=0;j<8;j++){
          rect(x,j*128,60,128,j%2?'#fff9e9':night?'#d21375':coast?'#007952':'#cf5721');
          for(let i=0;i<8;i++)rect(x,j*128+i*16,60,3,'#1b253046');
        }
        rect(x?953:65,0,7,h,!x&&!coast?'#ffbe22':'#fbfaf2');
        if(!x&&!coast)rect(78,0,3,h,'#ffd356');
        for(let i=0;i<1200;i++)rect(x-15+rand()*95,rand()*h,rand()*4,rand()*12,'#2d25333a');
      }
    });
  }
  function barrier(){
    return texture('barrier',2048,128,({w,h,g,rect,rand,text,checks,gradient})=>{
      rect(0,0,w,h,gradient([[0,'#c4c3bc'],[.18,'#fffaf0'],[.77,'#dedad0'],[1,'#878488']]));
      for(let j=0;j<16;j++){
        const x=j*128;
        if(j<4||j>11)rect(x,0,128,h,j%2?primary:night?'#16143d':accent);
        rect(x,0,2,h,'#252d3d91');rect(x+2,0,2,h,'#ffffff72');
        for(const y of [32,96])rect(x+8,y,6,4,'#40384191');
      }
      rect(512,14,1024,96,night?'#241445':primary);
      checks(534,23,4,4,19);checks(1438,23,4,4,19);
      text(name,1024,65,92,'#fff9df',761);
      for(let k=0;k<1900;k++)rect(rand()*w,90+rand()*37,rand()*80,rand()*3,'#241f2e22');
      rect(0,0,w,8,accent);rect(0,122,w,6,'#1d243d88');
    });
  }
  function finish(label=name){
    return texture('header-'+label,1536,192,({w,h,rect,checks,text,poly,gradient})=>{
      rect(0,0,w,h,gradient([[0,primary],[1,'#111930']]));
      for(let i=0;i<6;i++){const x=155+i*26;poly('#ffffff27',x,0,x+14,0,x-56,h,x-70,h)}
      rect(0,0,w,9,accent);rect(0,h-9,w,9,accent);
      checks(20,21,5,5,30);checks(w-170,21,5,5,30);
      text(label,w/2+4,110,137,'#0a1126',w-388);text(label,w/2,100,137,'#fffbe6',w-388);
    });
  }
  function board(head,tag,i){
    return texture('advert-'+head,1024,384,({g,w,h,rect,dot,poly,text,checks,gradient})=>{
      const a=['#ffdb39','#59f3fa','#ffd1eb','#ffd565','#c6ff48'][i],ink='#141431';
      const base=['#ce241c','#0a4d90','#942c71','#00745b','#af381c'][i];
      rect(0,0,w,h,ink);rect(6,6,w-12,h-12,a);rect(14,14,w-28,h-28,gradient([[0,base],[1,ink]]));
      g.save();g.beginPath();g.rect(14,14,w-28,h-28);g.clip();
      for(let j=0;j<18;j++){
        const angle=j*tau/18;
        poly('#fff8c512',170,190,170+1200*Math.cos(angle),190+1200*Math.sin(angle),170+1200*Math.cos(angle+.15),190+1200*Math.sin(angle+.15));
      }
      g.restore();
      poly(a,315,234,1002,234,974,341,287,341);
      // Different silhouettes at racing speed. The mascot is always on the left.
      if(coast&&i===0){
        dot(166,206,128,'#13412e',147);dot(166,202,111,'#b9e558',135);dot(165,251,60,'#783929');dot(154,237,40,'#b96e37');
      }else if(coast&&i===1){
        dot(163,256,133,'#e3923c',64);dot(163,211,130,'#bc3737',57);
        for(let j=0;j<5;j++)dot(78+j*42,174,31,'#fbb957',49);dot(172,100,52,'#fffbe1',34);dot(170,58,25,'#eb2837');
      }else if(coast&&i===2){
        for(const d of [-1,1])dot(165+d*95,101,48,ink,26,d*.65);
        dot(165,170,115,'#fff9da',124);dot(137,119,50,ink);dot(168,264,107,'#f79c98',61);for(const d of [-1,1])dot(165+d*45,251,12,ink);
      }else if(coast){
        for(const d of [-1,1])dot(165+d*42,209,90,d>0?'#ff9351':'#ffc25a',120,d*.18);
        dot(198,70,69,'#88d451',25,-.5);
      }else if(bay&&(i===0||i===3)){
        dot(167,165,106,'#3db656',99);dot(156,244,129,ink,77);dot(156,206,132,'#94d737',52);
        for(let j=0;j<7;j++){const x=68+j*28;poly('#ffffdc',x,245,x+22,245,x+10,285)}
        for(const d of [-1,1])dot(156+d*36,193,8,ink);
        if(i===3){rect(58,60,215,29,'#e23127');dot(150,55,82,'#eb452e',27)}
      }else if(bay&&i===1){
        for(let j=0;j<3;j++)dot(97+j*62,94,22,'#fffce4aa',58,.3);
        dot(163,206,129,'#ffe7c7',98);dot(163,181,122,'#e66123',42);rect(96,293,133,19,'#ffce39');
      }else if(bay&&i===2){
        for(let j=0;j<8;j++)dot(160+Math.sin(j)*82,189+Math.cos(j)*85,56,'#bef452');dot(160,192,105,'#bef452');
      }else if(bay){
        for(const d of [-1,1])dot(155+d*71,177,55,'#e3ffff',94,d*.62);
        dot(156,202,62,'#ffca24',113);for(let j=0;j<3;j++)rect(100,207+j*30,111,12,ink);
      }else if(night&&i===0){
        rect(43,90,218,214,'#ff9f1e');rect(55,110,194,143,ink);rect(260,69,13,135,'white');dot(267,60,23,'#ff3357');text('777',155,207,86,'white',181);
      }else if(night&&i===1){
        rect(42,154,228,96,'#ffbc31');rect(139,97,116,85,'#ffde68');rect(156,111,88,50,'#243456');
        for(const x of [94,221]){dot(x,261,42,ink);dot(x,261,19,'#b1c1e5')}
      }else if(night){
        g.save();g.translate(164,195);g.rotate(-.24);rect(-106,-107,214,214,'#fffadb');
        for(const d of [-1,1])for(const q of [-1,1])dot(d*77,q*77,16,'#fd1949');dot(0,0,22,'#fb1844');g.restore();
        if(i===3)text('Z Z Z',185,54,51,a,222);
      }else{
        for(let j=0;j<12;j++){g.save();g.translate(164,191);g.rotate(j*tau/12);rect(-18,92,36,48,'#9bb4c3');g.restore()}
        dot(164,191,115,'#c7d3db');dot(164,192,88,'#485775');
        if(i===0)dot(164,126,105,'#ffbc21',65);
      }
      if(!(night&&i===0)){
        const y=bay&&i===1?218:bay&&i!==2?127:coast&&i===0?136:night&&i===1?191:164;
        for(const d of [-1,1]){
          const x=166+d*35;
          dot(x,y,37,ink);dot(x,y,31,'#fffdf0');dot(x+7,y+3,16,ink);dot(x+2,y-4,5,'white');
        }
      }
      text(head,652,144,149,ink,667);text(head,648,133,149,'#fffbe9',667);text(tag,645,289,68,ink,636);
      if(night)for(let j=32;j<1000;j+=37)for(const y of [21,363])dot(j,y,5,'#fffbe3');
    });
  }
  function grain(kind){
    return texture(kind,512,512,({rect,g,dot,rand,w,h,gradient})=>{
      const water=kind==='water',tree=kind==='foliage',bark=kind==='bark',rock=kind==='sandstone';
      rect(0,0,w,h,water?'#396d70':tree?'#b6b892':kind==='stucco'?'#fff9f0':'#e3ded3');
      if(rock)for(let i=0;i<50;i++)rect(0,rand()*h,w,1+rand()*12,rand()<.6?'#67313032':'#ffc78850');
      for(let i=0;i<(water?3000:7500);i++){
        const x=rand()*w,y=rand()*h,a=rand();
        if(water){
          const b=2+rand()*55;
          for(const q of [x,x-w])rect(q,y,b,.6+rand()*2,a<.46?'#022e3d38':a>.98?'#ffefb49a':'#a1d3af37');
        }else if(bark)rect(x,y,rand()*7,8+rand()*122,a<.5?'#35202433':'#ffdda82b');
        else dot(x,y,1+rand()*(tree?13:5),a<.5?'#3f372134':'#fffad440',rand()*(tree?7:3),a*6);
      }
    });
  }
  function ground(kind){
    const m=grain(kind),n=kind==="water"?76:112;m.repeat.set(n,n);return m;
  }
  function clouds(g,w,h){
    let seed=night?954:bay?733:iron?331:205;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    if(night)for(let j=0;j<580;j++){
      const a=rand(),x=rand()*w,y=rand()*h*.77;
      g.fillStyle=a>.9?'#fffde5':'#ffd6ed8a';g.fillRect(x,y,1+a,1+a);
      if(a>.987){g.fillRect(x-3,y,8,1);g.fillRect(x,y-3,1,8)}
    }
    // Wrap the cloud banks across the sky seam. Flat shaded bases and
    // sunlit edges give the horizon depth without any per-frame work.
    for(let i=0;i<(night?21:54);i++){
      const x=rand()*w,y=(.55+rand()*(iron?.39:.31))*h;
      const b=55+rand()*163,r=(night?.08:.21)*b;
      for(let j=0;j<22;j++){
        const u=rand()*2-1,d=(.37+rand()*.66)*(1-u*u),cx=x+u*b;
        const cy=y-d*r,rx=13+rand()*.31*b,ry=3+r*d*.69;
        const ramp=g.createLinearGradient(0,cy-ry,0,cy+ry);
        ramp.addColorStop(0,night?'#ffd29040':coast?'#fffffff0':'#fff0c6ad');
        ramp.addColorStop(.38,night?'#ff937025':coast?'#fffdf796':'#f9c9af80');
        ramp.addColorStop(1,night?'#9f356805':coast?'#a9caeb37':'#945e7140');
        g.fillStyle=ramp;
        for(const q of [cx,cx-w,cx+w])if(q+rx>0&&q-rx<w){
          g.beginPath();g.ellipse(q,cy,rx,ry,0,0,tau);g.fill();
        }
      }
    }
  }
  return {clouds,texture,barrier,finish,board,pavement,ground,grain,primary,accent,name};
}
