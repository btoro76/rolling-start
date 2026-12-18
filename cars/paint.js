// Stock Car Fever • hand-drawn team artwork in the game's 1024 x 2048
// paint template. The right door has its own UV island to keep type readable.
globalThis.FeverPaint=(()=>{
  const ink='#080e21',white='#fffdf3',gold='#ffd343',silver='#becada',rubber='#10131b';
  const schemes={
    41:['#eb1222','#ffdc0a','#0047ce','#740615','#fff4af'],
    1:['#11121b','#ffbd35','#af1122','#080911','#fff5b3'],
    44:['#201460','#ffe334','#ff1975','#0f0a32','#fffafb'],
    3:['#14171f','#e51223','#f4f2e1','#040609','#ffb837']
  };
  const glyph={
    0:'M16 0H83L98 16V102L80 120H18L2 104V18Z M36 27V93H64V27Z',
    2:'M1 0H82L98 16V54L35 89V92H98V120H1V73L64 38V27H34V41H1Z',
    5:'M2 0H97V27H35V44H80L97 61V103L80 120H1V91H63V71H2Z',
    6:'M17 0H96V26H35V44H83L98 60V104L82 120H17L2 104V17Z M35 68V94H65V68Z',
    7:'M1 0H98V24L56 120H16L62 28H1Z',
    8:'M16 0H83L97 14V47L84 58L98 70V104L82 120H16L1 104V70L14 59L2 48V14Z M35 24V46H64V24Z M35 70V95H64V70Z',
    9:'M16 0H83L98 16V104L82 120H3V94H64V76H17L2 60V15Z M35 26V51H64V26Z',
    1:'M12 18 L42 0 H77 V97 H97 V120 H11 V97 H36 V36 L12 42Z',
    3:'M1 0 H84 L98 14 V47 L88 58 L98 68 V103 L82 120 H0 V91 H61 V72 H17 V47 H61 V29 H1Z',
    4:'M49 0 H90 V66 H100 V91 H90 V120 H56 V91 H0 V64Z M56 31 L29 66 H56Z'
  };
  function sheet(w,h){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;
  }
  // Shared grille, tail and profile artwork. Each marque has an independent
  // outline so the badge can also be read in silhouette at racing distance.
  function insignia(c,make,x,y,w){
    c.save();c.translate(x,y);c.scale(w/200,w/200);c.lineJoin='round';
    function enamel(...stops){
      const g=c.createLinearGradient(0,-48,0,48);
      stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));return g;
    }
    const chrome=enamel('#fff','#ade0ff','#ffffff','#7188aa','#f7ffff');
    const brass=enamel('#fff5a9','#e3a323','#fff8ba','#f59314');
    function shape(d,fill,stroke=ink,width=4){
      const p=new Path2D(d);
      c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);
      c.fillStyle=fill;c.fill(p,'evenodd');
    }
    if(make==='Colt'){
      shape('M94-46L69-13H-12L-29 9H68L39 46H-69Q-113 45-78 4L-44-37Q-35-46-13-46Z',chrome,ink,10);
      shape('M-88 26Q-34-15 1-4Q43 7 87-18Q53 21 7 14Q-38 5-88 26Z','#0d74e4');
    }else if(make==='Sterling'){
      shape('M-84-39L0-53 84-39 62 16 0 53-62 16Z',brass,ink,9);
      shape('M-71-31L0-43 71-31 51 9 0 42-51 9Z',ink);
      shape('M42-26H-16L-36-11-25 4 12 8 4 14H-32L-12 27H9L33 10 26-5-14-9-7-15H28Z',brass);
    }else if(make==='Talon'){
      shape('M-97-37L-46-29-34-10-76-17Z M97-37L46-29 34-10 76-17Z M-70-7L-28-1-19 24-49 9Z M70-7L28-1 19 24 49 9Z',chrome,ink,8);
      shape('M-49-48H54L36-20H15L6 25-18 50-10-20H-34Z','#ff2969',ink,9);
      shape('M-42-44H47L42-37H-38Z','#ffa5c7','#ff2969',1);
    }else if(make==='Hart'){
      // Swept antler tines frame a red H stamped into the chrome.
      shape('M-95-49L-72-29-79-49-52-23-30-13-32 6-75-16Z M95-49L72-29 79-49 52-23 30-13 32 6 75-16Z',chrome,ink,8);
      shape('M-37-38H-13V-10H13V-38H37V29L13 47V10H-13V47L-37 29Z',chrome,ink,10);
      shape('M-32-33H-18V-5H18V-33H32V26L18 37V5H-18V37L-32 26Z',enamel('#ff6348','#f9101a','#b70412'),ink,2);
    }
    c.restore();
  }
  function car(entry,scale){
    const {make,model}=entry;
    const id=Number(entry.number),lead=entry.teamLead;
    const jack=model==='Riptide',king=model==='Highborn',bolt=model==='Stormwing',spur=model==='Hellion';
    const style=schemes[id]?null:FeverLiveries.get(entry);
    const group=style?.group;
    const [base,trim,flash,deep,shine]=schemes[id]||[style.base,style.trim,style.flash,style.deep,white];
    scale??=id===41 ? 1.5 : style ? .5 : 1;
    const canvas=sheet(1024*scale,2048*scale),c=canvas.getContext('2d');
    const tools={c,path,oval,box,local,both,star,checks,metal:(y,h)=>metal(y,h)};
    c.scale(scale,scale);c.lineJoin='round';
    function gradient(x,y,X,Y,...colors){
      const g=c.createLinearGradient(x,y,X,Y);
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
    }
    const fade=(y,h,...colors)=>gradient(0,y,0,y+h,...colors);
    const metal=(y,h)=>fade(y,h,white,'#818fa3','#23314a','#c8d9ea',white);
    const gild=(y,h)=>fade(y,h,'#fff9c9','#ffdc62','#be6312','#ffcc38');
    function draw(path,color,stroke,width){
      if(color){c.fillStyle=color;c.fill(path,'evenodd')}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path)}
    }
    function path(d,color,stroke,width){draw(new Path2D(d),color,stroke,width)}
    function box(x,y,w,h,color,r=0,stroke,width){
      const p=new Path2D();p.roundRect(x,y,w,h,r);draw(p,color,stroke,width);
    }
    function oval(x,y,w,h,color,stroke,width){
      const p=new Path2D();p.ellipse(x,y,w,h,0,0,2*Math.PI);draw(p,color,stroke,width);
    }
    function local(x,y,fn,sx=1,sy=sx){
      c.save();c.translate(x,y);c.scale(sx,sy);fn();c.restore();
    }
    function both(w,fn){fn();local(w,0,fn,-1,1)}
    function panel(x,y,w,h,fn){
      local(x,y,()=>{
        c.beginPath();c.rect(0,0,w,h);c.clip();box(0,0,w,h,base);fn();
      });
    }
    function type(str,x,y,h,max,fill=white,line=ink,width=.1,slant=.2,font='Impact, "Arial Black", Arial, sans-serif'){
      local(x,y,()=>{
        c.transform(1,0,-slant,1,0,0);
        c.font='900 '+h+'px '+font;c.textBaseline='middle';c.textAlign='center';
        if(line){c.strokeStyle=line;c.lineWidth=h*width;c.strokeText(str,0,0,max)}
        c.fillStyle=fill;c.fillText(str,0,0,max);
      })
    }
    function number(x,y,w,h,mirror=false){
      const str=entry.number,n=str.length;
      local(x,y,()=>{
        c.transform(1,0,group?-group.lean:king?-.11:spur?-.31:-.22,1,0,0);
        c.translate(-n*52,-60);
        const p=new Path2D();
        for(let i=0;i<n;i++)p.addPath(new Path2D(glyph[str[i]]),new DOMMatrix().translate(i*106,0));
        const face=lead===1?gild(-6,140):lead===44?fade(0,126,white,'#fff6cc','#ffca02'):group?.face||white;
        const outline=group?.edge||(spur?'#fb1a29':jack?'#ffdf12':bolt?flash:ink);
        local(4,7,()=>draw(p,ink,ink,14));draw(p,ink,outline===ink?white:ink,15);
        draw(p,null,outline,10);
        draw(p,face,face===ink?white:ink,4.5);
        if(lead===3)draw(p,null,white,1.25);
      },(mirror?-1:1)*w/(n*104),h/120);
    }
    function rivet(x,y,r=3){
      oval(x,y,r,r,'#273149',ink,1);oval(x-1,y-1,r*.6,r*.6,'#d7e5ff');
    }
    function checks(x,y,cols,rows,unit,one,two){
      local(x,y,()=>{
        c.transform(1,0,-.25,1,0,0);
        for(let a=0;a<cols;a++)for(let b=0;b<rows;b++)
          box(a*unit,b*unit,unit+.3,unit+.3,(a+b)%2?one:two);
      })
    }
    function star(x,y,size,color){
      local(x,y,()=>path('M0-50 13-15 49-15 20 7 31 42 0 21-31 42-20 7-49-15-13-15Z',color),size/50);
    }
    // Original insignia. Drawn at 200 units across and used at
    // different sizes on the bonnet, quarter panels, deck and rear fascia.
    function emblem(x,y,size){
      local(x,y,()=>{
        if(style){FeverLogos.draw(id,tools);return}
        if(jack){
          local(-38,-4,()=>{c.rotate(-.32);box(-38,-64,77,120,white,7,ink,6);type('J',-17,-39,30,21,'#ed172e',null);path('M-19-7C-48-20-27-33-19-23C-10-34 7-18-19-7Z',base)});
          local(29,-9,()=>{c.rotate(.3);box(-38,-64,77,120,white,7,ink,6);type('J',17,-39,30,21,ink,null);path('M19-29C-11-4 13 0 19-10C29 0 43-10 19-29Z',ink)});
          path('M-8-99C-33-55-96-40-96 10C-96 56-54 77-19 43L-40 78H40L19 43C54 77 96 56 96 10C96-40 33-55-8-99Z',ink,trim,5);
          path('M-57-2Q-45-64 0-64T57-2L50 34 8 61H-25L-50 13Z',fade(-65,134,'#ff6021','#da071a','#7c0723'),white,4);
          path('M-46-12Q18-29 66-9L46 16Q-21 31-46-12Z',ink,trim,4);
          path('M-27-11L11-13 0 8-20 6Z M22-12L34-11 22 6 12 7Z','#77dbff');
          path('M-34 21L13 26 36 18 21 34-11 40Z',white);
          path('M-52-83L-23-66 0-91 19-68 48-81 37-45Q0-58-38-42Z',gild(-90,45),ink,4);star(0,-64,13,base);
        }else if(king){
          oval(0,0,75,80,ink,gold,5);oval(0,0,67,71,'#83132a','#fbe49b',2);
          both(0,()=>{
            path('M-11 80Q-111 55-83-47',null,gold,3);
            for(let n=0;n<8;n++)local(0,0,()=>{
              c.rotate(n*.247-.92);
              path('M-86 0Q-107 2-105-23Q-90-15-86 0M-84 0Q-83-18-65-21Q-66-5-84 0',gild(-23,23));
            });
          });
          path('M-70-49L-37-20-30-54-10-18 0-72 13-17 36-55 39-22 70-49 47 17H-47Z',gild(-71,93),ink,4);
          box(-49,21,98,15,gild(21,15),5,ink,3);path('M0-7 12 3 0 14-12 3Z','#a30019');
          for(const a of [-70,-30,0,36,70])oval(a,a===0?-73:-55,5,5,shine);
          star(0,54,14,gold);
        }else if(bolt){
          path('M-95-32L-38-19-2-94 17-44 90-79 60-16 99 20 44 27 22 94-32 53-94 76-62 19Z',flash,ink,6);
          path('M-60-24L-37 35 6 78 57 35 64-24Z',ink,trim,5);
          path('M-53-5L-7 7-24 14-44 9Z M50-5L9 7 27 14 44 7Z',trim);
          path('M-79-16L-52-26-32-75-7-64 31-70 53-26 86-14 20-19-8-11Z',deep,trim,6);
          path('M-53-29L-40-44 39-48 48-35Z',flash);
          path('M-52 19L-1 31 52 16 28 54 5 80-31 54Z',flash,ink,4);
          path('M-23 35L11 37-4 47 19 43-6 62 2 50-18 53Z',trim);
        }else{
          // The spur and its contrasting rowel.
          oval(0,0,85,85,ink,white,6);oval(0,0,75,75,'#ad0d1d',ink,5);
          path('M-47-66L1-55 37-68 25-1Q43 18 77 24L78 39H15L-15 25-21 39H-58L-50 9-32-8Z',ink,white,5);
          path('M-38-50L-10-30 22-52-7-17Z',trim);
          path('M-51-6L30 11 35 20-63 6Z',white);
          local(-52,14,()=>{for(let j=0;j<8;j++){c.rotate(Math.PI/4);path('M-6-7L0-37 7-7Z',gold)}});
          oval(-52,14,14,14,gold,ink,3);oval(-52,14,6,6,ink);
        }
      },size/200);
    }
    function badge(x,y,w,h,mirror=false){
      local(x,y,()=>{
        const letters=style?.letter;
        const face=letters?({round:fade(-40,80,white,white,flash),serif:white,slab:fade(-40,80,white,'#ffe9a2'),speed:white,block:fade(-40,76,white,white,silver)})[letters]
          :king?gild(-40,76):bolt?fade(-40,78,white,'#ffeb3a','#ff8b09'):white;
        const italic=letters?({serif:.04,round:.14,slab:.09,speed:.32,block:.17})[letters]:king?.04:spur?.12:.225;
        const font=letters?({serif:'Georgia, serif',slab:'Rockwell, Georgia, serif',round:'"Arial Rounded MT Bold", "Arial Black", sans-serif',
          speed:'"Arial Black", sans-serif',block:'Impact, "Arial Black", sans-serif'})[letters]:king||spur?'Georgia, "Times New Roman", serif':undefined;
        type(entry.mark,4,5,92,470,ink,ink,.26,italic,font);
        type(entry.mark,0,0,92,470,face,style?trim:king?'#c07a24':bolt?flash:trim,.19,italic,font);
        type(entry.mark,0,0,92,470,face,ink,.105,italic,font);
      },(mirror?-1:1)*w/500,h/92);
    }
    function subBrand(x,y,w,h,mirror=false){
      local(x,y,()=>type(style?style.product.split('').join(' '):jack?'M O T O R   O I L':king?'C O F F E E':bolt?'R A C I N G   F U E L':'W O R K   B O O T S',0,0,h,w,white,ink,.19,king?0:.14),mirror?-1:1,1);
    }
    // Door graphics follow the wheel openings, with text counter-mirrored
    // on the right. The wheel centres are at 19.7% and 82.5% of the body.
    function side(right){
      box(0,0,1024,204,fade(0,200,base,base,base,deep));
      if(style)FeverLiveries.side(style,tools);
      if(!style&&jack){
        path('M0 158 Q313 87 577 138L1024-43V199H0Z',flash);
        path('M0 168Q320 80 578 123L978 1 862 68 1024 36 1024 57 651 134 788 77 583 150Q307 108 0 181Z',trim);
        path('M315 156L704 150 627 176 260 170Z',trim);
        path('M0 127L204 83 29 137Z M567 121L751 40 702 76 983-9 777 72 796 48 627 119Z',white);
        star(663,93,24,white);
      }else if(lead===1){
        path('M0 132Q484 221 1024 8V219H0Z',gild(15,188));
        path('M0 150Q519 222 1024 41V201H0Z',flash);
        path('M0 155Q509 232 1024 58V201H0Z',ink);
        path('M0 118Q470 212 1024 0',null,shine,3);
        for(let n=0;n<6;n++)star(622+31*n,109-9*n,8,gold);
        box(0,9,1024,4,trim);
      }else if(lead===44){
        path('M0 167L318 109 226 149 691 69 663 105 1018-29 1024 102 537 217H0Z',flash);
        path('M0 137L203 97 117 142 750 29 663 88 1024-41 1024 9 582 147 681 71 77 184 119 145Z',trim);
        path('M925 6L739 91 1024 16 1024 38 642 143Z M297 179L654 120 490 174Z',white);
        for(let n=0;n<6;n++)box(323+n*17,159,9,31,trim);
      }else if(lead===3){
        path('M0 91L398 147 679 111 1024-28V203H0Z',white);
        path('M0 124L471 170 1024 33V209H0Z',group?.rail||trim);
        path('M0 157L417 180 1024 98V207H0Z',ink);
        local(555,139,()=>{c.rotate(-.305);checks(0,0,29,3,18,ink,white)});
        path('M355 137L620 114 870 8 695 66 748 21 560 90Z',group?.rail||trim);
      }
      const grad=fade(0,202,'#ffffff60','#ffffff04','#00000000','#00000000','#080c2866');
      box(0,0,1024,202,grad);box(0,186,1024,21,ink);box(0,184,1024,3,trim);
      for(const x of [383,633])box(x,8,2,173,'#08081666');
      box(385,6,250,2,'#fffa');
      number(512,104,id<10&&id!==3?100:186,134,right);
      // Scrutineering sticker, fender contingencies and the team crest.
      local(318,45,()=>{oval(0,0,22,18,'#165dce',white,2);type('SCF',0,0,19,32,trim,ink,.12)},right?-1:1,1);
      for(const [n,word] of ['RUSH','JET 8','PRO','TNT','WIXO','GRIP','SHIFT','VOLT'].entries()){
        const x=317+n%2*39,y=73+Math.floor(n/2)*20;
        local(x,y,()=>{box(-18,-8,36,16,[white,'#ef1e26',gold,'#003e98'][n%4],2,ink,1.7);
          type(word,0,1,13,31,n%2?white:ink,null)},right?-1:1,1);
      }
      badge(844,22,216,35,right);
      local(681,43,()=>{emblem(0,0,71)},right?-1:1,1);
      local(60,87,()=>{type(model.toUpperCase(),0,0,17,88,white,ink,.2)},right?-1:1,1);
      local(506,19,()=>type(entry.windowName,0,0,16,134,white,ink,.18),right?-1:1,1);
      for(let j=0;j<13;j++)rivet(350+j*26,190,2);
      for(let j=0;j<5;j++)box(627+j*11,153,6,19,ink,2);
      if(!right){
        oval(945,84,21,20,ink,silver,2);oval(945,84,16,16,'#a7000f',white,2);
        box(934,81,22,6,white,2);
      }
    }
    panel(0,386,1024,207,()=>side(false));
    panel(0,1877,1024,131,()=>local(0,0,()=>side(true),1,.64));

    // Bonnet. The atlas runs from the nose toward the windscreen.
    panel(512,595,512,344,()=>local(512,344,()=>{
      box(0,0,512,344,fade(0,344,deep,base,base,base,deep));
      both(512,()=>{
        if(style&&![1,3,44].includes(lead))FeverLiveries.hood(style,tools);
        else if(jack){
          path('M0 0H105L53 154 130 306 0 235Z',flash);
          path('M0 0H62L27 151 137 291 0 182Z',trim);
          path('M0 36L20 143 127 270 0 164Z',white);
        }else if(king){
          path('M14 0L65 183 182 344H130L29 217Z',gild(0,340));
          path('M52 0L103 187 213 344',null,trim,4);
          path('M0 72L39 229 118 344H92L0 240Z',flash);
        }else if(bolt){
          path('M0 0H139L56 127 134 82 32 307 0 331Z',flash);
          path('M0 0H91L28 136 118 90 0 320 32 194 0 210Z',trim);
        }else{
          path('M0 0H88L17 146 137 344H0Z',trim);
          path('M0 32L45 0 0 139Z M0 174L104 344H0Z',white);
          local(0,223,()=>{c.rotate(-.44);checks(-10,0,3,7,22,ink,white)});
        }
        box(110,11,4,93,'#0003');box(115,11,2,93,'#fff3');
        for(let n=0;n<4;n++)box(41,12+n*8,66,5,ink,2);
      });
      emblem(256,111,202);badge(256,207,(style?entry.mark.length>9:king)?441:394,86);subBrand(256,258,212,24);
      for(const x of [41,471])for(const y of [52,281]){
        oval(x,y,11,10,metal(y-10,20),ink,2);oval(x,y,7,6,ink);
        path('M'+x+' '+y+'q19 14 7 23q-9 6-7-23',null,white,2);
      }
      box(0,0,512,344,gradient(0,0,512,0,'#0003','#fff1','#fff0','#fff1','#0003'));
    },-1,-1));
    panel(0,595,512,344,()=>{
      box(0,0,512,344,fade(0,344,deep,base,base,base));
      both(512,()=>{
        box(0,0,57,344,group?.rail||trim);box(21,0,22,344,flash);box(64,0,6,344,trim);
        if(jack||bolt)for(let j=0;j<4;j++)star(33,45+j*84,13,white);
        if(spur)checks(32,0,2,18,20,white,ink);
      });
      number(253,175,id<10&&id!==3?176:291,265);
      for(const x of [90,422])for(const y of [48,292])rivet(x,y,4);
    });
    panel(0,942,512,143,()=>{
      both(512,()=>{path('M0 0H82L153 143H0Z',trim);path('M0 0H55L98 143H0Z',flash)});
      insignia(c,make,256,64,188);
    });
    panel(0,1090,1024,79,()=>{
      box(0,0,1024,79,lead===1?gild(0,79):group?.rail||trim);
      both(1024,()=>{
        path('M-20 4H203L162 76H-20Z',base);
        for(let n=0;n<3;n++)path('M'+(40+n*41)+' 6h21l-42 68h-21Z',flash);
        rivet(211,39,6);rivet(293,39,6);
      });
      if(id===41){
        for(let j=-2;j<=2;j++)star(512+66*j,41,29-5*Math.abs(j),flash);
      }else{
        const dark=[5,15,16,24,90].includes(lead);
        type(FeverLiveries.teams[lead].blade,512,42,58,389,dark?white:ink,dark?ink:white,.055);
      }
      box(0,3,1024,4,'#fff9');box(0,70,1024,5,'#0007');
    });
    // Model-specific lamp masks, intake shapes, ducting and nose badges.
    function intake(d,x,y,w,h){
      path(d,ink,silver,4);c.save();c.clip(new Path2D(d));
      for(let n=x;n<x+w;n+=13)box(n,y,3,h,'#282e40');
      for(let n=y;n<y+h;n+=11)box(x,n,w,3,king?'#798090':'#454c61');
      box(x,y,w,h,fade(y,h,'#010617e0','#0001','#01061765'));c.restore();
    }
    panel(0,1172,1024,287,()=>{
      box(0,0,1024,287,fade(0,287,deep,base,base,base,deep));
      box(0,117,1024,12,'#05040ea0');box(0,130,1024,4,'#fff6');
      both(1024,()=>{
        const outline=jack?'M39 18L313 33Q334 36 337 57L325 94 61 92Q27 88 39 18Z':
          king?'M28 18H309V104H26Z':
          bolt?'M18 16Q175 28 361 65L329 97 105 87Q34 86 18 16Z':
          'M12 30L353 39 371 87 62 96 18 71Z';
        path(outline,'#b2c0d5',ink,12);c.save();c.clip(new Path2D(outline));
        for(const x of [27,97,221]){
          const amber=x===27;
          box(x,15,amber?64:119,89,amber?fade(22,72,'#db4d00','#ffd62b','#ff8200'):metal(18,82),10,ink,5);
          oval(x+(amber?32:59),65,amber?22:46,22,amber?'#ffad11':'#f4faff',amber?'#b84400':'#546279',4);
          for(let j=x+4;j<x+(amber?60:114);j+=7)box(j,15,2,82,'#fff6');
        }
        path('M0 18H377V40L0 62Z','#ffffff70');box(0,0,375,111,'#17244542');c.restore();
        path(outline,null,king?gold:silver,3);
        path('M0 139L299 177 356 270H0Z',trim);
        path('M0 169L255 196 326 275H0Z',flash);
        box(188,202,82,39,ink,11,silver,3);
        box(193,217,72,4,'#586271');
        for(let n=0;n<5;n++)rivet(27+57*n,254,4);
      });
      if(king)intake('M327 12H697V109H327Z',320,12,382,102);
      else if(spur)both(1024,()=>intake('M381 28L497 18 489 105 402 94Z',379,13,122,99));
      else if(jack)intake('M356 40Q512 21 668 40L647 100H377Z',358,22,308,85);
      else intake('M373 40L651 40 611 94 413 94Z',370,40,284,60);
      insignia(c,make,512,king?61:65,king?147:bolt?146:spur?99:124);
      const opening=jack?'M323 164Q512 131 701 164L751 254H273Z':
        king?'M295 164H729V250H295Z':bolt?'M248 184Q512 124 776 184L716 246Q512 269 308 246Z':
        'M300 153L512 176 724 153 754 255H270Z';
      intake(opening,246,144,535,118);
      if(spur)box(502,168,20,89,base);
      type(model.toUpperCase(),512,131,27,285,white,ink,.19);
      number(98,208,id<10&&id!==3?39:70,59);badge(906,205,153,39);
      box(0,262,1024,25,ink);box(0,265,1024,6,trim);
    });
    panel(0,0,1024,380,()=>{
      box(0,0,1024,380,fade(0,380,base,deep,base,base,deep));
      box(0,16,1024,145,king||bolt?ink:deep);
      if(king||spur)box(0,164,1024,7,trim);
      both(1024,()=>{
        const mask=jack?'M31 35Q53 21 296 30L338 46 323 133 71 137Q30 137 31 35Z':
          king?'M29 33H333V141H29Z':bolt?'M32 48L337 38 321 120 87 145Q30 137 32 48Z':
          'M18 39L328 45 339 117 45 143Z';
        path(mask,'#410714',ink,11);c.save();c.clip(new Path2D(mask));
        for(let k=0;k<3;k++){
          const x=56+k*85;
          box(x,39,bolt?93:79,88,fade(39,88,'#85061b','#ff3621','#ca0913','#670417'),king?29:jack?15:2,ink,bolt?1:6);
          for(let n=0;n<6;n++)box(x+6,49+n*13,67,3,'#ff927344');
          if(king)oval(x+41,84,32,31,'#88051a','#ff684b',5);
          if(spur)for(let j=0;j<4;j++)box(x,50+j*22,85,6,'#171929ae');
          box(x+11,97,59,9,'#ff8660',4);
        }
        c.restore();path(mask,null,king?gold:'#ff8374',3);
        if(style&&![1,3,44].includes(lead)){
          path('M0 170L347 317H0Z',trim);
          path('M0 200L310 327H0Z',flash);
          path('M0 232L194 321H0Z',group.rail);
        }else if(jack)path('M0 194H238L416 344H0Z',flash);
        if(id===41)path('M0 174H221L368 304 199 213H0Z',trim);
        if(lead===1)path('M0 188L267 301H0Z',gild(187,115));
        if(lead===44)path('M0 173L270 263 107 258 348 348H91L0 295Z',flash);
        if(lead===44)path('M0 205L228 245 53 246 283 306 0 282Z',trim);
        if(lead===3){checks(0,211,7,3,37,ink,white);box(0,192,240,14,group?.rail||trim)}
      });
      insignia(c,make,512,61,132);
      type(model.toUpperCase(),512,125,32,248,king?gold:white,ink,.13,.12);
      box(0,169,1024,5,'#ffffff75');
      badge(511,230,476,93);subBrand(512,290,286,26);
      number(139,256,id<10&&id!==3?69:111,89);emblem(893,250,129);
      box(0,320,1024,62,ink);box(0,322,1024,8,trim);
      for(let j=0;j<10;j++)rivet(312+j*44,341,3);
      box(424,337,176,30,'#010409',5,'#414653',2);
      for(let i=0;i<8;i++)box(436+i*20,343,11,20,'#202433',2);
    });

    // Tinted glazing, occupants, a woven net, cage tubes and window clips.
    // Bake the recessed details behind the existing reflective glass layer.
    function tube(d,w=12){
      path(d,null,'#020715',w+6);path(d,null,'#485569',w);path(d,null,'#8899b2',w*.27);
    }
    for(const front of [false,true])panel(front?512:0,1462,512,212,()=>{
      box(0,0,512,212,fade(0,212,'#1f3451','#101727','#080d18'));
      tube(front?'M30 201L99 2H404L485 199':'M26 208L396 13M112 10L492 208',13);
      tube('M0 61H512',7);
      if(front){
        box(277,60,142,143,'#070b16',30);
        oval(343,121,50,46,deep,ink,4);
        path('M298 99Q346 60 388 103L393 132 343 143 303 127Z',base);
        box(296,101,86,32,fade(101,32,'#42627f','#091423',ink),11,ink,4);
        box(310,103,54,5,'#537695',3);
        path('M300 135L317 151 367 150 376 136 356 142 320 141Z',trim);
        box(0,59,512,104,'#09132560');
        box(0,159,512,85,'#11192a');box(0,0,512,43,ink);box(0,42,512,5,trim);
        type(entry.windowName,256,24,39,324,white,ink,.11);
      }else{
        for(let a=0;a<7;a++)box(0,46+a*19,512,2,'#01071888');
        box(0,0,512,42,ink);type(entry.windowName,256,22,37,289,white,ink,.13);
        box(173,181,166,19,'#040712',5);box(193,184,126,6,'#790721',2);
      }
      for(const x of [15,497])for(let n=0;n<4;n++)rivet(x,36+n*42);
    });
    panel(0,1677,1024,200,()=>{
      box(0,0,1024,200,fade(0,200,'#071221','#1e3048','#020719'));
      tube('M15 18L589 181 928 26 M384 14L55 179 M638 180L949 170 713 22 M169 6H917',21);
      box(386,79,166,128,ink,24);oval(375,117,69,63,base,silver,6);
      box(299,94,111,34,ink,9,silver,4);box(315,96,53,7,'#58bad5');
      path('M0 0H650L577 200H0Z','#0307143a');
      for(let n=0;n<15;n++){
        const x=n*42;
        path('M'+x+' 1l-43 198',null,'#080a12',14);
        path('M'+x+' 1l-43 198',null,'#2e3540',4);
      }
      for(let n=0;n<6;n++){box(0,16+n*31,611-n*9,11,ink);box(0,18+n*31,611-n*9,2,'#666975')}
      path('M560 0H651L586 204H520Z',ink);path('M579 0H593L546 204H531Z',trim);
      path('M754 0H1024V202H982Z',base);box(0,0,1024,11,ink);box(0,184,1024,16,ink);
      for(let j=0;j<4;j++)rivet(753+j*66,188,5);
    });
    [base,group?.rail||trim,flash,ink,silver,'#030711',white].forEach((color,i)=>box(i*144,2013,144,35,color));
    return canvas;
  }

  function wheels(id){
    const still=sheet(512,512),spinning=sheet(512,512),c=still.getContext('2d');
    c.translate(256,256);
    const accent=id===1?'#efb742':id===44?'#ff287c':id===3?'#ed2519':'#f6d22a';
    function disk(r,color){c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()}
    disk(365,rubber);disk(249,'#212328');disk(243,'#090b10');disk(236,'#18191e');
    for(let n=0;n<96;n++){c.rotate(Math.PI/48);c.fillStyle='#313138';c.fillRect(-1,221,2,12)}
    for(let i=0;i<2;i++){
      c.save();c.rotate(Math.PI*i);
      const word=i?'S P E E D W A Y':'F I R E B A L L';
      c.font='italic 900 34px Impact, Arial, sans-serif';c.textAlign='center';c.fillStyle='#ffe348';
      c.rotate(-(word.length-1)*.058);
      for(const ch of word){c.fillText(ch,0,-193);c.rotate(.116)}
      c.restore();
    }
    disk(182,'#393e48');disk(178,'#070b12');disk(168,'#bebec4');disk(162,accent);
    disk(156,ink);disk(150,id===1?'#a6732e':'#535961');disk(141,'#21252c');
    const slots=id===44?10:8;
    for(let j=0;j<slots;j++){
      c.rotate(2*Math.PI/slots);c.save();c.translate(0,111);
      disk(29,'#aeb4bc');disk(26,'#050912');disk(21,'#0b0d15');c.restore();
    }
    disk(79,'#060911');disk(75,'#595e67');disk(69,'#2e323b');
    for(let j=0;j<5;j++){
      c.rotate(Math.PI*.4);c.save();c.translate(0,51);
      disk(17,'#090b10');disk(12,gold);disk(7,'#784813');c.restore();
    }
    disk(32,'#090914');disk(25,accent);disk(19,ink);disk(9,'#b6bac3');
    const spin=spinning.getContext('2d');spin.translate(256,256);
    for(let n=0;n<36;n++){spin.globalAlpha=1/(n+1);spin.rotate(.0873);spin.drawImage(still,-256,-256)}
    return {still,spinning};
  }
  return {car,wheels,insignia};
})();
