/* player actions */
const canAct=()=>S.phase==='player'&&!S.busy&&S.sel&&alive(S.sel)&&S.sel.ap>0;
const visibleFoes=u=>foes().filter(e=>los(u,e)&&dist(u,e)<=16);
function adjacent(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))<=1}
function near(u,ch){for(const[dx,dy]of D8)if(terr(u.x+dx,u.y+dy)===ch&&u.x+dx>=0&&u.y+dy>=0&&u.x+dx<W&&u.y+dy<H)return[u.x+dx,u.y+dy];return null}
// first aid: a downed ally next to the Medic first, then the most hurt (the Medic counts as next to themself)
function healTarget(u){if(!u.heal||!u.kits)return null;return us().filter(o=>!o.dead&&(o.down||o.hp<o.max)&&adjacent(u,o)).sort((a,b)=>b.down-a.down||a.hp-b.hp)[0]||null}
function interact(u){if(S.cache&&adjacent(u,S.cache))return'grab';if(S.targets.some(t=>!t.done&&adjacent(u,t)))return'plant';if(near(u,'g'))return'gate';if(near(u,'f'))return'wire';if(us().some(o=>o.down&&!o.dead&&!o.stab&&adjacent(u,o)))return'stab';return null}
async function act(k){
 if(!canAct())return;const u=S.sel;
 if(k==='fire'){if(u.ammo<=0)return log('Out of ammo. Reload first.'),ui();S.mode=S.mode==='fire'?'move':'fire';S.target=S.mode==='fire'?visibleFoes(u).sort((a,b)=>chance(u,b).p-chance(u,a).p)[0]||null:null;if(S.mode==='fire'&&!S.target){S.mode='move';log(`No ${sideOf(M).one} in sight.`)}}
 else if(k==='sup'){if(!u.sup||u.ammo<2)return;S.mode=S.mode==='sup'?'move':'sup';S.target=S.mode==='sup'?visibleFoes(u)[0]||null:null;if(S.mode==='sup'&&!S.target)S.mode='move'}
 else if(k==='nade'){if(!u.nades)return;S.mode=S.mode==='nade'?'move':'nade';S.target=null}
 else if(k==='ow'){if(u.ammo<=0)return;u.ow=1;u.ap=0;log(`${u.name} on overwatch.`);float(u.x,u.y-.4,'overwatch','#7cc6b8',13);await after()}
 else if(k==='reload'){if(u.ammo===clipOf(u))return;u.ammo=clipOf(u);u.ap--;blip(900,.1,.3,'square');log(`${u.name} reloads.`);await after()}
 else if(k==='heal'){const o=healTarget(u);if(!o)return;u.kits--;u.ap--;u.heals=(u.heals||0)+1;blip(700,.18,.2,'sine');
  if(o.down){o.down=0;o.stab=0;o.bleed=0;o.hp=Math.min(o.max,u.heal-1);o.ap=0;sat();float(o.x,o.y-.4,'BACK UP','#7cc6b8',16);log(`${u.name} gets ${o.name} back on their feet.`);banner(`${o.name} is back in the fight`,'#7cc6b8')}
  else{const g=Math.min(u.heal,o.max-o.hp);o.hp+=g;float(o.x,o.y-.4,`+${g}`,'#7cc6b8',18);log(o===u?`${u.name} dresses their own wound: +${g} health.`:`${u.name} patches up ${o.name}: +${g} health.`)}
  await after()}
 else if(k==='hunker'){u.hunk=1;u.ap=0;log(`${u.name} hunkers down.`);await after()}
 else if(k==='use'){const i=interact(u);if(i==='grab'){u.carry=1;S.cache=null;u.ap--;sat();banner('Cache taken. Get it to the lorry.','#e8c66a');log(`${u.name} shoulders the arms cache.`)}
  else if(i==='gate'||i==='wire'){const[x,y]=near(u,i==='gate'?'g':'f');S.map[y][x]=i==='gate'?'.':'r';u.ap--;blip(i==='gate'?300:2500,.2,.3,'square');log(i==='gate'?`${u.name} forces the gate open.`:`${u.name} cuts through the wire.`);sat()}
  else if(i==='plant'){const t=S.targets.find(t=>!t.done&&adjacent(u,t));t.done=1;u.plants=(u.plants||0)+1;u.ap--;sat();blip(900,.25,.25,'square');float(t.x,t.y,'CHARGE SET','#e8c66a',15);const left=S.targets.filter(t=>!t.done).length;
   log(`${u.name} sets a charge.`);banner(left?`Charge set. ${left} to go.`:'All charges set. Get to the lorry.','#e8c66a')}
  else if(i==='stab'){const o=us().find(o=>o.down&&!o.dead&&!o.stab&&adjacent(u,o));o.stab=1;u.stabs=(u.stabs||0)+1;u.ap--;log(`${u.name} stabilizes ${o.name}.`)}else return;await after()}
 ui()}
async function confirm(){const u=S.sel,t=S.target;if(!canAct()||!t)return;S.busy=1;const m=S.mode;S.mode='move';S.target=null;ui();
 if(m==='fire'){u.ap=0;await shoot(u,t)}else if(m==='sup'){u.ap=0;u.ammo-=2;t.supBy=u;t.supFired=0;blip(1800,.5,.3);fx.push({k:'tr',x1:u.x,y1:u.y,x2:t.x,y2:t.y,t:0,life:500,col:'#e8c66a',w:4});float(t.x,t.y-.3,'SUPPRESSED','#e8c66a',14);log(`${u.name} pins ${t.name} down: -30 aim, and moving draws fire.`);await raise('Gunfire. The depot is alerted.')}
 S.busy=0;await after()}
async function throwNade(x,y){const u=S.sel;if(!canAct()||!u.nades)return;if(terr(x,y)==='#'||dist(u,{x,y})>7||!los(u,{x,y}))return log('Out of throwing range.'),ui();
 S.busy=1;S.mode='move';u.nades--;u.ap=0;fx.push({k:'arc',x1:u.x,y1:u.y,x2:x,y2:y,t:0,life:450});await sleep(450);
 fx.push({k:'boom',x,y,t:0,life:600,r:1.6});shake=14;blip(150,.6,.8);let n=0;
 for(let yy=y-1;yy<=y+1;yy++)for(let xx=x-1;xx<=x+1;xx++){if('cs'.includes(terr(xx,yy)))S.map[yy][xx]='r';const t=unitAt(xx,yy);if(t&&!t.down){const d=rnd(2,3);t.hp-=d;float(xx,yy-.3,`${d}`,'#fff',19);if(t.side==='gb')n++;else frus();if(t.hp<=0)await fall(t,u)}}
 log(`${u.name}'s Mills bomb hits ${n} ${n===1?sideOf(M).one:sideOf(M).many} and wrecks the cover.`);if(n>=2)sat();await raise('The blast alerts the depot.');S.busy=0;await after()}
async function moveTo(x,y){const u=S.sel;if(!canAct())return;const R=reach(u,u.mob*u.ap),c=R.D.get(x+','+y);if(c==null||c===0)return;
 const cost=c<=u.mob?1:2;S.busy=1;const p=R.path(x,y);u.ap-=cost;await stepMove(u,p);S.busy=0;if(S.phase!=='over')await after()}
async function after(){if(S.phase==='over')return ui();if(!S.sel||!alive(S.sel)||S.sel.ap<=0){const n=us().find(o=>alive(o)&&o.ap>0);if(n)S.sel=n}
 ui();if(!us().some(o=>alive(o)&&o.ap>0)){await sleep(500);endPlayerTurn()}}

