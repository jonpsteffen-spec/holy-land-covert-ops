
function los(a,b){const d=dist(a,b),n=Math.ceil(d*4);for(let i=1;i<n;i++){const x=Math.round(a.x+(b.x-a.x)*i/n),y=Math.round(a.y+(b.y-a.y)*i/n);if((x!==a.x||y!==a.y)&&(x!==b.x||y!==b.y)&&terr(x,y)==='#')return false}return true}
function sees(e,p){const d=dist(e,p),lv=lightAt(p.x,p.y).lum,R=Math.max(2,T.vision+((S.opt&&S.opt.vis)||0)+(lv>.55?2:lv<.28?-2:0));if(d>R||!los(e,p))return false;if(d<=2.01)return true;const f=Math.hypot(...e.face)||1;return((p.x-e.x)*e.face[0]+(p.y-e.y)*e.face[1])/(d*f)>=.5}
function cover(t,from){let best=0,tile=null,any=0;for(const[dx,dy]of D4){const c=terr(t.x+dx,t.y+dy),v=c==='#'?T.high:'csbt'.includes(c)?T.low:0;if(!v)continue;any=1;const vx=from.x-t.x,vy=from.y-t.y,L=Math.hypot(vx,vy)||1;if((vx*dx+vy*dy)/L>.25&&v>best){best=v;tile=c==='#'?null:[t.x+dx,t.y+dy]}}return{val:best,tile,flanked:any&&!best,any}}

function reach(u,maxc){const D=new Map(),P=new Map(),k=(x,y)=>x+','+y,q=[[0,u.x,u.y]];D.set(k(u.x,u.y),0);
 while(q.length){q.sort((a,b)=>a[0]-b[0]);const[c,x,y]=q.shift();if(c>D.get(k(x,y)))continue;
  for(const[dx,dy]of D8){const nx=x+dx,ny=y+dy;if(!free(nx,ny))continue;if(dx&&dy&&('#cswfgbt'.includes(terr(x+dx,y))||'#cswfgbt'.includes(terr(x,y+dy))))continue;
   const nc=c+(dx&&dy?1.5:1);if(nc>maxc)continue;const kk=k(nx,ny);if(!D.has(kk)||nc<D.get(kk)){D.set(kk,nc);P.set(kk,[x,y]);q.push([nc,nx,ny])}}}
 return{D,path(x,y){const out=[];let kk=k(x,y);if(!D.has(kk))return null;while(kk!==k(u.x,u.y)){const[a,b]=kk.split(',').map(Number);out.unshift([a,b]);kk=k(...P.get(kk))}return out}}}

function chance(s,t,o={}){
 const w=WEAP[s.weap],d=dist(s,t),parts=[['Aim',s.aim]],rm=w.rng(d);
 if(rm)parts.push([`Range, ${d.toFixed(1)} tiles`,rm]);
 const c=cover(t,s);if(c.val)parts.push([c.val===T.high?'High cover':'Low cover',-c.val]);
 if(c.val&&t.hunk)parts.push(['Hunkered',-T.hunker]);
 const amb=s.side==='us'&&S.concealed;if(amb&&T.ambush)parts.push(['Ambush from concealment',T.ambush]);
 if(s.streak&&(s.side==='us'||T.streakFoes))parts.push([`Settling in, ${s.streak} miss${s.streak>1?'es':''}`,s.streak*T.streak]);
 if(s.supBy)parts.push(['Suppressed',-30]);
 if(s.hp<=s.max/2&&T.shaken)parts.push(['Wounded',-T.shaken]);
 if(o.react&&!amb&&T.ow)parts.push(['Reaction shot',-T.ow]);
 if(s.side==='gb'&&T.foeAim)parts.push(['Enemy aim adjustment',T.foeAim]);
 if(t.side==='civ')parts.push(['Unarmed, dark, a crowd',-20]);
 for(const q of parts)q[1]=Math.round(q[1]);
 const raw=parts.reduce((a,p)=>a+p[1],0),p=Math.max(T.min,Math.min(T.max,raw));
 const crit=Math.min(100,w.crit+(s.critB||0)+(c.flanked?T.flankCrit:0)+(amb?20:0));
 return{p,raw,parts,crit,flanked:c.flanked,cov:c,d}
}
function blip(f,dur,vol,type='noise'){if(!sound)return;try{actx=actx||new AudioContext();const t=actx.currentTime,g=actx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(actx.destination);
 if(type==='noise'){const b=actx.createBuffer(1,actx.sampleRate*dur,actx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=actx.createBufferSource(),fl=actx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f;s.buffer=b;s.connect(fl);fl.connect(g);s.start()}
 else{const o=actx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f/3,t+dur);o.connect(g);o.start();o.stop(t+dur)}}catch(e){}}
function float(x,y,txt,col,size=18){fx.push({k:'txt',x,y,txt,col,size,t:0,life:1300})}

async function shoot(s,t,o={}){follow(t);
 const h=chance(s,t,o),w=WEAP[s.weap];s.ammo--;s.face=[t.x-s.x,t.y-s.y];s.anim={k:'fire',t0:performance.now()};
 const r=Math.random()*100;let out=r<h.p?(Math.random()*100<h.crit?'crit':'hit'):r<h.p+T.graze?'graze':'miss';
 let dmg=0;if(out==='hit')dmg=rnd(...w.dmg);if(out==='crit')dmg=rnd(...w.dmg)+2;if(out==='graze')dmg=Math.max(1,Math.floor(rnd(...w.dmg)/2));
 const ang=Math.atan2(t.y-s.y,t.x-s.x)+(out==='miss'?(Math.random()<.5?1:-1)*(.12+Math.random()*.15):0);
 const len=out==='miss'?h.d+2.5:h.d;
 fx.push({k:'tr',x1:s.x,y1:s.y,x2:s.x+Math.cos(ang)*len,y2:s.y+Math.sin(ang)*len,t:0,life:260,col:s.side==='us'?'#bff3e8':'#ffb09a'});
 blip(s.weap==='smg'||s.weap==='tommy'?2400:1500,.18,.35);if(s.weap!=='rifle'){await sleep(70);blip(2200,.12,.25);await sleep(70);blip(2200,.12,.25)}
 await sleep(240);
 const tag=` (${sideOf(M).tag})`,who=`${s.name}${s.side==='gb'?tag:''}`,tw=`${t.name}${t.side==='gb'?tag:''}`;
 if(out==='miss'){float(t.x,t.y-.3,'MISS','#d8cfbc');log(`${who} missed ${tw} at ${h.p}%.`);
  if(h.cov.tile&&Math.random()*100<T.shred){const[cx2,cy2]=h.cov.tile;S.map[cy2][cx2]='r';float(cx2,cy2,'cover shredded','#e8c66a',13);fx.push({k:'boom',x:cx2,y:cy2,t:0,life:350,r:.6});blip(500,.25,.4);log(`The shot tore through ${tw}'s cover.`);if(t.side==='us')frus('Cover shredded')}
 }else{t.hp-=dmg;t.anim={k:'hit_react',t0:performance.now()};shake=out==='crit'?10:4;blip(out==='crit'?300:600,.2,.5,'square');
  float(t.x,t.y-.3,out==='crit'?`CRIT ${dmg}`:out==='graze'?`GRAZE ${dmg}`:`${dmg}`,out==='crit'?'#e8c66a':out==='graze'?'#e8b089':'#fff',out==='crit'?24:19);
  log(`${who} ${out==='crit'?'crit':out==='graze'?'grazed':'hit'} ${tw} for ${dmg} at ${h.p}%.`)}
 if(s.side==='us'){const L=S.L;L.shots++;L.exp+=h.p/100;if(out==='hit'||out==='crit')L.hits++;if(out==='crit'){L.crits++;sat()}if(out==='graze')L.grazes++;if(out==='miss')L.misses++;
  if(out==='miss'&&h.p>=70){L.heart++;frus()}if((out==='hit'||out==='crit')&&h.p<=40){L.clutch++;sat()}}
 else{S.L.foeShots++;if(out!=='miss'){S.L.foeHits++;if(h.p<=40){S.L.lowFoe++;frus()}}}
 if(out==='miss')s.streak++;else if(out!=='graze')s.streak=0;
 if(t.hp<=0)await fall(t,s);
 if(!S.alarm)await raise('Gunfire. The depot is alerted.');
}
function sat(){S.L.sat++}function frus(){S.L.fru++}
async function fall(t,by){
 if(t.side==='civ'){t.dead=1;t.deadT=performance.now();frus();log(`A ${M.civWord} is killed.`);checkCivs();await sleep(200);return}
 if(t.side==='gb'){t.dead=1;t.deadT=performance.now();S.L.kills++;if(by&&by.side==='us')by.mk=(by.mk||0)+1;sat();float(t.x,t.y+.3,'down','#e0502f',14);log(`${t.name} is down.`);fx.push({k:'boom',x:t.x,y:t.y,t:0,life:500,r:.5,col:'#e0502f'})}
 else{t.hp=0;t.down=1;t.bleed=3;t.ow=0;t.hunk=0;frus();log(`${t.name} is bleeding out. An ally next to them can stabilize (G).`);
  if(t.carry){t.carry=0;S.cache={x:t.x,y:t.y};log('The cache drops where they fell.')}}
 await sleep(200)
}
