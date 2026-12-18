/* Operative portraits, drawn from a seed: the operative's id picks the face, hair and build, so the
 * same person keeps the same face all campaign. Class and rank pick the clothes, matching the sprites:
 * a knitted cap for recruits, a striped cap and scarf for veterans, a beret and brass bars for leaders.
 * Lit like the missions: a warm lamp on one side, cold moonlight on the other. */
const PORTRAIT={
 skin:['#ecc9a4','#e0b48e','#d3a37c','#c4926a','#b3805a','#9c6b48','#87593a'],
 hair:['#15110d','#231912','#33241a','#4a3222','#6a4527','#8c5530','#b48a58'],
 eyes:['#2b1d14','#3b2a1c','#4a3a24','#3c4a3a','#3d4c5c'],
 shirt:'#8fa67a',trou:'#3e5a34',cap:'#2f6e4c',capDark:'#22553a',stripe:'#dccfa4',beret:'#24452e',scarf:'#3f6a3e',brass:'#c9a24a',
 // what each class wears over the shirt
 kit:{Marksman:'sling',Raider:'scarf',Gunner:'bandolier',Medic:'armband',Sapper:'webbing'},
};
const porMemo=new Map();
const eg0=L=>L.eyeGap+5;
function seedOf(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
function portraitLook(op){const R=rngOf(seedOf(op.id)),pk=a=>a[Math.floor(R()*a.length)],f=!!op.f;
 return{f,skin:pk(PORTRAIT.skin),hair:pk(PORTRAIT.hair),eye:pk(PORTRAIT.eyes),side:R()<.5?-1:1,
  fw:f?24+R()*4:26+R()*5,jaw:f?R()*.4:.3+R()*.7,chin:f?8+R()*3:9+R()*5,nose:13+R()*5,nw:f?4+R()*2:5+R()*3,hook:R()<.2,
  eyeGap:10+R()*3,brow:f?1.3+R()*.6:1.8+R()*1.6,browTilt:(R()-.5)*3,mouth:8+R()*4,lip:R()<.5,
  tash:!f&&R()<.3,stub:!f&&R()<.4,beard:!f&&R()<.08,bun:f&&R()<.4,fringe:R()<.45,long:18+R()*12,neck:f?9+R()*2:11+R()*3,tilt:(R()-.5)*4,lines:R()}}
// returns a data URL; px is the CSS size of the square image
function portrait(op,px=64){const r=rankOf(op.xp),st=STAGE(r),key=`${op.id}|${op.cls}|${st}|${px}`;if(porMemo.has(key))return porMemo.get(key);
 const P=PORTRAIT,L=portraitLook(op),c=document.createElement('canvas'),z=2*px/100;c.width=c.height=2*px;const g=c.getContext('2d');g.scale(z,z);
 const lit=L.side,poly=(pts,fill)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}};
 // night backdrop with the lamp's glow
 g.fillStyle='#101318';g.fillRect(0,0,100,100);const bg=g.createRadialGradient(50+lit*40,20,4,50+lit*40,20,80);bg.addColorStop(0,'#5a4326');bg.addColorStop(1,'#10131800');g.fillStyle=bg;g.fillRect(0,0,100,100);
 g.save();g.translate(50,56);g.rotate(L.tilt*Math.PI/180);g.translate(-50,-56);
 const cx=50,top=27,eyeY=50,fw=L.fw,jw=fw*(.6+L.jaw*.3),chinY=eyeY+16+L.chin*1.05;
 // shoulders and shirt
 poly([[4,100],[10,84],[30,75],[cx-L.neck,72],[cx+L.neck,72],[70,75],[90,84],[96,100]],P.shirt);
 poly([[cx-L.neck-1,72],[cx,86],[cx-7,90],[cx-L.neck-6,77]],'#7a9068');poly([[cx+L.neck+1,72],[cx,86],[cx+7,90],[cx+L.neck+6,77]],'#7a9068');
 g.strokeStyle='#6c805c';g.lineWidth=.8;g.beginPath();g.moveTo(cx,86);g.lineTo(cx,100);g.stroke();
 g.fillStyle='#5f7350';g.fillRect(cx+3,90,1.6,1.6);g.fillRect(cx+3,96,1.6,1.6);
 const kit=P.kit[op.cls];
 if(kit==='bandolier'){g.strokeStyle='#6b4a2a';g.lineWidth=6;g.beginPath();g.moveTo(22,78);g.lineTo(78,100);g.stroke();g.fillStyle='#c9a24a';for(let i=0;i<6;i++)g.fillRect(28+i*8,80.5+i*3.2,2,3)}
 if(kit==='sling'){g.strokeStyle='#5a3f24';g.lineWidth=2.4;g.beginPath();g.moveTo(68,76);g.lineTo(40,100);g.stroke()}
 if(kit==='webbing'){g.strokeStyle='#a89a6c';g.lineWidth=3.4;g.beginPath();g.moveTo(32,77);g.lineTo(34,100);g.moveTo(68,77);g.lineTo(66,100);g.stroke();poly([[26,92],[38,92],[38,100],[26,100]],'#b3a473')}
 if(kit==='armband'){poly([[8,90],[19,84],[22,92],[11,99]],'#e8e4d6');g.strokeStyle='#6b4a2a';g.lineWidth=2.2;g.beginPath();g.moveTo(70,76);g.lineTo(44,100);g.stroke()}
 if(kit==='scarf'||st==='veteran'||st==='leader'){poly([[cx-L.neck-4,70],[cx+L.neck+4,70],[cx+L.neck+2,80],[cx,84],[cx-L.neck-2,80]],kit==='scarf'?'#2c2c28':P.scarf)}
 if(st==='leader'){for(const s of[-1,1]){g.fillStyle=P.brass;g.fillRect(cx+s*27-4,77,8,1.8);g.fillRect(cx+s*27-4,80.5,8,1.8)}}
 // women: hair falls behind the head to the shoulders, or is pinned at the nape
 if(L.f&&!L.bun)poly([[cx-fw-3,top+10],[cx+fw+3,top+10],[cx+fw+7,eyeY+L.long],[cx+fw-2,eyeY+L.long+5],[cx-fw+2,eyeY+L.long+5],[cx-fw-7,eyeY+L.long]],L.hair);
 // neck and head
 poly([[cx-L.neck,58],[cx+L.neck,58],[cx+L.neck,76],[cx,79],[cx-L.neck,76]],L.skin);poly([[cx-L.neck,58],[cx+L.neck,58],[cx+L.neck,chinY+6],[cx-L.neck,chinY+6]],'#00000038');
 if(L.bun){g.fillStyle=L.hair;g.beginPath();g.arc(cx-lit*(fw*.75),eyeY+12,6.5,0,7);g.fill()}
 const head=[[cx-fw*.86,top+6],[cx-fw,eyeY-6],[cx-fw*.97,eyeY+6],[cx-jw,eyeY+15],[cx-5,chinY],[cx+5,chinY],[cx+jw,eyeY+15],[cx+fw*.97,eyeY+6],[cx+fw,eyeY-6],[cx+fw*.86,top+6],[cx,top-2]];
 poly(head,L.skin);
 poly([[cx-lit*fw*.95,eyeY+3],[cx-lit*eg0(L),eyeY+6],[cx-lit*6,eyeY+16],[cx-lit*jw*.9,eyeY+15]],'#00000024');
 poly([[cx+lit*fw*.9,eyeY+2],[cx+lit*eg0(L),eyeY+5],[cx+lit*fw*.75,eyeY+12]],'#ffffff12');
 for(const s of[-1,1])poly([[cx+s*fw*.98,eyeY-2],[cx+s*(fw+3.5),eyeY-1],[cx+s*(fw+3),eyeY+8],[cx+s*fw*.95,eyeY+8]],L.skin);
 // hair at the temples and sideburns, then stubble and beard
 for(const s of[-1,1])poly([[cx+s*fw*.9,top+12],[cx+s*fw,top+12],[cx+s*fw,eyeY+(L.f?2:5)],[cx+s*fw*.92,eyeY+(L.f?0:4)]],L.hair);
 if(L.stub||L.beard){g.globalAlpha=L.beard?.95:.28;poly([[cx-fw*.95,eyeY+8],[cx-jw,eyeY+15],[cx-5,chinY+(L.beard?3:0)],[cx+5,chinY+(L.beard?3:0)],[cx+jw,eyeY+15],[cx+fw*.95,eyeY+8],[cx+9,eyeY+12],[cx,eyeY+15],[cx-9,eyeY+12]],L.hair);g.globalAlpha=1}
 // eyes, brows, nose, mouth
 const eg=L.eyeGap;for(const s of[-1,1]){const ex=cx+s*eg*.95;poly([[ex-4.5,eyeY],[ex,eyeY-2],[ex+4.5,eyeY],[ex,eyeY+1.8]],'#e9dfcf');g.fillStyle=L.eye;g.beginPath();g.arc(ex+lit*.6,eyeY,1.5,0,7);g.fill();
  g.strokeStyle=L.hair;g.lineWidth=L.brow;g.lineCap='round';g.beginPath();g.moveTo(ex-5,eyeY-5-s*L.browTilt*.5);g.lineTo(ex+5,eyeY-5+s*L.browTilt*.5);g.stroke();
  if(L.lines>.5&&st!=='recruit'){g.strokeStyle='#00000030';g.lineWidth=.7;g.beginPath();g.moveTo(ex+s*5.5,eyeY+.5);g.lineTo(ex+s*7.5,eyeY+2.5);g.stroke()}}
 const ny=eyeY+L.nose*.75;poly([[cx-1.2,eyeY+1],[cx+lit*1.5,eyeY+1],[cx+L.nw*.6*lit+(L.hook?lit*1.5:0),ny-2],[cx+L.nw*.5,ny+1],[cx-L.nw*.5,ny+1]],'#00000022');
 g.fillStyle='#00000040';g.fillRect(cx-L.nw*.5,ny,L.nw,1.2);
 const my=ny+5.5;if(st!=='recruit'){g.strokeStyle='#0000002a';g.lineWidth=.8;for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*(L.nw*.6+1),ny);g.lineTo(cx+s*(L.mouth/2+2),my+2);g.stroke()}}
 if(L.f)poly([[cx-L.mouth/2,my],[cx,my-1.4],[cx+L.mouth/2,my],[cx,my+2.4]],'#9a4a3e');g.strokeStyle='#5a2e22';g.lineWidth=1.4;g.beginPath();g.moveTo(cx-L.mouth/2,my);g.quadraticCurveTo(cx,my+.8,cx+L.mouth/2,my);g.stroke();
 if(L.lip&&!L.tash)poly([[cx-L.mouth*.35,my+1],[cx+L.mouth*.35,my+1],[cx,my+3]],'#00000018');
 if(L.tash)poly([[cx-L.mouth/2-1.5,my-.5],[cx,my-3],[cx+L.mouth/2+1.5,my-.5],[cx,my-1.4]],L.hair);
 if(L.fringe)for(let i=0;i<5;i++){const x=cx-fw*.7+i*fw*.35;poly([[x-3,top+13],[x+3,top+13],[x+lit*1.5,top+17+(i%2)*1.5]],L.hair)}
 // headgear: knitted cap, striped cap, or beret
 if(st==='leader'){poly([[cx-fw-3,top+12],[cx-fw*.6,top-1],[cx+fw*.4,top-5],[cx+fw+7,top+2],[cx+fw+5,top+9],[cx+fw,top+13]],P.beret);
  g.fillStyle='#1a2c1f';g.fillRect(cx-fw-1,top+11,2*fw+1,2.6);g.fillStyle=P.brass;g.beginPath();g.moveTo(cx-fw*.45,top+3);g.lineTo(cx-fw*.45+3,top+6);g.lineTo(cx-fw*.45,top+9);g.lineTo(cx-fw*.45-3,top+6);g.fill()}
 else{poly([[cx-fw-1.5,top+14],[cx-fw*.9,top+1],[cx-fw*.4,top-6],[cx+fw*.4,top-6],[cx+fw*.9,top+1],[cx+fw+1.5,top+14]],P.cap);
  poly([[cx-fw-2,top+9],[cx+fw+2,top+9],[cx+fw+2,top+15.5],[cx-fw-2,top+15.5]],P.capDark);
  g.strokeStyle='#00000026';g.lineWidth=.8;for(let x=-fw+3;x<fw;x+=3.4){g.beginPath();g.moveTo(cx+x,top+9.5);g.lineTo(cx+x,top+15);g.stroke()}
  if(st==='veteran')poly([[cx-fw-2,top+10.5],[cx+fw+2,top+10.5],[cx+fw+2,top+13],[cx-fw-2,top+13]],P.stripe)}
 g.restore();
 // the light: shade the side away from the lamp, then a warm rim on the near side
 const sh=g.createLinearGradient(50+lit*30,0,50-lit*35,0);sh.addColorStop(0,'#0000');sh.addColorStop(.45,'#0000');sh.addColorStop(.62,'#0b1430a0');sh.addColorStop(1,'#0b1430d8');
 g.globalCompositeOperation='source-atop';g.fillStyle=sh;g.fillRect(0,0,100,100);
 const rim=g.createLinearGradient(50+lit*32,0,50+lit*14,0);rim.addColorStop(0,'#ffb45a55');rim.addColorStop(1,'#ffb45a00');g.globalCompositeOperation='lighter';g.fillStyle=rim;g.fillRect(0,20,100,80);
 g.globalCompositeOperation='source-over';const vg=g.createRadialGradient(50,55,30,50,55,75);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#000a');g.fillStyle=vg;g.fillRect(0,0,100,100);
 const url=c.toDataURL('image/png');porMemo.set(key,url);return url}
const porImg=(op,px,cls='por')=>`<img class="${cls}" src="${portrait(op,px)}" width="${px}" height="${px}" alt="">`;
