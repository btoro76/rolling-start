// Original 1996 entry artwork. A 200-unit square is shared by the hood,
// rear bumper and both quarter panels. All marks face the reader on both doors.
globalThis.FeverLogos=(()=>{
  const navy='#0a1128',white='#fffdf4',red='#fa2131',orange='#ff7915',yellow='#ffdf20',
    blue='#1268de',sky='#43e5ff',teal='#00aea0',green='#36d94f',pink='#ff2882',violet='#8e35eb';
  const drawings={
    // Night Owl — tufted owl with the dial of a night clock for eyes.
    2({p,o,mirror,star}){
      o(0,-3,77,80,orange,white,5);
      p('M-92-80L-32-55Q0-73 32-55L92-80 72 2Q68 63 0 91Q-68 63-72 2Z',navy);
      mirror(()=>{
        o(-34,-2,34,35,white);o(-34,-1,23,25,yellow);o(-29,1,12,18,navy);o(-25,-6,5,5,white,null);
        p('M-83-58L0-23V-3L-67-29Z',blue,sky,3);
        p('M-42 45L-9 57-9 70Z',sky,null);
      });
      p('M-16 17L0 9 16 17 0 47Z',yellow);star(0,-43,11,white);
    },
    // Lightning Bug — glowing firefly and barbed electric tail.
    4({p,o,mirror}){
      p('M-85-51L-28-22-48-68 20-26 73-64 60-18 97 1 51 26 68 73 3 54-50 85-48 29-98 27-61-3Z',navy,white,4);
      mirror(()=>{
        p('M-8 4Q-67-82-85-35Q-90 3-8 15M-8 12Q-69 0-68 39Q-57 64-8 12Z',sky);
        p('M-8-47Q-14-75-39-76',null,navy,8);o(-39,-76,8,8,yellow);
      });
      o(0,-26,32,34,blue);
      mirror(()=>o(-13,-30,7,14,white,null));
      p('M-12-4H25L8 23H35L-20 89-7 44H-34Z',yellow);
    },
    // Snowcap — a snowball in a striped wool hat.
    5({p,o,b,mirror}){
      o(0,4,77,72,white,blue,8);
      p('M-65-35Q-42-106 30-77Q63-64 63-18Z',red);
      p('M-31-42Q-16-76 25-77L43-70Q9-65 2-35Z',white,null);
      o(58,-65,21,20,white,blue,5);
      b(-78,-41,156,30,blue,12,navy,5);
      for(let x=-58;x<65;x+=20)b(x,-35,7,17,sky,2);
      mirror(()=>{o(-26,7,8,13,navy,null);o(-48,25,14,7,'#ffb4ba',null)});
      p('M-9 5L31 19-11 29Z',orange);
      p('M-37 39Q0 62 34 34Q18 73-26 53Z',navy);
    },
    6({p,o}){
      p('M-50-27Q-93-68-58-67L-36-50Q-57-98-23-89L-4-62Q14-106 35-73L28-43Z',red);
      o(31,51,24,35,red);
      p('M-89 36L-60 14Q-69-56 0-48Q44-42 47-5L35 36-35 86-29 54-82 65-56 37Z',white);
      p('M26-8Q89-14 91 27L59 17Q64 55 13 27Z',yellow);
      p('M-24-26L36-19 4 1Z',red);o(8,-5,8,11,navy,null);
      p('M-55 27L-13 9-44 42Z','#92ceff',null);
    },
    7({p,o,mirror}){
      // Boltway — split ring spanner around a flash.
      p('M-91-12L-46-69H43L92-2 45 67H-46Z',yellow,navy,8);
      o(0,0,56,56,blue,white,6);
      p('M-13 33L-52 49-71 78-39 66-17 91-3 60 16-28 52-47 64-78 35-65 17-89 3-60Z',white);
      p('M11-83L-51 8H-14L-30 79 53-17H13L34-83Z',yellow);
    },
    8({p,o,b,star,at}){
      star(-52,-57,41,yellow);star(57,26,38,white);
      at(3,10,()=>{
        p('M0-48Q-24-84 19-85',null,navy,10);
        b(-40,-52,80,124,red,12,navy,8);
        b(-36,-26,72,62,navy);
        star(0,5,28,white);
        b(-27,-44,12,10,white);b(-27,45,12,17,white);
        p('M19-64L13-96 34-86 57-102 55-74 72-60 43-57 28-41Z',yellow);
      },1,.39);
    },
    9({p,o,mirror}){
      mirror(()=>p('M-45-49Q-101-59-88 19L-63 40-29-27Z','#884123'));
      p('M-57-48Q-40-79 0-67Q44-78 62-41L58 31 31 69-42 61-64 19Z',yellow);
      mirror(()=>{o(-24,-19,10,15,navy,null);o(-21,-23,4,6,white,null)});
      o(2,27,46,36,white);o(1,10,26,17,navy,null);
      p('M-16 47Q-2 52 19 45Q30 87 0 87Q-19 87-16 47Z',red);
      p('M-48-55H42L67-32H-73Z',orange);p('M-50-52Q-34-96 26-76L43-52Z',orange);
    },
    11({p,o,star}){
      o(0,0,79,79,orange,white,6);
      p('M-86 53L-17-55 8-35 25-63 92 53Z',navy);
      p('M-56 20L-17-54 7-32 25-63 61-5 29-20 22 10-11-19-9 4-22-7Z',white,null);
      p('M-92 34Q-20 58 93-17Q57 53-92 62Z',violet,white,4);
      star(61,-41,26,white);
    },
    12({p,o}){
      p('M-89 3L-60-28-37-29Q-20-76 6-42L22-34 75-28Q100-18 86 10L24 23 81 43Q6 90-59 54Z','#30ce54');
      p('M-48 4L83 0 24 23 66 41-31 29Z',navy);
      p('M-27 7L-11 21-3 6 8 18 20 6 35 18 48 5Z M1 33L17 21 34 37Z',white,null);
      o(-17,-29,15,16,yellow);o(-12,-28,6,9,navy,null);o(72,-18,6,4,navy,null);
      p('M-55 49Q-2 69 59 44L39 60Q-26 82-55 49Z',yellow,null);
      p('M-94 63Q-38 82 17 72L-1 88H-80Z',sky);
    },
    15({p,o,b,at}){
      at(0,1,()=>{
        o(0,-61,19,24,'#d39521',navy,8);o(0,-61,8,10,navy,null);o(0,57,20,20,orange);
        p('M-77 47Q-46 24-46-17Q-45-57 0-57Q45-57 46-17Q46 24 77 47Z','#ffc62f');
        p('M-27 21Q-26-26-7-41L-8 23Z',white,null);
        b(-81,36,162,22,'#d3871e',9,navy,6);
        p('M-88-50L-60-34 M-98-14L-70-6 M79-53L59-34 M95-19L69-10',null,'#ac123a',9);
      },.95,-.24);
    },
    16({p,mirror}){
      p('M-87-47L-24-78 0-59 26-78 87-47 64 17 35 62H-37L-64 17Z',navy,'#93ff16',6);
      mirror(()=>{
        p('M-76-44L-14-53-20-30-61-8Z','#10a555',null);
        p('M-62-31L-9-21-28-6-45-9Z','#bfff20',null);
        p('M-45 6L-21 11-26 68Z',white,null);
      });
      p('M-14 0H15L0 21Z','#a4f924',null);
      p('M0 28V77L-16 95 0 86 19 95',null,red,6);
    },
    17({p,o,mirror,star}){
      p('M-86-53L-53-48-30-91-8-59 24-83 36-46 85-67 67-11 99 22 51 37 58 83 3 57-44 91-56 47-96 30-71-7Z',yellow);
      o(-8,-3,59,59,'#ff71c6',navy,7);
      p('M-49-24Q-32-54-6-47L-26-30Z',white,null);
      p('M-40-4L-14 4-41 11Z M-3 5L20-11 9 11Z',navy);
      o(32,32,37,37,pink,navy,6);o(21,16,12,6,white,null);
      star(59,-35,18,white);
    },
    19({p,o}){
      p('M-95 10L-33 7-82-56-19-30-24-82Q13-58 26-26Q64-39 69-4L91 2 65 20Q12 68-49 62L-29 38Z',blue);
      p('M-86-46L-13-16-20-66 31-11-14-8 5 7-47 3Z',sky,null);
      p('M-35 53L11 15 62 7Q14 57-35 53Z',white,null);
      p('M60-3L97 3 58 16Z',yellow);o(44,-12,7,7,navy,null);
    },
    21({p,o}){
      p('M0-37Q3-81 65-82Q58-34 0-37Z','#5dd72a');
      p('M-1-26Q-5-62-27-80',null,navy,12);
      p('M-1-32C-92-84-90 9-46 64Q-26 85 0 72Q30 85 47 63C90 6 86-73-1-32Z',red);
      o(-41,-9,10,16,white,null);
      p('M-87 37Q3 52 89-33L49 33-12 67Z','#13de88',navy,6);
      p('M-51 36L-10 42 53-4-7 60Z',white,null);
    },
    23({p,o,mirror}){
      o(0,0,96,96,'#27163e',yellow,6);
      p('M-68 68C-117 23-54-24-12 15C-6-27-57-46-15-77Q19-99 56-53L34 3C93 59 38 97-68 68Z','#e95209');
      p('M-63 54Q-48 26-17 50L24 18M5-52L-14-24',null,yellow,13);
      p('M-16-54L28-73 88-46 74-4 18 2-10-19Z',orange);
      p('M21-38L58-37 39-19Z',yellow);o(38,-34,5,8,navy,null);
      p('M32-7L46-8 40 17Z M60-11L74-10 69 9Z',white);
      p('M52 3L67 24 88 18M67 24L78 37',null,red,5);
    },
    24({p,o,mirror,metal}){
      mirror(()=>{
        p('M-48-26Q-89-58-75-97Q-28-93-21-43Z',metal(-95,64));
        p('M-59-82L-38-35-64-63Z',navy);
      });
      p('M-61-37L-29-56 0-49 29-56 61-37 41 13 38 70 0 85-38 70-41 13Z',metal(-42,123));
      mirror(()=>{p('M-48-22L-7-9-24 3-40-2Z',yellow);o(-18,53,7,10,navy,null)});
      p('M-41 36L-16 23H16L41 36',null,navy,7);
      p('M-16-47H18L0-1Z',white,null);
    },
    26({p,b,star,at,metal}){
      at(-12,-25,()=>{
        b(-10,-5,20,109,orange,4,navy,7);
        p('M-70-41H30L71-12H-71Z',metal(-40,29));
        b(-18,-54,32,54,navy,4);
        star(-2,-29,12,white);
      },1,-.58);
      p('M-94 0H91V27H50L25 49 58 72H-51L-23 49-36 30Q-74 30-94 0Z',navy,white,5);
      b(-59,8,132,10,red);
      for(let n=0;n<3;n++)star(-21+n*22,53,9,yellow);
      p('M34-22L57-62 52-22 88-36 71-13Z',yellow);
    },
    28({p,o}){
      o(4,-8,73,72,blue,white,7);
      p('M-97 46L-45-27-28-14 9-83 42-27 55-42 95 46Z',sky);
      p('M-64 28L-42-15-18 8 10-69 9-10 31 7 45-13 74 30Z',white,null);
      p('M-82 43L-12 17 36 29 65 12 92 45 28 70-36 66Z','#0b4a96');
      p('M-68 46Q-10 16 78 44L15 43 42 54-13 62Z',sky,null);
      p('M-8 18L8-39 20 17Z','#1264a8',null);
    },
    30({p,b,o}){
      p('M-72 41Q-97-15-47-49L-46-13Q-4-49-14-96Q45-80 45-23L66-53Q101 5 61 48Z',red);
      p('M-44 33Q-42-3-9-18L-6-2 20-54Q52-22 41 33Z',yellow,null);
      p('M-85 10H85Q80 66 0 66Q-80 66-85 10Z',navy,white,5);
      b(-95,5,190,14,orange,5,navy,4);
      for(const x of [-45,0,45])o(x,33,7,7,white,null);
      p('M-28 60L-50 87M27 60L50 87',null,navy,13);
    },
    32({p,o,b}){
      o(0,-12,73,72,yellow,white,6);
      for(let y=-19;y<37;y+=16)b(-68,y,136,7,orange);
      p('M-89 19L-29 3-45-39H4L36-16 94-27 53 25-37 51Z',white);
      p('M-28-31L1-31 24-13-18-4Z M-67 28L70-3 49 19-49 42Z',teal,null);
      p('M-96 50Q-49 22 3 36T93 27Q65 83 5 66T-96 77Z','#0a64ab');
      p('M-79 49Q-21 35 14 47T80 40',null,sky,9);
    },
    37({p,o,mirror}){
      p('M-83-78L-28-57 0-70 28-57 83-78 68-20 82 19 58 16 38 64 0 87-38 64-58 16-82 19-68-20Z',violet,white,6);
      mirror(()=>{
        p('M-72-64L-34-48-61-26Z',pink);
        p('M-69-30L-10-15-24 8-48-3Z',sky);
        o(-33,-10,4,10,navy,null);
        p('M-58 15L-20 23-43 34Z',white,null);
      });
      p('M-22 7H22L0 26Z M-30 36Q0 21 30 36L0 70Z',navy);
      p('M-23 36L-8 38-14 53Z M23 36L8 38 14 53Z',white,null);
    },
    49({p,o,at}){
      p('M-58 42Q-93 19-92-30L-66-8Q-72-52-42-77L-18-1Z M28-25Q67-31 68-78Q109-30 74 29Z',red);
      at(0,1,()=>{
        p('M-75-50H71L-4 89Z',yellow);
        p('M-77-64Q0-85 76-64L70-42Q0-62-72-42Z',orange);
        for(const [x,y] of [[-30,-23],[24,-25],[1,19]])o(x,y,14,14,red,'#992218',3);
        p('M-39 21L-26 20V51Q-32 63-39 51Z',yellow);
      },1,.24);
    },
    50({p,o,b,at}){
      o(0,0,78,78,navy,white,6);o(0,0,65,65,teal,sky,3);
      at(-23,4,()=>{
        b(-33,-53,64,114,navy,11,white,5);b(-21,-42,40,36,sky,2);
        for(let i=0;i<9;i++)b(-21+(i%3)*15,5+Math.floor(i/3)*15,10,9,white,2);
        b(16,-87,10,34,white,4,navy,3);
      },1,-.36);
      for(const r of [18,38,58])p('M34 '+(-26-r)+'a'+r+' '+r+' 0 0 1 0 '+(2*r),null,yellow,10);
      o(34,-26,8,8,yellow,null);
    },
    53({p,b,metal}){
      b(-63,-61,124,28,metal(-61,28),5,navy,6);
      b(-89,-41,178,105,navy,12,white,6);
      b(-83,34,166,17,teal);
      p('M-70-8H-42M-56-22V6M42-8H70',null,white,10);
      p('M9-88H46L14-22H46L-24 88-9 13H-43Z',sky,navy,7);
      p('M-12 4L14-61 0-11H24L-13 52 0 4Z',white,null);
    },
    57({p,o,b,star}){
      // Cabinet silhouette and a pixel-art alien.
      p('M-77-74H78L90-39 66 15 86 40 70 82H-70L-86 40-66 15-90-39Z',navy,pink,8);
      b(-57,-65,114,12,sky);
      const sprite=['0100010','0010100','0111110','1101011','1111111','1011101','0100010'];
      sprite.forEach((line,j)=>[...line].forEach((v,i)=>{if(v==='1')b(-42+i*12,-44+j*10,12,10,j<4?yellow:orange)}));
      b(-55,35,110,5,white);b(-39,52,31,11,sky);o(24,59,8,8,pink);o(45,54,8,8,pink);
      star(75,-63,26,white);
    },
    63({p,o,metal,at}){
      p('M-72 43L-93-14-28-72 0-56 23-77 91-10 66 53 0 85Z',blue,white,7);
      p('M-85-11L-26-64 0-41 25-69 83-9 22-38 4-8-28-33Z',sky,null);
      at(0,15,()=>{
        p('M-13 69L-8-28H12L15 69Z',orange);
        p('M-58-47H-15L-12-56H12L18-47Q59-50 69-13L39-26 15-18H-59Z',metal(-52,40));
      },1,.65);
      for(const x of [-59,54])o(x,16,6,6,yellow);
    },
    64({p,o}){
      o(0,-4,71,75,orange,navy,7);
      p('M-81 13Q-21-66 41-31L84-64 73-7 98 36 42 17Q-30 65-81 13Z','#36db92');
      p('M-80 12Q-24 2 36-3Q-3 47-80 12Z',white,null);
      p('M-35-29L-13-65 5-43 27-63 36-29Z M0 3L21-15 29 5Z','#005749');
      o(-46,-9,10,10,yellow);o(-46,-10,5,5,navy,null);
      p('M-91 36Q-43 68 68 30Q35 86-32 69Z',sky);
    },
    66({p,o,b,at}){
      o(-12,-10,78,77,pink,white,4);
      for(let i=1;i<=5;i++)b(-89,6+i*10,153,4,violet);
      at(0,0,()=>{
        b(-86,-50,172,102,navy,7,white,6);b(-72,-35,144,49,'#2a2073',5,sky,4);
        for(const x of [-48,48]){o(x,-10,19,19,white);o(x,-10,8,8,navy)}
        p('M-14-29L24-10-14 8Z',yellow);
        b(-64,27,72,12,pink);b(13,27,23,12,sky);b(42,27,23,12,yellow);
      },1,-.24);
    },
    71({p,o,b,at}){
      o(0,0,79,79,'#ffaf21',white,6);
      p('M-47 61L-27-27 0-52 27-27 47 61Z',white);
      b(-12,28,24,34,'#741828',9);
      for(let i=0;i<4;i++)at(0,-11,()=>p('M-6-3L-14-79 16-79 8-21Z','#87302b',navy,5),1,i*Math.PI/2+.63);
      o(0,-11,14,14,yellow);
      p('M-78 59H81L58 75H-53Z','#ac4816');
    },
    77({p,o,star}){
      o(0,-6,73,73,yellow,white,6);
      p('M-73-21H73V-5H-73Z M-70 1H70V12H-70Z',orange,null);
      p('M-95 62Q-30 41-4-11Q46-89 94-25Q35-46 31 0Q31 42 86 27Q59 84-12 68Z',blue);
      p('M-59 56Q-5 32 5 4Q21-46 59-39Q22-25 20 3T44 48Q4 41-59 56Z',sky,null);
      star(-45,-36,22,white);
    },
    82({p,o,b,at}){
      o(0,1,80,80,navy,white,6);o(0,1,52,52,blue,sky,6);
      for(let i=0;i<16;i++)at(0,0,()=>p('M-8-86L9-85 2-64H-14Z',sky,null),1,i*Math.PI/8);
      p('M-93 54L-30-27-15-9 11-72 89 54Z',white);
      p('M-61 42L-30-6-11 17 12-47 20-11 15 4 33-9 59 40Z',blue,null);
      p('M-74 50H74L55 64H-52Z',orange);
    },
    86({p,o,b,at}){
      at(0,0,()=>{
        p('M-18 38L-7 97 13 43Z',red);p('M-6 41L-3 86 6 49Z',yellow,null);
        p('M-47 6L-86 69-16 43H21L86 69 47 6Z',red);
        p('M-59-24Q-42-81 0-94Q43-81 59-24Z',white);
        o(0,-54,17,17,sky);
        b(-66,-9,132,42,'#874115',13,navy,6);b(-75,-12,150,11,green,6);
        p('M-65 7H64L16 34 0 18-25 25Z',yellow);
        b(-66,29,132,18,orange,9,navy,6);
        p('M-68-16Q-61-43 0-43Q62-43 68-16Z',orange);
        for(let x=-39;x<46;x+=18)o(x,-29,4,3,white,null);
      },.96,.43);
    },
    88({p,o}){
      p('M-79 29C-104 3-92-27-61-28Q-65-73-22-65Q5-105 37-56Q77-61 74-26Q110-9 77 27Z',violet,white,7);
      p('M-80 8L-58-14-41 2-20-16-9 15 44-6 56 8 75-7 79 30H-76Z','#34066a',null);
      p('M15-59L55-46 19-8H55L-37 97-12 23H-53Z',yellow,navy,7);
      p('M12-27L7 2H31L-12 55 0 11H-26Z',white,null);
      o(-42,-39,13,8,'#df91ff',null);
    },
    90({p,o,mirror}){
      mirror(()=>{
        p('M-25 0Q-87-15-93-75L-62-45-57-93-39-41-29-69-13-12Z',white);
        p('M-26 5L-75-9-53 22-33 29Z',orange);
      });
      p('M-35-2L0-20 35-2 28 49 0 88-28 49Z','#8a471e');
      p('M-26 6L0 15 26 6 5 54H-5Z',white,null);
      mirror(()=>p('M-28 9L-7 20-23 25Z',navy));
      o(0,58,15,11,navy);
    },
    95({p,b}){
      // Winged express parcel with a wraparound route marker.
      p('M-98-47H-33V15H-66L-80-4H-44L-50-14H-86Z',white);
      p('M-45-35L17-68 88-39 25-4Z',yellow);
      p('M-45-35L25-4V74L-45 33Z',orange);
      p('M25-4L88-39V30L25 74Z','#fff2bd');
      p('M-16-52L51-20V22L67 13V-28L0-60Z',green);
      b(-95,17,64,12,white,3,navy,3);b(-72,39,59,11,white,3,navy,3);
    },
    99({p,o}){
      // WaveRush — a foaming breaker folding into a red racing fin.
      o(0,0,78,78,blue,white,6);
      p('M-89 15Q-46 12-31-42Q3-99 69-54L98-20 58-31 39-21 31-36Q-6-26 8 8Q34 44 94 11Q60 86-24 61Z',sky);
      p('M-62 19L-28-6Q10 53 57 40Q4 81-62 19Z',white,null);
      p('M-90 65Q-14-7 67-9L29 14 45 20Z',red,navy,6);
      o(-53,-46,10,9,white);o(-71,-24,7,7,white);
    }
  };
  function draw(id,tools){
    const {path,oval,box,local,both,c}=tools;
    drawings[id]({
      p:(d,fill,stroke=navy,w=6)=>path(d,fill,stroke,w),
      o:(x,y,rx,ry,fill,stroke=navy,w=5)=>oval(x,y,rx,ry,fill,stroke,w),
      b:box,star:tools.star,metal:tools.metal,mirror:fn=>both(0,fn),
      at:(x,y,fn,s=1,angle=0)=>local(x,y,()=>{c.rotate(angle);fn()},s)
    });
  }
  return {draw,drawings};
})();
