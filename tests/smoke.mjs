// Fast regression checks. Run after any change: npm test
import {open,check,OUT} from './lib.mjs';
import {playOne} from './bot.mjs';
import {join} from 'node:path';
{
  const {page,errors,close}=await open();
  check(await page.locator('#hq').isVisible(),'command screen shows on load');
  await page.click('#vRaid');
  for(const m of ['depot','landing','atlit','rand']){
    await page.selectOption('#msel',m);await page.waitForTimeout(300);
    const st=await page.evaluate(()=>{const H=window.__hl;return{id:H.M.id,name:H.M.name,us:H.S.units.filter(u=>u.side==='us').length,civ:H.S.units.filter(u=>u.side==='civ').length,inb:H.S.units.every(u=>u.x>=0&&u.y>=0&&u.x<20&&u.y<13)}});
    check((st.id===m||m==='rand')&&st.us===4&&st.inb,`${m==='rand'?'random ('+st.name+')':m}: starts with 4 operatives, all on the map${st.civ?`, ${st.civ} civilians`:''}`);
    await page.locator('#wrap').screenshot({path:join(OUT,`mission-${m}.png`)});
    const r=await playOne(page);check(!r.stuck,`${m}: a bot game ends (${r.won?'won':'lost'} on turn ${r.turn})`);
    await page.click('#again');
  }
  // picking: every tile maps back to itself at all four camera angles
  for(let c=0;c<4;c++){
    const bad=await page.evaluate(()=>{const X=window.__hl,cv=document.getElementById('cv'),r=cv.getBoundingClientRect(),CW=cv.width/devicePixelRatio,CH=cv.height/devicePixelRatio;let bad=0;
      for(let y=0;y<13;y++)for(let x=0;x<20;x++){const[a,b]=X.iso(x,y),t=X.tileOf({clientX:r.left+a*r.width/CW,clientY:r.top+b*r.height/CH});if(t.x!==x||t.y!==y)bad++}return bad});
    check(bad===0,`camera angle ${c}: tile picking exact`);await page.click('#camR');await page.waitForTimeout(150);
  }
  // campaign: each playable operation launches its mission and reports back
  await page.click('#vHq');
  for(const [op,m] of [['raid','depot'],['atlit','atlit'],['land','landing'],['rand',null]]){
    const r=await page.evaluate(async([op])=>{const H=window.__hl;H.G.op=op;H.G.r.fig=Math.max(H.G.r.fig,6);H.G.q=Math.min(H.G.q,1);for(const o of H.G.roster){o.wounded=0;o.dead=0}// keep the test independent of earlier results
    H.hqGo();await new Promise(r=>setTimeout(r,50));return{m:H.M.id,camp:!!H.S.opt.campaign,q:H.G.q}},[op]);
    check((r.m===m||m===null)&&r.camp,`campaign operation "${op}" opens the ${r.m} mission`);
    await playOne(page);await page.click('#again');await page.waitForTimeout(100);
    const q=await page.evaluate(()=>window.__hl.G.q);check(q===r.q+1||q>r.q,`campaign moves to the next quarter after "${op}"`);
  }
  check(!errors.length,'no page errors (desktop)'+(errors.length?'\n'+errors.slice(0,3).join('\n'):''));
  await close();
}
{
  // phone: tap a tile once to preview the path, again to move
  const {page,errors,close}=await open({device:'iPhone 13'});
  await page.tap('#vRaid');await page.waitForTimeout(800);
  const before=await page.evaluate(()=>{const u=window.__hl.S.sel;return[u.x,u.y,u.ap]});
  const tgt=await page.evaluate(()=>{const H=window.__hl,u=H.S.sel,R=H.reach(u,u.mob);let t=null;for(const[k,c]of R.D)if(c>=2&&c<=u.mob){const[x,y]=k.split(',').map(Number);t={x,y};break}
    const cv=document.getElementById('cv'),r=cv.getBoundingClientRect(),[a,b]=H.iso(t.x,t.y);return{...t,px:r.left+a*r.width/(cv.width/devicePixelRatio),py:r.top+b*r.height/(cv.height/devicePixelRatio)}});
  await page.touchscreen.tap(tgt.px,tgt.py);await page.waitForTimeout(200);
  const mid=await page.evaluate(()=>{const u=window.__hl.S.sel;return[u.x,u.y]});
  await page.touchscreen.tap(tgt.px,tgt.py);await page.waitForTimeout(600);
  const after=await page.evaluate(()=>{const u=window.__hl.S.sel;return[u.x,u.y,u.ap]});
  check(mid[0]===before[0]&&mid[1]===before[1],'phone: first tap only previews');
  check(after[0]===tgt.x&&after[1]===tgt.y,'phone: second tap moves there');
  await page.screenshot({path:join(OUT,'phone.png')});
  check(!errors.length,'no page errors (phone)');
  await close();
}
