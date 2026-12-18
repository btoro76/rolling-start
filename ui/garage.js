// Reuse the driver portrait renderer and the live roster. No review assets ship with the game.
function FeverGarage(game,{head,banner,button,move,profiles}){
  const dialog=document.createElement('dialog');
  dialog.id='showroom';dialog.className='fever';dialog.setAttribute('aria-labelledby','garage-heading');
  const views={Front:[6.62,3.63,-6.35],Side:[9.26,1.55,-.01],Rear:[-6.46,3.19,6.41],'Hood Art':null};
  const byNumber=new Map(game.field.map(d=>[d.number,d]));
  const teams=FeverRoster.teams.map(team=>team.numbers.map(n=>byNumber.get(n)));
  const phone=matchMedia('(max-width:720px) and (orientation:portrait) and (pointer:coarse)');
  let pages=[];
  function paginate(){
    const current=pages[page]?.[0]||teams[0],size=phone.matches?1:2;
    pages=[];
    for(let i=0;i<teams.length;i+=size)pages.push(teams.slice(i,i+size));
    page=Math.floor(teams.indexOf(current)/size);
  }
  phone.addEventListener('change',()=>{if(dialog.open){paginate();render()}});
  dialog.innerHTML=`<div class="menu">${head('garage-heading')}
    <div class="controls">
      <div class="garage-tools">
        <nav class="actions" aria-label="View">${Object.keys(views).map(v=>'<button type="button">'+v+'</button>').join('')}</nav>
        <select aria-label="Team"><option value="">All Teams</option></select>
      </div>
      <section class="showroom-cars" aria-live="polite"></section>
      <footer class="actions">
        <div class="pager"><button id="garage-prev">Prev</button><strong></strong><button id="garage-next">Next</button></div>
        ${button('btn-drivers','Drivers')}${button('garage-back','Main Menu','','back')}
      </footer>
    </div></div>`;
  document.body.append(dialog);
  const $=s=>dialog.querySelector(s),filter=$('select'),list=$('section'),back=$('#garage-back');
  const angles=[...dialog.querySelectorAll('nav button')];
  teams.forEach(([d],i)=>filter.add(new Option(d.team.name,i)));
  let page=0,angle='Front';
  const selected=()=>teams[Number(filter.value)];
  const all=()=>filter.value==='';
  function draw(canvas,d){
    if(views[angle]){carPortrait(game,d,canvas,views[angle],angle==='Side' ? .65 : .44);return}
    const car=d===game.field.at(-1)?game.playerVisual:game.aiPack.cars[d.id].visual;
    const high=car.portrait?.();
    try{
      const image=(high?.map||car.bodyGroup.children[0].material.map).image;
      const ratio=image.width/1024,ctx=canvas.getContext('2d');
      // The bonnet runs from the nose to the windshield in the paint atlas.
      ctx.translate(canvas.width,canvas.height);ctx.scale(-1,-1);
      ctx.drawImage(image,516*ratio,600*ratio,504*ratio,334*ratio,0,0,canvas.width,canvas.height);
    }finally{high?.map.dispose()}
  }
  function render(){
    const single=!all(),hood=!views[angle];
    const batches=all()?pages[page]:[selected()];
    const index=all()?page:filter.selectedIndex-1;
    const count=all()?pages.length:teams.length;
    $('.pager strong').textContent=(index+1)+' / '+count;
    $('.pager').hidden=count===1;
    for(const btn of angles)btn.setAttribute('aria-pressed',String(btn.textContent===angle));
    list.classList.toggle('expanded',single);
    list.classList.toggle('bonnet',hood);
    list.replaceChildren();
    for(const batch of batches){
      const team=batch[0].team;
      const row=document.createElement('article');
      row.innerHTML='<h3>'+team.name+' <small>'+team.make+'</small></h3><div></div>';
      list.append(row);
      for(const d of batch){
        const tile=document.createElement('button');
        tile.className='garage-car';
        tile.style.setProperty('--paint',d.primary);
        tile.type='button';tile.dataset.number=d.number;
        tile.setAttribute('aria-haspopup','dialog');
        tile.onclick=()=>{tile.focus({preventScroll:true});profiles.show(d.id)};
        tile.innerHTML='<canvas aria-hidden="true"></canvas><span><b>'+d.number+'</b><strong>'+d.car+'</strong><small>'+d.name+'</small></span>';
        row.lastElementChild.append(tile);
        const canvas=tile.firstChild;
        canvas.width=hood?756:single?1280:800;canvas.height=hood?501:canvas.width/2;
        draw(canvas,d);
      }
    }
    dialog.scrollTop=0;
  }
  function change(step){
    const cycle=(i,count)=>(i+step+count)%count;
    if(all())page=cycle(page,pages.length);
    else filter.value=cycle(Number(filter.value),teams.length);
    render();
  }
  function goBack(){
    dialog.close();list.replaceChildren();document.getElementById('btn-garage').focus();
  }
  function show(){
    paginate();page=0;angle='Front';filter.value='';
    dialog.showModal();banner('garage-heading','Garage');render();angles[0].focus();
  }
  filter.onchange=()=>{page=0;render()};
  for(const b of angles)b.onclick=()=>{angle=b.textContent;render()};
  $('#garage-prev').onclick=()=>change(-1);
  $('#garage-next').onclick=()=>change(1);
  $('#btn-drivers').onclick=()=>profiles.show();
  back.onclick=goBack;
  dialog.oncancel=e=>{e.preventDefault();goBack()};
  function key(e){
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();goBack();return}
    if(e.target===filter||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      if(e.key==='ArrowUp'||e.key==='ArrowDown')move(dialog,e.key==='ArrowUp'?-1:1);
      else change(e.key==='ArrowLeft'?-1:1);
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
