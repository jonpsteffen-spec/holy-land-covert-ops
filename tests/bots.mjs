// Balance check. Plays N games of each mission with the naive bot and prints win rate
// and the feel ledger (satisfying vs frustrating moments). Design target: the ledger
// stays near 50/50 overall, and the naive bot wins roughly a third to a half of games.
// Each game uses a different map seed (the same seeds every run, so results compare).
// Usage: npm run bots -- [mission,mission|all] [N]
import {open,check} from './lib.mjs';
import {playOne} from './bot.mjs';
const which=process.argv[2]||'all',N=+process.argv[3]||6;
const missions=which==='all'?['depot','landing','atlit','lockup','workshop','coastguard','armoury','motorpool','snipers','jaffaArms']:which.split(',');
const {page,errors,close}=await open();
await page.click('#vRaid');
for(const m of missions){
  const rs=[];for(let i=0;i<N;i++){await page.evaluate(([m,seed])=>window.__hl.newGame({mission:m,seed}),[m,1000+i*7]);await page.waitForTimeout(100);rs.push(await playOne(page))}
  const sum=k=>rs.reduce((a,r)=>a+r.L[k],0),sat=sum('sat'),fru=sum('fru');
  console.log(`${m.padEnd(8)} won ${rs.filter(r=>r.won).length}/${N}  avg turns ${(rs.reduce((a,r)=>a+r.turn,0)/N).toFixed(1)}  squad lost ${(rs.reduce((a,r)=>a+r.lost,0)/N).toFixed(2)}/game  ledger ${sat} satisfying : ${fru} frustrating (${Math.round(sat/(sat+fru||1)*100)}%)  hits ${sum('hits')} grazes ${sum('grazes')} misses ${sum('misses')} vs ${sum('exp').toFixed(1)} expected`);
  const why={};for(const r of rs)if(!r.won&&!r.stuck)why[r.why||'?']=(why[r.why||'?']||0)+1;if(Object.keys(why).length)console.log('         lost: '+Object.entries(why).map(([k,v])=>`${v} ${k}`).join('; '));
  check(!rs.some(r=>r.stuck),`${m}: every game reached an ending`);
}
check(!errors.length,'no page errors'+(errors.length?'\n'+errors.slice(0,3).join('\n'):''));
await close();
