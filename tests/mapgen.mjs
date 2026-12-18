// Map generator checks: every block has the right size, every template makes
// playable maps for many seeds, and the same seed always gives the same map.
import {open,check,OUT} from './lib.mjs';
import {join} from 'node:path';
const {page,errors,close}=await open();
const r=await page.evaluate(()=>{const H=window.__hl,bad=[];
  for(const[k,list]of Object.entries(H.POOLS))list.forEach((b,i)=>{if(b.length!==4||b.some(r=>r.length!==5))bad.push(`pool ${k}[${i}]`)});
  for(const[k,list]of Object.entries(H.SETS))list.forEach((b,i)=>{const w=b[0].length;if(w%5||b.length%4||b.some(r=>r.length!==w))bad.push(`set ${k}[${i}]`)});
  const stats={};
  for(const id of Object.keys(H.MISSIONS)){const s={first:0,maps:new Set(),foes:0,lamps:0,errs:[]};
    for(let seed=1;seed<=150;seed++){try{if(H.genMap(H.MISSIONS[id],seed))s.first++;const m=H.buildMission(id,seed);s.maps.add(m.map.join(''));s.foes+=m.foes.length;s.lamps+=m.lamps.length}catch(e){s.errs.push(e.message)}}
    const a=H.buildMission(id,777).map.join(''),b=H.buildMission(id,777).map.join('');
    stats[id]={firstTry:s.first,distinct:s.maps.size,foes:(s.foes/150).toFixed(1),lamps:(s.lamps/150).toFixed(1),errs:s.errs.slice(0,2),same:a===b}}
  return{bad,stats}});
check(!r.bad.length,'every block has the right size'+(r.bad.length?': '+r.bad.join(', '):''));
for(const[id,s]of Object.entries(r.stats)){
  check(!s.errs.length&&s.same&&s.distinct>=100,`${id}: 150 seeds all playable, ${s.distinct} distinct maps, ${s.firstTry} on the first try, ${s.foes} sentries and ${s.lamps} lamps on average, same seed gives same map`+(s.errs.length?' '+s.errs:''));
}
// a picture of a few random maps
await page.click('#vRaid');
for(const id of ['workshop','coastguard','motorpool','lockup','armoury','snipers','jaffaArms']){await page.evaluate(id=>window.__hl.newGame({mission:id,seed:42}),id);await page.waitForTimeout(250);await page.locator('#wrap').screenshot({path:join(OUT,`gen-${id}.png`)})}
check(!errors.length,'no page errors'+(errors.length?'\n'+errors.slice(0,3).join('\n'):''));
await close();
