async function raise(msg){if(S.alarm)return;S.alarm=1;musSting('alarm');setTimeout(musScene,0);S.concealed=0;S.alarmTurn=S.turn;banner('ALARM. Sentries scramble for cover.','#e0502f');if(msg)log(msg);
 for(const e of foes()){e.ow=0;const m=bestTile(e,true);if(m&&m.path){for(const[x,y]of m.path){e.face=[x-e.x,y-e.y];e.x=x;e.y=y;follow(e);await sleep(90)}}}
 log(`${sideOf(M).soon} ${S.opt.relief||3} turns.`)}

function banner(t,col){const b=$('banner');b.textContent=t;b.style.color=col||'var(--ink)';b.style.opacity=1;clearTimeout(banner.h);banner.h=setTimeout(()=>b.style.opacity=0,2200)}

async function stepMove(u,path){
 for(const[x,y]of path){u.face=[x-u.x,y-u.y];u.x=x;u.y=y;follow(u);await sleep(110);
  if(u.side!=='gb'){
   if(u.carry&&isEvac(x,y)){return win()}
   if(u.side==='us'&&M.kind==='sabotage'&&S.targets.every(t=>t.done)&&isEvac(x,y)){return win()}
   if(u.side==='civ'&&isEvac(x,y)){rescue(u);return}
   if(S.alarm)for(const e of foes())if(!e.down&&e.ow&&e.ammo>0&&los(e,u)&&dist(e,u)<=14){e.ow=0;banner(`${e.name} on overwatch fires`,'#e0502f');await shoot(e,u,{react:1});if(!alive(u)||S.phase==='over')return}
   if(!S.alarm&&inBeam(u)){log(`The searchlight catches ${u.name}.`);await raise('');return}
   if(!S.alarm)for(const e of foes())if(sees(e,u)){log(`${e.name} spotted ${u.name}.`);await raise('');return}
  }else{
   for(const p of us())if(alive(p)&&p.ow&&p.ammo>0&&los(p,u)&&dist(p,u)<=14){p.ow=0;banner(`${p.name} overwatch shot`,'#7cc6b8');await shoot(p,u,{react:1});if(u.dead)return}
   if(u.supBy&&alive(u.supBy)&&u.supBy.ammo>0&&!u.supFired){u.supFired=1;await shoot(u.supBy,u,{});if(u.dead)return}
   if(!S.alarm)for(const p of us())if(alive(p)&&sees(u,p)){log(`${u.name} spotted ${p.name}.`);await raise('');return 'stop'}
  }}
}
function win(){end(true)}
function rescue(c){S.units=S.units.filter(u=>u!==c);S.saved++;sat();float(c.x,c.y,'SAFE','#7cc6b8',16);log(`A ${M.civWord} reaches the lorries.`);checkCivs()}
function checkCivs(){if(M.kind!=='escort'||S.phase==='over')return;const left=civs().length;if(S.saved+left<M.need)return end(false,`Too many ${M.civWord}s lost.`);if(!left)return end(true)}
function evacD(){const D=new Array(W*H).fill(999),q=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(M.evac(x,y)){D[y*W+x]=0;q.push([x,y])}
 while(q.length){const[x,y]=q.shift();for(const[dx,dy]of D8){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||'#cswfgbt'.includes(terr(nx,ny)))continue;if(dx&&dy&&('#cswfgbt'.includes(terr(x+dx,y))||'#cswfgbt'.includes(terr(x,y+dy))))continue;const nd=D[y*W+x]+(dx&&dy?1.5:1);if(nd<D[ny*W+nx]){D[ny*W+nx]=nd;q.push([nx,ny])}}}return D}
async function civMove(){for(const c of civs()){if(S.phase==='over')return;const ops=us().filter(alive);
  if(!c.contact&&ops.some(o=>dist(o,c)<=2.5)){c.contact=1;float(c.x,c.y-.4,'with you','#d8cfbc',13);log(`A ${M.civWord} joins the squad.`)}
  if(!c.contact)continue;const esc=ops.some(o=>dist(o,c)<=3.6);c.hunk=esc?0:1;if(!esc){float(c.x,c.y-.4,'waiting','#d8cfbc',12);continue}
  const R=reach(c,c.mob);let best=null;for(const[k]of R.D){const[x,y]=k.split(',').map(Number);const d=evacD()[y*W+x];
   const near=ops.some(o=>Math.hypot(o.x-x,o.y-y)<=4.5)?0:6;if(!best||d+near<best.d)best={x,y,d:d+near}}
  if(best&&(best.x!==c.x||best.y!==c.y)){await stepMove(c,R.path(best.x,best.y));await sleep(80)}}}
function end(ok,why){S.phase='over';S.busy=0;const promos=[],kiaN=[];
 for(const u of us()){const op=u.op,gain=(u.mk||0)+(u.dead?0:1)+(ok&&!u.dead?1:0)+(ok&&u.carry?2:0)+(u.stabs||0)+(u.heals||0)+(u.plants||0),r0=rankOf(op.xp);op.missions++;op.kills+=u.mk||0;
  if(u.dead){op.dead=1;kiaN.push(u.full);continue}op.xp+=gain;if(u.down)op.wounded=2;const r1=rankOf(op.xp);if(r1>r0)promos.push(`${u.full} to ${RANKS[r1][0]} (+${4*(r1-r0)} aim${[2,4].some(k=>r0<k&&r1>=k)?', +1 health':''}${[1,3].some(k=>r0<k&&r1>=k)?', '+PERK[op.cls][0]:''})`)}
 S.result={why:why||'',saved:S.saved,ok,side:sideOf(M),kia:us().filter(u=>u.dead).length,kills:S.L.kills,promos,kiaN};musSting(ok?'victory':'defeat');if(ok&&promos.length)setTimeout(()=>musSting('promotion'),2600);musScene();const L=S.L,lost=us().filter(u=>u.dead).length,saved=us().filter(u=>u.down&&u.stab).length;
 $('ovT').textContent=ok?M.winT:'Mission failed';
 $('ovP').textContent=(ok?(M.kind==='escort'&&civs().length?`The lorries leave at first light; ${civs().length} left behind. `:`The lorry pulls away before dawn on turn ${S.turn}. `):why+' ')+(M.kind==='escort'?`${S.saved} ${M.civWord}s saved. `:'')+`${L.kills} ${L.kills===1?sideOf(M).one:sideOf(M).many} down, ${lost} of the squad lost${saved?`, ${saved} carried out wounded`:''}. Your shots: ${L.hits} hits, ${L.grazes} grazes, ${L.misses} misses against ${L.exp.toFixed(1)} expected hits. Feel ledger: ${L.sat} satisfying, ${L.fru} frustrating.${S.result.promos.length?' Promoted: '+S.result.promos.join('; ')+'.':''}${kiaN.length?' Killed: '+kiaN.join(', ')+'.':''}`;
 $('over').classList.add('on');fbShow();ui()}

function startPlayerTurn(){
 S.turn++;S.phase='player';
 if(S.turn>M.dawn){if(M.kind==='escort'&&S.saved>=M.need)return end(true,'');return end(false,'Dawn breaks and an armoured patrol arrives.')}
 for(const e of foes()){e.supBy=null;e.supFired=0}
 for(const u of us()){u.ow=0;u.hunk=0;u.ap=alive(u)?2:0;
  if(u.down&&!u.dead&&!u.stab){u.bleed--;if(u.bleed<=0){u.dead=1;log(`${u.name} bled out.`);frus()}}}
 if(!us().some(alive))return end(false,'The whole squad is down.');
 S.sel=us().find(alive);S.mode='move';S.target=null;
 banner(`Turn ${S.turn}${S.turn===M.dawn?', last turn before dawn':''}`,'#7cc6b8');ui()}

async function endPlayerTurn(){if(S.phase!=='player'||S.busy)return;S.busy=1;S.mode='move';S.target=null;S.phase='enemy';ui();await civMove();if(S.phase!=='over')await enemyTurn();S.busy=0;if(S.phase!=='over')startPlayerTurn()}

function bestTile(e,scramble){
 const R=reach(e,5),targets=us().filter(alive);let best=null;
 for(const[k,c]of R.D){const[x,y]=k.split(',').map(Number),pos={x,y,side:'gb'};let sc=(k===e.x+','+e.y?4:0)-c*.6+Math.random()*4,bestP=0,tg=null,vis=0;
  for(const p of targets){if(!los(pos,p)||dist(pos,p)>14)continue;vis++;const cv2=cover(pos,p);sc-=(T.high-cv2.val)*.6;
   const h=chance({...e,x,y},p);if(h.flanked)sc+=12;const v=h.p+(p.hp<=WEAP[e.weap].dmg[1]?12:0);if(v>bestP){bestP=v;tg=p}}
  if(!vis)sc-=scramble?0:25;else if(!scramble)sc+=bestP*.5;
  if(scramble&&vis)sc+=0;
  if(!best||sc>best.sc)best={sc,x,y,tg,path:R.path(x,y)}}
 return best}

async function enemyTurn(){await sweep();
 if(S.alarm&&!S.relief&&S.turn>=S.alarmTurn+(S.opt.relief||3)){S.relief=1;M.relief.forEach((d,i)=>{const u=mk(d,'gb','r'+i);if(!unitAt(u.x,u.y))S.units.push(u)});banner(sideOf(M).relief,'#e0502f');log(M.reliefTxt);await sleep(600)}
 for(const e of foes()){if(S.phase==='over')return;if(e.dead)continue;e.ow=0;e.hunk=0;
  if(!S.alarm){if(!e.route)continue;const[tx,ty]=e.route[e.ri%e.route.length];
   const R=reach(e,3),cands=[...R.D.keys()].map(k=>k.split(',').map(Number));cands.sort((a,b)=>Math.hypot(a[0]-tx,a[1]-ty)-Math.hypot(b[0]-tx,b[1]-ty));
   const[nx,ny]=cands[0];if(nx===tx&&ny===ty)e.ri++;const p=R.path(nx,ny);if(p&&p.length){await stepMove(e,p);await sleep(120)}else e.ri++;
   if(S.alarm)return;continue}
  if(!us().some(alive))return end(false,'The whole squad is down.');
  if(e.ammo<=0){e.ammo=clipOf(e);log(`${e.name} reloads.`);await sleep(250);continue}
  const m=bestTile(e,false);
  if(m&&m.path&&m.path.length){const r=await stepMove(e,m.path);if(e.dead||S.phase==='over')continue;await sleep(100)}
  const tg=[...us().filter(alive),...civs().filter(c=>c.contact)].filter(p=>los(e,p)&&dist(e,p)<=14).map(p=>({p,h:chance(e,p),v:chance(e,p).p+(p.hp<=3?10:0)-(p.side==='civ'?40:0)})).sort((a,b)=>b.v-a.v)[0];
  if(tg&&tg.h.p>=25){await shoot(e,tg.p);await sleep(250)}else{e.ow=1;float(e.x,e.y-.4,'overwatch','#e0502f',13);log(`${e.name} goes on overwatch.`);await sleep(200)}
  if(!us().some(alive))return end(false,'The whole squad is down.')}
}

