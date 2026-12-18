// Golden State closing vineyard banks and the festival approach. Original
// authored botanical art/branch geometry from the accepted Rev9b families;
// separate, deterministic scatter and material field. No height/route edits.
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const scoped=s=>s>=2200&&s<2535;
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const plots=[{side:-1,start:2050,end:2440},{side:1,start:2210,end:2520}];
function crop(s,side,d,pad=0){
  const along=s-(d-5)*.21;
  return d>=3-pad&&d<=62.5+pad&&plots.some(p=>p.side===side&&along>=p.start+19.3-pad&&along<=p.end-28+pad);
}
const drifts=[ // station, side, wall offset, long radius, cross radius, density
  // Actual bare hill at camera 2190 raycast nearest 2219–2244, d23–40.
  [2218,1,19,18,15,.95],[2228,1,33,19,18,1],
  [2236,1,46,21,21,.97],[2222,1,61,24,24,.97],
  [2242,1,76,27,16,.91],[2266,1,77,31,20,.94],
  [2299,1,82,30,24,.9],[2336,1,86,32,30,.94],
  [2372,1,95,39,34,.95],[2412,1,88,28,20,.88],
  [2465,1,77,32,20,.89],[2510,1,53,27,23,.91],
  // Landward upper vineyard ends and the broad left-hand arrival swale.
  [2226,-1,73,31,17,.88],[2275,-1,76,36,18,.9],
  [2324,-1,84,38,22,.92],[2367,-1,80,33,19,.92],
  [2403,-1,75,31,23,.93],[2425,-1,40,22,16,.89],
  [2445,-1,23,27,19,.96],[2459,-1,46,31,29,1],
  [2490,-1,65,32,22,.93],[2511,-1,70,25,20,.87]
];
function brush(s,side,d,x,z){
  if(crop(s,side,d))return 0;
  let v=0;
  for(const [mid,dir,off,L,W,k] of drifts){
    if(dir!==side)continue;
    const q=((s-mid)/L)**2+((d-off)/W)**2+.14*Math.sin(x*.24+z*.17)+.09*Math.cos(z*.19-x*.12);
    v=Math.max(v,k*smooth((1.08-q)/.76));
  }
  return v;
}
export function finishField(s,side,d,x,z){
  if(!scoped(s)||d<1||d>145)return [0,0];
  const weight=smooth((s-2200)/30)*smooth((2535-s)/32)*smooth((d-1)/7)*smooth((145-d)/40);
  const planted=crop(s,side,d),scrub=brush(s,side,d,x,z);
  return [weight*(planted?.66:.40+.57*scrub),planted?.07+.06*Math.sin(x*.08-z*.13):scrub];
}
export function finishLandscape({T,t,roadside,nearest,artGround,vec,shape,scenery,reserve=()=>false,oaks=[]}){
  for(let i=0;i<6;i++)scenery['goldenFinishEdgePlant'+i]=scenery['goldenFoothillPlant'+i];
  for(let i=0;i<4;i++)scenery['goldenFinishBotanical'+i]=scenery['goldenBotanical'+i];
  scenery.goldenFinishOakWood=scenery.oakFoothillWood;
  scenery.goldenFinishOakLeaf0=scenery.oakFoothillLeaf0;
  scenery.goldenFinishOakLeaf1=scenery.oakFoothillLeaf1;
  const rand=rng(102641),treeRand=rng(102647),flowers=rng(102653),used=[];
  const plantColors=[0xf2ebd3,0xe9e4c8,0xe9ebd5,0xe8ead8,0xe5ecdc,0xf5ecda];
  let count=0,trees=0,poppies=0,rockCount=0,minStation=Infinity,maxStation=-Infinity;
  const pAt=(s,side,d)=>roadside(s,side*(t.wallOffset+d));
  const allowed=(p,r,minD=7)=>{
    const q=nearest(p.x,p.z);
    return scoped(q.r.s)&&q.d>=minD+r&&q.r.s-2200>r+2&&2535-q.r.s>r+2&&!reserve(p,r)&&!crop(q.r.s,q.side,q.d,r*.68);
  };
  const tally=p=>{const {r}=nearest(p.x,p.z);minStation=Math.min(minStation,r.s);maxStation=Math.max(maxStation,r.s)};
  for(const [s,side,d,L,W,k] of drifts){
    const strong=side===1&&s<=2250||side===-1&&s>=2400;
    const trials=strong?172:105;
    for(let i=0;i<trials;i++){
      const a=rand()*Math.PI*2,f=Math.sqrt(rand()),at=s+Math.cos(a)*f*L,off=d+Math.sin(a)*f*W;
      if(!scoped(at)||off<8)continue;
      const p=pAt(at,side,off),q=nearest(p.x,p.z);
      if(!scoped(q.r.s)||rand()>brush(q.r.s,q.side,q.d,p.x,p.z)*.94)continue;
      const j=Math.floor(rand()*6),size=off<18?(.68+rand()*1.15):1.3+Math.pow(rand(),.90)*2.75;
      const width=size*(off>32?2.0:1.65),height=size*(j===2||j===5?.69:.96);
      const radius=width*.67;
      if(!allowed(p,radius)||oaks.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r*.65+radius))continue;
      // Low, unbroken foreground of the original Pit Stop Peaches face.
      const pit=side===-1&&at>2428&&at<2507&&off<37;
      if(pit&&height>1.45)continue;
      p.y=artGround(p.x,p.z);
      shape('goldenFinishEdgePlant'+j,p,width,height,width*(.82+.17*rand()),plantColors[j],rand()*Math.PI*2);count++;tally(p);
    }
  }
  // Deliberate small trees in the upper uncultivated banks, not a hedge in
  // front of the vine rows, direction markers or sign. Same authored leaf
  // and bark maps already loaded, tree shape not billboard spheres.
  const groups=[[2224,1,66,12,9,4],[2258,1,86,18,12,5],[2314,1,99,25,12,5],[2374,1,104,24,15,5],
    [2410,-1,87,25,14,5],[2452,-1,77,20,12,4],[2504,-1,91,15,13,4],[2472,1,86,22,13,4]];
  for(const [s,side,d,L,W,n] of groups)for(let i=0;i<n;i++){
    const a=treeRand()*Math.PI*2,f=Math.sqrt(treeRand()),at=s+Math.cos(a)*f*L,off=d+Math.sin(a)*f*W;
    const p=pAt(at,side,off),scale=.31+treeRand()*.30,r=scale*15;
    if(!scoped(at)||!allowed(p,r,12)||
       oaks.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+r+2)||used.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+r+2))continue;
    p.y=artGround(p.x,p.z)-.12;const sy=scale*(1.05+treeRand()*.30),yaw=treeRand()*Math.PI*2;
    shape('goldenFinishOakWood',p,scale,sy,scale,0xe2d0b7,yaw);
    shape('goldenFinishOakLeaf'+trees%2,p,scale,sy,scale,0xdce9be,yaw);
    used.push({x:p.x,z:p.z,r});trees++;tally(p);
  }
  // Finish village foreground: authored orange poppies and dry grasses form
  // broken, low banks before the sign, not a tall screen hiding its copy.
  // Use already resident coastal botanical art and the existing real roots.
  for(const [s,side,d,L,W] of [[2223,1,13,16,2.8],[2408,-1,10,16,3.6],[2434,-1,11,17,4.2],[2461,-1,10,13,3.7],[2506,-1,10,10,3.5]]){
    for(let j=0;j<42;j++){
      const a=flowers()*Math.PI*2,f=Math.sqrt(flowers()),at=s+Math.cos(a)*f*L,off=d+Math.sin(a)*f*W;
      if(!scoped(at))continue;
      const p=pAt(at,side,off),k=.60+flowers()*.84;
      if(!allowed(p,k*.85,4))continue;
      p.y=artGround(p.x,p.z)-.04;
      const variant=j%4===0?j%2:2+j%2;
      shape('goldenFinishBotanical'+variant,p,k,k,k,variant<2?0xf3ead0:0xffefdf,flowers()*Math.PI*2);poppies++;tally(p);
    }
  }
  // Weathered slab outcrops frame the new upper swale, in modest irregular
  // clusters. The existing fragment mesh/map is real shaded stone, not ovals.
  for(const [s,side,d] of [[2220,1,35],[2259,1,72],[2419,-1,46],[2441,-1,49],[2508,-1,69]]){
    for(let i=0;i<4;i++){
      const at=s+(rand()-.5)*12,off=d+(rand()-.5)*7,p=pAt(at,side,off),k=.9+rand()*1.8;
      if(!allowed(p,k*1.3,10))continue;
      p.y=artGround(p.x,p.z)-.21*k;
      // New finish-only kind, preserving the existing coastal rock batches.
      scenery.goldenFinishRock=scenery.goldenRockCoastal;
      shape('goldenFinishRock',p,2.2*k,1.6*k,1.9*k,0xd5c7b4,rand()*Math.PI*2);rockCount++;tally(p);
    }
  }
  t.finishLandscapeStats={edgePlants:count,branchOaks:trees,botanicalPatches:poppies,rocks:rockCount,minStation,maxStation};
}
