// Stock Car Fever • entry list. Car numbers are permanent. Engine IDs belong
// to the save format, so never assign them from a sorted display list.
globalThis.FeverRoster=(()=>{
  const makes={Riptide:'Colt',Highborn:'Sterling',Stormwing:'Talon',Hellion:'Hart'};
  const teams=[
    ['Ray Hanson Racing','Highborn',1,21,95],
    ['Blackwell International','Highborn',88,99,50],
    ['Hollis Brothers Racing','Stormwing',7,19,53],
    ['Red Rock Racing','Riptide',17,37,77],
    ['Kincaid Motorsports','Hellion',3,71],
    ['Dixon-Hayes Racing','Stormwing',44,23],
    ['Silver State Motorsports','Hellion',66,57],
    ['North Country Racing','Riptide',5,28],
    ['Peachtree Motorsports','Highborn',6,86],
    ['Foundry Racing','Stormwing',9,26],
    ['Coast to Coast Racing','Hellion',11,4],
    ['Sunbelt Autosport','Riptide',12,8],
    ['Delta Racing Company','Highborn',32,64],
    ['Ridgeline Motorsports','Stormwing',63,82],
    ['Mercer Motorsports','Riptide',41],
    ['Gentry Family Racing','Stormwing',24],
    ['Tanner Racing','Stormwing',2],
    ['Wilkes & Sons','Highborn',15],
    ['Vaughn Speed Shop','Hellion',16],
    ['Lawson Racing','Riptide',30],
    ['Motor City Racing','Hellion',49],
    ['Boone Brothers Racing','Stormwing',90]
  ].map(([name,model,...numbers])=>({name,model,make:makes[model],numbers}));

  // One story per pair. Both profiles and the head-to-head use the same matchup.
  const rivalries=[
    [41,99,'The Mercer Brothers','Troy took Blackwell’s offer the week the bank called in the garage loan. Clay sold their dad’s hauler to keep #41 on the track.'],
    [1,44,'The Feud','Dixon lost the title by one point after Callahan squeezed him into the wall. Wade says Ray was the third car into a two-car gap.'],
    [3,88,'Old School vs. New Money','Blackwell offered to buy the barn-built #3 after it beat his brand-new Highborn. Kincaid sent back a bill for driving lessons.'],
    [17,66,'The Rookie War','Chase called Quinn a dirt driver with a lucky draw. She took his pole by a hundredth and taped the time slip to his windshield.'],
    [24,23,'The long way around','Pritchard spent 36 laps behind Gentry and filed a blocking protest. The officials played the tape. Hank never left the bottom.'],
    [2,95,'Overnight delivery','Tanner towed Carver to a race on his flatbed. Three hours later Carver hung him out in the draft with the flag in sight.'],
    [4,50,'The missing lap','McAllister won a rain-shortened race on a scoring correction. Vance’s sister still has the lap chart that puts Tommy ahead.'],
    [5,82,'Four bald tires','Langford bet Whitaker a set of tires he couldn’t win on worn rubber. Scott won. The four tires Bobby delivered were bald.'],
    [6,49,'The last slice','Cole turned Pruitt on the final corner of a charity race. Eddie bought every ticket to the rematch and gave them to his regulars.'],
    [7,26,'Patent pending','A trick sway bar Jack drew on a diner napkin turned up on DeLuca’s car. Frank remembers paying for breakfast and the idea.'],
    [8,71,'A promise at the flag','Granger pushed Maddox clear of the pack on a handshake deal to split the purse. Bobby Joe sent half the trophy instead.'],
    [9,63,'Borrowed time','Keller borrowed Tillman’s spare motor and set a track record. Rusty got it back in three milk crates, a piston short.'],
    [11,19,'Dead air','Romano called Chandler predictable on live TV. Kevin passed him outside, inside and outside again in the next heat.'],
    [12,64,'Bridge closed','Beaumont shut the door on McCoy at a narrow bridge in a street race. Travis took the escape road and met him at the next light.'],
    [15,30,'Sunday dinner','The old partners split when Lawson fired their crew chief over Sunday dinner. The crew chief was Donnie’s mother.'],
    [16,37,'Pink slips','Ramsey won Vaughn’s street car in a drag race. Ricky says Cole jumped the light. Cole drives it to every race.'],
    [21,53,'House rules','Dalton waved Benton by under yellow, then protested the pass. Jimmy Dale served a penalty and lost his first win.'],
    [28,77,'Rain check','Marshall talked Nordstrom into slicks before a wet exhibition. Chris watched Cody roll out of the garage on rain tires.'],
    [32,90,'Trading paint','Boone leaned on Rios for the length of the backstretch. Danny framed the crumpled door and mailed Curtis the repair bill.'],
    [57,86,'The high score','Walker bumped Larkin off the last transfer spot. Todd put the replay on a loop in the arcade next to Johnny’s favorite machine.']
  ].map(([a,b,title,story])=>({a,b,title,story}));

  function driver(number,name,nickname,mark,hometown,age,seasons,specialty,style,bio,quote){
    const team=teams.find(t=>t.numbers.includes(number));
    const feud=rivalries.find(r=>r.a===number||r.b===number);
    return {number,name,nickname,mark,car:mark+' '+team.model,team,hometown,age,seasons,
      specialty,style,bio,quote,feud,rival:feud.a===number?feud.b:feud.a};
  }
  const drivers=[
    driver(1,'Wade Callahan','The Governor','Kings Ransom','Richmond, Virginia',36,12,'Title races','Controls the pace',
      'The defending champion learned to count points at his mother’s kitchen table. He can tell you who needs to finish where with ten laps left.',
      'They handed me the trophy. Ray can keep the argument.'),
    driver(2,'Billy Ray Tanner','Night Shift','Night Owl','Knoxville, Tennessee',42,15,'Night races','Patient draft partner',
      'Billy Ray still runs freight between races. His daughter handles the radio and knows when a long silence means he’s found a tow.',
      'I’ll pull anybody once. Ask Jeff about twice.'),
    driver(3,'Dale Kincaid','Hoss','Black Spur','Hickory, North Carolina',40,17,'Short tracks','Muscles through traffic',
      'Dale built his first chassis in a tobacco barn with a borrowed torch. The same barn turns out both Kincaid cars today.',
      'That boy’s paint job cost more than my whole front end.'),
    driver(4,'Tommy Vance','Flash','Lightning Bug','Tulsa, Oklahoma',25,3,'Restarts','Jumps on cold tires',
      'Tommy worked the gate at a quarter-mile oval until a no-show put him in a borrowed car. His sister has scored every lap since.',
      'Ask my sister. She’s never missed a car yet.'),
    driver(5,'Scott Whitaker','Iceman','Snowcap','Duluth, Minnesota',34,10,'Long runs','Saves the right front',
      'Scott grew up racing on frozen lakes. He can feel a slide through the seat before the steering wheel gives him a hint.',
      'I only need ’em round for one more lap.'),
    driver(6,'Eddie Pruitt','Hot Wings','Rooster’s','Macon, Georgia',31,8,'Bullrings','Bumps and runs',
      'Eddie fries chicken for the lunch rush at his family’s drive-in. Every dent on the wall behind the counter is a souvenir from a feature win.',
      'Jesse, you picked the wrong charity.'),
    driver(7,'Jack Hollis','The Wrench','Boltway','Akron, Ohio',39,16,'Flat ovals','Sets up the exit',
      'Jack and his twin built a three-car shop from a pair of junkyard Talons. He still crawls under all three cars on qualifying morning.',
      'Next time I’m taking the napkin home.'),
    driver(8,'Bobby Joe Maddox','Fuse','Firecracker','Mobile, Alabama',26,4,'Pack racing','Slingshots late',
      'Bobby Joe sold fireworks out of a roadside trailer to pay his entry fees. His first trophy sits in the window, neatly sawn in half.',
      'Buddy should’ve said which half he wanted.'),
    driver(9,'Rusty Tillman','Rust Bucket','Yellow Dog','Gary, Indiana',37,11,'Worn asphalt','Finds grip up high',
      'A salvage yard gave Rusty a free shell if he could get it running by Friday. He drove it home with the winner’s check in the glove box.',
      'I count eight going out. I want eight coming back.'),
    driver(11,'Vince Romano','Prime Time','Paramount','Newark, New Jersey',32,9,'Qualifying','Attacks on lap one',
      'Vince talked his way from local cable sportscaster to test driver during a live broadcast. He still brings his own microphone to victory lane.',
      'Kevin’s got three moves. Now I’ve seen all three.'),
    driver(12,'Travis McCoy','Gator','Gator Creek','Ocala, Florida',28,6,'Road courses','Dives for the apex',
      'Travis ran airboat tours before a kart track opened next door. He marks braking points with whatever stands out, even a fan in a bright shirt.',
      'Terry ought to put a tollbooth on that bridge.'),
    driver(15,'Donnie Wilkes','Biscuit','Country Bell','Mount Airy, North Carolina',43,18,'Long races','Runs a steady rhythm',
      'Three generations turn wrenches at Wilkes & Sons. His mother Ruth runs the stopwatch from a folding chair on the pit wall.',
      'Mama said pass him clean. She didn’t say when.'),
    driver(16,'Ricky Vaughn','Slick','Venom','Bakersfield, California',27,5,'Restarts','Feints before a pass',
      'Ricky tunes drag cars all week and races his own Hellion on Sundays. He still carries the spare key to a coupe he lost to Cole Ramsey.',
      'Soon as he blinks, I’m getting my keys back.'),
    driver(17,'Shelby Quinn','Dust Devil','Bubble Riot','Enid, Oklahoma',20,1,'Loose corners','Steers on the throttle',
      'A dirt-track rookie with a dozen clay features to her name, Shelby won her Red Rock seat by running the cushion after everyone else moved down.',
      'Let Austin talk. I’ve got the pole.'),
    driver(19,'Kevin Chandler','Switchboard','Bluebird','Raleigh, North Carolina',29,7,'Traffic','Changes lines mid-turn',
      'Kevin installed phone lines with his dad until Jack Hollis needed a relief driver. He drew the winning pass on a service ticket before the start.',
      'Vince gets the last word. I get the last lap.'),
    driver(21,'Jimmy Dale Benton','Deacon','Freshway','Tupelo, Mississippi',35,9,'Fuel races','Coasts into corners',
      'Jimmy Dale drove the church bus to his first race and brought the whole choir. They still sing whenever the #21 takes the lead.',
      'I read the rule book twice now. Even the little print.'),
    driver(23,'Duke Pritchard','Crowbar','Copperhead','Spartanburg, South Carolina',30,7,'Passing in traffic','Forces the inside',
      'Duke learned to weld headers at fourteen. Ray Dixon hired him after a night when the two traded the lead eleven times and left with straight fenders.',
      'Hank’s got forty acres at home. He could spare me a foot.'),
    driver(24,'Hank Gentry','Plowboy','Iron Mule','Ames, Iowa',41,13,'Short tracks','Patient defender',
      'Hank plants corn in spring and hauls his Stormwing behind the farm truck all summer. Years on a tractor taught him to hold a line for hours.',
      'Duke knows where I’ll be. He’s welcome to go around.'),
    driver(26,'Frank DeLuca','The Hammer','American Forge','Pittsburgh, Pennsylvania',38,14,'High banking','Loads the outside tires',
      'A toolmaker by trade, Frank machines his own suspension parts. He keeps a sketchbook in his fire suit and a micrometer in the glove box.',
      'Jack drew a line. I made it turn.'),
    driver(28,'Chris Nordstrom','Snowman','Glacier Peak','Bend, Oregon',24,2,'Elevation changes','Brakes in a straight line',
      'Chris learned to read a downhill corner on a logging road in a pickup full of tools. He still calls his dad for a weather report before every start.',
      'I trust the clouds a lot more than I trust Cody.'),
    driver(30,'Earl Lawson','Big Earl','Smokehouse','Memphis, Tennessee',46,21,'Endurance races','Leans on slower cars',
      'Earl’s barbecue trailer paid for his first season. These days his crew feeds half the garage, though the Wilkes boys bring their own lunch.',
      'Ruth still sends a Christmas card. Donnie ought to try it.'),
    driver(32,'Danny Rios','Skipper','Gulf Coast','Corpus Christi, Texas',27,4,'Fast sweepers','Holds a wide arc',
      'Danny raced offshore boats with his uncle before a bad swell broke their hull. He treats the air behind a stock car like a wake.',
      'That door cost me two weeks on the docks.'),
    driver(37,'Cole Ramsey','Holeshot','Wildcat','Flagstaff, Arizona',23,3,'Short sprints','Launches off the corner',
      'Cole grew up flagging races at a desert drag strip. Red Rock gave him a shot on ovals after he won a heat with only third gear.',
      'I’d give Ricky a ride home, but he hates the upholstery.'),
    driver(41,'Clay Mercer','The Kid','Red Jack','Kannapolis, North Carolina',26,4,'Late charges','Cuts back on exit',
      'The younger Mercer kept the family garage and his dad’s #41. Every Friday the neighbors roll the car into the street to load it onto an open trailer.',
      'Troy took the paycheck. I got the keys.'),
    driver(44,'Ray Dixon','Razor','Outlaw','Bristol, Tennessee',38,14,'Short tracks','Aggressive',
      'Ray won his first night race with a bent steering arm. Fourteen seasons in, he keeps last year’s points sheet taped to the dash of his hauler.',
      'If there’s daylight between your car and the wall, that’s a passing lane.'),
    driver(49,'Jesse Cole','Deep Dish','Hot Rod','Detroit, Michigan',24,2,'Tight hairpins','Rotates under braking',
      'Jesse delivered pizzas in a retired police cruiser. He earned his first ride by fixing the team owner’s carburetor while the cheese was still hot.',
      'Eddie ordered a rematch. I deliver.'),
    driver(50,'Steve McAllister','The Banker','Clearwave','Hartford, Connecticut',33,8,'Changing weather','Plays the percentages',
      'Steve traded a seat at a brokerage for Blackwell’s third car. His crew carries a briefcase full of handwritten lap charts for every possible finish.',
      'The only lap chart that pays is the official one.'),
    driver(53,'Mark Dalton','The Professor','Powerhouse','Dayton, Ohio',36,10,'Strategy races','Baits a mistake',
      'Mark taught shop class until a student entered his old hobby stock in a county fair race. He still sends the school a motor to tear down every fall.',
      'A wave can mean a lot of things, Jimmy.'),
    driver(57,'Todd Larkin','High Score','Starcade','Reno, Nevada',21,2,'Technical sections','Repeats exact lines',
      'Todd fixed arcade cabinets on the night shift. He memorizes a new course by drawing every corner from memory on the back of a roll of tickets.',
      'Johnny’s got plenty of quarters. I’ve got the tape.'),
    driver(63,'Mitch Keller','Spare Parts','Blue Ridge','Asheville, North Carolina',32,6,'Bumpy corners','Clips the apron',
      'Mitch kept his first car alive for three seasons with parts from his hardware store. His crew can rebuild a front end before the tow truck gets back.',
      'I sent Rusty everything I found.'),
    driver(64,'Terry Beaumont','Bayou Bandit','Bayou','Lafayette, Louisiana',34,11,'Street circuits','Guards the racing line',
      'Terry learned car control on the mud roads between crawfish ponds. He carries a map of every place he’s ever won, folded to the narrowest corner.',
      'There was room on that bridge for exactly one winner.'),
    driver(66,'Austin Chase','Midnight Rider','Midnight Video','Las Vegas, Nevada',21,1,'Sliding exits','Drifts through the turn',
      'Silver State found its rookie sliding a stunt car under the neon lights of a casino show. Austin signs autographs with a silver paint pen, even on tires.',
      'Shelby can keep the time slip. I want the rookie trophy.'),
    driver(71,'Buddy Granger','Old Timer','Old Mill','Bowling Green, Kentucky',48,24,'Superspeedways','Hunts for a draft',
      'Buddy taught half the field how to run nose to tail. The oldest driver on the tour still takes rookies to breakfast before their first big oval.',
      'I taught that kid the slingshot. His manners came from home.'),
    driver(77,'Cody Marshall','Hang Ten','High Tide','Oceanside, California',25,3,'Wet pavement','Rides the high groove',
      'Cody shaped surfboards before he shaped fenders. His first crew was a van full of lifeguards who could change four tires in bare feet.',
      'Chris asked what I’d run. He never asked when.'),
    driver(82,'Bobby Langford','Rubber Man','Summit Ridge','Roanoke, Virginia',36,12,'Off-camber turns','Trail brakes deep',
      'Bobby cut his teeth testing tires on a closed mountain road. He can read a used tread like a newspaper and loves a friendly wager.',
      'Scott never said they had to be new.'),
    driver(86,'Johnny Walker','Jet','Rocket Burger','Daytona Beach, Florida',22,2,'Qualifying heats','Takes the first gap',
      'Johnny ran a beach burger stand with a drive-through window facing the speedway. He spent a summer’s tips on one set of qualifying tires.',
      'They were taking six cars. Todd was seventh.'),
    driver(88,'Darren Blackwell','Silver Spoon','Purple Thunder','Greenwich, Connecticut',28,5,'Fast ovals','Uses clean air',
      'The heir to Blackwell International spent two winters on a test track to earn his seat. He keeps a lap chart of the #3 in his desk drawer.',
      'I wanted to see what Hoss hid under that hood.'),
    driver(90,'Curtis Boone','Big Timber','Buckshot','Boone, North Carolina',39,15,'Close quarters','Leans on the door',
      'Curtis and his brothers hauled lumber to buy their first late model. The youngest Boone paints the car on Mondays and bills Curtis by the dent.',
      'Danny’s door looks fine from where I sit.'),
    driver(95,'Jeff Carver','Express','Interstate','Louisville, Kentucky',29,6,'Last laps','Breaks the draft',
      'Jeff sorted overnight parcels at the airport and raced on two hours of sleep. Ray Hanson hired him for a knack for arriving just in time.',
      'Billy got me to the track. I had to get myself to the line.'),
    driver(99,'Troy Mercer','The Prodigal','WaveRush','Mooresville, North Carolina',31,9,'Championship runs','Measures each pass',
      'The older Mercer left home for a factory seat and a steady check. He still calls the family shop after every race, hoping Clay will pick up.',
      'He never opened the envelope. It would’ve paid the loan.')
  ];

  const byNumber=new Map(drivers.map(d=>[d.number,d]));
  function field(cars){
    return cars.map((car,id)=>{
      const driver=byNumber.get(Number(car.number));
      const surname=driver.name.split(' ').at(-1);
      // The two Mercers need initials on their windshields.
      car.windowName=((surname==='Mercer'?driver.name[0]+'. ':'')+surname).toUpperCase();
      car.mark=driver.mark.toUpperCase();
      car.teamLead=driver.team.numbers[0];
      car.model=driver.team.model;
      car.make=driver.team.make;
      return {...driver,id,primary:car.primary,secondary:car.secondary};
    });
  }
  return {drivers,teams,rivalries,field};
})();
if(typeof module!=='undefined')module.exports=globalThis.FeverRoster;
