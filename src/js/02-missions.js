

const P=(name,x,y,face,route,weap='rifle',aim=55,hp=5)=>({name,weap,aim,hp,x,y,face,route});
const MISSIONS={
 depot:{id:'depot',name:'The depot raid',intro:'Haifa outskirts, night. Get into the British depot, take the arms cache, and carry it out to the lorry before dawn.',
  map:MAP0,kind:'cache',cache:{x:14,y:3},dawn:15,evac:(x,y)=>x<=1&&y>=11,lorry:[0,11.5],
  start:[[2,11],[3,11],[2,12],[3,12]],
  foes:[P('Private',5,2,[0,1],[[5,2],[5,4],[2,4],[2,2]]),P('Private',16,10,[-1,0],[[16,10],[10,11],[16,8]]),P('Private',11,4,[-1,0]),P('Sergeant',15,5,[0,1],null,'tommy',60,7)],
  relief:[P('Private',19,8,[-1,0]),P('Private',19,10,[-1,0])],reliefTxt:'Two more soldiers come in from the east road.',extra:P('Private',7,9,[0,-1],[[7,9],[7,5]]),
  lamps:[{x:7,y:6,r:3.2},{x:12,y:8,r:3.4},{x:13,y:4,r:3.4},{x:16,y:9,r:3}],tower:{x:19,y:0},beam:[100,116,132,148,164,148,132,116],
  floor:(x,y)=>(x>8&&x<17&&y>1&&y<7||x>=12&&x<=13&&y===7)?((x+y)%2?'#6d6152':'#74685a'):((x*7+y*3)%5?'#5a5144':'#61574a'),winT:'Cache secured'},
 landing:{id:'landing',name:'The refugee ship landing',intro:'A beach north of Caesarea, night. An immigrant ship has run the blockade. Get its passengers off the sand and onto the lorries, bottom left, before the coast patrol finds them.',
  map:[".....#............ww","..................ww","..........s..c...www","...##.........s..www","...##...ss.......www","............c....bbw","......s...c......bbw",".................bbw","...s.c.....ss....www",".......s.......c.www","....c........s...www",".........c.......www",".................www"],kind:'escort',need:4,dawn:14,evac:(x,y)=>x<=1&&y>=10,lorry:[0,10.5],
  start:[[14,5],[14,6],[14,7],[13,6]],civs:[[16,5],[16,6],[16,7],[15,5],[15,7],[16,8]],contact:1,civWord:'passenger',
  foes:[P('Private',8,1,[1,0],[[2,1],[15,1]]),P('Private',6,12,[1,0],[[2,12],[14,12]]),P('Private',5,4,[1,0]),P('Sergeant',2,6,[1,0],null,'tommy',60,7)],
  relief:[P('Private',0,1,[1,0]),P('Private',0,2,[1,0])],reliefTxt:'A police lorry brings two more men down the coast road.',extra:P('Private',9,7,[1,0],[[9,7],[9,10]]),
  lamps:[{x:5,y:3,r:3},{x:2,y:1,r:2.5}],tower:{x:5,y:0},beam:[25,40,55,70,85,70,55,40],
  floor:(x,y)=>y<=1?'#55504a':((x*5+y*7)%6?'#86775a':'#8d7e60'),skin:'beach',winT:'Passengers ashore'},
 atlit:{id:'atlit',name:'The Atlit breakout',intro:'The Atlit detention camp, south of Haifa, night. Cut the wire or open the gate, reach the detainees in the yard, and walk them out to the lorries, bottom left.',
  map:["...................#",".....##..ffffffffff.","..c..##..f......c.f.",".........f.##..##.f.",".........f.##..##.f.","...c...s.f........f.",".........g........f.",".......s.f........f.","....c....f.##..##.f.",".......c.f.##..##.f.","......c..f...s....f.",".........ffffffffff.","...................."],kind:'escort',need:4,dawn:15,evac:(x,y)=>x<=1&&y>=11,lorry:[0,11.5],
  start:[[2,11],[3,11],[2,12],[3,12]],civs:[[13,5],[14,5],[13,6],[14,6],[13,7],[14,7]],contact:0,civWord:'detainee',
  foes:[P('Private',8,5,[-1,0]),P('Private',8,7,[-1,0]),P('Private',10,2,[1,0],[[10,2],[17,2],[17,10],[10,10]]),P('Sergeant',7,2,[0,1],null,'tommy',60,7)],
  relief:[P('Private',19,12,[-1,0]),P('Private',18,12,[-1,0])],reliefTxt:'Two more guards run in from the barracks road.',extra:P('Private',4,6,[1,0],[[4,6],[4,9]]),
  lamps:[{x:8,y:6,r:3.4},{x:13,y:2,r:3},{x:16,y:6,r:3},{x:4,y:3,r:2.5}],tower:{x:19,y:0},beam:[100,115,130,145,160,145,130,115],
  floor:(x,y)=>(x>9&&x<18&&y>1&&y<11)?((x+y)%2?'#6a604f':'#706653'):((x*7+y*3)%5?'#5a5144':'#61574a'),winT:'Detainees free'},
};
let M=MISSIONS.depot;
