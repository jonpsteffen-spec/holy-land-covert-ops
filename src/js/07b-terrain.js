/* Terrain art: modular pieces from the terrain pack (assets/terrain/, inlined by the build as TERRAIN_META and
 * TERRAIN_SRC; made by Astra to docs/terrain-brief-astra.md, conventions in the pack's README). Each sheet has a
 * column per variant, animation frame or world-fixed orientation, and a row per camera side. Any map letter the
 * pack has no piece for is drawn the old way, with flat shapes, so the game works with any part of it, or none.
 *
 * Pack conventions this follows:
 * - Row r is the scene with the world turned so that (x,y) becomes (y,-x) r times. Our camera turns the other
 *   way, so camera cam uses row (4-cam)%4. Columns are world-fixed: the camera never changes the column.
 * - Fences, sandbags and gates list a world connection mask per column: N(-y)=1, E(+x)=2, S(+y)=4, W(-x)=8.
 * - Shore pieces are water tiles with land on a named side (edge), in a corner (corner), or on two sides (inside).
 * - Gates: column 0 closed. The arms cache: column 0 under its tarpaulin. Targets (X): 0 intact, 1 damaged.
 * - The tower rises 256 px; its searchlight housing has 8 world yaw columns from +x toward +y.
 * Our extra keys: 'road' (the bottom row), 'tower', 't' and 't!' (a target before and after its charge). */
let TER_META=typeof TERRAIN_META!=='undefined'?TERRAIN_META:null,TER_SRC=typeof TERRAIN_SRC!=='undefined'?TERRAIN_SRC:{};
const TER_IMG={},TER_SCR={},TER_STATS={drawn:0};let terMemo=new Map(),terGround=null;
// tests and tools can swap in a pack at runtime
function setTerrain(meta,src){TER_META=meta;TER_SRC=src||{};terMemo=new Map();terGround=null;terLit=null;TER_PC.clear();for(const k in TER_IMG)delete TER_IMG[k]}
function terImg(sheet){let i=TER_IMG[sheet];if(!i){i=TER_IMG[sheet]=new Image();i.src=TER_SRC[sheet]||'';i.onload=()=>{terGround=null}}return i.complete&&i.naturalWidth?i:null}
const TER_KEY={t:'X','t!':'X',cache:'A',lamp:'L'};
// pieces drawn by special rules, never picked for their letter at random
const terSpecial=id=>/^(ground_road|tower|searchlight|lorry|refugee_ship|shore_|transition_|roof_|edge_)/.test(id)||id===TER_WET;
const TER_WET='ground_coast_wet';                       // sand next to the sea
const setOk=(p,set)=>!p.setting||p.setting==='all'||p.setting===set||(Array.isArray(p.setting)&&p.setting.includes(set));
const setOwn=(p,set)=>p.setting===set||(Array.isArray(p.setting)&&p.setting.includes(set));
// the pieces that can draw a key in this mission's setting (setting-specific ones win over general ones)
function piecesFor(key){if(!TER_META)return[];const set=M&&M.setting,mk=set+'|'+key;if(terMemo.has(mk))return terMemo.get(mk);
 const map=TER_KEY[key]||key,all=Object.entries(TER_META.pieces||{}).map(([id,p])=>({id,...p})).filter(p=>p.map===map&&TER_SRC[p.sheet]&&!terSpecial(p.id)&&setOk(p,set));
 const own=all.filter(p=>setOwn(p,set)),out=own.length?own:all;terMemo.set(mk,out);return out}
const terPiece=id=>TER_META&&TER_META.pieces&&TER_META.pieces[id]&&TER_SRC[TER_META.pieces[id].sheet]?{id,...TER_META.pieces[id]}:null;
const terHash=(x,y,k=0)=>{let h=Math.imul(x*374761393+y*668265263+k*2246822519+((M&&M.seed)|0),1274126177);h^=h>>>13;return(h>>>0)};
const terRow=()=>(4-cam)%4;
// one material per map for ground and walls, so tiles of the same surface meet cleanly
function terMaterial(key,ps){if(!ps.length)return null;if(key!=='c'&&key!=='X')return ps[terHash(7,key.charCodeAt(0),9)%ps.length];return null}
// world connection mask at x,y towards neighbours that are any of `links`
const D4M=[[0,-1,1],[1,0,2],[0,1,4],[-1,0,8]];
function maskAt(x,y,links){let m=0;for(const[dx,dy,b]of D4M)if(links.includes(terr(x+dx,y+dy)))m|=b;return m}
const LINKS={f:'fgr',s:'s',g:'#fg'};
function joinPiece(key,x,y){const ps=piecesFor(key).filter(p=>p.connections);if(!ps.length)return null;
 if(key==='g'){const m=maskAt(x,y,LINKS.g),p=ps.find(q=>q.axis===((m&10)||!(m&5)?'x':'y'))||ps[0];return{p,col:0}}
 const m=maskAt(x,y,LINKS[key]),pick_=mm=>{for(const p of ps){const i=p.connections.indexOf(mm);if(i>=0)return{p,col:i}}return null};
 // the exact join, else a straight run along whichever axis it touches, else a lone post
 return pick_(m)||pick_(m&10?10:m&5?5:0)||pick_(0)||{p:ps[0],col:0}}
// water: open sea, or a shore piece by where the land is
const isWet=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return true;const t=terr(x,y);return t==='w'||t==='b'};
function shorePiece(x,y){const L=(dx,dy)=>!isWet(x+dx,y+dy),n=L(0,-1),e=L(1,0),s=L(0,1),w=L(-1,0),by=(shape,land)=>Object.entries(TER_META.pieces).find(([id,p])=>id.startsWith('shore_')&&p.shape===shape&&p.land===land&&TER_SRC[p.sheet]);
 let f=null;const sides=[n&&'n',e&&'e',s&&'s',w&&'w'].filter(Boolean);
 if(sides.length===2&&!(n&&s)&&!(e&&w))f=by('inside',(n?'n':'s')+(e?'e':'w'));
 else if(sides.length)f=by('edge',sides[0]);
 else{const d=[L(-1,-1)&&'nw',L(1,-1)&&'ne',L(1,1)&&'se',L(-1,1)&&'sw'].filter(Boolean);if(d.length)f=by('corner',d[0])}
 return f?{id:f[0],...f[1]}:terPiece('water_sea')}
// pick the piece and sheet column for a key at x,y (null if the pack has none)
function pieceAt(key,x,y,now=0){if(!TER_META)return null;let p=null,col=0;if(key==='cache')key='A';if(key==='lamp')key='L';
 if(key==='w'){p=shorePiece(x,y);if(!p)return null}
 else if(key==='road'){p=terPiece('ground_road');if(!p)return null;col=terHash(x,y,3)%(p.variants||1)}
 else if(key==='tower'){p=terPiece('tower');if(!p)return null}
 else if(LINKS[key]&&piecesFor(key).some(q=>q.connections)){const j=joinPiece(key,x,y);if(!j)return null;({p,col}=j)}
 else{let ps=piecesFor(key);if(!ps.length)return null;
  if(key==='.'&&M.setting==='coast'&&terPiece(TER_WET)){let near=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&x+dx>=0&&x+dx<W&&y+dy>=0&&y+dy<H&&isWet(x+dx,y+dy))near=1;if(near)ps=[terPiece(TER_WET)]}
  p=terMaterial(key,ps)||ps[terHash(x,y,2)%ps.length];
  const n=p.variants||1;col=key==='t'||key==='A'?0:key==='t!'?1:key==='#'?(terHash(x,y,4)%3?0:terHash(x,y,3)%n):terHash(x,y,3)%n}
 if(p.frames)col=Math.floor(now/((p.seconds||2.4)*1000/p.frames))%p.frames;
 return{p,col,row:terRow()}}
const terTint=c=>`rgb(${c.map(v=>Math.min(255,v*255)|0)})`;
/* The ground: every land tile drawn once at the pack's own size (128 px tiles) on an offscreen canvas, then
 * scaled onto the scene in one go, which avoids cracks between tiles. Rebuilt when the map, camera or a sheet
 * changes. Lighting is laid over it per tile each frame; water is drawn per frame because it moves. */
function groundLayer(){if(!TER_META)return null;const key=M.seed+'|'+M.id+'|'+cam;if(terGround&&terGround.key===key)return terGround.ok?terGround:null;
 const k=128/TW,cv_=terGround&&terGround.cv||document.createElement('canvas');cv_.width=Math.ceil(CWd*k);cv_.height=Math.ceil(CHt*k);const g=cv_.getContext('2d');g.clearRect(0,0,cv_.width,cv_.height);let n=0,miss=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const gk=groundKey(x,y);if(gk==='w')continue;const a=pieceAt(gk,x,y)||(gk==='road'?pieceAt('.',x,y):null);if(!a)continue;const img=terImg(a.p.sheet);if(!img){miss++;continue}
  const[X,Y]=iso(x,y),[cw,ch]=a.p.cell,[px,py]=a.p.pivot;g.drawImage(img,a.col*cw,a.row*ch,cw,ch,Math.round(X*k-px),Math.round(Y*k-py),cw,ch);n++}
 terGround={key:miss?'':key,cv:cv_,ok:n>0};return n?terGround:null}
/* The lit ground at screen resolution: the ground layer scaled down once, with the light laid over each tile.
 * Remade only when the light map, the layer or the screen size changes (the searchlight's sweep does that, a
 * quiet turn doesn't), so most frames draw it with a single copy. */
let terLit=null;
function litGround(LM){const GL=groundLayer();if(!GL)return null;const dpr=devicePixelRatio||1,w=Math.ceil(CWd*dpr),h=Math.ceil(CHt*dpr);
 if(terLit&&terLit.LM===LM&&terLit.GL===GL&&terLit.key===GL.key&&terLit.w===w&&terLit.h===h)return terLit.cv;
 const cv_=terLit&&terLit.cv||document.createElement('canvas');if(cv_.width!==w||cv_.height!==h){cv_.width=w;cv_.height=h}
 const g=cv_.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingQuality='high';g.drawImage(GL.cv,0,0,GL.cv.width*TW/128*dpr,GL.cv.height*TW/128*dpr);
 g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='multiply';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(groundKey(x,y)!=='w'){const[X,Y]=iso(x,y);g.beginPath();g.moveTo(X,Y-TW/4);g.lineTo(X+TW/2,Y);g.lineTo(X,Y+TW/4);g.lineTo(X-TW/2,Y);g.closePath();g.fillStyle=terTint(LM[y*W+x].c);g.fill()}
 g.globalCompositeOperation='destination-in';g.drawImage(GL.cv,0,0,GL.cv.width*TW/128,GL.cv.height*TW/128);g.globalCompositeOperation='source-over';
 terLit={LM,GL,key:GL.key,w,h,cv:cv_};return cv_}
function groundKey(x,y){const tt=terr(x,y);return tt==='w'||tt==='b'?'w':M.inside[y][x]?',':y===H-1?'road':'.'}
// lays the scene's light over one ground tile
function lightTile(x,y,c){dia(x,y);cx.fillStyle=terTint(c);cx.fill()}
// draws a single ground-level piece straight onto the scene, then lights it (water, which animates)
function drawGround(key,x,y,c,now){const a=pieceAt(key,x,y,now);if(!a)return false;const img=terImg(a.p.sheet);if(!img)return false;
 const[cw,ch]=a.p.cell,[px,py]=a.p.pivot,sc=TW/TER_META.tile[0],[X,Y]=iso(x,y);
 cx.drawImage(img,a.col*cw,a.row*ch,cw,ch,X-px*sc,Y-py*sc,cw*sc+.6,ch*sc+.6);
 cx.save();cx.globalCompositeOperation='multiply';lightTile(x,y,c);cx.restore();TER_STATS.drawn++;return true}
/* Draws a standing piece (wall, prop, lamp...), tinted by its tile's light like the character sprites. The
 * tinted, scaled bitmap is kept per tile and reused until its light, piece or scale changes. */
const TER_PC=new Map();
function drawPiece(key,x,y,c,now,lift=0,force){const a=force||pieceAt(key,x,y,now);if(!a)return false;const img=terImg(a.p.sheet);if(!img)return false;
 const[cw,ch]=a.p.cell,[px,py]=a.p.pivot,sc=TW/TER_META.tile[0],[X,Y]=iso(x,y),dpr=devicePixelRatio||1,tint=terTint(c),
  sig=a.p.sheet+'|'+a.col+'|'+a.row+'|'+tint+'|'+TW+'|'+dpr,ck=key+'@'+x+','+y;
 let e=TER_PC.get(ck);
 if(!e||e.sig!==sig){const w=Math.max(1,Math.ceil(cw*sc*dpr)),h=Math.max(1,Math.ceil(ch*sc*dpr));const cv_=e&&e.cv.width===w&&e.cv.height===h?e.cv:document.createElement('canvas');cv_.width=w;cv_.height=h;
  const g=cv_.getContext('2d');g.clearRect(0,0,w,h);g.imageSmoothingQuality='high';g.drawImage(img,a.col*cw,a.row*ch,cw,ch,0,0,w,h);
  g.globalCompositeOperation='multiply';g.fillStyle=tint;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='destination-in';g.drawImage(img,a.col*cw,a.row*ch,cw,ch,0,0,w,h);g.globalCompositeOperation='source-over';
  e={sig,cv:cv_};TER_PC.set(ck,e)}
 cx.drawImage(e.cv,X-px*sc,Y-(py+lift)*sc,cw*sc,ch*sc);TER_STATS.drawn++;return true}
// the searchlight housing on the tower, turned to the beam (8 world directions); returns the lens on screen
function drawSearchlight(c,ang){const p=terPiece('searchlight'),t=terPiece('tower');if(!p||!t||!TOWER)return null;
 const col=((Math.round(ang/(Math.PI/4))%8)+8)%8,row=terRow();if(!drawPiece('searchlight',TOWER.x,TOWER.y,c,0,t.height||256,{p,col,row}))return null;
 const sc=TW/TER_META.tile[0],[X,Y]=iso(TOWER.x,TOWER.y),l=p.lens&&p.lens[row]&&p.lens[row][col];
 return l?[X+(l[0]-p.pivot[0])*sc,Y+(l[1]-p.pivot[1]-(t.height||256))*sc]:null}
// where a lamp's bulb is on screen, for its glow: from the piece if the pack gives one
function lampBulb(l){const[X,Y]=iso(l.x,l.y),a=pieceAt('L',l.x,l.y);
 if(a&&a.p.bulb){const[px,py]=a.p.pivot,b=a.p.bulb[a.row]||a.p.bulb[0],sc=TW/TER_META.tile[0];return[X+(b[0]-px)*sc,Y+(b[1]-py)*sc]}
 return[X+TW*.15,Y-TW*1.05]}
