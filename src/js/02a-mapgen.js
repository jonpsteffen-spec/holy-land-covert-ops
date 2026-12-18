/* Map generator: template + seed -> a concrete mission (map, units, lamps, objectives).
 * Same seed, same map. A map is rerolled (next seed) until it passes playable().
 */
function rngOf(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const newSeed=()=>1+Math.floor(Math.random()*99999);
const BLOCKS='#cswbfgt';                                    // tiles nobody walks through
const mirror=b=>b.map(r=>[...r].reverse().join(''));
const flipV=b=>[...b].reverse();

function buildMission(id,seed=newSeed(),place){
 const tpl=MISSIONS[id]||MISSIONS.depot;
 for(let i=0;i<60;i++){const m=genMap(tpl,seed+i,place);if(m)return m}
 throw new Error('No playable map for '+id);
}

function genMap(tpl,seed,place){
 const R=rngOf(seed),pick=a=>a[Math.floor(R()*a.length)],grid=[],inn=[];
 for(let y=0;y<H;y++){grid.push(Array.from({length:W},(_,x)=>y===12?tpl.road(x):'.'));inn.push(new Array(W).fill(0))}
 const marks={G:[],S:[],L:[],A:[],v:[],X:[]},taken=new Set();
 const stamp=(b,ox,oy)=>{b.forEach((row,dy)=>[...row].forEach((ch,dx)=>{const x=ox+dx,y=oy+dy;taken.add(`${(x/5)|0},${(y/4)|0}`);
   if(ch===',')inn[y][x]=1;
   if(marks[ch]){marks[ch].push([x,y]);grid[y][x]=ch==='X'?'t':'.';if(ch==='X')inn[y][x]=inn[y][x]}
   else grid[y][x]=ch===','?'.':ch}))};
 // centrepieces first
 for(const s of tpl.sets){let b=pick(SETS[s.set]);if(s.flip&&R()<.5)b=mirror(b);const[ox,oy]=pick(s.at);stamp(b,ox,oy)}
 // the start block, then fill every other cell from the pool
 if(!taken.has('0,2'))stamp(pick(POOLS.start),0,8);
 for(let cy=0;cy<3;cy++)for(let cx=0;cx<4;cx++){if(taken.has(`${cx},${cy}`))continue;let b=pick(POOLS[tpl.setting]);if(R()<.5)b=mirror(b);if(R()<.5)b=flipV(b);stamp(b,cx*5,cy*4)}
 // keep start, lorries, relief entry and tower clear
 const clear=(x,y)=>{if(BLOCKS.includes(grid[y][x])||grid[y][x]==='w'){grid[y][x]='.'}};
 for(const[x,y]of tpl.start)clear(x,y);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(tpl.evac(x,y))clear(x,y);
 for(const[x,y]of tpl.relief)clear(x,y);
 const dropAt=(list,x,y)=>list.filter(([a,b])=>a!==x||b!==y);
 if(tpl.tower){grid[tpl.tower.y][tpl.tower.x]='#';for(const k in marks)marks[k]=dropAt(marks[k],tpl.tower.x,tpl.tower.y)}
 // sentries: well away from where the squad starts
 const fromStart=(x,y)=>Math.min(...tpl.start.map(([a,b])=>Math.hypot(a-x,b-y)));
 const gap=tpl.postGap||8,shuffle=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const posts=shuffle(marks.G.filter(([x,y])=>fromStart(x,y)>=gap&&grid[y][x]==='.'));
 // not enough posts in the blocks drawn: add open ground far from the start
 if(posts.length<tpl.foes.length+1){const open=[];for(let y=0;y<12;y++)for(let x=0;x<W;x++)if(grid[y][x]==='.'&&!inn[y][x]&&fromStart(x,y)>=gap&&!posts.some(p=>p[0]===x&&p[1]===y))open.push([x,y]);posts.push(...shuffle(open).slice(0,tpl.foes.length+1-posts.length))}
 const sarge=marks.S.length?pick(marks.S):posts.pop();
 const foes=[],faceTo=([x,y])=>{const[sx,sy]=tpl.start[0],dx=sx-x,dy=sy-y;return R()<.5?pick(D4):Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]};
 const side=sideOf(tpl),kit=kind=>{const k=side.kinds[kind];return{name:kind,...k,sprite:pick(k.look)}};
 const unit=(kind,p,patrol)=>({...kit(kind),x:p[0],y:p[1],face:faceTo(p),route:patrol?route(grid,p,R,fromStart):null});
 let pi=0;
 for(const kind of tpl.foes){if(kind===side.lead){if(sarge)foes.push(unit(kind,sarge,false));continue}const p=posts[pi++];if(!p)return null;foes.push(unit(kind,p,pi%2===1))}
 const extraP=posts[pi++];
 const m={...tpl,seed,place:place||tpl.place||pick(PLACES[tpl.places||tpl.setting]),map:grid.map(r=>r.join('')),inside:inn,
  foes,extra:extraP?unit(side.base,extraP,true):null,
  relief:tpl.relief.map(p=>({...kit(side.base),x:p[0],y:p[1],face:tpl.reliefFace,route:null})),
  lamps:marks.L.map(([x,y])=>({x,y,r:3.2})),cache:marks.A.length?{x:marks.A[0][0],y:marks.A[0][1]}:null,
  civs:marks.v,targets:marks.X.map(([x,y])=>({x,y,done:0})),floor:(x,y)=>FLOORS[tpl.setting](x,y,inn[y][x])};
 return playable(m)?m:null;
}

// a patrol: out to two reachable spots 3 to 7 steps away, then back
function route(grid,p,R,fromStart){
 const D=new Map([[p+'',0]]),q=[p],ok=[];
 while(q.length){const[x,y]=q.shift(),d=D.get(x+','+y);if(d>=3&&fromStart(x,y)>=7)ok.push([x,y]);if(d>=7)continue;
  for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||BLOCKS.includes(grid[ny][nx])||D.has(nx+','+ny))continue;D.set(nx+','+ny,d+1);q.push([nx,ny])}}
 if(ok.length<2)return null;const a=ok[Math.floor(R()*ok.length)],b=ok[Math.floor(R()*ok.length)];return[p,a,b]}

// every objective, sentry and the lorries must be reachable from the start (gates and wire count as passable)
function playable(m){
 const g=m.map,pass=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!'#cswbt'.includes(g[y][x]),seen=new Set(),q=[m.start[0]];seen.add(m.start[0]+'');
 while(q.length){const[x,y]=q.shift();for(const[dx,dy]of D8){const nx=x+dx,ny=y+dy;if(!pass(nx,ny)||seen.has(nx+','+ny))continue;if(dx&&dy&&(!pass(x+dx,y)||!pass(x,y+dy)))continue;seen.add(nx+','+ny);q.push([nx,ny])}}
 const reach=([x,y])=>seen.has(x+','+y),nextTo=([x,y])=>D8.some(([dx,dy])=>seen.has((x+dx)+','+(y+dy)));
 let evac=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m.evac(x,y)&&seen.has(x+','+y))evac++;
 return evac>=2&&m.start.every(reach)&&m.foes.every(f=>reach([f.x,f.y]))&&m.civs.every(reach)&&(!m.cache||reach([m.cache.x,m.cache.y]))&&m.targets.every(t=>nextTo([t.x,t.y]))
  &&m.relief.every(r=>reach([r.x,r.y]));
}
