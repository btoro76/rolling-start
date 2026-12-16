import {racingLine,cues} from './guide.js?v=1';

export const pace={Easy:.93,Normal:1,Hard:1.02,Expert:1.04};
const pages=['Racing','Controls','Audio'];
const choices={
  difficulty:Object.keys(pace),line:['Off','On'],units:['MPH','KM/H'],
  mode:['Auto','Keyboard','Touch','Controller'],transmission:['AT','MT'],announcer:['Off','On']
};
const labels={difficulty:'Difficulty',realism:'Realism',draft:'Draft bonus',slingshot:'Slingshot bonus',
  line:'Racing line',mode:'Control mode',transmission:'Transmission',units:'Speed units',
  music:'Music',sound:'Sound',announcer:'Announcer'};
const groups=[['difficulty','realism','draft','slingshot','line'],['mode','transmission','units'],['sound','music','announcer']];
const key='rollingstart.settings.v1';
const defaults={difficulty:'Normal',mode:'Auto',line:'Off',draft:100,slingshot:100};
const audioKeys=['music','sound'];
const max=id=>id==='draft'||id==='slingshot'?150:100;
const step=id=>audioKeys.includes(id)?25:5;
export function preferences(storage,level=0,gear='AT'){
  let source;
  try{source=JSON.parse(storage.getItem(key))}catch{}
  const out={...defaults,realism:Math.round(level*20)*5,transmission:gear};
  for(const id of Object.keys(out)){
    const val=source?.[id];
    if(choices[id]?choices[id].includes(val):Number.isInteger(val)&&val>=0&&val<=max(id)&&val%step(id)===0)out[id]=val;
  }
  return out;
}

function panelRow(id){
  const label=labels[id],head='<span class="tune-label">'+label+'</span>';
  if(choices[id])return '<div class="tune-row" data-option="'+id+'">'+head+'<div class="tune-options" role="group" aria-label="'+label+'">'+
    choices[id].map(v=>'<button type="button" data-choice="'+v+'">'+({AT:'Automatic',MT:'Manual'}[v]||v)+'</button>').join('')+'</div></div>';
  return '<label class="tune-row" data-option="'+id+'">'+head+'<span class="tune-range"><input aria-label="'+label+'" type="range" min="0" max="'+max(id)+'" step="'+step(id)+'"><output></output></span></label>';
}
function touchControls(game){
  const pad=document.createElement('div');
  pad.id='drive-pad';pad.hidden=true;
  pad.innerHTML=[
    ['left','◀','Steer left'],['right','▶','Steer right'],['brake','Brake'],['gas','Gas'],
    ['down','−','Shift down'],['up','+','Shift up'],['camera','Cam','Camera'],['pause','Ⅱ','Pause']
  ].map(([id,text,label])=>'<button data-drive="'+id+'" aria-label="'+(label||text)+'">'+text+'</button>').join('');
  document.body.append(pad);
  const holds=new Map();
  function mark(){
    for(const b of pad.children)b.classList.toggle('pressed',[...holds.values()].includes(b.dataset.drive));
  }
  function release(e){if(holds.delete(e.pointerId))mark()}
  function clear(){holds.clear();mark()}
  pad.onpointerdown=e=>{
    const b=e.target.closest('button');
    if(!b||pad.hidden)return;
    e.preventDefault();
    const id=b.dataset.drive;
    if(id==='pause'){clear();game.pauseRace();return}
    if(id==='camera'){game.cameraMode=(game.cameraMode+1)%4;return}
    if(id==='up'||id==='down'){game[id==='up'?'shiftUpQueued':'shiftDownQueued']=true;return}
    b.setPointerCapture(e.pointerId);holds.set(e.pointerId,id);mark();
    if(id==='brake')game.brakeTap=true;
  };
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=release;
  pad.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',clear);
  return {clear,has(id){for(const value of holds.values())if(value===id)return true;return false},
    show(active){
      if(pad.hidden===active){pad.hidden=!active;document.body.classList.toggle('touch-drive',active);clear()}
      pad.classList.toggle('manual',game.transmission==='MT');
    }};
}

export function installSettings(game,T,units,setLevel,getLevel){
  const $=id=>document.getElementById(id);
  const audio=game.audio,pit=game.pause,drive=touchControls(game);
  let storage;
  try{storage=window.localStorage}catch{}
  const data=preferences(storage,getLevel(),game.season.savedGear?.()||game.transmission);
  const dialog=document.createElement('dialog');
  dialog.id='race-settings';dialog.setAttribute('aria-labelledby','setup-title');
  dialog.innerHTML='<header><i class="checker"></i><h2 id="setup-title">Settings</h2><i class="checker"></i></header>'+
    '<nav aria-label="Settings sections">'+pages.map(p=>'<button>'+p+'</button>').join('')+'</nav>'+
    '<section></section><div id="tune-help"></div><footer><small></small><button id="setup-done">Done</button></footer>';
  document.body.append(dialog);
  const tabs=[...dialog.querySelectorAll('nav button')],body=dialog.querySelector('section');
  const hint=$('tune-help'),done=$('setup-done'),badge=document.createElement('div');
  badge.id='line-cue';badge.hidden=true;$('hud').append(badge);
  let tab=0,guide=null,track=null,previousFocus;
  const active=()=>game.phase==='racing'||game.phase==='countdown';
  const coarse=matchMedia('(pointer: coarse)');
  function mode(){
    if(data.mode==='Auto')return game.pad.connected?'Controller':coarse.matches?'Touch':'Keyboard';
    if(data.mode==='Controller'&&!game.pad.connected&&coarse.matches)return 'Touch';
    return data.mode;
  }
  function save(){
    try{storage.setItem(key,JSON.stringify(data))}catch{}
    $('setup-summary').textContent=data.difficulty+'  ·  '+data.realism+'% realism';
  }
  const value=id=>({
    units:units(),sound:Math.round(100*(audio.muted?0:audio.masterVolume)),
    music:Math.round(100*(audio.musicOn?audio.musicVolume:0)),announcer:audio.announcerOn?'On':'Off'
  })[id]??data[id];
  function render(){
    for(const row of body.children){
      const id=row.dataset.option,v=value(id);
      if(choices[id])for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.choice===v));
      else{
        const slider=row.querySelector('input');slider.value=v;
        slider.style.setProperty('--amount',v/max(id)*100+'%');
        slider.setAttribute('aria-valuetext',v+'%');row.querySelector('output').textContent=v+'%';
      }
    }
    if(tab===0){
      hint.innerHTML='<div class="line-key">'+['gas','lift','brake','start','exit'].map(k=>'<span style="--cue:#'+cues[k][1].toString(16).padStart(6,'0')+'">'+cues[k][0]+'</span>').join('')+'</div>'+
        '<div>Difficulty sets rival pace. Both bonuses apply to the field. 100% keeps the standard boost.</div>';
    }else if(tab===1){
      hint.textContent=data.mode==='Controller'&&!game.pad.connected?'Connect a standard gamepad and press a button. '+mode()+' controls stay available until connected.':mode()==='Touch'?'Hold ◀ or ▶ to steer. Hold Gas and tap Brake to drift. Use − and + to shift in manual.':
        mode()==='Controller'?'Left stick to steer · R2 gas · L2 brake · L1 / R1 shift · Options pauses':
        '← → steer · Z / ↑ gas · X / ↓ brake · A / S shift · C camera · Esc pause';
    }else hint.textContent='Sound controls overall volume. Music and the announcer follow the master level.';
    dialog.querySelector('small').textContent=active()?'Race tuning and gearbox apply at the next start.':'Changes save automatically';
  }
  function switchTab(index,focus=false){
    tab=(index+pages.length)%pages.length;
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)));
    body.innerHTML=groups[tab].map(panelRow).join('');render();
    if(focus)focusRow(0);
  }
  function set(id,v){
    if(value(id)===v)return;
    if(audioKeys.includes(id)){
      // Reuse the five native mixer steps, including their persistence and mute handling.
      for(let i=0;i<5&&value(id)!==v;i++){
        if(id==='music')audio.cycleMusicVolume();else audio.cycleMasterVolume();
      }
    }else if(id==='announcer')audio.toggleAnnouncer();
    else if(id==='units')game.switchUnits();
    else{
      data[id]=v;save();
      if(!active())apply();
      if(id==='mode'){drive.clear();game.keys.clear();syncMode()}
    }
    render();
  }
  function apply(){
    setLevel(data.realism/100);
    if(game.transmission!==data.transmission)$(data.transmission==='AT'?'btn-at':'btn-mt').click();
    game.track.rivalPace=pace[data.difficulty];
    const standard=data.draft===100&&data.slingshot===100&&data.difficulty==='Normal';
    game.timing.setupKey=standard||game.season.qualifying||game.practice?'':'.'+[data.difficulty,data.draft,data.slingshot].join('.');
    game.track.tuning={draft:data.draft,slingshot:data.slingshot};
  }
  function open(){
    if(dialog.open)return;
    previousFocus=document.activeElement;drive.clear();game.keys.clear();
    switchTab(0);dialog.showModal();focusRow(0);
  }
  function close(){
    dialog.close();
    if(pit.open){
      pit.showPage(mode()==='Touch'?2:mode()==='Controller'&&game.pad.connected?0:1);
      pit.actions[2].focus();
    }else previousFocus?.focus();
  }
  function focusRow(index){
    const row=body.children[index];
    if(row)row.querySelector('input,button[aria-pressed=true]').focus();else done.focus();
  }
  function navigate(dir,change,confirm){
    const rows=[...body.children],current=document.activeElement;
    const i=rows.findIndex(r=>r.contains(current));
    if(dir){focusRow(((i<0?rows.length:i)+dir+rows.length+1)%(rows.length+1));return}
    if(i<0){if(confirm)current?.click();return}
    const id=rows[i].dataset.option,list=choices[id],v=value(id);
    if(list){
      const next=(list.indexOf(v)+(change||1)+list.length)%list.length;
      set(id,list[next]);focusRow(i);
    }else if(change)set(id,Math.max(0,Math.min(max(id),v+change*step(id))));
    else focusRow(i+1);
  }
  tabs.forEach((b,i)=>b.onclick=()=>switchTab(i,true));
  body.onclick=e=>{const b=e.target.closest('[data-choice]');if(b)set(b.closest('[data-option]').dataset.option,b.dataset.choice)};
  body.oninput=e=>set(e.target.closest('[data-option]').dataset.option,Number(e.target.value));
  dialog.oncancel=e=>{e.preventDefault();close()};
  done.onclick=close;
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();close();return}
    const d={ArrowLeft:-1,ArrowRight:1}[e.key];
    if(d){
      e.preventDefault();
      if(tabs.includes(e.target)||e.target===done)switchTab(tab+d,true);else navigate(0,d);
    }
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();navigate(e.key==='ArrowUp'?-1:1)}
    if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();navigate(1)}
  };
  // Keep the original pause information tabs and controller navigation.
  const [resume,restart,setup,...others]=pit.actions;
  for(const b of others.slice(0,-1))b.remove();
  pit.actions=[resume,restart,setup,others.at(-1)];
  setup.textContent='Settings';setup.onclick=open;setup.removeAttribute('aria-pressed');
  pit.labels=()=>{
    drive.clear();
    pit.panel.querySelector('header span').textContent=$('finish-venue').textContent;
  };
  $('btn-settings').onclick=open;
  $('season-settings').onclick=open;
  let lastMode;
  function syncMode(){
    const current=mode();
    if(current!==lastMode){
      lastMode=current;
      if(game.practice&&game.lastRun.textContent.includes('RETRY'))game.lastRun.textContent='';
      if(dialog.open)render();
    }
    const touch=current==='Touch';
    document.body.classList.toggle('touch-layout',touch);
    document.body.classList.toggle('gamepad',current==='Controller'&&game.pad.connected);
    drive.show(touch&&active()&&!pit.open);
  }
  function clearGuide(){
    guide?.dispose();guide=null;track=null;badge.hidden=true;
  }
  function frame(){
    syncMode();
    if(!active()||data.line==='Off'){if(guide)clearGuide();return}
    if(track!==game.track){
      clearGuide();track=game.track;guide=racingLine(T,track);game.scene.add(guide.mesh);
    }
    const cue=guide.draw(game.player,getLevel());
    badge.hidden=game.phase!=='racing'||game.player.crash.flying;
    if(badge.dataset.cue!==cue){
      badge.dataset.cue=cue;badge.textContent=cues[cue][0];
      badge.style.setProperty('--cue','#'+cues[cue][1].toString(16).padStart(6,'0'));
    }
  }
  function padMenu(p){
    if(dialog.open){
      if(p.pressed(1)||p.pressed(9))close();
      else if(p.pressed(4)||p.pressed(5))switchTab(tab+(p.pressed(5)?1:-1),true);
      else if(p.pressed(12)||p.pressed(13))navigate(p.pressed(12)?-1:1);
      else if(p.pressed(14)||p.pressed(15))navigate(0,p.pressed(14)?-1:1);
      else if(p.pressed(0))navigate(0,0,true);
      return true;
    }
    if(game.phase==='title'&&!game.titleScreen.classList.contains('hidden')&&p.pressed(5)){open();return true}
    return false;
  }
  game.setup={open,frame,apply,padMenu,drive,mode,
    get isOpen(){return dialog.open},
    get keyboard(){return mode()==='Keyboard'||!game.pad.connected&&mode()==='Controller'||data.mode==='Auto'&&!coarse.matches},
    gear(v){data.transmission=v;save()}};
  pit.panel.addEventListener('close',drive.clear);
  apply();syncMode();save();
}
