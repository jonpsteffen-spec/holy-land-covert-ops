// Balance check. Plays N games of each mission with the naive bot and prints win rate
// and the feel ledger (satisfying vs frustrating moments). Design target: the ledger
// stays near 50/50 overall, and the naive bot wins roughly a third to a half of games.
// Usage: npm run bots -- [mission|all] [N]
import {open,check} from './lib.mjs';
import {playOne} from './bot.mjs';
const which=process.argv[2]||'all',N=+process.argv[3]||6;
const missions=which==='all'?['depot','landing','atlit']:[which];
const {page,errors,close}=await open();
await page.click('#vRaid');
for(const m of missions){
  await page.selectOption('#msel',m);await page.waitForTimeout(150);
  const rs=[];for(let i=0;i<N;i++)rs.push(await playOne(page,{restart:i>0}));
  const sum=k=>rs.reduce((a,r)=>a+r.L[k],0),sat=sum('sat'),fru=sum('fru');
  console.log(`${m.padEnd(8)} won ${rs.filter(r=>r.won).length}/${N}  avg turns ${(rs.reduce((a,r)=>a+r.turn,0)/N).toFixed(1)}  squad lost ${(rs.reduce((a,r)=>a+r.lost,0)/N).toFixed(2)}/game  ledger ${sat} satisfying : ${fru} frustrating (${Math.round(sat/(sat+fru||1)*100)}%)  hits ${sum('hits')} grazes ${sum('grazes')} misses ${sum('misses')} vs ${sum('exp').toFixed(1)} expected`);
  check(!rs.some(r=>r.stuck),`${m}: every game reached an ending`);
}
check(!errors.length,'no page errors'+(errors.length?'\n'+errors.slice(0,3).join('\n'):''));
await close();
