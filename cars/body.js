// Four 1990s silhouettes. Coordinates are metres in the stock car's local
// frame, with the grille at -Z. Only the render meshes go through this shop.
globalThis.FeverCars=(()=>{
  const editions={
    41:{nose:-.022,round:.049,chin:.027,bonnet:.038,deck:.019,
      front:-.054,rear:.041,roof:-.014,crown:.028,width:.018,kick:.021,sweep:.035},
    1:{nose:.081,round:-.076,chin:-.042,bonnet:.011,deck:.049,
      front:-.159,rear:.173,roof:.067,crown:-.026,width:.066,kick:-.018,sweep:-.045},
    44:{nose:-.072,round:.105,chin:.051,bonnet:.017,deck:-.026,
      front:.087,rear:-.078,roof:-.054,crown:.056,width:-.035,kick:.055,sweep:.081},
    3:{nose:.012,round:.067,chin:-.022,bonnet:.064,deck:.009,
      front:-.1,rear:-.136,roof:.012,crown:.006,width:.037,kick:.04,sweep:-.004}
  };
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const steps=n=>Array.from({length:n+1},(_,i)=>i/n);
  function shape(car,spec,body,glass,brakes,uv,compact=false){
    // Keep the stock arch openings, wheel centres, UVs, damage surface and
    // lighting anchors. Shape adjoining panels with the same continuous warp.
    function sculpt(x,y,z){
      // Start each cap beyond the +/-1.45 m axles and 0.47 m arch radius.
      const side=Math.abs(x),front=smooth((-z-1.925)/.435),back=smooth((z-1.925)/.34);
      const bonnet=smooth((-z-.92)/.3)*smooth((2.37+z)/.4)*smooth((y-.68)/.15);
      const greenhouse=smooth((y-.97)/.43)*smooth((1.65-z)/.78);
      const top=clamp((z+.22)/.95),wing=back*smooth((y-.96)/.145);
      const crease=car===3?.05*smooth((.39-side)/.39):0;
      return [
        x*(1+spec.width*greenhouse+spec.round*front*.43+back*(car===1?.038:-.008)),
        y+front*spec.nose*smooth((y-.09)/.58)+bonnet*spec.bonnet*smooth((.78-side)/.36)
          +greenhouse*(spec.roof+spec.crown*(1-clamp(side/.77)**2))
          +back*spec.deck*smooth((y-.29)/.59)+wing*spec.kick,
        z+front*(spec.round*(side**2-.27)-spec.chin*smooth((.46-y)/.2)-crease)
          +greenhouse*(spec.front*(1-top)+spec.rear*top)
          -back*spec.sweep*(side**3-.26)+wing*spec.kick*.65
      ];
    }
    // Roof rails, pipes and glass braces batch into the existing painted mesh.
    const strip=(mat,along,across,at)=>body.grid(mat,along,across,(u,v)=>{
      const [x,y,z,light]=at(u,v);return {point:[x,y,z],u:0,v:0,light};
    });
    for(const sign of [-1,1]){
      strip(uv.secondary,steps(compact?3:8),[-1,0,1],(u,v)=>[
        sign*(.699+.012*v),1.407+.02*(1-(2*u-1)**2)+.015*(1-Math.abs(v)),u*.952-.218,v===0?1.15:.65
      ]);
      // Twin flattened short pipes terminate just ahead of the rear tyre.
      for(const center of [.652,.837]){
        strip(uv.alloy,steps(compact?7:20),[0,1,2,3,4],(a,i)=>{
          const theta=2*Math.PI*a,r=[1,1,.85,.79,.001][i];
          return [sign*[.89,1.065,1.069,1.045,1.041][i],.145+.048*Math.sin(theta)*r,
            center+(i===0?-.17:0)+.087*r*Math.cos(theta),[.34,.81,.19,.04,.008][i]];
        });
      }
      if(compact)continue;
      // Windshield braces meet the glass at the original curved stations.
      for(const k of (car===1?[.27,.68]:[.45])){
        strip(uv.ink,[0,.045,.19,.4,.6,.81,.95,1],[-1,0,1],(v,q)=>{
          const u=k+q*.009,bend=(1-u*u)*Math.sin(Math.PI*v);
          return [sign*u*(.735+.201*v),1.403+.034*(1-u*u)-v*(.474+.005*(1-u*u))+.041*bend+.004,
            -.218-.83*v-.025*bend-.006,q===0?1.4:.6];
        });
      }
    }
    // Supports for the rear blade, shaped with the deck below.
    if(!compact)for(const x of [-.83,-.53,-.24,.24,.53,.83]){
      strip(uv.ink,[-.012,.012],[0,1,2],(a,v)=>[x+a,[.97,.978,1.09][v],[2.065,2.251,2.337][v]-.091*x**6,.91]);
    }
    for(const mesh of [body,glass,brakes]){
      const p=mesh.positions;
      for(let n=0;n<p.length;n+=3){
        const [x,y,z]=sculpt(p[n],p[n+1],p[n+2]);p[n]=x;p[n+1]=y;p[n+2]=z;
      }
    }
  }

  // Meshes and both tyre states are shared by model. Keep the full shells
  // in the garage and use the engine's traffic tessellation for the new grid.
  const reference={Riptide:41,Highborn:1,Stormwing:44,Hellion:3};
  const libraries=new WeakMap();
  function forEntry(entry,stock,panels,texture){
    const id=reference[entry.model],spec=editions[id];
    let library=libraries.get(stock);
    if(!library){library=new Map();libraries.set(stock,library)}
    let kit=library.get(id);
    if(!kit){
      function build(compact){
        return {...(compact?stock.rival:stock.hero),
          ...panels(compact,(...parts)=>shape(id,spec,...parts,compact))};
      }
      const tyreMaterial=stock.tyreMaterial.clone(),spinning=stock.spinning.clone();
      const rims=FeverPaint.wheels(id);
      tyreMaterial.map=texture(rims.still);spinning.map=texture(rims.spinning);
      kit={full:build(false),traffic:build(true),tyreMaterial,spinning};
      library.set(id,kit);
    }
    const pilot=Number(entry.number)===id;
    const paint=texture(FeverPaint.car(entry));
    // The menu releases this one high-resolution texture after drawing.
    const portrait=pilot?null:()=>({mesh:kit.full,map:texture(FeverPaint.car(entry,1))});
    return {...stock,[Number(entry.number)===41?'hero':'rival']:pilot?kit.full:kit.traffic,
      paint,portrait,tyreMaterial:kit.tyreMaterial,spinning:kit.spinning};
  }
  return {forEntry,editions,shape,reference};
})();
