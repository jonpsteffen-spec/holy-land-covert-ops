/* Missions are templates. mapgen.js turns a template plus a seed into a playable map.
 * The map is a 4 by 3 grid of 5x4 blocks (x 0..19, y 0..11) plus a road along y=12.
 * A template names its centrepiece blocks (SETS), the block pool for the rest (POOLS),
 * and the numbers: sentries, dawn, where the squad starts, where the lorries wait.
 *
 * Block characters. Terrain: . ground   , floor indoors   # wall   c crate or rock
 *   s sandbags or dune   w water   b ship   f wire fence   g gate or locked door
 *   X sabotage target (becomes t)
 * Markers, all ground once read: G sentry post   S sergeant   L lamp   A arms cache
 *   v civilian (passenger, detainee, prisoner)
 */

// Blocks for the rest of the map, by setting. Each is 5 wide and 4 tall, and may be mirrored.
const POOLS={
 town:[
  ["..c..",".G...","...L.","c...."],
  ["###..","#,,.G","#,#..","....c"],
  ["s...s","..G..","s.L.s","....."],
  [".....",".sss.",".sGs.","....."],
  [".....","..L..",".....","c...."],
  ["#.#..","....G","..##.","....."],
  [".##.c",".#,..","...L.","G...."],
  ["cc...","c..G.","...cc","....."],
 ],
 coast:[
  ["..s..","....G","s...s",".c..."],
  ["sss..",".....","..G..","...ss"],
  ["##...","##.L.","....G",".c..."],
  ["c...c","..G..",".....","c.s.."],
  [".....","..s..",".L...","....."],
  ["...cc","G....","..s..","....."],
 ],
 camp:[
  ["####.","#,,#.","....G","..L.."],
  ["cc.cc",".....","G.L..","cc..."],
  [".....",".sss.",".sGs.","....."],
  ["..#..","..#.G","..#..","....."],
  [".....","..G..",".....","..L.."],
  ["c....","..##G","..##.","L...c"],
 ],
 // the block the squad starts in: kept clear
 start:[[".....","..c..",".....","....."],["c....","....s",".....","....."],[".....","...s.",".....","....."]],
};

// Centrepieces, several variants each.
const SETS={
 depot:[
  [".G.......L",".########.",".#,,,,c,#.",".#,A,,,,#.",".#,c,,S,,.",".#,,,,,,#.",".###,,###G","..L......."],
  ["....G.....","..######..","..#,,,,#..","L.#,A,c#.c","..#,,S,,..","..#,,,,#..","..##,,##.G","....L....."],
 ],
 shore:[
  ["...ww","....w","...ww","...ww",".v.ww","v.bbw","vvbbw","v.bbw",".v.ww","...ww","..www","...ww"],
 ],
 beach:[
  ["...ww","..c.w","...ww","....w","c..ww","...ww","....w","..cww","...ww","....w","..www","...ww"],
 ],
 camp:[
  ["...L....G.",".ffffffff.",".f,,,,,,f.",".f##,,##f.",".f##,,##f.",".f,,vv,,f.","Gg,,vv,Sf.","Lf,,vv,,f.",".f##,,##f.",".f##,,##f.",".f,,,,,,fL",".ffffffff."],
 ],
 lockup:[
  ["G.........",".#######..",".#,,,,,#.L",".#,vvv,#..",".#,vvv,#..",".#,,S,,#..",".###g###.G","..L......."],
 ],
 workshop:[
  ["...L......","#####.####","#,,,,,,,X#","#,X,,,,,,#",",,,,S,,,,#","#,,,,,,,,#","####,,####","G........G"],
 ],
 station:[
  ["..L..","####.","#,X,.","#,,,G","#,S,.","#,X,#","##,##","..G.."],
 ],
 // two houses on the Jaffa edge, a charge to set in each
 snipers:[
  ["..L.......",".####.###.",".#,X#.#X,.",".#,,,.#,,#",".##,#.##,#","....G.....","S.......L.","..c....c.G"],
  [".......L..","..####.##.","..#X,#.#X.","G.#,,,.,,#","..##,#.#,#",".........S","L.c.....c.","....G....."],
 ],
 motorpool:[
  ["....G.....",".ss....ss.",".s..c...s.","..cX..Xc.L","....S.....","...Xc..c..",".s.c..c.s.",".ss..G.ss."],
 ],
};

// Who the squad fights. A template names its side (default british) and lists unit kinds from it.
// base: the kind used for the extra sentry and the relief; lead: the kind placed on an S marker.
// look: sprite sheets, one picked per unit.
const SIDES={
 british:{word:'British',tag:'British',one:'British soldier',many:'British soldiers',base:'Private',lead:'Sergeant',relief:'British relief column arrives',soon:'Relief column from the barracks in',kinds:{
  Private:{weap:'rifle',aim:55,hp:5,look:['char_british_rifleman_recruit','char_british_rifleman_veteran']},
  Sergeant:{weap:'tommy',aim:60,hp:7,look:['char_british_raider_leader']}}},
 jaffa:{word:'Jaffa Volunteers',tag:'Jaffa',one:'Volunteer',many:'Volunteers',base:'Volunteer',lead:'Section leader',relief:'Volunteer reinforcements arrive',soon:'More Volunteers will come from Jaffa in',kinds:{
  Volunteer:{weap:'rifle',aim:50,hp:5,look:['char_jaffa_rifleman_recruit','char_jaffa_rifleman_veteran']},
  'Machine gunner':{weap:'lmg',aim:50,hp:6,look:['char_jaffa_gunner_veteran']},
  'Section leader':{weap:'smg',aim:58,hp:6,look:['char_jaffa_raider_leader']}}},
};
const sideOf=m=>SIDES[(m&&m.side)||'british'];
const FLOORS={
 town:(x,y,inn)=>inn?((x+y)%2?'#6d6152':'#74685a'):((x*7+y*3)%5?'#5a5144':'#61574a'),
 coast:(x,y,inn)=>inn?((x+y)%2?'#6d6152':'#74685a'):y===12?'#55504a':((x*5+y*7)%6?'#86775a':'#8d7e60'),
 camp:(x,y,inn)=>inn?((x+y)%2?'#6a604f':'#706653'):((x*7+y*3)%5?'#5a5144':'#61574a'),
};
const PLACES={
 town:['Haifa outskirts','the Petah Tikva road','Lydda junction','Hadera','the Jaffa border'],
 coast:['Givat Olga','Sidna Ali','Caesarea','Nahariya','Tantura'],
 camp:['Sarafand','Beit Lid','Tel Litvinsky','Rehovot','Rosh Pinna'],
 jaffa:['the Manshiyya quarter','Abu Kabir','the Jaffa–Tel Aviv border'],
};
const KINDS={cache:{word:'Raid',win:{arm:20,sup:2},lose:{sup:-3},pre:6,hard:1},escort:{word:'Rescue',win:{sup:6,fig:1},lose:{sup:-3},pre:4,hard:0},sabotage:{word:'Sabotage',win:{sup:5,opi:-2},lose:{sup:-2},pre:10,hard:1}};

const BL=(x,y)=>x<=1&&y>=11,BL10=(x,y)=>x<=1&&y>=10;
// civLook: the sprite sheets civilians wear, men (m) and women (f)
const CIV_REFUGEES={m:['char_civ_refugee_man','char_civ_refugee_elder','char_civ_villager'],f:['char_civ_refugee_woman']},CIV_DETAINEES={m:['char_civ_detainee_man'],f:['char_civ_detainee_woman']};
const BASE={civLook:CIV_REFUGEES,dawn:15,evac:BL,lorry:[0,11.5],start:[[2,11],[3,11],[2,12],[3,12]],foes:['Private','Private','Private','Sergeant'],
 relief:[[19,12],[18,12]],reliefFace:[-1,0],tower:{x:19,y:0},beam:[100,116,132,148,164,148,132,116],road:()=>'.',contact:1};
const MISSIONS={
 depot:{...BASE,id:'depot',name:'The depot raid',setting:'town',kind:'cache',place:'Haifa outskirts',
  intro:'Get into the British depot, take the arms cache, and carry it out to the lorry before dawn.',
  sets:[{set:'depot',at:[[10,0],[5,0]],flip:1}],reliefTxt:'Two more soldiers come in from the east road.',winT:'Cache secured'},
 landing:{...BASE,id:'landing',name:'The refugee ship landing',setting:'coast',kind:'escort',need:4,dawn:14,civWord:'passenger',place:'a beach north of Caesarea',
  intro:'An immigrant ship has run the blockade. Get its passengers off the sand and onto the lorries, bottom left, before the coast patrol finds them.',
  sets:[{set:'shore',at:[[15,0]]}],postGap:7,evac:BL10,lorry:[0,10.5],start:[[14,5],[14,6],[14,7],[13,6]],relief:[[0,1],[0,2]],reliefFace:[1,0],
  tower:{x:5,y:0},beam:[25,40,55,70,85,70,55,40],road:x=>x>=17?'w':'.',skin:'beach',reliefTxt:'A police lorry brings two more men down the coast road.',winT:'Passengers ashore'},
 atlit:{...BASE,id:'atlit',name:'The Atlit breakout',setting:'camp',kind:'escort',need:4,civWord:'detainee',civLook:CIV_DETAINEES,contact:0,place:'the Atlit detention camp, south of Haifa',
  intro:'Cut the wire or open the gate, reach the detainees in the yard, and walk them out to the lorries, bottom left.',
  sets:[{set:'camp',at:[[10,0]]}],beam:[100,115,130,145,160,145,130,115],reliefTxt:'Two more guards run in from the barracks road.',winT:'Detainees free'},
 // Generic templates: random missions pick one of these, a place and a seed.
 lockup:{...BASE,id:'lockup',name:'Break out the prisoners',setting:'town',kind:'escort',need:3,civWord:'prisoner',civLook:{m:['char_civ_detainee_man','char_civ_villager'],f:['char_civ_detainee_woman']},contact:0,rand:1,
  // a police lock-up: lighter guard than a barracks; the prisoners file out of one door, so a longer night and 3 of 6 to win
  dawn:17,foes:['Private','Private','Sergeant'],
  intro:'Six of ours are held in a police lock-up. Force the door, reach them, and walk them to the lorries, bottom left.',
  sets:[{set:'lockup',at:[[10,0],[10,4],[5,0]],flip:1}],reliefTxt:'A police tender arrives from the east.',winT:'Prisoners free'},
 workshop:{...BASE,id:'workshop',name:'Wreck the railway workshop',setting:'town',kind:'sabotage',rand:1,
  intro:'Set charges on the two locomotives in the railway workshop, then get every fighter you can back to the lorry.',
  sets:[{set:'workshop',at:[[10,0],[10,4],[5,0]],flip:1}],reliefTxt:'Railway police come up the line.',winT:'Workshop wrecked'},
 coastguard:{...BASE,id:'coastguard',name:'Blind the coastguard station',setting:'coast',kind:'sabotage',rand:1,skin:'beach',
  intro:'This station spots our immigrant ships. Set charges on its radio and generator, then get out to the lorry.',
  sets:[{set:'station',at:[[10,0],[10,4]]},{set:'beach',at:[[15,0]]}],tower:{x:5,y:0},beam:[25,40,55,70,85,70,55,40],road:x=>x>=17?'w':'.',relief:[[0,1],[0,2]],reliefFace:[1,0],
  reliefTxt:'A coast patrol lorry comes down the road.',winT:'Station blinded'},
 armoury:{...BASE,id:'armoury',name:'Raid the camp armoury',setting:'camp',kind:'cache',rand:1,
  intro:'An army camp keeps rifles in a stores hut. Take the crate and carry it to the lorry before dawn.',
  sets:[{set:'depot',at:[[10,0],[5,0],[10,4]],flip:1}],reliefTxt:'A section doubles over from the guardroom.',winT:'Arms taken'},
 // Jaffa Volunteers: from the fighting after the partition vote (campaign quarter 9, Jan to Mar 1948). No searchlight.
 snipers:{...BASE,id:'snipers',name:'Silence the sniper posts',setting:'town',places:'jaffa',side:'jaffa',kind:'sabotage',rand:1,from:9,
  intro:'Since the partition vote, riflemen in the houses on the Jaffa edge have fired into the streets of Tel Aviv. Set charges in the two houses they shoot from, then get back to the lorry.',
  sets:[{set:'snipers',at:[[10,0],[10,4],[5,0]],flip:1}],foes:['Volunteer','Volunteer','Machine gunner','Section leader'],tower:null,beam:null,
  reliefTxt:'More Volunteers run up from the Jaffa side.',winT:'Sniper posts silenced'},
 jaffaArms:{...BASE,id:'jaffaArms',name:'Take the Volunteers\u2019 arms store',setting:'town',places:'jaffa',side:'jaffa',kind:'cache',rand:1,from:9,
  intro:'The Volunteers keep rifles and ammunition in a walled yard on the Jaffa edge. Take the crate and carry it to the lorry before dawn.',
  sets:[{set:'depot',at:[[10,0],[5,0],[10,4]],flip:1}],foes:['Volunteer','Volunteer','Machine gunner','Section leader'],tower:null,beam:null,
  reliefTxt:'More Volunteers run up from the Jaffa side.',winT:'Arms taken'},
 motorpool:{...BASE,id:'motorpool',name:'Burn the motor pool',setting:'camp',kind:'sabotage',rand:1,
  // an open yard: drums and crates by the vehicles give the squad cover, and one lamp, not two
  intro:'Armoured cars from this camp hunt our people. Set charges on three of them, then get back to the lorry.',
  sets:[{set:'motorpool',at:[[10,0],[10,4],[5,0]],flip:1}],reliefTxt:'A section doubles over from the guardroom.',winT:'Motor pool burning'},
};
const RAND_IDS=Object.keys(MISSIONS).filter(k=>MISSIONS[k].rand);
let M=null;
