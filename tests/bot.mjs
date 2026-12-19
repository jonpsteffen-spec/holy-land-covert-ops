// A naive but sensible player, run inside the page. Used by bots.mjs and smoke.mjs.
// It sneaks while concealed, then fights from cover; on escort missions it collects
// the civilians and walks them to the lorries. Not smart: it measures the floor of play.
export async function playOne(page,{restart=false}={}){
  return page.evaluate(async(restart)=>{
    const H=window.__hl,sl=ms=>new Promise(r=>setTimeout(r,ms*(window.__speed||1)));
    if(restart)document.getElementById('again').click();
    let guard=0;
    while(H.S.phase!=='over'&&guard++<900){
      if(H.S.phase!=='player'||H.S.busy){await sl(10);continue}
      const u=H.S.sel;if(!u||u.ap<=0){await sl(10);continue}
      const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
      const foes=H.S.units.filter(e=>e.side==='gb'&&!e.dead);
      const civs=H.S.units.filter(e=>e.side==='civ'&&!e.dead);
      const ev={x:Math.round(H.M.lorry[0]),y:Math.min(12,Math.round(H.M.lorry[1]))};
      let goal;
      if(H.M.kind==='cache')goal=u.carry?ev:H.S.cache||ev;
      else if(H.M.kind==='sabotage'){const t=H.S.targets.filter(t=>!t.done).sort((a,b)=>d(a,u)-d(b,u))[0];goal=t||ev}
      else{const lost=civs.filter(c=>!c.contact);
        if(lost.length)goal=lost.sort((a,b)=>d(a,u)-d(b,u))[0];
        else if(civs.length){const c=civs.sort((a,b)=>d(a,ev)-d(b,ev)).at(-1);goal={x:Math.round((c.x+ev.x*.6)/1.6),y:Math.round((c.y+ev.y*.6)/1.6)}}
        else goal=ev;
        // Atlit: head for the gate until it is open
        const g=H.S.map.flatMap((r,y)=>r.map((t,x)=>t==='g'?{x:x-1,y}:null)).find(Boolean);if(g&&lost.length)goal=g}
      if(u.heal&&u.kits&&H.healTarget(u)){const ap=u.ap;await H.act('heal');if(u.ap<ap)continue}
      const it=H.interact(u);if(it&&it!=='wire'){const ap=u.ap;await H.act('use');if(u.ap<ap)continue}
      const vis=foes.filter(e=>H.los(u,e)&&d(u,e)<=16).map(e=>({e,h:H.chance(u,e)})).sort((a,b)=>b.h.p-a.h.p);
      if(H.S.alarm&&u.ap===1){
        if(u.ammo===0){await H.act('reload');continue}
        if(vis.length&&vis[0].h.p>=30){await H.act('fire');H.S.target=vis[0].e;await H.confirm();continue}
        if(u.nades&&vis.length){await H.throwNade(vis[0].e.x,vis[0].e.y);if(u.ap===0)continue}
        await H.act('ow');continue}
      const R=H.reach(u,u.mob);let best=null;
      for(const[k,c]of R.D){if(!c)continue;const[x,y]=k.split(',').map(Number),pos={x,y};
        let sc=-d(pos,goal)*(H.S.alarm?1.5:3);
        if(!H.S.alarm){if(foes.some(e=>H.sees(e,pos)))sc-=1000}
        else for(const e of foes){if(!H.los(e,pos))continue;const cv=H.cover(pos,e);sc+=cv.val*.4-(cv.flanked||!cv.any?15:0)}
        sc+=Math.random();if(!best||sc>best.sc)best={x,y,sc}}
      const ap=u.ap;if(best)await H.moveTo(best.x,best.y);if(u.ap===ap)await H.act('hunker');
      await sl(2);
    }
    const S=H.S;
    return{mission:H.M.id,won:!!S.result?.ok,stuck:S.phase!=='over',turn:S.turn,saved:S.saved,why:S.result?.why||'',lost:S.units.filter(u=>u.side==='us'&&u.dead).length,L:{...S.L}};
  },restart);
}
