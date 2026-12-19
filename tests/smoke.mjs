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
  // the Jaffa Volunteers: their own units and sprites, no searchlight
  for(const m of ['snipers','jaffaArms']){
    const st=await page.evaluate(m=>{const H=window.__hl;H.newGame({mission:m,seed:5});const f=H.S.units.filter(u=>u.side==='gb');return{n:f.length,jaffa:f.every(u=>u.sprite.startsWith('char_jaffa_')),tower:H.M.tower}},m);
    check(st.n>=4&&st.jaffa&&st.tower===null,`${m}: ${st.n} Jaffa Volunteers, no searchlight`);
    const r=await playOne(page);check(!r.stuck,`${m}: a bot game ends (${r.won?'won':'lost'} on turn ${r.turn})`);
    await page.click('#again');
  }
  // every class and every enemy has a sprite sheet for each rank's uniform
  const miss=await page.evaluate(()=>{const H=window.__hl,need=[];for(const c of Object.values(H.CLASSES))for(const s of['recruit','veteran','leader'])need.push(`char_haganah_${c.look}_${s}`);
    for(const sd of Object.values(H.SIDES))for(const k of Object.values(sd.kinds))need.push(...k.look);return need.filter(id=>!H.SPRITE_META.sheets[id])});
  check(!miss.length,'every unit has a sprite sheet'+(miss.length?': missing '+miss.join(', '):''));
  // the Medic: first aid heals a hurt ally next to them, and gets a downed one back up
  const med=await page.evaluate(async()=>{const H=window.__hl;H.newGame({mission:'depot',seed:3});const U=H.S.units.filter(u=>u.side==='us'),m=U.find(u=>u.role==='Medic'),o=U.find(u=>u!==m);
    o.x=m.x+1;o.y=m.y;o.hp-=3;H.S.sel=m;const hp0=o.hp,k0=m.kits;await H.act('heal');const healed=o.hp-hp0,used=k0-m.kits;
    m.ap=2;o.hp=0;o.down=1;o.bleed=3;H.S.sel=m;await H.act('heal');return{healed,used,up:!o.down&&o.hp>0}});
  check(med.healed===3&&med.used===1,`medic: first aid heals ${med.healed} and uses a field dressing`);
  check(med.up,'medic: first aid gets a downed fighter back up');
  // portraits: the same operative always gets the same face, and faces differ
  // painted portraits: a roster of 12 gets 12 different faces, each of the operative's sex, kept for good
  const por=await page.evaluate(()=>{const H=window.__hl,ro=[];for(let i=0;i<12;i++)ro.push(H.newOp('Marksman',ro));const a=ro.map(o=>H.portrait(o,48)),b=ro.map(o=>H.portrait({...o},48));
   return{n:H.PORTRAITS.length,same:a.every((u,i)=>u&&u===b[i]),distinct:new Set(a).size,sex:ro.every(o=>!!H.PORTRAITS[o.por].f===!!o.f),old:!!H.portrait({id:'abc',f:true})}});
  check(por.n===36&&por.same&&por.distinct===12&&por.sex&&por.old,`portraits: ${por.n} painted, ${por.distinct} of 12 distinct in a roster, right sex ${por.sex}, stable ${por.same}`);
  // terrain pack: a stand-in pack (drawn here) is used for ground, walls and fences, and fences join up
  const ter=await page.evaluate(async()=>{const H=window.__hl,sheet=(w,h,cols,paint)=>{const c=document.createElement('canvas');c.width=w*cols;c.height=h*4;const g=c.getContext('2d');for(let r=0;r<4;r++)for(let k=0;k<cols;k++)paint(g,k*w,r*h,w,h,r,k);return c.toDataURL()};
   const dia=(g,x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w,y+h/2);g.lineTo(x+w/2,y+h);g.lineTo(x,y+h/2);g.fill()};
   const src={g:sheet(128,64,3,(g,x,y,w,h,r,k)=>dia(g,x,y,w,h,['#7a6a50','#806f55','#75664c'][k])),w:sheet(128,192,2,(g,x,y,w,h)=>{g.fillStyle='#c9bb9c';g.fillRect(x,y+60,w,100)}),
    fs:sheet(128,192,1,(g,x,y,w,h,r)=>{g.fillStyle='#555';g.fillRect(x+60,y+90,8,70)}),fc:sheet(128,192,1,(g,x,y,w,h)=>{g.fillStyle='#666';g.fillRect(x+40,y+90,8,70)})};
   const P=(sheet,cell,pivot,variants,map,extra={})=>({sheet,cell,pivot,variants,footprint:[1,1],map,...extra});
   H.setTerrain({tile:[128,64],pieces:{gr:P('g',[128,64],[64,32],3,'.'),fl:P('g',[128,64],[64,32],3,','),wa:P('w',[128,192],[64,160],2,'#'),fs:P('fs',[128,192],[64,160],1,'f',{joins:'straight'}),fc:P('fc',[128,192],[64,160],1,'f',{joins:'corner'})}},src);
   H.newGame({mission:'atlit',seed:4});await new Promise(r=>setTimeout(r,700));const drawn=H.TER_STATS.drawn;
   // fence joins on a hand-made patch of map
   const m=H.S.map;for(let y=0;y<5;y++)for(let x=0;x<5;x++)m[y][x]='.';m[1][1]=m[1][2]=m[1][3]='f';m[2][3]=m[3][3]='f';
   const j=[H.joinAt(2,1,'fgr#'),H.joinAt(3,1,'fgr#'),H.joinAt(3,2,'fgr#'),H.joinAt(1,1,'fgr#')];
   const corner=H.pieceAt('f',3,1),endp=H.pieceAt('f',1,1);
   H.setTerrain(null,{});H.newGame({mission:'depot',seed:5});
   return{drawn,j:j.map(o=>o.join+o.rot).join(' '),corner:corner&&corner.p.joins,endp:endp&&endp.p.joins+(endp.row-H.cam+4)%4}});
  check(ter.drawn>200&&ter.j==='straight0 corner1 straight1 end0'&&ter.corner==='corner'&&ter.endp==='straight0',`terrain pack: ${ter.drawn} pieces drawn; fence joins ${ter.j}; corner piece ${ter.corner}; open end falls back to ${ter.endp}`);
  // music: silent and error-free with no files; after a tap, a mood plays its track and skips missing ones
  await page.mouse.click(5,5);
  const mu=await page.evaluate(async()=>{const H=window.__hl,wait=ms=>new Promise(r=>setTimeout(r,ms));
   const wav=f=>{const n=8000*3,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n*2,1);w(8,'WAVEfmt ');b.setUint32(16,16,1);b.setUint16(20,1,1);b.setUint16(22,1,1);b.setUint32(24,8000,1);b.setUint32(28,16000,1);b.setUint16(32,2,1);b.setUint16(34,16,1);w(36,'data');b.setUint32(40,n*2,1);for(let i=0;i<n;i++)b.setInt16(44+i*2,Math.sin(i*f/8000*6.283)*3000,1);
    let s='';const u=new Uint8Array(b.buffer);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return'data:audio/wav;base64,'+btoa(s)};
   const ctx=!!H.mus.ctx;H.mus.extra={mus_stealth:wav(220),mus_alarm:wav(330),sting_alarm:wav(660)};H.mus.missing.clear();H.mus.mood=null;H.musMood('stealth');await wait(2500);
   const a={ctx,id:H.mus.cur&&H.mus.cur.id,playing:!!H.mus.cur&&!H.mus.cur.el.paused,curfewMissing:H.mus.missing.has('mus_curfew')};
   H.musSting('alarm');H.musMood('alarm');await wait(2500);a.alarm=H.mus.cur&&H.mus.cur.id;
   H.musMood('command');for(let i=0;i<40&&H.mus.cur;i++)await wait(250);a.command=H.mus.cur?H.mus.cur.id:'silent';H.mus.extra={};H.mus.mood=null;return a});
  check(mu.ctx&&mu.id==='mus_stealth'&&mu.playing&&mu.alarm==='mus_alarm'&&mu.command==='silent',`music: tap unlocks sound ${mu.ctx}; stealth plays ${mu.id} (${mu.playing?'playing':'not playing'}); alarm switches to ${mu.alarm}; command with no files is ${mu.command}`);
  // civilians wear the civilian sheets of their mission, and women wear women's
  for(const m of['landing','atlit','lockup']){
    const c=await page.evaluate(m=>{const H=window.__hl;H.newGame({mission:m,seed:3});const cs=H.S.units.filter(u=>u.side==='civ');return{n:cs.length,ok:cs.every(u=>u.sprite&&H.SPRITE_META.sheets[u.sprite]&&u.sprite.includes('woman')===!!u.f)}},m);
    check(c.n>0&&c.ok,`${m}: ${c.n} civilians, all with a sprite sheet that fits`)}
  // picking: every tile maps back to itself at all four camera angles
  for(let c=0;c<4;c++){
    const bad=await page.evaluate(()=>{const X=window.__hl,cv=document.getElementById('cv'),r=cv.getBoundingClientRect(),CW=cv.width/devicePixelRatio,CH=cv.height/devicePixelRatio;let bad=0;
      for(let y=0;y<13;y++)for(let x=0;x<20;x++){const[a,b]=X.iso(x,y),t=X.tileOf({clientX:r.left+a*r.width/CW,clientY:r.top+b*r.height/CH});if(t.x!==x||t.y!==y)bad++}return bad});
    check(bad===0,`camera angle ${c}: tile picking exact`);await page.click('#camR');await page.waitForTimeout(150);
  }
  // campaign: each playable operation launches its mission and reports back
  await page.click('#vHq');
  const jq=await page.evaluate(()=>{const H=window.__hl,q0=H.G.q,seen={early:new Set(),late:new Set()};for(const[q,k]of[[2,'early'],[9,'late']])for(let i=0;i<80;i++){H.G.q=q;H.G.rnd=null;seen[k].add(H.randOp().play)}H.G.q=q0;H.G.rnd=null;
    const j=id=>H.MISSIONS[id].side==='jaffa';return{early:[...seen.early].some(j),late:[...seen.late].some(j)}});
  check(!jq.early&&jq.late,'campaign offers Jaffa operations only from early 1948');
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
