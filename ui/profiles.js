// Render the actual car once per selection. The portrait shares geometry and
// textures with the race but owns its transforms, paint material and lighting.
function carPortrait(game,driver,canvas,eye=[6.8,3.5,-5.9],aim=.68){
  const source=driver===game.field.at(-1)?game.playerVisual:game.aiPack.cars[driver.id].visual;
  const renderer=game.renderer;
  if(!source.bodyGroup||!renderer.isWebGLRenderer)return;
  const model=source.bodyGroup.parent.clone();
  model.position.set(0,0,0);
  for(const child of model.children){
    child.rotation.set(0,0,0);
    if(child.isMesh&&source.stillTyres)child.material=source.stillTyres;
  }
  const [body,glass,brakes]=model.children[0].children;
  const paint=body.material=body.material.clone();
  paint.color.setRGB(1,1,1);paint.emissiveIntensity=.32;paint.reflectivity=.16;
  glass.material=glass.material.clone();glass.material.reflectivity=.28;
  const studio=new game.scene.constructor();
  const key=game.daylight.sun.clone();
  // Keep the two studio lights aimed at the car. The race sun follows the track.
  key.target.position.set(0,.68,0);
  key.target.updateMatrixWorld();
  key.castShadow=false;key.position.set(4,7,-5);key.color.set(0xfff3e2);key.intensity=2.55;
  const rim=key.clone();rim.position.set(-4,3,5);rim.color.set(0xabcfff);rim.intensity=2;
  studio.add(model,key,rim);
  const sky=game.scene.children.find(node=>node.isHemisphereLight);
  if(sky)studio.add(sky.clone());
  const {width,height}=canvas;
  const camera=new game.camera.constructor(19,width/height,.1,40);
  camera.position.set(...eye);camera.lookAt(0,aim,0);
  const target=game.portraitTarget(width,height);
  target.texture.colorSpace=renderer.outputColorSpace;
  const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
  const detail=source.portrait?.();
  try{
    if(detail){
      const {mesh,map}=detail;
      body.geometry=mesh.body;glass.geometry=mesh.glass;brakes.geometry=mesh.brakes;
      paint.map=paint.emissiveMap=glass.material.map=map;
      for(const wheel of model.children.slice(1))wheel.geometry=wheel.position.x<0?mesh.left:mesh.right;
    }
    renderer.setRenderTarget(target);
    renderer.setClearAlpha(0);
    renderer.render(studio,camera);
    const pixels=new Uint8Array(width*height*4);
    renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
    // WebGL starts at the bottom left. CSS flips the completed portrait.
    canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),width,height),0,0);
  }finally{
    renderer.setRenderTarget(previous);renderer.setClearAlpha(alpha);
    target.dispose();paint.dispose();glass.material.dispose();detail?.map.dispose();
  }
}

function FeverProfiles(game,{head,banner,pager,button,move}){
  const field=[...game.field].sort((a,b)=>a.number-b.number);
  const byNumber=new Map(field.map(d=>[d.number,d]));
  const player=game.field.at(-1),size=8;
  const dialog=document.createElement('dialog');
  dialog.className='fever';dialog.id='garage';dialog.setAttribute('aria-labelledby','driver-heading');
  dialog.innerHTML=`<div class="menu">${head('driver-heading')}
    <div class="controls">
      <section id="driver-content"></section>
      <footer class="actions">${pager('driver')}${button('driver-back','Back','','back')}</footer>
    </div></div>`;
  document.body.append(dialog);
  const $=id=>dialog.querySelector('#'+id);
  const content=$('driver-content'),back=$('driver-back'),prev=$('driver-prev'),next=$('driver-next');
  let page=0,current=null,fromList=false,original,returnFocus;
  const link=(driver,word,cls='')=>`<button class="${cls}" data-car="${driver.number}" type="button">${word}</button>`;
  const short=d=>'#'+d.number+' '+d.name.split(' ').at(-1);
  function renderList(){
    banner('driver-heading','Drivers');
    const columns='<span>No.</span><span>Driver</span><span>Car</span><span>Team</span><span>Rival</span>';
    const rows=field.slice(page*size,(page+1)*size).map(d=>link(d,`
      <b style="--paint:${d.primary};--trim:${d.secondary}">${d.number}</b>
      <span>${d.name}${d===player?' · You':''}</span><span>${d.car}</span>
      <span>${d.team.name}</span><span>${short(byNumber.get(d.rival))}<i class="profile-arrow" aria-hidden="true"></i></span>`,d===player?'mine':'')).join('');
    content.innerHTML=`<div class="driver-list"><div>${columns}</div>${rows}</div>`;
  }
  function renderCard(d){
    const rival=byNumber.get(d.rival);
    const mates=d.team.numbers.filter(n=>n!==d.number).map(n=>byNumber.get(n));
    const stats=game.season?.driverStats(d.id,rival.id);
    const facts=stats?.starts?[
      ['Starts',stats.starts],['Wins',stats.wins],['Top 5',stats.top5],['Top 10',stats.top10],['Points',stats.points]
    ]:[];
    const record=facts.length?' · '+stats.ahead+'–'+stats.behind:'';
    banner('driver-heading',d.name);
    content.innerHTML=`<article class="driver-card" style="--paint:${d.primary};--trim:${d.secondary}">
      <div class="garage-bay">
        <div class="car-art"><b>#${d.number}</b>
          <div class="make"><canvas width="240" height="136" aria-hidden="true"></canvas>${d.team.make}</div>
          <canvas class="portrait" width="960" height="480" role="img" aria-label="#${d.number} ${d.car}"></canvas></div>
        <h3>${d.car}</h3><p>${d.team.name}</p>
        <div class="teammates" role="group" aria-label="Teammates">${mates.length?mates.map(m=>link(m,short(m))).join(''):'Independent'}</div>
      </div>
      <div class="driver-bio">
        <h3 class="flame">“${d.nickname}”</h3>
        <p class="driver-town">${d.hometown} &nbsp; / &nbsp; Age ${d.age} &nbsp; / &nbsp; ${d.seasons===1?'Rookie':d.seasons+' seasons'}</p>
        <p class="driving"><b>Style</b> ${d.style} &nbsp; <b>Specialty</b> ${d.specialty}</p>
        <p>${d.bio}</p><blockquote>“${d.quote}”</blockquote>
        ${facts.length?`<div class="season-line" aria-label="Season statistics"><b>Season</b>${facts.map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('')}</div>`:''}
      </div>
      <div class="feud">
        ${link(rival,'<small>Rival'+record+'</small>#'+rival.number+' '+rival.name,'danger')}
        <div><h3>${d.feud.title}</h3><p>${d.feud.story}</p></div>
      </div>
    </article>`;
    FeverPaint.insignia(content.querySelector('.make canvas').getContext('2d'),d.team.make,120,68,218);
    carPortrait(game,d,content.querySelector('.portrait'));
  }
  function render(keepFocus){
    const index=current?field.indexOf(current):page,count=current?field.length:Math.ceil(field.length/size);
    if(current)renderCard(current);else renderList();
    $('driver-page').textContent=(index+1)+' / '+count;
    prev.disabled=index===0;next.disabled=index===count-1;
    prev.setAttribute('aria-label',current?'Previous driver':'Previous page');
    next.setAttribute('aria-label',current?'Next driver':'Next page');
    back.querySelector('span').lastChild.textContent=current&&fromList?'Drivers':'Back';
    if(!dialog.open)dialog.showModal();
    const initial=current?back:content.querySelector('[data-car="'+original+'"]')||content.querySelector('button');
    (keepFocus?.isConnected&&!keepFocus.disabled?keepFocus:initial).focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function show(id){
    fromList=id===undefined;current=game.field[id]||null;
    returnFocus=document.activeElement;original=null;page=0;render();
  }
  content.onclick=e=>{
    const b=e.target.closest('[data-car]');
    if(!b)return;
    if(!current)original=b.dataset.car;
    current=byNumber.get(+b.dataset.car);render();
  };
  function change(step){
    if(current){
      const driver=field[field.indexOf(current)+step];
      if(!driver)return;
      current=driver;
    }else{
      if(page+step<0||(page+step)*size>=field.length)return;
      page+=step;original=null;
    }
    render(document.activeElement);
  }
  function goBack(){
    if(current&&fromList){current=null;render();return}
    dialog.close();returnFocus?.focus({preventScroll:true});
  }
  dialog.oncancel=e=>{e.preventDefault();goBack()};
  back.onclick=goBack;prev.onclick=()=>change(-1);next.onclick=()=>change(1);
  function key(e){
    e.stopPropagation();
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.repeat&&!e.code.startsWith('Arrow')){e.preventDefault();return}
    if(e.code==='Escape'){e.preventDefault();goBack()}
    if(e.code.startsWith('Arrow')){
      e.preventDefault();
      if(e.code==='ArrowUp'||e.code==='ArrowDown')move(dialog,e.code==='ArrowDown'?1:-1);
      else change(e.code==='ArrowLeft'?-1:1);
    }
  }
  function pad(p){
    if(!dialog.open)return false;
    if(p.pressed(1))goBack();
    else if(p.pressed(12)||p.pressed(13))move(dialog,p.pressed(12)?-1:1);
    else if(p.pressed(14)||p.pressed(4))change(-1);
    else if(p.pressed(15)||p.pressed(5))change(1);
    else if(p.pressed(0)||p.pressed(9))document.activeElement?.click();
    return true;
  }
  return {show,key,pad,get open(){return dialog.open}};
}
