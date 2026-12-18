/* drawing: isometric night scene */
let LAMPS=MISSIONS.depot.lamps;
let TOWER=MISSIONS.depot.tower,BEAM=MISSIONS.depot.beam.map(a=>a*Math.PI/180);const BHALF=.2;
const MOON=[.15,.19,.3];
const lmMemo=new Map();
function lightMap(ang,alarm){const key=ang.toFixed(3)+(alarm?'a':'');if(lmMemo.has(key))return lmMemo.get(key);
 const L=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=[...MOON],b=0;const p={x,y};
  for(const l of LAMPS){const r=l.r*(alarm?1.5:1),d=dist(l,p);if(d<r&&los(l,p)){const f=(1-d/r)**1.3*1.05;c[0]+=f;c[1]+=f*.72;c[2]+=f*.42}}
  const d=dist(TOWER,p);if(d>0&&d<18){let df=Math.abs(Math.atan2(y-TOWER.y,x-TOWER.x)-ang);if(df<BHALF&&los(TOWER,p)){b=(1-df/BHALF)**.6*(1-d/24)*1.15;c[0]+=b*.85;c[1]+=b*.92;c[2]+=b}}
  L.push({c,lum:Math.max(...c),b})}
 if(lmMemo.size>400)lmMemo.clear();lmMemo.set(key,L);return L}
const logicLight=()=>lightMap(BEAM[S.beamI%BEAM.length],S.alarm);
function lightAt(x,y){return logicLight()[y*W+x]}
function inBeam(p){return lightAt(p.x,p.y).b>.3}
async function sweep(){S.beamI++;if(S.alarm)return;for(const p of us())if(alive(p)&&inBeam(p)){log(`The searchlight catches ${p.name}.`);await raise('');return}}

