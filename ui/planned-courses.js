// Menu sketches only. Each closed path starts at the timing line and follows the racing direction.
// Keep this list separate from the race schedule and the measured practice routes.
const plannedCourses = [
  {
    name:'Moonshine Run', state:'Tennessee', miles:2.35, type:'Mountain road course',
    pitch:'Chase the moon through a Tennessee mountain tunnel!',
    path:'M240 226 H361 C429 226 469 180 430 128 L376 56 C349 20 313 19 277 49 C229 89 205 87 160 57 C118 29 83 28 51 57 C11 93 27 144 79 154 C131 164 140 171 164 198 C184 220.5 200 226 228 226 H240 Z'
  },
  {
    name:'Motor City Mile', state:'Michigan', miles:1, type:'Flat oval',
    pitch:'A flat Detroit mile. Who brakes last into Turn 1?',
    path:'M240 197 H376 A69 69 0 0 0 376 59 H104 A69 69 0 0 0 104 197 H240 Z'
  },
  {
    name:'Stampede Speedway', state:'Texas', miles:1.5, type:'High-banked quad oval',
    pitch:'Ride the high banks of a Texas quad oval!',
    path:'M240 222 H311 Q323 222 334 215 L414 165 C476 126 450 36 375 36 H105 C30 36 4 126 66 165 L146 215 Q157 222 169 222 H240 Z'
  },
  {
    name:'Three Pines Raceway', state:'Pennsylvania', miles:2.5, type:'Triangular superspeedway',
    pitch:'Three corners, three different ways to lose the lead.',
    path:'M240 223 H399 C451 223 469 171 425 146 L219 34 C190 18 162 22 143 42 L47 138 C13 172 35 223 89 223 H240 Z'
  },
  {
    name:'Coconut Beach Speedway', state:'Florida', miles:2.5, type:'Tri-oval superspeedway',
    pitch:'Draft three wide on the Florida coast!',
    path:'M240 222 C302 222 369 207 412 183 C484 143 450 36 361 36 H119 C30 36 -4 143 68 183 C111 207 178 222 240 222 Z'
  },
  {
    name:'Red Rock Canyon', state:'Arizona', miles:1.25, type:'Dogleg oval',
    pitch:'Dive through the dogleg between the canyon walls!',
    path:'M240 219 H356 C452 219 483 108 399 74 L286 29 Q266 21 245 28 L83 86 C-3 117 26 219 105 219 H240 Z'
  },
  {
    name:'Port Liberty Circuit', state:'New Jersey', miles:1.95, type:'Street circuit',
    pitch:'Race past the battleships under Lady Liberty’s torch!',
    path:'M240 224 H375 C419 224 443 187 432 149 C423 118 394 101 374 70 C356 42 342 27 309 27 H286 C245 27 245 75 204 75 C170 75 161 34 118 34 H78 C46 34 31 53 31 85 V117 C31 145 48 158 77 158 H91 C124 158 135 224 179 224 H240 Z'
  },
  {
    name:'Carolina Crown Speedway', state:'South Carolina', miles:1.37, type:'Egg-shaped oval',
    pitch:'Brush the wall at the wide end. Survive the tight end!',
    path:'M240 224 H346 C407 224 447 185 447 128 C447 66 399 23 339 32 L98 84 C6 104 20 224 111 224 H240 Z'
  },
  {
    name:'Glacier Raceway', state:'Montana', miles:3.2, type:'Mountain road course',
    pitch:'Can you tame the grizzly?',
    // Fraction of a lap from the line. Positive raises the right edge, negative the left.
    banking:[
      {start:0.0762,full:0.108,release:0.126,end:0.1492,degrees:10},
      {start:0.1879,full:0.21,release:0.226,end:0.2472,degrees:-10},
      {start:0.2904,full:0.313,release:0.331,end:0.3537,degrees:10},
      {start:0.6049,full:0.632,release:0.653,end:0.6803,degrees:8},
      {start:0.7217,full:0.742,release:0.761,end:0.7781,degrees:-12},
      {start:0.8033,full:0.822,release:0.844,end:0.8754,degrees:12}
    ],
    bankAt(lapFraction){
      const f=lapFraction-Math.floor(lapFraction);
      const zone=this.banking.find(({start,end})=>start<=f && f<=end);
      if(!zone)return 0;
      const {start,full,release,end,degrees}=zone;
      const t=Math.min(1,(f-start)/(full-start),(end-f)/(end-release));
      return degrees*t*t*(3-2*t);
    },
    path:'M240 224 H344 C393 224 411 185 374 166 L327 142 C294 125 297 92 331 86 L389 75 C430 67 426 23 389 23 H315 C263 23 260 86 214 86 C169 86 167 27 122 27 H91 C44 27 26 63 63 91 L108 125 C136 146 125 181 95 177 L61 172 C20 166 18 224 70 224 H240 Z'
  }
];
if(typeof module!=='undefined')module.exports=plannedCourses;
