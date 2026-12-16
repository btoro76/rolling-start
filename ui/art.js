// Shared chrome lettering and an overhead view of the measured racing circuit.
// Draw only when a menu opens or the player selects a different segment.
const FeverArt=(()=>{
 function paint(canvas,title,route,sector=0){
 const map=route?practiceGuide.map:null;
 const c=canvas.getContext('2d'), S=[['broad',110]];
 canvas.width=2*(map?map.w:876);canvas.height=2*(map?map.h:202);
 c.scale(2,2);c.lineJoin='round';if(map)c.translate(-map.x,-map.y);
 const navy='#06163d',white='#fff',ice='#abeaff',gold='#ffdf14',black='#01091e';
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const path=pts=>{c.beginPath();c.moveTo(pts[0],pts[1]);for(let k=2;k<pts.length;k+=2)c.lineTo(pts[k],pts[k+1]);c.closePath()};
 const poly=(pts,col,stroke,line=1)=>{path(pts);if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}};
 const outline=(x,y,w,h,color,sw=1)=>{c.strokeStyle=color;c.lineWidth=sw;c.strokeRect(x,y,w,h)};
 const slant=(x,y,w,h,t=14)=>[x+t,y,x+w,y,x+w-t,y+h,x,y+h];
 const grad=(x,y,X,Y,...stops)=>{const g=c.createLinearGradient(x,y,X,Y);stops.forEach((v,i)=>{if(Array.isArray(v))g.addColorStop(...v);else g.addColorStop(i/(stops.length-1),v)});return g};
 const v=(y,h,...stops)=>grad(0,y,0,y+h,...stops);
 const text=(str,face,size,x,y,color,align='left',max=1100,stroke=null,sw=1,spacing=0)=>{
   c.save();c.font=size+'px scf'+face;c.textBaseline='alphabetic';c.textAlign=align;
   if(spacing)c.letterSpacing=spacing+'px';
   const cap=c.measureText('H').actualBoundingBoxAscent;
   const top=y+cap/2;
   let w=c.measureText(str).width;c.translate(x,top);if(w>max)c.scale(max/w,1);
   if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.lineJoin='round';c.strokeText(str,0,0)}
   c.fillStyle=color;c.fillText(str,0,0);c.restore();
 };
 const checked=(x,y,cols,rows,sz,one,two,skew=0)=>{
   c.save();c.translate(x,y);c.transform(1,0,skew,1,0,0);
   for(let l=0;l<rows;l++)for(let j=0;j<cols;j++)box(j*sz,l*sz,sz+.3,sz+.3,(j+l)%2?two:one);
   c.restore()
 };

 const star=(x,y,r,col,n=5,inner=.45)=>{
   let pts=[];for(let i=0;i<n*2;i++){let theta=Math.PI*(i/n-.5),s=i%2?inner*r:r;pts.push(x+Math.cos(theta)*s,y+Math.sin(theta)*s)}
   poly(pts,col)
 };
 const chevs=(x,y,sz,col,count=2)=>{for(let i=0;i<count;i++){let X=x+i*sz*.76;poly([X,y-sz*.62,X+sz*.43,y-sz*.62,X+sz*.91,y,X+sz*.43,y+sz*.62,X,y+sz*.62,X+sz*.45,y],col)}};


 const heat=['#fe262c','#ff7610','#ffdc12'];


 const steel=(y,h)=>v(y,h,'#ffffff',[.31,'#ecf7ff'],[.45,'#b0d9fb'],[.49,'#3873c6'],[.57,'#6fb7fc'],[.72,'#f7fcff'],[.89,'#fff'],'#a4c7e6');
 function glint(x,y,r=14){
   c.save();c.translate(x,y);c.transform(1,0,-.2,1,0,0);
   const glow=c.createRadialGradient(0,0,0,0,0,r);
   glow.addColorStop(0,'#ffffffff');glow.addColorStop(.24,'#c8eeff81');glow.addColorStop(1,'#c8eeff00');
   box(-r,-r,r*2,r*2,glow);star(0,0,r,white,4,.10);c.restore()
 }
 function chrome(str,x,y,max,align='left',angle=0,role=0){
   const [face,size]=S[role];c.save();c.translate(x,y);c.rotate(angle);
   c.font=size+'px scf'+face;c.textAlign=align;c.lineJoin='round';c.textBaseline='alphabetic';
   const h=c.measureText('H').actualBoundingBoxAscent;
   const real=c.measureText(str).width;
   const stretch=Math.min(max/real,1);
   const start=align==='center'?-real/2:0;
   c.scale(stretch,1);c.translate(0,h/2);
   const draw=(ox,oy,width,color)=>{
     c.strokeStyle=color;c.lineWidth=width;c.strokeText(str,ox,oy);
   };
   const k=size/100;
   draw(-1*k,10*k,18*k,'#020b25');draw(0,0,18*k,'#020b25');
   draw(0,7*k,14*k,white);draw(0,0,14*k,white);
   draw(0,7*k,10*k,'#040d30');draw(0,0,10*k,'#040d30');
   draw(0,6*k,6*k,'#f32d1d');draw(0,0,6*k,'#051435');
   c.fillStyle=steel(-h,h);c.fillText(str,0,0);
   glint(start+real*.178,-h*.97,18*k);
   glint(start+real*.823,-h*.48,12*k);
   c.restore();return Math.min(real,max)
 }
 function wave(x,y,w,h,flip=1){
   c.save();c.translate(x,y);c.scale(flip,1);
   const point=(i,j)=>[w*i-.22*h*j,h*j+h*.13*Math.sin((i+j*.12)*5.8)];
   const across=7,down=4;
   for(let j=0;j<down;j++)for(let i=0;i<across;i++){
     const a=i/across,b=(i+1)/across,u=j/down,d=(j+1)/down;
     const col=(i+j)%2?['#141f36','#010511','#243c62','#030b23']:['#fff','#b7cfed','#fff','#d6eaff'];
     const ink=grad(0,0,w,0,...col);
     poly([...point(a,u),...point(b,u),...point(b,d),...point(a,d)],ink,ink,1.2);
   }
   c.restore()
 }
 function stripe(x,y,w,h,flip=false){
   c.save();c.translate(x,y);if(flip){c.translate(w,0);c.scale(-1,1)}
   for(let j=0;j<3;j++){
     let offset=j*h/3;
     poly([0,offset,w*(.9+.05*Math.sin(j*1.8)),offset+h*.06,w*.28,offset+h*.23,-5,offset+h*.23],heat[j]);
   }
   c.restore()
 }


 const muted='#b7d8ff',coral='#ff9481';
 const cap=(str,x,y,max=600,col=muted,size=21,align='left')=>text(str,'body',size,x,y,col,align,max,null,1,.85);
 const display=(str,x,y,max,size=39,col=white,align='left',font='heavy')=>text(str,font,size,x,y,col,align,max);

 function ribbon(str,x=0,y=0,scale=1,max=580){
   c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(-.075);
   const length=Math.min(max,Math.max(335,str.length*68))+208;
   stripe(42,59,length,41);wave(71,65,127,78);stripe(65,157,length,26);
   chrome(str,170,119,max,'left',-.01);c.restore()
 }

 function panel(x,y,w,h){
   box(x,y,w,h,v(y,h,'#0a2759ed','#041536f9'));outline(x,y,w,h,'#6791cb',2)
 }

 if(!map){ribbon(title.toUpperCase(),-11,12,1,663);return}
   const {x,y,w,h}=map;
   panel(x,y,w,h);
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   const glow=c.createRadialGradient(315,350,8,315,350,301);
   glow.addColorStop(0,'#154985ba');glow.addColorStop(1,'#031027b0');box(x,y,w,h,glow);
   for(let X=x+16;X<x+w;X+=26)box(X,y,1,h,'#78b8ed1a');
   for(let Y=y+12;Y<y+h;Y+=26)box(x,Y,w,1,'#78b8ed1a');
   function trace(points,color,width,loop=false){
     c.beginPath();c.moveTo(...points[0]);
     for(let k=1;k<points.length;k++)c.lineTo(...points[k]);
     if(loop)c.closePath();
     c.lineWidth=width;c.strokeStyle=color;c.stroke()
   }
   c.save();c.translate(0,6);trace(route.pts,'#00071bb3',33,true);c.restore();
   trace(route.pts,'#010a22',34,true);trace(route.pts,'#dbebff',29,true);
   trace(route.pts,'#0a1941',25,true);
   c.lineCap='butt';
   for(const [j,t] of route.sectors.entries()){
     const on=sector===j;
     trace(t.line,on?gold:j%2?'#2676d5':'#60c9ff',19);
     const [X,Y]=route.point(t.mid);
     c.save();c.translate(X,Y);c.rotate(t.angle);
     chevs(-9,0,10,on||!(j%2)?navy:white);
     c.restore();
     const [sx,sy]=route.point(t.start);
     c.save();c.translate(sx,sy);c.rotate(route.bearing(t.start));
     if(j){box(-3,-13,6,26,navy);box(-1.25,-13,2.5,26,white)}
     c.restore()
   }
   for(const [j,t] of route.sectors.entries()){
     const on=sector===j,[X,Y]=route.point(t.mid),[px,py]=t.pin;
     const stem=[[X+(px-X)*.35,Y+(py-Y)*.35],t.pin];
     trace(stem,navy,7);trace(stem,on?gold:ice,3);
     c.beginPath();c.arc(px,py,18,0,2*Math.PI);
     c.fillStyle=on?gold:'#051942';c.fill();c.lineWidth=3;c.strokeStyle=on?'#ffffa9':'#9ddaff';c.stroke();
     display(String(j+1),px,py,24,26,on?navy:white,'center','broad');
   }
   const active=route.sectors[sector];
   const cx=x+w/2,cy=y+h/2-5;
   cap('SEGMENT  0'+(sector+1),cx,cy-32,183,gold,17,'center');
   display(active.name.toUpperCase(),cx,cy,243,34,white,'center','bar');
   cap(Math.round(active.start)+' – '+Math.round(active.end)+' m',cx,cy+32,210,ice,19,'center');
   const [sx,sy]=route.point(0);
   c.save();c.translate(sx,sy);c.rotate(route.bearing(0));
   box(-11,-20,22,40,navy);checked(-9,-18,3,6,6,navy,white);c.restore();
   c.save();c.translate(sx,sy-41);c.rotate(route.bearing(0));
   cap('START / FINISH',0,0,143,white,16,'center');
   c.restore();
   c.restore();

 }
 function heading(node,title){
   const canvas=node.querySelector('canvas');
   node.setAttribute('aria-label',title);
   node.querySelector('.sr').textContent=title;
   paint(canvas,title);
   document.fonts.load('110px scfbroad').then(()=>{
     if(node.getAttribute('aria-label')===title)paint(canvas,title);
   }).catch(()=>{});
 }
 return {heading,map:(canvas,route,sector)=>paint(canvas,null,route,sector)};
})();
