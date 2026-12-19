const D4=[[1,0],[-1,0],[0,1],[0,-1]],D8=[...D4,[1,1],[1,-1],[-1,1],[-1,-1]];
const $=id=>document.getElementById(id);
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
const cv=$('cv'),cx=cv.getContext('2d');
let S,TS=44,fx=[],shake=0,hover=null,sound=true,actx=null;

function mk(d,side,i){const u={...d,side,id:side+i,max:d.hp,ap:0,ammo:clipOf(d),streak:0,ow:0,hunk:0,down:0,dead:0,bleed:0,stab:0,carry:0,supBy:null,face:d.face||[0,-1],ri:1};return u}
function newGame(o={}){
 const pk=o.mission||(M&&M.pick)||'depot';M=buildMission(pk==='rand'?pick(RAND_IDS):pk,o.seed,o.place);M.pick=pk;LAMPS=M.lamps;TOWER=M.tower;BEAM=M.beam?M.beam.map(a=>a*Math.PI/180):[0];lmMemo.clear();
 S={opt:o,saved:0,map:M.map.map(r=>r.split('')),units:[...(o.squad||(skirm=freshSquad(skirm||[]))).map((op,i)=>{const d=opUnit(op,i);[d.x,d.y]=M.start[i];return mk(d,'us',i)}),...M.foes.map((d,i)=>mk(d,'gb',i)),...M.civs.map(([x,y],i)=>{const f=!(i%3),lk=(M.civLook||{})[f?'f':'m']||[];return mk({name:pick(f?FN_F:FN_M),f,sprite:lk.length?pick(lk):null,weap:'none',aim:0,hp:4,mob:4,x,y,face:[-1,0],contact:M.contact},'civ',i)})],
  turn:0,phase:'player',concealed:1,alarm:0,alarmTurn:0,relief:0,cache:M.cache?{...M.cache}:null,targets:M.targets.map(t=>({...t})),sel:null,mode:'move',target:null,busy:0,log:[],
  L:{shots:0,hits:0,grazes:0,crits:0,misses:0,exp:0,kills:0,sat:0,fru:0,heart:0,clutch:0,foeShots:0,foeHits:0,lowFoe:0}};
 if(TOWER)S.map[TOWER.y][TOWER.x]='#';S.beamI=0;S.beamR=null;
 if(o.aim)for(const u of S.units)if(u.side==='us')u.aim+=o.aim;
 if(o.extra&&M.extra)S.units.push(mk(M.extra,'gb','x'));$('raidIntro').textContent=missionIntro();$('msel').value=pk;$('msel').closest('p').hidden=!!o.campaign;$('vRaid').textContent='Mission: '+M.name.replace(/^The /,'the ');
 $('again').textContent=o.campaign?'Return to command':'Play again';
 $('over').classList.remove('on');$('fb').hidden=true;log('Squad concealed. The sentries have not seen you.');startPlayerTurn();musScene();
}
const terr=(x,y)=>x<0||y<0||x>=W||y>=H?'#':S.map[y][x];
const isEvac=(x,y)=>M.evac(x,y);
const civs=()=>S.units.filter(u=>u.side==='civ'&&!u.dead);
const alive=u=>!u.dead&&!u.down;
const us=()=>S.units.filter(u=>u.side==='us');
const foes=()=>S.units.filter(u=>u.side==='gb'&&!u.dead);
const unitAt=(x,y)=>S.units.find(u=>!u.dead&&u.x===x&&u.y===y);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const missionIntro=()=>`${M.place[0].toUpperCase()+M.place.slice(1)}, night. ${M.intro} Map ${M.seed}.`;
const free=(x,y)=>!'#cswfgbt'.includes(terr(x,y))&&!unitAt(x,y);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function log(t){S.log.push(t);if(S.log.length>40)S.log.shift()}
