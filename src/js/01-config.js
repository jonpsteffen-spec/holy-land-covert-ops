const W=20,H=13;
const DEF={low:20,high:40,hunker:20,graze:10,streak:10,flankCrit:25,ambush:15,ow:15,min:5,max:95,shaken:10,foeAim:0,vision:6,shred:30,streakFoes:0};
const TUNE=[
['low','Low cover defense',0,50,'Crates and sandbags.'],
['high','High cover defense',0,70,'Stone walls.'],
['hunker','Hunker bonus',0,40,'Extra defense when hunkered in cover.'],
['graze','Graze band',0,25,'A roll this far past the hit chance still grazes for half damage. Softens misses.'],
['streak','Settling in, per miss',0,25,'Aim added to the next shot after each straight miss. A visible bad-luck breaker.'],
['streakFoes','Settling in for the enemy too',0,1,'0 is off, 1 is on.'],
['flankCrit','Flank crit bonus',0,60,'Crit chance added when the target has no cover from you.'],
['ambush','Ambush aim bonus',0,40,'First shot from concealment.'],
['ow','Overwatch penalty',0,40,'Aim lost on reaction shots.'],
['shaken','Wounded aim penalty',0,30,'Aim lost when at half health or less.'],
['shred','Cover shred chance',0,100,'Chance a miss destroys the crate or sandbag the target hides behind.'],
['min','Lowest hit chance',0,30,''],['max','Highest hit chance',60,100,'Below 100 means no shot is ever certain.'],
['foeAim','Enemy aim adjustment',-30,30,'Difficulty knob.'],
['vision','Sentry sight range',3,10,'Tiles. Sentries see in a cone ahead, and anything within 2 tiles.'],
];
let T={...DEF};try{Object.assign(T,JSON.parse(localStorage.getItem('hlco-tune')||'{}'))}catch(e){}
const WEAP={
 none:{name:'unarmed',dmg:[0,0],clip:0,crit:0,rng:()=>0},
 rifle:{name:'Lee-Enfield rifle',dmg:[3,5],clip:5,crit:10,rng:d=>d<=2?-10:d<=5?0:d<=12?10:10-5*(d-12)},
 smg:{name:'Sten gun',dmg:[2,4],clip:3,crit:15,rng:d=>d<=2?25:d<=4?15:d<=6?0:d<=9?-15:-30},
 lmg:{name:'Bren gun',dmg:[3,5],clip:4,crit:5,rng:d=>d<=3?-5:d<=10?5:-10},
 tommy:{name:'Thompson',dmg:[3,4],clip:3,crit:10,rng:d=>d<=2?20:d<=4?10:d<=7?0:-20},
 pistol:{name:'Webley revolver',dmg:[2,4],clip:6,crit:10,rng:d=>d<=2?15:d<=4?5:d<=7?-10:-30},
};
// look: which character sprite the class wears (see SPRITE_META). kits and heal: the Medic's first aid.
const CLASSES={Marksman:{weap:'rifle',aim:75,hp:6,mob:6,nades:0,look:'rifleman'},Raider:{weap:'smg',aim:65,hp:7,mob:7,nades:1,look:'raider'},Gunner:{weap:'lmg',aim:62,hp:7,mob:5,nades:0,sup:1,look:'gunner'},
 Medic:{weap:'pistol',aim:66,hp:6,mob:6,nades:1,kits:2,heal:3,look:'medic'},Sapper:{weap:'rifle',aim:68,hp:6,mob:6,nades:2,look:'rifleman'}};
const PERK={Marksman:['+10 crit chance',{critB:10}],Raider:['+1 move',{mob:1}],Gunner:['+1 ammo',{clipB:1}],Medic:['+1 field dressing',{kits:1}],Sapper:['+1 Mills bomb',{nades:1}]};
const SKIRMISH=['Marksman','Raider','Gunner','Medic'];    // the four classes a quick-play squad brings
const STAGE=r=>r>=3?'leader':r>=1?'veteran':'recruit';    // game rank to the art's three uniforms
const RANKS=[['Recruit',0],['Fighter',3],['Squad leader',7],['Section commander',12],['Veteran commander',18]];
const FN_M=['Uri','Amos','Yigal','Dan','Avraham','Shlomo','Yosef','Rafi','Nahum','Zvi','Ehud','Yehuda','Gideon','Eliezer','Meir','Aharon','Yitzhak','Shmuel','Benny','Oded','Yaakov','Hillel','Chaim','Ezra','Dov','Moshe','Yoel','Nissim'];
const FN_F=['Rivka','Miriam','Shoshana','Bracha','Tova','Hannah','Esther','Ruth','Leah','Zipora','Dvora','Naomi','Yehudit','Aviva','Yael','Miri','Tamar','Rachel','Sarah','Malka','Netiva','Zohara'];
const LN=['Ben-Ami','Cohen','Levi','Katz','Shapira','Friedman','Rosen','Mizrahi','Sasson','Peretz','Avidan','Gefen','Tamir','Hadad','Goldberg','Weiss','Halevi','Abramov','Baruch','Galili','Shaked','Ornstein','Nachmani','Elbaz','Kaplan','Amitai','Yaari','Dahan','Rubin','Segal'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rankOf=xp=>RANKS.reduce((r,[_,t],i)=>xp>=t?i:r,0);
// taken: the operatives already in the roster, so names and faces don't repeat
function newOp(cls,taken=[]){let n,f;do{f=Math.random()<.3;n=pick(f?FN_F:FN_M)}while(taken.some(o=>o.name===n));return{id:Math.random().toString(36).slice(2,9),name:n,last:pick(LN),f,por:pickPor(f,taken),cls,xp:0,kills:0,missions:0,wounded:0,dead:0}}
function freshSquad(old=[]){const out=[];for(const c of SKIRMISH){const o=old.find(x=>x.cls===c&&!x.dead);out.push(o||newOp(c,out))}return out}
function opUnit(op,i){const r=rankOf(op.xp),d={...CLASSES[op.cls],name:op.name,full:op.name+' '+op.last,role:op.cls,op,rank:r,sprite:`char_haganah_${CLASSES[op.cls].look}_${STAGE(r)}`,x:[2,3,2,3][i],y:[11,11,12,12][i]};
 d.aim+=4*r;d.hp+=(r>=2)+(r>=4);const[,pk]=PERK[op.cls];for(const lvl of[1,3])if(r>=lvl)for(const k in pk)d[k]=(d[k]||0)+pk[k];return d}
const clipOf=u=>WEAP[u.weap].clip+(u.clipB||0);
let skirm=null;
