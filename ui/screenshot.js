// F9 takes a single frame. Keep WebGL's normal discardable drawing buffer.
function installScreenshots(game){
  const assets=new Map();
  let saving=false;

  async function dataURL(src){
    const url=new URL(src,document.baseURI);
    if(url.protocol==='data:')return url.href;
    if(url.origin!==location.origin)return '';
    if(!assets.has(url.href)){
      const pending=fetch(url,{mode:'same-origin'}).then(response=>{
        if(!response.ok)throw Error('Screenshot asset: '+url.pathname);
        return response.blob();
      }).then(blob=>new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(blob);
      })).catch(error=>{assets.delete(url.href);throw error});
      assets.set(url.href,pending);
    }
    return assets.get(url.href);
  }

  // An SVG used as an image can't load files. Embed local fonts, track
  // pictures and logo art in the detached copy, never in the live interface.
  async function inlineURLs(css,base){
    const pattern=/url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
    const urls=[...css.matchAll(pattern)];
    const values=await Promise.all(urls.map(m=>dataURL(new URL(m[2],base))));
    let n=0;
    return css.replace(pattern,()=>'url("'+values[n++]+'")');
  }

  function snapshot(){
    const root=document.body.cloneNode(false);
    const pending=[];
    function copy(node){
      if(node.nodeType!==Node.ELEMENT_NODE)return node.cloneNode();
      const clone=node.cloneNode(false);
      if(node.hidden||node.classList.contains('hidden'))return clone;
      if(node.localName==='canvas'){
        const image=document.createElement('img');
        for(const attr of node.attributes)image.setAttribute(attr.name,attr.value);
        image.dataset.surface='';
        if(node.getClientRects().length)image.src=node.toDataURL();
        return image;
      }
      if(node.localName==='img'){
        pending.push(dataURL(node.src).then(src=>{clone.src=src}));
      }
      if(node.style?.cssText.includes('url(')){
        pending.push(inlineURLs(node.style.cssText,document.baseURI).then(css=>{clone.style.cssText=css}));
      }
      if(node.matches(':focus-visible'))clone.dataset.focused='';
      if(node.localName==='input')clone.setAttribute('value',node.value);
      if(node.localName==='option')clone.toggleAttribute('selected',node.selected);
      for(const child of node.childNodes)clone.append(copy(child));
      return clone;
    }
    const app=document.getElementById('app'),layer=app.cloneNode(false);
    for(const child of app.children)if(child.id!=='game-canvas')layer.append(copy(child));
    root.append(layer);
    const touch=document.getElementById('drive-pad');
    if(touch&&!touch.hidden)root.append(copy(touch));
    const dialogs=[...document.querySelectorAll('dialog.fever[open]')];
    // Top-layer dialogs lose their stacking order when cloned.
    dialogs.sort((a,b)=>Number(a.contains(document.activeElement))-Number(b.contains(document.activeElement)));
    for(const dialog of dialogs)root.append(copy(dialog));
    const menu=root.querySelector('.fever:not(.hidden),#game-loading');
    const sheets=[...document.styleSheets].filter(s=>!s.disabled&&(!s.href||
      (new URL(s.href).origin===location.origin&&(menu||!s.href.includes('/ui/')))));
    const styles=sheets.map(sheet=>{
      const css=Array.from(sheet.cssRules,rule=>rule.cssText).join('\n');
      return inlineURLs(css.replaceAll(':focus-visible','[data-focused]').replace(/(?<![-\w])canvas\b/g,'img[data-surface]'),sheet.href||document.baseURI);
    });
    return Promise.all([...styles,...pending]).then(parts=>{
      const style=document.createElement('style');
      // CSSOM can drop the variable from a background shorthand when the
      // clip is overridden. Restore the heading gradient in the copy.
      style.textContent=parts.slice(0,styles.length).join('\n')+
        '\nbody,#app{background:transparent}dialog.fever[open]{z-index:999;background-color:#031235be}*{animation:none!important}.fever .flame{background-image:var(--heat)}';
      root.prepend(style);
      return new XMLSerializer().serializeToString(root);
    });
  }

  async function capture(){
    const width=innerWidth,height=innerHeight;
    const output=document.createElement('canvas');
    output.width=Math.round(width*devicePixelRatio);
    output.height=Math.round(height*devicePixelRatio);
    const ctx=output.getContext('2d',{alpha:false});
    // Render the current state without stepping the simulation, even in Pause.
    game.renderer.render(game.scene,game.camera);
    ctx.drawImage(game.renderer.domElement,0,0,output.width,output.height);
    try{
      const markup=await snapshot();
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'+
        '<foreignObject width="100%" height="100%">'+markup+'</foreignObject></svg>';
      const overlay=new Image();
      overlay.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      await overlay.decode();
      ctx.drawImage(overlay,0,0,output.width,output.height);
    }catch(error){
      console.warn('Screenshot saved without the interface',error);
    }
    const file=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
    if(!file)throw Error('PNG encoding failed');
    return file;
  }

  async function copy(png){
    // Request clipboard access during the F9 gesture, before encoding finishes.
    if(navigator.clipboard?.write&&typeof ClipboardItem==='function'){
      await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
    }
  }

  async function save(){
    const time=new Date().toISOString().replace(/[:.]/g,'-');
    const png=capture();
    // A permission prompt or denied write must never hold up the download.
    copy(png).catch(error=>console.warn('Could not copy screenshot',error));
    const file=await png;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download='Stock-Car-Fever-'+time+'.png';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }

  window.addEventListener('keydown',event=>{
    if((event.key!=='F9'&&event.code!=='F9')||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if(saving||event.repeat)return;
    saving=true;
    save().catch(error=>console.error('Screenshot failed',error)).finally(()=>{saving=false});
  },true);
}
