/* Terrain art: modular pieces from the terrain pack (assets/terrain/, inlined by the build as TERRAIN_META
 * and TERRAIN_SRC; see docs/terrain-brief-astra.md). Each piece draws one map letter, for one setting or all.
 * A sheet has a column per variant (or per animation frame) and a row per camera side. Any letter with no
 * piece is drawn the old way, with flat shapes, so the game works with any part of the pack, or none.
 *
 * Keys besides the map letters: 'road' (the bottom row outdoors), 'tower' (the searchlight tower's wall),
 * 'L' lamps, 'A' the arms cache, 't!' a sabotage target once its charge is set, 'r' wire after it's cut.
 * Joins: fence, sandbag and gate pieces say which connection they draw (straight, corner, t, end, post).
 * Grid directions are numbered 0 +x, 1 +y, 2 -x, 3 -y. Turned 0, a straight piece runs along x, a corner
 * joins +x and +y, a t joins +x, +y and -x, and an end joins +x. A piece turned r is drawn from sheet row
 * (cam + r) % 4. Check that convention against the pack's check render when it arrives. */
let TER_META=typeof TERRAIN_META!=='undefined'?TERRAIN_META:null,TER_SRC=typeof TERRAIN_SRC!=='undefined'?TERRAIN_SRC:{};
const TER_IMG={},TER_SCR={},TER_STATS={drawn:0};let terMemo=new Map();
// tests and tools can swap in a pack at runtime
function setTerrain(meta,src){TER_META=meta;TER_SRC=src||{};terMemo=new Map();for(const k in TER_IMG)delete TER_IMG[k]}
function terImg(sheet){let i=TER_IMG[sheet];if(!i){i=TER_IMG[sheet]=new Image();i.src=TER_SRC[sheet]||''}return i.complete&&i.naturalWidth?i:null}
// the pieces that draw a key in this mission's setting (setting-specific ones win over general ones)
function piecesFor(key){if(!TER_META)return[];const set=M&&M.setting,mk=set+'|'+key;if(terMemo.has(mk))return terMemo.get(mk);
 const all=Object.entries(TER_META.pieces||{}).map(([id,p])=>({id,...p})).filter(p=>(p.map===key||p.map===TER_ALIAS[key])&&TER_SRC[p.sheet]);
 const own=all.filter(p=>p.setting===set),out=own.length?own:all.filter(p=>!p.setting);terMemo.set(mk,out);return out}
const terHash=(x,y,k=0)=>{let h=Math.imul(x*374761393+y*668265263+k*2246822519+((M&&M.seed)|0),1274126177);h^=h>>>13;return(h>>>0)};
const TER_ALIAS={lamp:'L',cache:'A'};   // the brief's map letters for these
const D4N=[[1,0],[0,1],[-1,0],[0,-1]];
// how a joining piece at x,y connects to the same kind of thing around it: {join, rot}
function joinAt(x,y,links){const on=D4N.map(([dx,dy])=>links.includes(terr(x+dx,y+dy))),n=on.filter(Boolean).length;
 if(n===2&&on[0]===on[2])return{join:'straight',rot:on[0]?0:1};
 if(n===2){for(let r=0;r<4;r++)if(on[r]&&on[(r+1)%4])return{join:'corner',rot:r}}
 if(n===3)return{join:'t',rot:(on.indexOf(false)+1)%4};
 if(n===1){const r=on.indexOf(true);return{join:'end',rot:r,alt:{join:'straight',rot:r%2}}}
 return{join:'post',rot:0}}
const JOINS={f:'fgr#',s:'s',g:'#fg'};
// pick the piece, sheet column and row for a key at x,y (null if the pack has none)
function pieceAt(key,x,y,now=0){const ps=piecesFor(key);if(!ps.length)return null;let p=null,rot=0;
 const jn=JOINS[key];if(jn&&ps.some(q=>q.joins)){const j=joinAt(x,y,jn),by=w=>ps.filter(q=>q.joins===w);
  let c=by(j.join);rot=j.rot;if(!c.length&&j.alt){c=by(j.alt.join);rot=j.alt.rot}if(!c.length){c=by('straight');rot=j.rot%2}if(!c.length)c=ps;p=c[terHash(x,y,1)%c.length]}
 else p=ps[terHash(x,y,2)%ps.length];
 const n=p.variants||1,col=p.frames?Math.floor(now/((p.seconds||2)*1000/p.frames))%p.frames:terHash(x,y,3)%n;
 return{p,col,row:(cam+rot)%4}}
// draws a ground piece: the light map tints it by multiplying the tile's diamond
function drawGround(key,x,y,c,now){const a=pieceAt(key,x,y,now);if(!a)return false;const img=terImg(a.p.sheet);if(!img)return false;
 const[cw,ch]=a.p.cell||TER_META.tile,[px,py]=a.p.pivot||[cw/2,ch/2],sc=TW/TER_META.tile[0],[X,Y]=iso(x,y);
 cx.drawImage(img,a.col*cw,a.row*ch,cw,ch,X-px*sc,Y-py*sc,cw*sc,ch*sc);
 cx.save();cx.globalCompositeOperation='multiply';dia(x,y);cx.fillStyle=`rgb(${c.map(v=>Math.min(255,v*255)|0)})`;cx.fill();cx.restore();TER_STATS.drawn++;return true}
// draws a standing piece (wall, prop, lamp...), tinted on a scratch canvas like the character sprites
function drawPiece(key,x,y,c,now){const a=pieceAt(key,x,y,now);if(!a)return false;const img=terImg(a.p.sheet);if(!img)return false;
 const[cw,ch]=a.p.cell||[TER_META.tile[0],TER_META.tile[0]*1.5],[px,py]=a.p.pivot||[cw/2,ch-cw/4],sc=TW/TER_META.tile[0],[X,Y]=iso(x,y),k=cw+'x'+ch;
 let s=TER_SCR[k];if(!s){const cv_=document.createElement('canvas');cv_.width=cw;cv_.height=ch;s=TER_SCR[k]={cv:cv_,g:cv_.getContext('2d')}}
 const g=s.g;g.clearRect(0,0,cw,ch);g.drawImage(img,a.col*cw,a.row*ch,cw,ch,0,0,cw,ch);
 g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${c.map(v=>Math.min(255,v*255)|0)})`;g.fillRect(0,0,cw,ch);
 g.globalCompositeOperation='destination-in';g.drawImage(img,a.col*cw,a.row*ch,cw,ch,0,0,cw,ch);g.globalCompositeOperation='source-over';
 cx.drawImage(s.cv,X-px*sc,Y-py*sc,cw*sc,ch*sc);TER_STATS.drawn++;return true}
// where a lamp's bulb is on screen, for its glow: from the piece if the pack gives one
function lampBulb(l){const[X,Y]=iso(l.x,l.y),a=pieceAt('lamp',l.x,l.y);
 if(a&&a.p.bulb){const[cw,ch]=a.p.cell,[px,py]=a.p.pivot,b=a.p.bulb[a.row]||a.p.bulb[0],sc=TW/TER_META.tile[0];return[X+(b[0]-px)*sc,Y+(b[1]-py)*sc]}
 return[X+TW*.15,Y-TW*1.05]}
