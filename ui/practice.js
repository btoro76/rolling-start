// Shared by Quick Race, Track Practice and the design review. Metres from start/finish, driving cue, short tip, and optional detail.
// Boundaries follow changes of line and curvature in guide.js. These are suggested lines for solo laps.
const practiceGuide=(()=>{
 const paths=typeof module!=='undefined'?require('./course-paths.js'):reviewPaths;
 const routes=[
  {key:'parkway',pitch:'Blast through the aquarium and hang on for the final turn!',sectors:[
    [0,'Front straight','Stay on the gas and ease right.','Use the width of the straight to open the first left. Finish moving right before you turn in.'],
    [150,'Opening left','Make one smooth turn to the inside.','Move from the right lane to the left edge by 300 m. A second sharp steering input scrubs speed early in the lap.'],
    [320,'Uphill sweep','Hold the short line up the hill.','Keep a steady left arc. Stay just clear of the inner edge so you can carry power up the climb.'],
    [610,'Aquarium tunnel','Hold your arc through the tunnel.','Look through the tunnel toward the exit. Stay left as you crest the rise and avoid weaving between lane markings.'],
    [815,'Downhill run','Unwind the steering as the bend opens.','Let the car travel from the inside toward the right side as the road drops. Keep the throttle steady.'],
    [1000,'Final bend setup','Set up wide right. Brake before turning.','Finish braking with the wheels straight. Try a clean first pass near 170 mph and adjust for your grip and setup.'],
    [1175,'Late apex','Bring the car left as the bend tightens.','Aim for the inside late, near 1,400 m. If you slide, keep it shallow enough to hold the line off the outer wall.'],
    [1430,'Run to the line','Straighten early and go full throttle.','Use the short exit to release the last of the slide. Finish accelerating well before the checkered line.']
  ]},
  {key:'iron',pitch:'An old-school, high-banked short track in an abandoned steel mill.',sectors:[
    [0,'Front chute','Start high to open the first left.','Settle in the outside lane and let the banking build. Use a brief lift before turn-in if you are running wide.'],
    [98,'Turn 1','Arc down the bank in one smooth turn.','Cross the middle lane as the banking steepens. Turning too quickly brings you to the inside before the oval comes around.'],
    [226,'Turn 2','Skim the yellow line above the apron.','Hold the shorter inside path while the corner is tight. Keep the tires on the banked concrete.'],
    [370,'Corner exit','Roll on the gas and let the car climb.','Ease right as you unwind the steering. Finish the exit high on the backstretch without brushing the wall.'],
    [505,'Backstretch','Run straight near the outside wall.','Stay high for the second pair of turns. Crossing the track here costs distance and leaves less room at entry.'],
    [621,'Turn 3','Lift briefly, then cut down the bank.','Use the rising bank as your cue. Let the car settle before asking for more steering.'],
    [748,'Turn 4','Hold the low groove past the midpoint.','Keep a small gap above the apron. Delay the move up the bank until the wall ahead starts to open out.'],
    [897,'Sprint home','Unwind early and power out wide.','Release the steering as the banking falls away. Aim down the front straight so the car is settled for the next lap.']
  ]},
  {key:'golden',pitch:'Tour Cali on a twisting 1.65-mile coastal road course!',sectors:[
    [0,'Pacific descent','Move right. Lift before the first left.','The downhill run builds speed quickly. Use the right lane for a wider entry and finish braking before the road levels out.'],
    [278,'Coastal left','Clip the inside twice on the long left.','Aim left around 350 m, ease the wheel open, then close back toward the inside around 500 m.'],
    [540,'Coastal switch','Let the car cross right for the kink.','Release the left turn and use the right edge around 665 m. Start looking back left before the next change of direction.'],
    [750,'Vineyard entry','Turn back left and accelerate uphill.','Meet the inside around 840 m. Keep a smooth arc on exit so you can carry speed into the climb.'],
    [980,'Uphill sweeper','Hug the left side through the climb.','Stay inside as the road rises. This shortens the climb and sets up a wide entry to the right at the crest.'],
    [1340,'Hilltop right','Ease off and aim for the right apex.','Turn from the left toward the inside right around 1,435 m. Keep enough room to swing back for the next left.'],
    [1540,'Oak bend','Wait for the sharp left, then cut in.','Start from the right and aim left near 1,690 m. Add power as the trees and the road open up.'],
    [1830,'Home sweep','Open the wheel, then take a late left.','Drift toward the middle as the hill levels out. Brush the inside near 2,390 m and straighten for the line.']
  ]},
  {key:'silver',pitch:'Neon lights, red rock canyons and tire-smoking drifts!',sectors:[
    [0,'Neon arch','Stay right through the arch.','Keep the car settled through the short tunnel. Start the first left from the outside so you have room to tighten the arc.'],
    [200,'Turn 1','Lift on entry and cut to the inside.','Make one clean move toward the left edge at about 350 m. Too much slide here costs speed into the second bend.'],
    [407,'Turn 2','Open briefly, then clip the second apex.','Release some steering near 445 m. Turn left again toward the inside around 575 m before getting back on the gas.'],
    [624,'Canyon exit','Unwind and accelerate to the right.','Use the exit width and let the car settle. Keep the front wheels nearly straight as the bend eases.'],
    [895,'Back run','Build speed and set up wide for Turn 3.','Move gradually to the outside. Keep a margin at the right wall so you can brake in a straight line.'],
    [1160,'Turn 3','Tap the brake to start a shallow slide.','As you turn left, a short brake tap can start the drift. Balance it with small corrections and leave room for Turn 4.'],
    [1340,'Turn 4','Ease off through the tightest left.','Be patient with the throttle, especially at high realism. Hold the inside late, near 1,490 m, to avoid running into the exit wall.'],
    [1536,'Finish straight','Ease on the gas as the car straightens.','Catch the slide before accelerating hard. Let the car move right and aim straight through the line.']
  ]},
  {key:'black',pitch:'A superspeedway in the swamp. Catch my draft?',sectors:[
    [0,'Front stretch','Stay flat and ease to the right.','Let the car travel out gradually before the first bank. A smooth approach saves speed for the entire opening sweep.'],
    [430,'First banking','Use one long left arc down the bank.','Aim toward the inside around 660 m. In a solo run, try keeping the throttle down through the banking.'],
    [794,'Double apex','Ease out just enough to turn in again.','Let the wheel open slightly near 850 m. Stay out of the high lane so you can reach the second apex cleanly.'],
    [947,'Causeway entry','Clip the low line and unwind early.','Meet the inside near 1,060 m. A straight exit protects your speed all the way along the causeway.'],
    [1220,'Bayou causeway','Hold full gas and keep the wheel still.','Settle on the right and let the car build speed. Even small corrections add distance on this long straight.'],
    [2020,'Far banking','Start wide and sweep down to the left.','Let the banking turn the car. Reach the inside around 2,295 m without adding a sharp second steering input.'],
    [2410,'Final sweep','Ease toward center, then tuck back in.','Pass the middle around 2,510 m and return to the low line through the second bend. Use as little steering as possible.'],
    [2940,'Tri-oval exit','Release the steering and stay flat.','Let the car run out to the right before the front kink. Follow the curve back toward the middle as you cross the line.']
  ]}
 ];
 const ids=['A6a','A6b','A6c','A6d','A6e'];
 const map={x:26,y:147,w:574,h:435},tips={x:617,y:145,w:477,h:55};
 function build(route){
   const {length,xz}=paths[route.key],count=xz.length/2;
   // Rotate the overhead so the grid runs left to right. Keep both axes at the same scale.
   const raw=Array.from({length:count},(_,i)=>[-xz[2*i+1]/10,xz[2*i]/10]);
   const extent=d=>[Math.min(...raw.map(p=>p[d])),Math.max(...raw.map(p=>p[d]))];
   const [x0,x1]=extent(0),[y0,y1]=extent(1);
   const scale=Math.min((map.w-123)/(x1-x0),(map.h-118)/(y1-y0));
   const pts=raw.map(([x,y])=>[map.x+map.w/2+scale*(x-(x0+x1)/2),map.y+map.h/2+scale*(y-(y0+y1)/2)]);
   function point(s){
     const k=((s%length+length)%length)*count/length,i=Math.floor(k)%count,a=pts[i],b=pts[(i+1)%count];
     return a.map((v,j)=>v+(b[j]-v)*(k-Math.floor(k)))
   }
   function bearing(s){
     const a=point(s-3),b=point(s+3);
     return Math.atan2(b[1]-a[1],b[0]-a[0])
   }
   const sectors=route.sectors.map(([start,name,tip,detail],i)=>{
     const end=route.sectors[i+1]?.[0]??length,mid=(start+end)/2;
     const [x,y]=point(mid),angle=bearing(mid);
     const pin=[x-37*Math.sin(angle),y+37*Math.cos(angle)];
     const steps=Math.ceil((end-start)*count/length);
     const line=Array.from({length:steps+1},(_,j)=>point(start+(end-start)*j/steps));
     return {start,end,mid,name,tip,detail,pin,line,angle}
   });
   return {...route,point,bearing,length,pts,sectors};
 }
 return {courses:routes.map(build),ids,map,tips};
})();
if(typeof module!=='undefined')module.exports=practiceGuide;
