let TW=56,OX=0,OY=0,CWd=0,CHt=0;
const mob=()=>matchMedia('(max-width:760px)').matches;
function size(){const w=$('wrap').clientWidth||900;TW=mob()?44:Math.max(24,Math.min(96,Math.floor(w/((W+H)/2))));OX=(cam%2?W:H)*TW/2;OY=TW*1.5;CWd=(W+H)*TW/2;CHt=OY+(W+H)*TW/4+TW*.4;
 const dpr=devicePixelRatio||1;cv.width=CWd*dpr;cv.height=CHt*dpr;cv.style.aspectRatio=CWd+'/'+CHt;cv.style.width=mob()?CWd+'px':'';cx.setTransform(dpr,0,0,dpr,0,0);TS=TW}
let cam=0;try{cam=+localStorage.getItem('hlco-cam')||0}catch(e){}
const rv=(x,y)=>cam===1?[H-1-y,x]:cam===2?[W-1-x,H-1-y]:cam===3?[y,W-1-x]:[x,y];
const rd=(dx,dy)=>cam===1?[-dy,dx]:cam===2?[-dx,-dy]:cam===3?[dy,-dx]:[dx,dy];
const dep=(x,y)=>{const[a,b]=rv(x,y);return a+b};
const iso=(x,y)=>{const[a,b]=rv(x,y);return[OX+(a-b)*TW/2,OY+(a+b+1)*TW/4]};
function turn(k){cam=(cam+k+4)%4;try{localStorage.setItem('hlco-cam',cam)}catch(e){}size();ui.last=null;if(S)ui()}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const hc=new Map();const hx=h=>hc.get(h)||(hc.set(h,hex(h)),hc.get(h));
function lc(h,c,k=1,a=1){const v=hx(h);return`rgba(${Math.min(255,v[0]*c[0]*k)|0},${Math.min(255,v[1]*c[1]*k)|0},${Math.min(255,v[2]*c[2]*k)|0},${a})`}
function dia(x,y,lift=0,s=1){const[X,Y]=iso(x,y);cx.beginPath();cx.moveTo(X,Y-TW/4*s-lift);cx.lineTo(X+TW/2*s,Y-lift);cx.lineTo(X,Y+TW/4*s-lift);cx.lineTo(X-TW/2*s,Y-lift);cx.closePath()}
function block(x,y,h,top,left,right,c,s=1){const[X,Y]=iso(x,y),w=TW/2*s,q=TW/4*s;
 cx.fillStyle=lc(left,c,.8);cx.beginPath();cx.moveTo(X-w,Y-h);cx.lineTo(X,Y+q-h);cx.lineTo(X,Y+q);cx.lineTo(X-w,Y);cx.fill();
 cx.fillStyle=lc(right,c,.6);cx.beginPath();cx.moveTo(X+w,Y-h);cx.lineTo(X,Y+q-h);cx.lineTo(X,Y+q);cx.lineTo(X+w,Y);cx.fill();
 cx.fillStyle=lc(top,c,1.1);cx.beginPath();cx.moveTo(X,Y-q-h);cx.lineTo(X+w,Y-h);cx.lineTo(X,Y+q-h);cx.lineTo(X-w,Y-h);cx.fill();return[X,Y]}
function shield(x,y,dir,full){const[X,Y]=iso(x+dir[0]*.38,y+dir[1]*.38),s=TW*.16,yy=Y-TW*.25;cx.fillStyle=full?'#7cc6b8':'#7cc6b8';cx.strokeStyle='#0c0b09';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(X-s/2,yy-s/2);cx.lineTo(X+s/2,yy-s/2);cx.lineTo(X+s/2,yy);cx.lineTo(X,yy+s*.7);cx.lineTo(X-s/2,yy);cx.closePath();cx.fill();cx.stroke();if(!full){cx.fillStyle='#211d17';cx.fillRect(X-s/2+1,yy-s/2+1,s/2-1,s*1.1)}}
/* Character sprites: sheets rendered from the 3D models, one row per facing (N, NE, E ... NW, as the
 * camera sees it) and one column per frame. The scene's light at the unit's tile tints the frame. */
// one scratch canvas, sized once: resizing a canvas on every draw is slow on iPhone Safari
const SPR={},SPR_C=document.createElement('canvas'),SPR_X=SPR_C.getContext('2d');if(SPRITE_META)[SPR_C.width,SPR_C.height]=SPRITE_META.frame;
function sprite(id){if(!SPRITE_META||!SPRITE_SRC[id])return null;let s=SPR[id];
 if(!s){s=SPR[id]={img:new Image(),fl:new Image(),meta:SPRITE_META.sheets[id]};s.img.src=SPRITE_SRC[id];if(SPRITE_SRC[id+'_flash'])s.fl.src=SPRITE_SRC[id+'_flash']}
 return s.img.complete&&s.img.naturalWidth?s:null}
// facing on the grid, turned with the camera, to a sheet row: grid +x is screen SE, +x+y is S
function spriteRow(face){const[fx,fy]=rd(...face);if(!fx&&!fy)return 4;return(3+Math.round(Math.atan2(fy,fx)/(Math.PI/4))+16)%8}
function spriteFrame(u,s,now){const A=s.meta.anims,at=(k,t,loop)=>{if(!A[k])k='idle';const[f,n,sec]=A[k],i=Math.floor(t/1000/sec*n);return[k,f+(loop?((i%n)+n)%n:Math.min(n-1,i))]};
 const ph=(u.id.charCodeAt(u.id.length-1)%7)*230;
 if(u.dead)return at('death',now-(u.deadT||0),0);
 if(u.down)return at('death',1e9,0);
 if(u.anim&&A[u.anim.k]&&now-u.anim.t0<A[u.anim.k][2]*1000)return at(u.anim.k,now-u.anim.t0,0);
 if(Math.abs(u.rx-u.x)+Math.abs(u.ry-u.y)>.03)return at(u.carry&&A.carry_box?'carry_box':'walk',now+ph,1);
 if(u.carry&&A.carry_box)return[0,A.carry_box[0]];
 if(u.hunk)return at('crouch',1e9,0);
 // civilians not yet reached by the squad cower once the alarm is up
 if(u.side==='civ'&&A.cower&&!u.contact&&S.alarm)return at('cower',now+ph,1);
 if(u.ow)return at('aim_rifle',now+ph,1);
 return at('idle',now+ph,1)}
function drawSprite(u,s,X,Y,L,ghost,now){const[FW,FH]=SPRITE_META.frame,[PX,PY]=SPRITE_META.pivot,row=spriteRow(u.face),[k,col]=spriteFrame(u,s,now);
 let oy=0;if(k==='death')for(const o of s.meta.offsets)if(o[0]===col&&o[1]===row)oy=o[3];
 const sc=TW/50,dx=X-PX*sc,dy=Y-(PY+oy)*sc;
 SPR_X.clearRect(0,0,FW,FH);SPR_X.drawImage(s.img,col*FW,row*FH,FW,FH,0,0,FW,FH);
 SPR_X.globalCompositeOperation='multiply';SPR_X.fillStyle=`rgb(${L.map(v=>Math.min(255,v*255)|0)})`;SPR_X.fillRect(0,0,FW,FH);
 SPR_X.globalCompositeOperation='destination-in';SPR_X.drawImage(s.img,col*FW,row*FH,FW,FH,0,0,FW,FH);SPR_X.globalCompositeOperation='source-over';
 cx.save();cx.imageSmoothingEnabled=false;if(ghost)cx.globalAlpha=.28;cx.drawImage(SPR_C,dx,dy,FW*sc,FH*sc);
 if(k==='fire'&&s.fl.naturalWidth&&!ghost){cx.globalCompositeOperation='lighter';cx.drawImage(s.fl,(col-A_FIRE(s))*FW,row*FH,FW,FH,dx,dy,FW*sc,FH*sc)}
 cx.restore()}
const A_FIRE=s=>s.meta.anims.fire[0];
function drawUnit(u,c,ghost){const s=u.sprite&&sprite(u.sprite);if(!s)return drawUnitVec(u,c,ghost);
 const now=performance.now(),[X,Y]=iso(u.rx,u.ry),k=TW/46,us_=u.side==='us',cv_=u.side==='civ';
 const L=ghost?[.9,.9,.9]:c.map((v,i)=>Math.max(v,us_?[.62,.66,.74][i]:[.5,.52,.6][i]));
 if(u.dead&&ghost)return;
 if(u.dead){const t=Math.min(1,(now-(u.deadT||0))/900);cx.fillStyle=`rgba(74,15,8,${.8*t})`;cx.beginPath();cx.ellipse(X,Y+2*k,15*k,6*k,0,0,7);cx.fill();drawSprite(u,s,X,Y,L.map(v=>v*.85),0,now);return}
 cx.save();if(ghost)cx.globalAlpha=.28;
 cx.fillStyle='#0009';cx.beginPath();cx.ellipse(X,Y+1*k,12*k,5.5*k,0,0,7);cx.fill();
 if(u===S.sel&&S.phase==='player'&&!ghost){cx.strokeStyle='#e8c66a';cx.lineWidth=2;cx.beginPath();cx.ellipse(X,Y+1,16*k,8*k,0,0,7);cx.stroke()}
 cx.strokeStyle=cv_?'#d8cfbc':us_?'#7cc6b8':'#e0502f';cx.lineWidth=1.5;cx.beginPath();cx.ellipse(X,Y+1,12*k,6*k,0,0,7);cx.stroke();cx.restore();
 drawSprite(u,s,X,Y,L,ghost,now);if(ghost)return;
 cx.save();
 if(u.down){cx.fillStyle=u.stab?'#7cc6b8':'#e0502f';cx.font=`700 ${12*k+2}px IBM Plex Sans`;cx.textAlign='center';cx.fillText(u.stab?'stable':'bleeding '+u.bleed,X,Y-20*k);cx.restore();return}
 if(us_&&u.rank){cx.strokeStyle='#e8c66a';cx.lineWidth=1.5;for(let i=0;i<u.rank;i++){const cy=Y-64*k-i*4*k;cx.beginPath();cx.moveTo(X-5*k,cy+3*k);cx.lineTo(X,cy);cx.lineTo(X+5*k,cy+3*k);cx.stroke()}}
 const hw=26*k,pw=hw/u.max;for(let i=0;i<u.max;i++){cx.fillStyle=i<u.hp?(cv_?'#d8cfbc':us_?'#7cc6b8':'#e0502f'):'#3a332a';cx.fillRect(X-hw/2+i*pw+.5,Y-58*k,pw-1,4*k)}
 const tags=[u.ow&&'OW',u.hunk&&'HK',u.supBy&&'SUP',u.carry&&'CACHE'].filter(Boolean).join(' ');if(tags){cx.fillStyle='#e8c66a';cx.font=`700 ${Math.max(10,11*k)}px IBM Plex Sans`;cx.textAlign='center';cx.strokeStyle='#0c0b09';cx.lineWidth=3;const ty=Y-(u.rank?68+u.rank*4:63)*k;cx.strokeText(tags,X,ty);cx.fillText(tags,X,ty)}
 cx.restore()}
function drawUnitVec(u,c,ghost){const[X,Y]=iso(u.rx,u.ry),k=TW/46,us_=u.side!=='gb',cv_=u.side==='civ';
 const L=ghost?[.9,.9,.9]:c.map((v,i)=>Math.max(v,us_?[.5,.55,.6][i]:[.4,.42,.48][i]));
 const fv=rd(...u.face),sd=Math.sign((fv[0]-fv[1])||1),fall=u.dead?Math.min(1,(performance.now()-(u.deadT||0))/450):0;
 if(u.dead&&fall>=1){if(ghost)return;cx.save();cx.fillStyle='#4a0f08cc';cx.beginPath();cx.ellipse(X+3*k*sd,Y,17*k,7*k,0,0,7);cx.fill();
  cx.fillStyle=lc(us_?'#a8976d':'#7d6c45',L,.7);cx.beginPath();cx.ellipse(X-2*k*sd,Y-3*k,13*k,4.5*k,.15*sd,0,7);cx.fill();
  cx.fillStyle=lc('#c9a27e',L,.7);cx.beginPath();cx.arc(X+11*k*sd,Y-4*k,4.5*k,0,7);cx.fill();
  cx.fillStyle=lc(us_?'#8c9a6c':'#545a3a',L,.7);cx.beginPath();cx.ellipse(X+18*k*sd,Y+1*k,us_?4*k:7*k,2.5*k,0,0,7);cx.fill();
  cx.strokeStyle=lc('#2a2118',L,.8);cx.lineWidth=2.5*k;cx.beginPath();cx.moveTo(X-14*k*sd,Y+4*k);cx.lineTo(X+4*k*sd,Y+6*k);cx.stroke();cx.restore();return}
 if(u.dead&&ghost)return;
 cx.save();if(ghost)cx.globalAlpha=.28;if(u.dead){cx.translate(X,Y);cx.rotate(sd*fall*1.45);cx.translate(-X,-Y)}
 cx.fillStyle='#0008';cx.beginPath();cx.ellipse(X,Y+2*k,11*k,5*k,0,0,7);cx.fill();
 if(u===S.sel&&S.phase==='player'&&!ghost){cx.strokeStyle='#e8c66a';cx.lineWidth=2;cx.beginPath();cx.ellipse(X,Y+1,16*k,8*k,0,0,7);cx.stroke()}
 if(u.down){cx.fillStyle=lc('#9b8a6a',L);cx.beginPath();cx.ellipse(X,Y-3*k,13*k,5*k,.3*sd,0,7);cx.fill();cx.fillStyle=lc('#c9a27e',L);cx.beginPath();cx.arc(X+10*k*sd,Y-5*k,4*k,0,7);cx.fill();
  cx.fillStyle=u.stab?'#7cc6b8':'#e0502f';cx.font=`700 ${12*k+2}px IBM Plex Sans`;cx.textAlign='center';cx.fillText(u.stab?'stable':'bleeding '+u.bleed,X,Y-14*k);cx.restore();return}
 const body=cv_?'#4f5866':us_?'#a8976d':'#7d6c45',trou=cv_?'#3d3a36':us_?'#6d6450':'#5f5235';
 cx.fillStyle=lc(trou,L);cx.fillRect(X-5*k,Y-12*k,4*k,12*k);cx.fillRect(X+1*k,Y-12*k,4*k,12*k);
 cx.fillStyle=lc(body,L);cx.beginPath();cx.roundRect(X-7*k,Y-27*k,14*k,16*k,4*k);cx.fill();
 if(!cv_){cx.strokeStyle=lc('#2a2118',L);cx.lineWidth=3*k;cx.beginPath();cx.moveTo(X+2*k*sd,Y-19*k);cx.lineTo(X+17*k*sd,Y-22*k);cx.stroke()}
 cx.fillStyle=lc('#c9a27e',L);cx.beginPath();cx.arc(X,Y-32*k,5.5*k,0,7);cx.fill();
 if(cv_){cx.fillStyle=lc(u.id.slice(3)%3?'#3a3530':'#b9a27a',L);cx.beginPath();cx.arc(X,Y-34*k,5.8*k,Math.PI,0);cx.fill()}
 else if(us_){cx.fillStyle=lc('#8c9a6c',L);cx.beginPath();cx.moveTo(X-6.5*k,Y-33*k);cx.quadraticCurveTo(X,Y-44*k,X+6.5*k,Y-33*k);cx.fill()}
 else{cx.fillStyle=lc('#545a3a',L);cx.beginPath();cx.ellipse(X,Y-35*k,10*k,3*k,0,0,7);cx.fill();cx.beginPath();cx.arc(X,Y-35*k,5.5*k,Math.PI,0);cx.fill()}
 cx.strokeStyle=cv_?'#d8cfbc':us_?'#7cc6b8':'#e0502f';cx.lineWidth=1.5;cx.beginPath();cx.ellipse(X,Y+1,12*k,6*k,0,0,7);cx.stroke();
 if(!u.dead){cx.globalAlpha=1;if(us_&&u.rank){cx.strokeStyle='#e8c66a';cx.lineWidth=1.5;for(let i=0;i<u.rank;i++){const cy=Y-58*k-i*4*k;cx.beginPath();cx.moveTo(X-5*k,cy+3*k);cx.lineTo(X,cy);cx.lineTo(X+5*k,cy+3*k);cx.stroke()}}const hw=26*k,pw=hw/u.max;for(let i=0;i<u.max;i++){cx.fillStyle=i<u.hp?(cv_?'#d8cfbc':us_?'#7cc6b8':'#e0502f'):'#3a332a';cx.fillRect(X-hw/2+i*pw+.5,Y-52*k,pw-1,4*k)}
  const tags=[u.ow&&'OW',u.hunk&&'HK',u.supBy&&'SUP',u.carry&&'CACHE'].filter(Boolean).join(' ');if(tags){cx.fillStyle='#e8c66a';cx.font=`700 ${Math.max(10,11*k)}px IBM Plex Sans`;cx.textAlign='center';cx.fillText(tags,X,Y-(u.rank?62+u.rank*4:57)*k)}}
 cx.restore()}
let terLens=null;
function draw(now){
 terLens=null;
 const dt=Math.min(100,now-(draw.l||now));draw.l=now;
 const tgtA=BEAM[S.beamI%BEAM.length]||0;S.beamR=S.beamR==null?tgtA:S.beamR+(tgtA-S.beamR)*Math.min(1,dt/500);const LM=lightMap(+S.beamR.toFixed(2),S.alarm);
 for(const u of S.units){if(u.rx==null){u.rx=u.x;u.ry=u.y}u.rx+=(u.x-u.rx)*Math.min(1,dt/70);u.ry+=(u.y-u.ry)*Math.min(1,dt/70)}
 cx.save();cx.fillStyle='#07080b';cx.fillRect(0,0,CWd,CHt);if(shake){cx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.85;if(shake<.5)shake=0}
 const u=S.sel,pl=S.phase==='player'&&!S.busy&&u&&alive(u);
 // floors: the terrain pack's ground layer, lit tile by tile, or flat shapes without it
 const GL=litGround(LM);if(GL)cx.drawImage(GL,0,0,CWd,CHt);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=LM[y*W+x].c,tt=terr(x,y),gk=groundKey(x,y);
  if(gk==='w'?drawGround('w',x,y,c,now):GL){dia(x,y);cx.strokeStyle='#0000001a';cx.lineWidth=1;cx.stroke()}
  else{dia(x,y);if(tt==='w'||tt==='b'){const sh=Math.sin(now/700+x*1.3+y*.7)*.5+.5;cx.fillStyle=lc(sh>.8?'#2d4658':'#223848',c);cx.fill();cx.strokeStyle='#ffffff10';cx.stroke()}
  else{cx.fillStyle=lc(M.floor(x,y),c);cx.fill();cx.strokeStyle=lc('#3e382f',c,1,.5);cx.lineWidth=1;cx.stroke()}}
  if(isEvac(x,y)){dia(x,y);cx.fillStyle='#7cc6b830';cx.fill()}}
 // floor overlays
 if(!S.alarm&&S.phase!=='over'){cx.strokeStyle='#e0502f88';cx.fillStyle='#e0502f22';cx.lineWidth=1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(terr(x,y)!=='#'&&(foes().some(e=>(x!==e.x||y!==e.y)&&sees(e,{x,y}))||inBeam({x,y}))){dia(x,y,0,.9);cx.fill();cx.stroke()}}
 let R=null;if(pl&&u.ap>0&&S.mode==='move'){R=reach(u,u.mob*u.ap);for(const[k,c]of R.D){if(!c)continue;const[x,y]=k.split(',').map(Number);dia(x,y,0,.92);cx.fillStyle=c<=u.mob?'#7cc6b838':'#e8c66a26';cx.fill()}
  if(hover&&R.D.get(hover.x+','+hover.y)){const p=R.path(hover.x,hover.y),c=R.D.get(hover.x+','+hover.y);cx.strokeStyle=c<=u.mob?'#7cc6b8':'#e8c66a';cx.lineWidth=3;cx.setLineDash([6,5]);cx.beginPath();cx.moveTo(...iso(u.x,u.y));for(const[x,y]of p)cx.lineTo(...iso(x,y));cx.stroke();cx.setLineDash([])}}
 if(S.mode==='nade'&&hover&&u){const ok=dist(u,hover)<=7&&los(u,hover);cx.fillStyle=ok?'#e8c66a40':'#e0502f40';for(let yy=hover.y-1;yy<=hover.y+1;yy++)for(let xx=hover.x-1;xx<=hover.x+1;xx++){dia(xx,yy);cx.fill()}}
 if(TOWER&&!S.alarm&&S.phase==='player'){const na=BEAM[(S.beamI+1)%BEAM.length],[tx,ty]=iso(TOWER.x,TOWER.y),[ex,ey]=iso(TOWER.x+Math.cos(na)*16,TOWER.y+Math.sin(na)*16);cx.strokeStyle='#dfe8ff55';cx.setLineDash([3,6]);cx.lineWidth=2;cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(ex,ey);cx.stroke();cx.setLineDash([])}
 // depth-sorted objects
 const items=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=terr(x,y);if('#csrfgbt'.includes(t))items.push({d:dep(x,y),k:t,x,y})}
 for(const l of LAMPS)items.push({d:dep(l.x,l.y)+.1,k:'lamp',x:l.x,y:l.y});
 if(S.cache)items.push({d:dep(S.cache.x,S.cache.y)+.05,k:'cache',x:S.cache.x,y:S.cache.y});
 for(const o of S.units)items.push({d:dep(o.rx,o.ry)+.2,k:'u',o});
 items.sort((a,b)=>a.d-b.d);
 for(const it of items){if(it.k==='u'){const c=LM[Math.round(it.o.ry)*W+Math.round(it.o.rx)]?.c||MOON;drawUnit(it.o,c);continue}
  const c=LM[it.y*W+it.x].c;
  // terrain pack first; labels that carry game information stay on top of the art
  if(it.k!=='b'){const tw=it.k==='#'&&!!TOWER&&it.x===TOWER.x&&it.y===TOWER.y,tg=it.k==='t'&&S.targets.find(t=>t.x===it.x&&t.y===it.y),
    pk=tw?'tower':tg&&tg.done&&piecesFor('t!').length?'t!':it.k;
   if(drawPiece(pk,it.x,it.y,c,now)){if(tw)terLens=drawSearchlight(c,S.beamR||0);const lab=it.k==='t'?[tg&&tg.done?'SET':'TARGET',tg&&tg.done?'#7cc6b8':'#e0502f',.9]:it.k==='g'?['GATE','#e8c66a',1]:it.k==='cache'?['ARMS','#e8c66a',.55]:null;
    if(lab){const[X,Y]=iso(it.x,it.y);cx.fillStyle=lab[1];cx.font=`700 ${TW*.17}px IBM Plex Sans`;cx.textAlign='center';cx.fillText(lab[0],X,Y-TW*lab[2])}continue}}
  if(it.k==='#'){const tw=!!TOWER&&it.x===TOWER.x&&it.y===TOWER.y,h=tw?TW*2:TW*.62;const[X,Y]=block(it.x,it.y,h,'#c9bb9c','#b0a284','#958869',c);
   cx.strokeStyle=lc('#6e6450',c,1,.6);cx.lineWidth=1;for(let i=1;i<(tw?6:3);i++){const yy=Y-h*i/(tw?6:3);cx.beginPath();cx.moveTo(X-TW/2,yy);cx.lineTo(X,yy+TW/4);cx.lineTo(X+TW/2,yy);cx.stroke()}
   if(tw){cx.fillStyle='#1c1d22';cx.fillRect(X-TW*.2,Y-h-TW*.35,TW*.4,TW*.25);cx.fillStyle='#f4f1e0';cx.beginPath();cx.arc(X-TW*.1,Y-h-TW*.22,TW*.08,0,7);cx.fill()}}
  else if(it.k==='t'){const tg=S.targets.find(t=>t.x===it.x&&t.y===it.y),[X,Y]=block(it.x,it.y,TW*.5,'#4d5a3c','#3e4a30','#2f3925',c,.8);cx.fillStyle=lc('#1c1d22',c);cx.fillRect(X-TW*.12,Y-TW*.62,TW*.24,TW*.1);
   cx.fillStyle=tg&&tg.done?'#7cc6b8':'#e0502f';cx.font=`700 ${TW*.17}px IBM Plex Sans`;cx.textAlign='center';cx.fillText(tg&&tg.done?'SET':'TARGET',X,Y-TW*.72)}
  else if(it.k==='c'&&M.skin==='beach'){const[X,Y]=block(it.x,it.y,TW*.3,'#6f6a62','#5c5850','#47443e',c,.7)}
  else if(it.k==='s'&&M.skin==='beach'){const[X,Y]=iso(it.x,it.y);cx.fillStyle=lc('#9a8a66',c);cx.beginPath();cx.ellipse(X,Y-TW*.06,TW*.42,TW*.2,0,Math.PI,0);cx.fill();cx.strokeStyle=lc('#6f7a46',c);cx.lineWidth=1.5;for(let i=-2;i<=2;i++){cx.beginPath();cx.moveTo(X+i*TW*.1,Y-TW*.12);cx.lineTo(X+i*TW*.13,Y-TW*.3);cx.stroke()}}
  else if(it.k==='f'||it.k==='g'){const[X,Y]=iso(it.x,it.y),h=TW*.75;cx.strokeStyle=lc(it.k==='g'?'#8a7a5a':'#6a655c',c);cx.lineWidth=2;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X,Y-h);cx.stroke();cx.strokeStyle=lc('#a9a49a',c,1,.55);cx.lineWidth=1;for(let i=1;i<=4;i++){cx.beginPath();cx.moveTo(X-TW*.35,Y-h*i/4.5+TW*.05);cx.lineTo(X+TW*.35,Y-h*i/4.5-TW*.05);cx.stroke()}
   if(it.k==='g'){cx.strokeStyle=lc('#8a7a5a',c);cx.lineWidth=2;cx.strokeRect(X-TW*.3,Y-h,TW*.6,h*.9);cx.fillStyle='#e8c66a';cx.font=`700 ${TW*.17}px IBM Plex Sans`;cx.textAlign='center';cx.fillText('GATE',X,Y-h-TW*.08)}}
  else if(it.k==='b'){if(terr(it.x-1,it.y)==='b'||terr(it.x,it.y-1)==='b')continue;const[X,Y]=iso(it.x+.5,it.y+1);cx.fillStyle=lc('#3b2e22',c);cx.beginPath();const[a1,b1]=iso(it.x-.4,it.y-.4),[a2,b2]=iso(it.x+1.4,it.y-.4),[a3,b3]=iso(it.x+1.4,it.y+2.4),[a4,b4]=iso(it.x-.4,it.y+2.4);cx.moveTo(a1,b1-TW*.35);cx.lineTo(a2,b2-TW*.35);cx.lineTo(a3,b3-TW*.35);cx.lineTo(a4,b4-TW*.35);cx.closePath();cx.fill();cx.fillStyle=lc('#5a4733',c);cx.fill();cx.strokeStyle=lc('#21180f',c);cx.lineWidth=2;cx.stroke();cx.fillStyle='#e8c66a';cx.font=`700 ${TW*.17}px IBM Plex Sans`;cx.textAlign='center';cx.fillText('SHIP',X,Y-TW*.6)}
  else if(it.k==='c'){const[X,Y]=block(it.x,it.y,TW*.36,'#9b7444','#86633a','#6b4e2c',c,.78);cx.strokeStyle=lc('#4e391f',c);cx.lineWidth=1.5;cx.beginPath();cx.moveTo(X-TW*.39,Y-TW*.36);cx.lineTo(X,Y+TW*.195);cx.moveTo(X,Y+TW*.195-TW*.36);cx.lineTo(X-TW*.39,Y);cx.stroke()}
  else if(it.k==='s'){for(let i=0;i<2;i++)block(it.x,it.y,TW*.13,'#b5a37a','#9d8c66','#82734f',c,.82-i*.1),cx.translate(0,-TW*.12);cx.translate(0,TW*.24)}
  else if(it.k==='r'){const[X,Y]=iso(it.x,it.y);cx.fillStyle=lc('#5a4c38',c);for(let i=0;i<6;i++){cx.fillRect(X+((i*37%11)-5)*TW/22,Y+((i*53%7)-3)*TW/28,TW*.12,TW*.08)}}
  else if(it.k==='lamp'){const[X,Y]=iso(it.x,it.y);cx.strokeStyle='#2b2b2b';cx.lineWidth=2;cx.beginPath();cx.moveTo(X+TW*.3,Y-TW*.1);cx.lineTo(X+TW*.3,Y-TW*1.1);cx.lineTo(X+TW*.15,Y-TW*1.1);cx.stroke();cx.fillStyle=S.alarm?'#fff3d0':'#ffd890';cx.beginPath();cx.arc(X+TW*.15,Y-TW*1.05,TW*.06,0,7);cx.fill()}
  else if(it.k==='cache'){const[X,Y]=block(it.x,it.y,TW*.28,'#5f6e38','#4f5d2f','#3d4824',c.map(v=>Math.max(v,.6)),.6);cx.fillStyle='#e8c66a';cx.font=`700 ${TW*.17}px IBM Plex Sans`;cx.textAlign='center';cx.fillText('ARMS',X,Y-TW*.3)}}
 // x-ray ghosts for units hidden behind walls
 for(const o of S.units)if(!o.dead&&!o.down&&hidden(o))drawUnit(o,MOON,1);
 // light bloom and searchlight haze
 cx.globalCompositeOperation='lighter';
 for(const l of LAMPS){const[X,Y]=iso(l.x,l.y),[bx,by]=lampBulb(l),g=cx.createRadialGradient(bx,by,0,bx,by,TW*(S.alarm?1.6:1.1));g.addColorStop(0,'#ffcf8055');g.addColorStop(1,'#ffcf8000');cx.fillStyle=g;cx.fillRect(X-TW*2,Y-TW*2.5,TW*4,TW*4)}
 if(TOWER){const a=S.beamR,[tx0,ty]=iso(TOWER.x,TOWER.y),tx=terLens?terLens[0]+TW*.1:tx0,sy=terLens?terLens[1]:ty-TW*2.2,p1=iso(TOWER.x+Math.cos(a-BHALF)*17,TOWER.y+Math.sin(a-BHALF)*17),p2=iso(TOWER.x+Math.cos(a+BHALF)*17,TOWER.y+Math.sin(a+BHALF)*17),g=cx.createLinearGradient(tx,sy,(p1[0]+p2[0])/2,(p1[1]+p2[1])/2);
  g.addColorStop(0,'#dfe8ff40');g.addColorStop(1,'#dfe8ff00');cx.fillStyle=g;cx.beginPath();cx.moveTo(tx-TW*.1,sy);cx.lineTo(...p1);cx.lineTo(...p2);cx.closePath();cx.fill()}
 cx.globalCompositeOperation='source-over';
 // hover info
 if(pl&&S.mode==='move'&&hover&&R&&R.D.get(hover.x+','+hover.y)){for(const d of D4){const t=terr(hover.x+d[0],hover.y+d[1]);if(t==='#')shield(hover.x,hover.y,d,1);else if('csbt'.includes(t))shield(hover.x,hover.y,d,0)}
  const[X,Y]=iso(hover.x,hover.y);cx.textAlign='center';cx.font=`700 ${Math.max(11,TW*.2)}px IBM Plex Sans`;
  if(!S.alarm){const lv=lightAt(hover.x,hover.y);const seen=foes().some(e=>sees(e,hover))||inBeam(hover);cx.fillStyle=seen?'#ff6a4a':lv.lum<.28?'#9fb3d9':'#e8c66a';cx.fillText(seen?'SEEN':lv.lum<.28?'shadow':lv.lum>.55?'lit':'dim',X,Y+TW*.45)}
  else for(const e of foes()){if(!los(e,hover)||dist(e,hover)>14)continue;const cvr=cover(hover,e);if(cvr.flanked||!cvr.any){cx.strokeStyle='#e0502f99';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(X,Y-TW*.4);cx.lineTo(...iso(e.x,e.y));cx.stroke()}}}
 if((S.mode==='fire'||S.mode==='sup')&&u){for(const e of visibleFoes(u)){const h=chance(u,e),[X,Y]=iso(e.x,e.y);cx.fillStyle=e===S.target?'#e8c66a':'#efe6d2';cx.font=`700 ${Math.max(12,TW*.28)}px IBM Plex Sans`;cx.textAlign='center';cx.strokeStyle='#0c0b09';cx.lineWidth=3;const t=S.mode==='sup'?'pin':h.p+'%';cx.strokeText(t,X,Y-TW*1.15);cx.fillText(t,X,Y-TW*1.15);
  if(e===S.target){const[ux,uy]=iso(u.x,u.y);cx.strokeStyle='#e8c66a';cx.lineWidth=2;cx.beginPath();cx.moveTo(ux,uy-TW*.4);cx.lineTo(X,Y-TW*.4);cx.stroke()}}}
 cx.fillStyle='#7cc6b8';cx.font=`400 ${TW*.3}px Special Elite`;cx.textAlign='center';{const[X,Y]=iso(...M.lorry);cx.fillText('LORRY',X,Y+TW*.1)}
 fx=fx.filter(f=>(f.t+=dt)<f.life);
 for(const f of fx){const k=f.t/f.life;
  if(f.k==='tr'){const[a,b]=iso(f.x1,f.y1),[c2,d]=iso(f.x2,f.y2),hh=TW*.4;cx.strokeStyle=f.col;cx.globalAlpha=1-k;cx.lineWidth=f.w||2.5;cx.shadowColor=f.col;cx.shadowBlur=8;cx.beginPath();cx.moveTo(a,b-hh);cx.lineTo(a+(c2-a)*Math.min(1,k*3),b-hh+(d-b)*Math.min(1,k*3));cx.stroke();cx.shadowBlur=0;
   if(k<.25){cx.fillStyle='#ffe2a0';cx.beginPath();cx.arc(a,b-hh,TW*.12*(1-k*4),0,7);cx.fill()}cx.globalAlpha=1}
  if(f.k==='txt'){const[X,Y]=iso(f.x,f.y);cx.globalAlpha=1-k*k;cx.fillStyle=f.col;cx.font=`700 ${f.size*TW/44}px IBM Plex Sans`;cx.textAlign='center';cx.strokeStyle='#0c0b09';cx.lineWidth=3;const yy=Y-TW*.9-k*TW*.8;cx.strokeText(f.txt,X,yy);cx.fillText(f.txt,X,yy);cx.globalAlpha=1}
  if(f.k==='boom'){const[X,Y]=iso(f.x,f.y);cx.globalCompositeOperation='lighter';cx.globalAlpha=1-k;const g=cx.createRadialGradient(X,Y-TW*.2,0,X,Y-TW*.2,TW*f.r*(.5+k));g.addColorStop(0,f.col||'#ffd48a');g.addColorStop(1,'#ff500000');cx.fillStyle=g;cx.beginPath();cx.arc(X,Y-TW*.2,TW*f.r*(.5+k),0,7);cx.fill();cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  if(f.k==='arc'){const[a,b]=iso(f.x1,f.y1),[c2,d]=iso(f.x2,f.y2),x=a+(c2-a)*k,y=b+(d-b)*k-Math.sin(k*Math.PI)*TW*1.5-TW*.4;cx.fillStyle='#e8c66a';cx.beginPath();cx.arc(x,y,TW*.08,0,7);cx.fill()}}
 const g=cx.createRadialGradient(CWd/2,CHt/2,CHt*.3,CWd/2,CHt/2,CWd*.62);g.addColorStop(0,'#0000');g.addColorStop(1,'#000a');cx.fillStyle=g;cx.fillRect(0,0,CWd,CHt);
 cx.restore();requestAnimationFrame(draw)}

