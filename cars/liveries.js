// The first entry on a roster team keys the shared race graphics.
// Each car keeps its original primary colour. Accent, type and illustration
// choices are car-specific, while rails, numbers and blade lettering travel together.
globalThis.FeverLiveries=(()=>{
  const white='#fffdf4',ink='#08142c',gold='#ffd540',red='#ef182a',pink='#ff297c',ice='#60f6ff';
  function team(blade,rail,face,edge,lean,cue){
    return {blade,rail,face,edge,lean,cue};
  }
  const teams={
    1:team('RAY HANSON','#ffbd35',gold,ink,.11,'Gold pinstripes and a row of stars'),
    88:team('BLACKWELL','#e8f4ff',white,'#32e5ff',.34,'Silver split arrows and dark violet sills'),
    7:team('HOLLIS BROS','#ffeb14','#fff014','#002060',.18,'Yellow speed bars and a twin blue belt'),
    17:team('RED ROCK','#ff276e',white,pink,.28,'Pink sunbursts and coral roof rails'),
    3:team('KINCAID','#e51223',white,red,.31,'Swept checks with scarlet edges'),
    44:team('DIXON-HAYES','#ffe334','#ffe334',pink,.22,'Pink and yellow lightning'),
    66:team('SILVER STATE','#36faff','#64ffff','#ff168c',.32,'Neon steps on midnight purple'),
    5:team('NORTH COUNTRY','#1457d7',red,white,.12,'Blue mountain range with snow tips'),
    6:team('PEACHTREE','#ffba00',white,'#e02624',.17,'Hot scallops and a gold blade'),
    9:team('FOUNDRY','#ff6000','#ff6412',white,.13,'Orange industrial chevrons'),
    11:team('COAST TO COAST',white,white,'#5b1eb5',.25,'White orbital bands and a violet keel'),
    12:team('SUNBELT','#ffcf00','#ffdc28',red,.29,'A fan of yellow rays'),
    32:team('DELTA','#04ffd3',white,'#00b399',.22,'Seafoam breakers above dark teal'),
    63:team('RIDGELINE','#9feaff','#e9fdff','#1837af',.26,'Three ice-blue peaks on a navy band'),
    41:team('MERCER',gold,white,gold,.22,'Gold stars and double sweeps'),
    24:team('GENTRY','#1142a7',white,red,.13,'Tractor tread'),
    2:team('TANNER','#ff7142','#ffdf23',ice,.26,'Midnight star trail'),
    15:team('WILKES & SONS','#881543','#851835',gold,.06,'Cream and berry gingham'),
    16:team('VAUGHN','#171c27','#adff22',white,.33,'Acid green scales'),
    30:team('LAWSON',gold,'#ffd750',ink,.08,'Ember flames'),
    49:team('MOTOR CITY','#fff2bf',white,'#e61d12',.32,'Scalloped drag stripes'),
    90:team('BOONE BROS','#112547',white,'#e56200',.19,'Blue timberline')
  };
  // Number • product lettering • secondary paint • contrasting paint • logotype
  const entries={
    2:['TRUCKING','#ff5837','#36d6ff','speed'],
    4:['PAGERS','#16103c','#009bff','round'],
    5:['ICE CREAM',red,'#0048d9','round'],
    6:['FRIED CHICKEN','#361444','#51feff','slab'],
    7:['AUTO PARTS',white,'#ffe600','speed'],
    8:['COLA','#0b1a39','#fff1ca','slab'],
    9:['TOOL CO.','#121735','#ff4e11','block'],
    11:['SATELLITE TV','#fc873a','#fff1cb','serif'],
    12:['LEMON-LIME','#ffe600',white,'round'],
    15:['BISCUITS','#8b1245','#eca539','serif'],
    16:['ENERGY','#191b23','#04874d','speed'],
    17:['BUBBLE GUM','#fff8ff','#ffe600','round'],
    19:['LONG DISTANCE','#00ffc2',white,'serif'],
    21:['MARKETS','#009c6d','#ed1c34','round'],
    23:['EXHAUST','#ffe334','#ff1975','block'],
    24:['TRACTORS','#0048d9',red,'slab'],
    26:['TOOLS','#0b254e','#efff39','block'],
    28:['SPRING WATER','#0864ae','#ff4023','serif'],
    30:['BBQ SAUCE','#efbb43','#101826','slab'],
    32:['MARINE','#98ff56','#ffe04b','speed'],
    37:['PERFORMANCE','#30205e','#53ffff','speed'],
    49:['PIZZA','#ffc500','#fdfaff','round'],
    50:['CELLULAR','#261857','#ffbb19','block'],
    53:['BATTERIES','#51fff3','#007fdb','speed'],
    57:['VIDEO ARCADE','#fe3380','#ffec39','block'],
    63:['HARDWARE','#ffdf22',white,'slab'],
    64:['SPORTING GOODS','#ff9d00',white,'slab'],
    66:['RENTALS','#f3f0ff','#ff0079','speed'],
    71:['ROOT BEER','#ffab18','#fff5e9','serif'],
    77:['SURFWEAR','#132452','#fff016','round'],
    82:['TIRES','#09a1f3','#1e2d9b','block'],
    86:['DRIVE-IN','#d91a20','#101335','round'],
    88:['SODA','#ffe600','#00d4ff','block'],
    90:['HUNTING SUPPLY','#0e427a','#51c4ff','slab'],
    95:['PARCEL EXPRESS','#00a663','#142650','speed'],
    99:['SPORTS DRINK','#ff3b30',white,'speed']
  };
  function get(entry){
    const id=Number(entry.number),lead=entry.teamLead;
    const [product,trim,flash,letter]=entries[id],group=teams[lead],base=entry.primary;
    const deep='#'+base.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*.45).toString(16).padStart(2,'0')).join('');
    return {id,lead,group,product,letter,base,trim,flash,deep};
  }

  // Long side graphics are drawn nose to tail. Carry the same team colour
  // through the door, roof edge and rear wing, visible in Chase Cam.
  function side(style,{path:p,box:b,oval:o,local:at,c,star,checks,metal}){
    const {id,lead,base,trim:t,flash:f,group:{rail:r}}=style;
    const band=(d,color,w)=>p(d,null,color,w);
    const slashes=(x,y,count,distance,w,h,skew,color)=>{
      for(let i=0;i<count;i++)at(x+distance*i,y,()=>{c.transform(1,0,skew,1,0,0);b(0,0,w,h,color)});
    };
    switch(lead){
      case 1: // Hanson gold sweep, plus each entry's own edge.
        if(id===21){
          p('M0 36Q228 0 397 92T762 70L1024 11V200H0Z',t);
          p('M0 53Q255 8 448 133L168 84Z',f);
        }else{
          p('M0 0H274L362 58H655L744 0H1024V200H0Z',f);
          p('M0 48H245L356 138H648L811 13H1024V37L668 167H0Z',t);
          slashes(60,6,5,21,12,36,.7,t);
        }
        break;
      case 88: // Blackwell. Three polished forward points.
        if(id===88){
          p('M0 58L271 18 208 64 397 12 340 92 880 0 665 100 1024 33V203H0Z','#490579');
          p('M96 82L373 16 310 64 665 24 598 66 970 0 573 107 635 58 253 119 314 57Z',t);
        }else if(id===99){
          p('M0 28Q112 82 294 66T671 119Q815-42 1024 19V202H0Z',t);
          band('M0 14Q149 67 306 48T673 112Q881-42 1030 11',f,10);
        }else{
          b(0,80,1024,130,t);slashes(0,0,8,68,23,190,-.8,'#00e9ff');
          for(let i=0;i<6;i++)b(628+i*16,130-i*15,12,60+i*15,f);
        }
        p('M0 194L352 126H630L1024 36V203H0Z','#241352');
        for(let i=0;i<3;i++)p('M'+(150+i*80)+' '+(156+i*16)+'l280-30 213 0 367-95-315 112H430Z',i===1?f:metal(87,115));
        break;
      case 7:
        if(id===7){
          p('M0 28L329 88 235 28 606 106 949-7 789 78 1024 40V196H0Z',t);
          p('M0 45L289 106 236 60 588 130 967 1 609 163H0Z',f);
        }else if(id===19){
          p('M0 130Q381 21 574 81Q661 104 1024-31V201H0Z',t);
          p('M0 70Q383-31 568 58L431 49Q266 15 0 118Z M584 116Q806 13 1024 29L662 124Z',f);
        }else{
          p('M0 0H176L223 64 548 66 802 0H1024V193H0Z',f);
          band('M0 79H329L364 47 409 149 478 14 523 106 576 55 785 40 1024 6',t,18);
        }
        b(0,137,1024,47,'#043285');b(0,147,1024,7,r);b(0,164,1024,7,r);
        for(const x of [4,648])slashes(x,55,3,24,14,85,-.38,r);
        break;
      case 17:
        if(id===17){
          for(let j=0;j<16;j++){const x=(j*173)%1013;o(x,27+j%3*44,10+j%4*7,10+j%4*7,'#ff74d5',t,4)}
        }else if(id===37){
          p('M0 5L277 93 334 25 634 51 804 0H1024V194H0Z',t);
          for(let j=0;j<3;j++)at(74+j*102,0,()=>p('M0 0L65 2 183 111 94 49 137 90Z',f));
        }else{
          p('M0 66Q137 4 336 84T743 69Q915 3 1024 29V194H0Z',t);
          band('M0 40Q155 3 343 61T752 38T1024 19',white,13);
        }
        for(let j=0;j<6;j++)p('M585 169L'+(592+j*91)+' 0l48 0Z',j%2?r:f);
        p('M0 87Q445 207 1024 41V211H0Z',r);
        band('M0 111Q441 235 1024 57',white,10);star(697,103,25,f);
        break;
      case 3:
        p('M0 12H1024V28H0Z M0 48L172 52 493 144 282 117Z',t);
        band('M32 0L430 124 1012 0',f,8);
        break;
      case 44:
        for(let i=0;i<11;i++)at(i*87,30,()=>p('M0 0L38-32 81 0 38 38Z',i%2?'#c74507':'#ffac37'));
        p('M0 124L269 71 215 107 680 42 642 87 1024 0V202H0Z','#27163e');
        break;
      case 66:
        if(id===66){
          for(let j=0;j<8;j++)b(0,15+j*23,1024,4+j,f);
          o(288,52,70,70,'#ffc000');
        }else{
          for(let i=0;i<52;i++)b((i*71)%1012,(i*31)%175,23,21,[t,f,r][i%3]);
        }
        p('M0 50H103V79H244V103H362V124H626V99H745V67H867V42H1024V211H0Z','#160c49');
        for(let j=0;j<3;j++)at(0,j*14,()=>band('M0 50H103V79H244V103H362V124H626V99H745V67H867V42H1024', [r,pink,f][j],9));
        break;
      case 5:
        if(id===5){b(0,8,1024,11,t);b(0,28,1024,7,t);b(0,112,1024,82,t)}
        else{p('M0 0H90L297 100 224 8 487 121 810-20 721 103 1024 0V210H0Z','#319aec');slashes(40,0,4,45,16,120,1.5,f)}
        p('M0 64L189 19 292 87 362 22 559 142 708 23 757 51 930 9 1024 59V190H0Z',r);
        p('M148 48L189 19 243 54 200 46 180 60Z M301 80L362 22 449 75 370 54 359 72 344 57Z M614 98L708 23 759 54 714 47 695 71 683 55Z',white);
        band('M0 170L430 147 974 177',id===5?t:f,18);
        break;
      case 6:
        if(id===6){p('M0 19Q396 162 219 31Q545 159 413 33L773 127 1024 0V194H0Z',t);band('M0 0Q220 99 190 48Q322 94 305 65',f,12)}
        else{p('M0 37L477 110 1024 0V203H0Z',t);for(let j=0;j<5;j++)star(71+80*j,36+17*j,24,white)}
        p('M0 21Q264 20 364 155Q449 24 513 144Q628-5 711 104Q827 1 1024 29V197H0Z',id===6?red:t,r,12);
        p('M0 113Q278 97 392 186Q704 61 1024 121V199H0Z',r);b(0,164,1024,13,white);
        break;
      case 9:
        if(id===9){p('M0 40L193 0 403 106H680L879 0H1024V190H0Z',t);b(0,54,1024,17,f)}
        else{b(0,32,1024,135,t);slashes(0,7,15,82,30,19,.65,f);b(0,124,1024,51,f)}
        b(0,136,1024,49,ink);slashes(-34,137,26,43,22,44,-.55,r);
        for(const x of [19,621])for(let j=0;j<3;j++)at(x+38*j,94,()=>p('M0-42L32 0 0 42H19L54 0 19-42Z',r,ink,3));
        break;
      case 11:
        if(id===4){p('M0 74L331 16 217 62 679 33 605 64 994 6 867 77 1024 89V194H0Z',f);slashes(2,14,4,48,33,80,-.8,t)}
        else{for(let j=0;j<13;j++)star(37+76*j,48+21*Math.cos(j),17,t);b(0,123,1024,80,t)}
        p('M0 121Q321 53 639 115L1024 18V202H0Z','#382176');
        band('M0 115Q524 36 1024 172',r,16);band('M0 171Q450 226 1024 18',r,9);
        break;
      case 12:
        if(id===12){for(let j=0;j<14;j++)at(41+j*79,40,()=>p('M-34 0L0-25 34 0 0 25Z','#00833f'));b(0,63,1024,125,'#005634')}
        else{p('M0 8L419 129 803 14 1024 44V193H0Z',t);for(let j=0;j<6;j++)star(j*86+46,24+17*j,16,f)}
        for(let j=0;j<7;j++)p('M555 178L'+(562+j*79)+' 0l38 0Z',r);
        p('M0 106Q389 180 639 109L1024 53V205H0Z',r);
        band('M0 123Q389 197 639 126L1024 70',id===12?'#0b9352':red,22);
        break;
      case 32:
        if(id===32){slashes(40,0,9,116,27,185,.8,t);p('M0 60L734 84 1024 15 708 159H0Z',f)}
        else{p('M0 75Q217-24 428 71T889 17L1024 50V200H0Z',t);b(0,13,1024,8,f)}
        p('M0 102Q158-12 348 91T725 62T1024 38V200H0Z','#003e54',r,12);
        band('M0 125Q158 11 348 114T725 85T1024 61',white,6);
        band('M0 159Q158 62 352 146T708 124T1024 90',t,18);
        break;
      case 63:
        if(id===63){b(0,130,1024,61,t);b(0,20,1024,10,t);b(0,37,1024,4,t)}
        else{p('M0 0L180 61 378 10 508 94 908 0 1024 49V198H0Z',t);slashes(8,0,6,57,12,121,.78,white)}
        p('M0 66L286 126 382 25 490 121 580 58 623 105 753 0 970 75 1024 53V196H0Z','#102568',r,11);
        band('M0 101L281 155 382 57 513 159 582 88 624 132 756 28 984 114',t,10);
        break;
      case 2:
        p('M0 3Q280 181 693 73L1024-30V206H0Z',ink);
        for(let n=0;n<3;n++)band('M0 '+(n*23+30)+'Q400 '+(198+n*24)+' 1024 '+(n*31-9),[f,white,t][n],14);
        for(let j=0;j<12;j++)star(40+86*j,26+17*Math.sin(j),j%2?9:16,white);
        break;
      case 15:
        p('M0 34Q130 4 261 106Q525 193 777 62L1024 18V207H0Z',t);
        checks(5,118,45,4,19,'#ffeff0','#c97286');
        band('M0 33Q130 3 261 105Q525 191 777 61L1024 16',f,12);
        b(0,8,1024,4,t);break;
      case 16:
        p('M0 25L412 85 309 22 732 86 980 5 1024 14V197H0Z',t);
        for(let j=0;j<26;j++)at(j*43,124+18*Math.cos(j),()=>p('M-19 0L0-27 20 0 0 27Z',f));
        p('M0 72L374 111 318 66 613 125 1024 24 799 121 659 138 712 162 577 164 438 124 368 139Z',base);
        break;
      case 24:
        p('M0 114L302 55 523 90 862 6 1024 45V197H0Z',t);
        for(let i=0;i<24;i++)at(i*46,135,()=>p('M-27-32L5 0-27 32H-1L30 0-1-32Z',ink));
        b(0,42,1024,17,f);b(0,61,1024,5,white);
        break;
      case 30:
        b(0,19,1024,174,f);
        for(let i=0;i<14;i++)at(i*80,192,()=>{
          const y=30*Math.sin(i);
          p('M-52 12Q-74-45 30 '+(-122+y)+'Q-2-43 47-73L54 19Z',t);
          p('M-42 18Q-46-27 13 '+(-87+y)+'Q6-19 38-45L34 20Z',red);
        });
        b(0,5,1024,7,t);break;
      case 49:
        p('M0 12C392 166 211 16 400 81S601 141 940 22L1024 51V192H0Z',t);
        p('M0 36C421 217 238 37 427 118S662 160 1024 17L1024 63C294 272 278 98 0 150Z',f);
        for(let i=0;i<5;i++)star(609+i*49,115-16*i,15,red);
        break;
      case 90:
        p('M0 96L180 14 423 84 622 40 845 72 1024 16V192H0Z',f);
        for(let j=0;j<25;j++)at(j*43,99+30*Math.sin(j),()=>p('M-30 21L-14-8H-23L0-59 21-9H13L28 21Z',t));
        b(0,101,1024,101,t);band('M0 143L359 162 1024 84',white,9);break;
    }
  }

  function hood(style,{path:p,box:b,star,checks,oval,local}){
    const {lead,trim:t,flash:f,group:{rail:r}}=style;
    switch(lead){
      case 88:
        p('M0 0L116 105 55 85 121 214 85 186 192 344H99L0 204Z','#261044');
        for(let i=0;i<3;i++)local(0,i*72,()=>p('M0 12L93 132 35 89 0 61Z',i===1?t:r));break;
      case 7:
        p('M0 14L174 344H86L0 200Z',t);p('M0 80L159 344H125Z','#083599');
        for(let i=0;i<3;i++)local(0,i*40,()=>p('M0 10L91 129 0 51Z',r));break;
      case 17:
        p('M0 13L224 344H145Z M0 66L101 344H0Z',t);
        p('M0 69L153 344H92Z M0 13L26 344H0Z',r);star(63,157,32,f);break;
      case 66:
        for(let i=0;i<4;i++)local(-i*17,0,()=>p('M81 0V101H112V203H157V344',null,[r,ink,pink,f][i],12));break;
      case 5:case 63:
        p('M0 99L87 226 107 200 193 344H0Z',lead===5?r:ink);
        p('M0 64L61 198 27 172 0 269Z M80 221L107 200 146 261 106 238Z',lead===5?t:r);break;
      case 6:
        p('M0 0Q96 31 55 119Q114 122 90 230Q179 244 176 344H0Z',t,r,9);
        p('M0 0Q46 53 15 166Q103 211 88 344H0Z',f);break;
      case 9:
        b(0,0,65,344,ink);for(let n=0;n<7;n++)local(0,n*53,()=>p('M0 0L65 29V58L0 28Z',r));break;
      case 11:
        p('M0 0Q135 173 0 344H0Z','#421674');p('M10 0Q180 204 0 321 M0 100Q4 246 170 344',null,white,12);break;
      case 12:
        for(let n=0;n<5;n++)p('M0 0L'+(n*55)+' 344h34Z',n%2?white:r);break;
      case 32:
        p('M0 0Q144 117 51 192Q24 239 172 344H0Z',t);
        p('M0 12Q125 122 41 175T144 344',null,r,21);break;
      case 2:
        p('M0 0Q155 92 44 206L175 344H0Z',ink);
        for(let i=0;i<4;i++)star(46,61+64*i,26,i%2?f:t);break;
      case 15:checks(41,0,3,19,19,t,white);p('M0 240L188 344H0Z',t);break;
      case 16:
        p('M0 0L146 108 72 88 147 173 59 159 175 344H0Z',t);
        p('M0 15L74 190 0 124 68 289 0 248Z',f);break;
      case 24:
        b(0,0,69,344,t);b(44,0,14,344,f);b(73,0,6,344,white);break;
      case 30:
        p('M0 23Q47 201 63 113Q124 226 91 243L200 344H0Z',f,t,13);break;
      case 49:
        p('M0 0L136 344H0Z',t);p('M0 85L93 344H0Z',f);star(63,221,26,t);break;
      case 90:
        p('M0 0L70 145 46 144 142 301 117 287 167 344H0Z',t);p('M0 142L98 344H0Z',f);break;
    }
  }
  return {get,entries,teams,side,hood};
})();
