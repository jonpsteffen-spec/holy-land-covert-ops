/* ui */
const pips=(n,m,c='f')=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?c:''}"></i>`).join('')}</span>`;
function ui(){
 const u=S.sel,L=S.L;$('tip').textContent=S.mode==='nade'?'Tap a spot to aim the grenade, tap it again to throw.':S.mode==='fire'?'Tap an enemy to aim, then Fire.':'Tap a tile to preview the move, tap it again to go. Swipe the map to look around.';
 if(mob()&&u&&u!==ui.last){ui.last=u;const[X]=iso(u.x,u.y),sc=$('scr');sc.scrollTo({left:X-sc.clientWidth/2,behavior:'smooth'})}
 $('mission').textContent=`${M.name}: turn ${Math.min(S.turn,M.dawn)} of ${M.dawn}`;
 $('obj').innerHTML=`<div>${M.kind==='sabotage'?(S.targets.every(t=>t.done)?'All charges set. Get any fighter to the lorry, bottom left.':`${S.targets.filter(t=>t.done).length} of ${S.targets.length} charges set. Stand next to a marked target and use Set charge.`):M.kind==='escort'?`${S.saved} of ${M.need} ${M.civWord}s needed are safe, ${civs().length} still out. ${civs().some(c=>!c.contact)?`Reach the ${M.civWord}s. `:''}They move toward the lorries at the end of your turn if one of you is within 3 tiles.`:S.cache?'Take the arms cache from the depot.':us().some(o=>o.carry)?'Carry the cache to the lorry, bottom left.':'Recover the dropped cache.'}</div><div style="color:${S.alarm?'var(--red)':'var(--us)'}">${S.alarm?(S.relief?'Alarm raised. Relief column has arrived.':`Alarm raised. Relief column in ${Math.max(0,S.alarmTurn+(S.opt.relief||3)-S.turn)} turn(s).`):'Concealed. Ambush bonus on the first shot.'}</div>`;
 $('squad').innerHTML=us().map((o,i)=>`<button class="sq ${o===u?'on':''}" data-i="${i}" ${o.dead?'disabled':''}>${porImg(o.op,30,'pf')}<b>${o.name}</b><span style="color:var(--gold)">${'\u2303'.repeat(o.rank)}</span> ${o.dead?'KIA':o.down?(o.stab?'stable':'bleeding '+o.bleed):pips(o.ap,2,'a')}</button>`).join('');
 if(u){const w=WEAP[u.weap];$('unit').innerHTML=`${porImg(u.op,64)}<b>${u.full}</b>, ${RANKS[u.rank][0]}, ${u.role}. ${u.op.missions} missions, ${u.op.kills} kills, ${u.op.xp} XP${u.rank<4?` (${RANKS[u.rank+1][1]} for ${RANKS[u.rank+1][0]})`:''}.<br> ${w.name}, ${w.dmg[0]} to ${w.dmg[1]} damage.<br>Health ${pips(u.hp,u.max)} Ammo ${pips(u.ammo,clipOf(u),'a')}${u.nades?`<br>Mills bombs: ${u.nades}`:''}${u.heal?`<br>Field dressings: ${u.kits}. Each heals ${u.heal}, or gets a downed fighter up.`:''}${u.streak?`<br><span class="pos">Settling in: +${u.streak*T.streak} aim on the next shot</span>`:''}${u.carry?'<br><span style="color:var(--gold)">Carrying the cache</span>':''}`}
 const it=u&&interact(u),ok=canAct();
 const A=[['fire','Fire','1',ok&&u.ammo>0],['ow','Overwatch','2',ok&&u.ammo>0],['reload','Reload','3',ok&&u.ammo<clipOf(u)],['hunker','Hunker','4',ok],['nade','Grenade','5',ok&&u.nades>0],['sup','Suppress','6',ok&&u.sup&&u.ammo>=2],...(u&&u.heal?[['heal','First aid','7',ok&&!!healTarget(u)]]:[]),['use',{stab:'Stabilize',gate:'Open gate',wire:'Cut wire',grab:'Grab cache',plant:'Set charge'}[it]||(M.kind==='cache'?'Grab cache':'Cut wire'),'G',ok&&!!it],['end','End turn','Enter',S.phase==='player'&&!S.busy]];
 $('acts').innerHTML=A.map(([k,l,h,e])=>`<button data-a="${k}" class="${S.mode===k?'on':''}" ${e?'':'disabled'}>${l}<kbd>${h}</kbd></button>`).join('');
 const sh=$('shot');if((S.mode==='fire'||S.mode==='sup')&&S.target&&u){const h=chance(u,S.target),w=WEAP[u.weap];sh.hidden=false;
  sh.innerHTML=S.mode==='sup'?`<h3>Suppress ${S.target.name}</h3><p style="margin:0 0 8px">Uses 2 ammo. The target shoots at -30 until your next turn, and if it moves, ${u.name} gets a free shot.</p><button class="fire" data-a="confirm">Suppress</button>`:
  `<h3>Shot on ${S.target.name}${h.flanked?', flanked':''}</h3><div class="row" style="gap:14px"><span class="big">${h.p}%</span><span>+${T.graze}% graze<br>${h.crit}% crit</span><span>${w.dmg[0]}-${w.dmg[1]} dmg<br>target ${S.target.hp} hp</span></div>
  <ul class="parts">${h.parts.map(([l,v])=>`<li><span>${l}</span><span class="${v>=0?'pos':'neg'}">${v>0?'+':''}${v}</span></li>`).join('')}${h.raw!==h.p?`<li><span>Capped</span><span>${h.p}</span></li>`:''}</ul>
  <p class="note" style="margin:6px 0">Click another enemy to switch targets.</p><button class="fire" data-a="confirm">Fire <kbd>F or Space</kbd></button>`}else sh.hidden=true;
 const tot=L.sat+L.fru;$('meter').style.width=(tot?L.sat/tot*100:50)+'%';
 $('stats').innerHTML=[['Satisfying moments',L.sat],['Frustrating moments',L.fru],['Your shots',L.shots],['Hits, including crits',L.hits+(L.crits?` (${L.crits} crit)`:'')],['Grazes',L.grazes],['Expected hits',L.exp.toFixed(1)],['Misses at 70% or better',L.heart],['Hits at 40% or worse',L.clutch],['Enemy hits on you',`${L.foeHits} of ${L.foeShots}`]].map(([a,b])=>`<span>${a}</span><span>${b}</span>`).join('');
 $('log').innerHTML=S.log.slice(-12).map(t=>`<li>${t}</li>`).join('');$('log').scrollTop=1e5;
}
function tuneUI(){$('tune').innerHTML=TUNE.map(([k,l,a,b,n])=>`<label>${l}<output id="o-${k}">${T[k]}</output><input type="range" id="t-${k}" min="${a}" max="${b}" value="${T[k]}">${n?`<small>${n}</small>`:''}</label>`).join('')}
$('tune').addEventListener('input',e=>{const k=e.target.id.slice(2);T[k]=+e.target.value;$('o-'+k).textContent=T[k];try{localStorage.setItem('hlco-tune',JSON.stringify(T))}catch(x){}ui()});
$('reset').onclick=()=>{T={...DEF};try{localStorage.removeItem('hlco-tune')}catch(x){}tuneUI();ui()};
$('snd').onclick=()=>{sound=!sound;$('snd').textContent='Sound: '+(sound?'on':'off')};
$('msel').onchange=e=>{if(!S.opt.campaign)newGame({mission:e.target.value})};
$('again').onclick=()=>{if(S.opt.campaign){const r=S.result;view('hq');HQ.back(r)}else newGame()};
$('squad').onclick=e=>{const b=e.target.closest('button');if(!b||S.busy||S.phase!=='player')return;const o=us()[+b.dataset.i];if(alive(o)){S.sel=o;S.mode='move';S.target=null;ui()}};
$('acts').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.dataset.a==='end'?endPlayerTurn():act(b.dataset.a)};
$('shot').onclick=e=>{if(e.target.closest('[data-a=confirm]'))confirm()};
function tileOf(e){const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*CWd-OX,py=(e.clientY-r.top)/r.height*CHt-OY,fx=px/(TW/2),fy=py/(TW/4),a=Math.floor((fx+fy)/2),b=Math.floor((fy-fx)/2);return cam===1?{x:b,y:H-1-a}:cam===2?{x:W-1-a,y:H-1-b}:cam===3?{x:W-1-b,y:a}:{x:a,y:b}}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')hover=tileOf(e)});cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hover=null});
function hidden(o){const[Xu,Yu]=iso(o.rx,o.ry),du=dep(o.rx,o.ry);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(terr(x,y)!=='#')continue;const dw=dep(x,y);if(dw<=du||dw>du+5)continue;const[Xw,Yw]=iso(x,y),h=TOWER&&x===TOWER.x&&y===TOWER.y?TW*2:TW*.62;if(Math.abs(Xw-Xu)<TW*.75&&Yw-Yu<h+TW*.25)return true}return false}
function follow(u){const sc=$('scr');if(!sc||(sc.scrollWidth<=sc.clientWidth+2&&sc.scrollHeight<=sc.clientHeight+2))return;const[X,Y]=iso(u.x,u.y),m=TW*1.5;
 if(X<sc.scrollLeft+m||X>sc.scrollLeft+sc.clientWidth-m||Y-TW<sc.scrollTop+m/2||Y>sc.scrollTop+sc.clientHeight-m/2)sc.scrollTo({left:X-sc.clientWidth/2,top:Y-sc.clientHeight/2,behavior:'smooth'})}
{const sc=$('scr');let d=null,moved=0;sc.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){d=[e.clientX,e.clientY,sc.scrollLeft,sc.scrollTop];moved=0}});
 addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d[0],dy=e.clientY-d[1];if(Math.abs(dx)+Math.abs(dy)>6)moved=1;if(moved){sc.scrollLeft=d[2]-dx;sc.scrollTop=d[3]-dy}});
 addEventListener('pointerup',()=>{d=null;setTimeout(()=>moved=0,0)});sc.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault()}},true);}

let lastPT='mouse';cv.addEventListener('pointerdown',e=>{lastPT=e.pointerType||'mouse'});
cv.addEventListener('click',e=>{if(S.phase!=='player'||S.busy)return;const{x,y}=tileOf(e),touch=lastPT!=='mouse',same=hover&&hover.x===x&&hover.y===y;hover={x,y};const o=unitAt(x,y);
 if(o&&o.side==='us'&&alive(o)){S.sel=o;S.mode='move';S.target=null;return ui()}
 if(touch&&!same&&(S.mode==='nade'||S.mode==='move'&&!(o&&o.side==='gb'))){return ui()}
 if(S.mode==='nade')return throwNade(x,y);
 if(S.mode==='fire'||S.mode==='sup'){if(o&&o.side==='gb'&&visibleFoes(S.sel).includes(o)){if(S.target===o)return confirm();S.target=o;return ui()}S.mode='move';S.target=null;return ui()}
 if(o&&o.side==='gb'&&S.sel&&visibleFoes(S.sel).includes(o)&&S.sel.ammo>0&&canAct()){S.mode='fire';S.target=o;return ui()}
 moveTo(x,y)});
$('camL').onclick=()=>turn(-1);$('camR').onclick=()=>turn(1);
{const sc=$('scr');let a0=null;const ang=t=>Math.atan2(t[1].clientY-t[0].clientY,t[1].clientX-t[0].clientX)*180/Math.PI;
 sc.addEventListener('touchstart',e=>{if(e.touches.length===2)a0=ang(e.touches)},{passive:true});
 sc.addEventListener('touchmove',e=>{if(e.touches.length!==2||a0==null)return;e.preventDefault();let d=ang(e.touches)-a0;d=(d+540)%360-180;if(Math.abs(d)>=40){turn(d>0?1:-1);a0=ang(e.touches);banner('Camera turned','#e8c66a')}},{passive:false});
 sc.addEventListener('touchend',e=>{if(e.touches.length<2)a0=null});
 let g0=0;sc.addEventListener('gesturestart',e=>{e.preventDefault();g0=0});sc.addEventListener('gesturechange',e=>{e.preventDefault();const d=e.rotation-g0;if(Math.abs(d)>=40){turn(d>0?1:-1);g0=e.rotation}});}
addEventListener('keydown',e=>{if(!e.target.matches('input,textarea')&&(e.key==='q'||e.key==='e'||e.key==='Q'||e.key==='E')){turn(e.key.toLowerCase()==='q'?-1:1);return}if(e.target.matches('input,button')&&(e.key===' '||e.key==='Enter'))return;if(!S||S.phase!=='player')return;const k=e.key.toLowerCase(),M={1:'fire',2:'ow',3:'reload',4:'hunker',5:'nade',6:'sup',7:'heal',g:'use'};
 if(M[k]){e.preventDefault();act(M[k])}else if(k==='enter'){e.preventDefault();endPlayerTurn()}else if(k==='escape'){S.mode='move';S.target=null;ui()}
 else if((k==='f'||k===' ')&&S.target){e.preventDefault();confirm()}
 else if(k==='tab'&&!S.busy){e.preventDefault();const L=us().filter(alive);S.sel=L[(L.indexOf(S.sel)+1)%L.length];S.mode='move';S.target=null;ui()}});
new ResizeObserver(()=>size()).observe($('wrap'));
