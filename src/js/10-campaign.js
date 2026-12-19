/* ===== command layer: the political campaign ===== */
const QS=['Oct to Dec 1945','Jan to Mar 1946','Apr to Jun 1946','Jul to Sep 1946','Oct to Dec 1946','Jan to Mar 1947','Apr to Jun 1947','Jul to Sep 1947','Oct to Dec 1947','Jan to Mar 1948','Apr to May 1948'];
const RES=[['sup','Yishuv support','Recruits and donations each quarter.',100],['opi','World opinion','Decides the UN vote in late 1947.',100],['pre','British pressure','At 60, raids get an extra guard and a faster relief column. At 80, searches cost you arms and fighters every quarter.',100],['fun','Funds','In thousands of pounds.',0],['arm','Arms','Rifles, Stens and ammunition in hidden caches.',0],['fig','Fighters','Trained people you can send on operations.',0]];
const FIGS=[
 {id:'wz',name:'Chaim Weizmann',mono:'CW',role:'President of the Zionist Organization. A moderate who believes in diplomacy and distrusts armed struggle.',
  acts:[['London','Lobby London',{opi:4,pre:-4},'+4 opinion, -4 pressure'],['Washington','Lobby Washington',{opi:7,fun:-5},'+7 opinion, -£5k']],note:'His results halve in any quarter you run a hard operation.'},
 {id:'bg',name:'David Ben-Gurion',mono:'BG',role:'Chairman of the Jewish Agency Executive. Plans for the war he expects after the British leave.',
  acts:[['army','Build the army',{fun:-10,arm:12},'-£10k, +12 arms'],['rally','Rally the Yishuv',{sup:6},'+6 support']]},
 {id:'ms',name:'Moshe Sneh',mono:'MS',role:'Head of the Haganah national command, and its link to the Irgun and Lehi in the joint resistance.',
  acts:[['intel','Run the intelligence network',{},'Next raid: sentries see 1 tile less. Other operations +10% success.'],['liaise','Liaise with the Irgun and Lehi',{},'+10 standing with both groups.']]},
 {id:'sa',name:'Shaul Avigur',mono:'SA',role:'Head of the Mossad LeAliyah Bet, which smuggles Holocaust survivors past the British blockade.',
  acts:[['ship','Send a refugee ship',{fun:-10},'-£10k. If it lands, +5 support. If intercepted, +6 opinion.'],['buy','Buy arms in Europe',{fun:-12,arm:16},'-£12k, +16 arms']]},
 {id:'ys',name:'Yitzhak Sadeh',mono:'YS',role:'Founder of the Palmach, the Haganah’s full-time strike force.',
  acts:[['train','Train the Palmach',{fig:1,fun:-3},'-£3k, +1 fighter, +1 XP for each of your operatives. Next raid: +5 aim.'],['plan','Plan operations',{},'Other operations +15% success.']]},
 {id:'gm',name:'Golda Meyerson',mono:'GM',role:'Labour leader who takes over the Jewish Agency’s political department after the June 1946 arrests.',from:3,
  acts:[['fund','Raise funds abroad',{fun:12},'+£12k (much more in early 1948)'],['talk','Negotiate with the Mandate',{pre:-6},'-6 pressure']]},
];
const OPS=[
 {id:'raid',name:'Raid a British arms depot',hard:1,play:'depot',txt:'Play it yourself. Success: +30 arms, +4 support. Always +6 pressure.'},
 {id:'atlit',name:'Free the detainees at Atlit camp',hard:0,play:'atlit',until:1,txt:'Play it yourself. Free at least 4 of 6 detainees. Success: +8 support, +2 fighters. Always +5 pressure.',win:{sup:8,fig:2,pre:5},lose:{sup:-3,fig:-2,pre:5}},
 {id:'land',name:'Guard a refugee ship landing',hard:0,play:'landing',txt:'Play it yourself. Get at least 4 of 6 passengers to the lorries. Success: +5 support, +4 opinion. Always +4 pressure.',win:{sup:5,opi:4,pre:4},lose:{fig:-1,pre:4}},
 {id:'bridges',name:'Blow the bridges to the borders',hard:1,odds:75,from:2,until:2,txt:'Cut every road and rail link out of the country in one night. +6 support, +20 pressure.',win:{sup:6,pre:20,opi:-3},lose:{fig:-3,pre:12}},
 {id:'low',name:'Lie low this quarter',hard:0,txt:'No operation. -8 pressure.',auto:{pre:-8}},
];
let G;
const clamp=(k,v)=>['sup','opi','pre'].includes(k)?Math.max(0,Math.min(100,v)):Math.max(0,v);
const FAC=[
 {id:'irg',name:'Irgun',mono:'IZL',lead:'Commanded by Menachem Begin since 1943. Born of Ze\u2019ev Jabotinsky\u2019s Revisionist movement; Jabotinsky died in 1940',txt:'Revisionist underground. Big, spectacular attacks on British targets.',st:50,str:8,odds:{coop:70,tol:60,sup:25},hit:{coop:{pre:5,sup:2,opi:-1},tol:{pre:6,sup:1,opi:-3},sup:{pre:6,opi:-3}}},
 {id:'lehi',name:'Lehi',mono:'LHI',lead:'The British call it the Stern Gang, after founder Avraham Stern, killed in 1942. Now run by a trio, with Yitzhak Shamir as operations chief',txt:'Smallest and most radical. Assassinations and bank raids.',st:40,str:4,odds:{coop:60,tol:55,sup:25},hit:{coop:{pre:6,opi:-2},tol:{pre:8,opi:-5},sup:{pre:8,opi:-4}}},
];
const POL=[['coop','Cooperate','Joint planning: they gain standing, their attacks do less harm abroad, and your hard operations earn +3 support.'],['tol','Tolerate','They act on their own, and the damage abroad is theirs and yours.'],['sup','Suppress','Hunt them as in the Saison of 1944: -15 standing, -4 support, +3 opinion, -3 pressure. Fewer attacks.']];
const BODIES=[['Zionist Congress','The world movement’s parliament. Sends diaspora money every quarter, more as opinion rises. Meets in December 1946.'],['Jewish Agency','The Yishuv’s government-in-waiting. Gives your operations their legitimacy, and it is the British target if they crack down.'],['Va’ad Leumi','The Yishuv’s elected council. Turns support into recruits.']];
function hqNew(){const ro=[];for(const c of[...Object.keys(CLASSES),pick(Object.keys(CLASSES))])ro.push(newOp(c,ro));G={roster:ro,sel:ro.slice(0,4).map(x=>x.id),fallen:[],q:0,fac:Object.fromEntries(FAC.map(f=>[f.id,{st:f.st,str:f.str,pol:'coop'}])),r:{sup:40,opi:30,pre:20,fun:30,arm:40,fig:12},asg:{},op:'raid',hard:0,ships:0,gone:{},b:{},report:null,vote:null,done:0};hqDraw()}
function add(o,why,out,mult=1){for(const k in o){const v=Math.round(o[k]*mult);if(!v)continue;G.r[k]=clamp(k,G.r[k]+v);out.push(`${why}: ${v>0?'+':''}${v} ${RES.find(r=>r[0]===k)[1].toLowerCase()}`)}}
const avail=f=>!G.gone[f.id]&&(f.from||0)<=G.q;
const opsNow=()=>{const l=OPS.filter(o=>(o.from||0)<=G.q&&(o.until==null||o.until>=G.q));l.splice(l.length-1,0,randOp());return l};
const opOf=id=>opsNow().find(o=>o.id===id)||OPS[0];
const RWORD={arm:'arms',sup:'support',fig:'fighter',opi:'opinion'};
// One generated operation each quarter: a random template, place and map.
function randOp(){
 if(!G.rnd||G.rnd.q!==G.q){const id=pick(RAND_IDS.filter(k=>(MISSIONS[k].from||0)<=G.q)),t=MISSIONS[id];G.rnd={q:G.q,id,seed:newSeed(),place:pick(PLACES[t.places||t.setting])}}
 const t=MISSIONS[G.rnd.id],k=KINDS[t.kind],fmt=o=>Object.entries(o).map(([a,v])=>`${v>0?'+':''}${v} ${RWORD[a]}`).join(', ');
 return{id:'rand',name:`${t.name}, ${G.rnd.place}`,hard:k.hard,play:G.rnd.id,seed:G.rnd.seed,place:G.rnd.place,
  txt:`Play it yourself. A new target turns up every quarter. Success: ${fmt(k.win)}. Always +${k.pre} pressure.`,win:{...k.win,pre:k.pre},lose:{...k.lose,pre:k.pre}}}
function hqDraw(){if(!$('hq').hidden)musScene();
 const el=$('hq'),r=G.r;
 if(G.done){el.innerHTML=`<div><h2>${G.done.title}</h2><p style="max-width:65ch">${G.done.text}</p><div class="res">${RES.map(([k,l])=>`<div>${l}<b>${r[k]}</b></div>`).join('')}</div><h3>Legacy</h3>${G.done.epi}<button class="go" id="hqNew" style="max-width:300px">Start a new campaign</button></div><div class="card" id="disp"><h3>Final dispatch</h3>${rep()}</div>`;$('hqNew').onclick=hqNew;return}
 const crack=r.pre>=60;
 el.innerHTML=`<div>
 <h2>${QS[G.q]}</h2><p class="note">Quarter ${G.q+1} of ${QS.length}. Give each leader one task, pick one operation, then end the quarter.</p>
 <div class="res">${RES.map(([k,l,n,m])=>`<div title="${n}">${l}<b>${k==='fun'?'£'+r[k]+'k':r[k]}</b>${m?`<div class="bar"><i style="width:${r[k]}%;background:${k==='pre'?'var(--red)':'var(--us)'}"></i></div>`:''}</div>`).join('')}</div>
 ${crack?'<p class="news" style="border-color:var(--red)">British pressure is high: raids face an extra guard and faster relief columns.</p>':''}
 <h3>Your operatives</h3><p class="note">Pick four for the next raid. They earn XP for kills, carrying the cache, stabilizing or patching up comrades and coming home. Each rank adds aim, and some add health or a class skill.</p><div class="figs">${G.roster.map(o=>{const r=rankOf(o.xp),on=G.sel.includes(o.id),nx=RANKS[r+1];return`<button class="opt ${on?'on':''}" data-op-id="${o.id}" ${o.wounded?'disabled':''}>${porImg(o,56)}<b>${esc(o.name+' '+o.last)}</b> <span style="color:var(--gold)">${'\u2303'.repeat(r)}</span><br>${RANKS[r][0]}, ${o.cls}. ${o.missions} missions, ${o.kills} kills.<br>${o.wounded?'Wounded: back next quarter.':nx?`XP ${o.xp} of ${nx[1]} for ${nx[0]}`:`XP ${o.xp}, top rank`}${on?'<br><b>Going on the next raid</b>':''}</button>`}).join('')}</div>${G.fallen.length?`<p class="note">Fallen: ${G.fallen.map(esc).join(', ')}.</p>`:''}
 <h3>The leaders</h3><div class="figs">${FIGS.map(f=>{const ok=avail(f);return`<div class="fig ${ok?'':'gone'}"><div class="fh"><span class="mono">${f.mono}</span><div><b>${f.name}</b></div></div><p>${G.gone[f.id]||(!ok?`Joins from ${QS[f.from]}.`:f.role)}</p>
  ${ok?f.acts.map(([k,l,e,d])=>{const dis=-(e.fun||0)-(k==='ship'?10:0)>G.r.fun;return`<button class="opt ${G.asg[f.id]===k?'on':''}" data-f="${f.id}" data-k="${k}" ${dis?'disabled':''}><b>${l}</b><br>${dis?'Not enough funds.':d}</button>`}).join('')+(f.note?`<p>${f.note}</p>`:''):''}</div>`}).join('')}</div>
 <h3>The underground</h3><p class="note">Your squad is the Palmach, the Haganah’s strike force. The other two groups answer to no one. Set a policy toward each.</p><div class="figs"><div class="fig"><div class="fh"><span class="mono" style="font-size:13px">HGN</span><div><b>Haganah</b><br><span style="font-size:13px;color:var(--mute)">Your faction. ${G.r.fig} fighters ready</span></div></div><p>The mainstream underground, answering to the Jewish Agency. Its leaders above give your orders. The Palmach is its full-time strike force, and the squad you play in the raid.</p></div>${FAC.map(f=>{const s=G.fac[f.id];return`<div class="fig"><div class="fh"><span class="mono" style="font-size:13px">${f.mono}</span><div><b>${f.name}</b><br><span style="font-size:13px;color:var(--mute)">${s.str*50} fighters (est.)</span></div></div><p>${f.lead}. ${f.txt}</p>
  <div style="font-size:13px">Standing with you: ${s.st}<div class="res" style="display:block"><div class="bar"><i style="width:${s.st}%;background:${s.st<25?'var(--red)':'var(--us)'}"></i></div></div></div>
  ${POL.map(([k,l,d])=>{const dis=k==='coop'&&G.b.jrmOver;return`<button class="opt ${s.pol===k?'on':''}" data-fac="${f.id}" data-p="${k}" ${dis?'disabled':''}><b>${l}</b><br>${dis?'The joint resistance has broken up.':d}</button>`}).join('')}</div>`}).join('')}</div>
 <h3>Operation</h3><div class="figs">${opsNow().map(o=>`<button class="opt ${G.op===o.id?'on':''}" data-op="${o.id}"><b>${o.name}</b>${o.id!=='low'?`<span class="tag ${o.hard?'':'soft'}">${o.hard?'hard':'soft'}</span>`:''}<br>${o.txt}${o.odds?`<br>Odds about ${Math.min(95,o.odds+(G.asg.ms==='intel'?10:0)+(G.asg.ys==='plan'?15:0))}%`:''}${o.play&&r.fig<4?'<br><b>Needs 4 fighters.</b>':''}</button>`).join('')}</div>
 <button class="go" id="hqGo">${opOf(G.op).play?'Launch the operation':'End the quarter'}</button>
 </div><div><div class="card" id="disp"><h3>Dispatch</h3>${G.report?rep():'<p class="note">The war in Europe is over. Britain still holds the Mandate and keeps the gates to Palestine nearly shut. The Haganah, the Irgun and Lehi have agreed to fight together as the Jewish Resistance Movement.</p>'}</div>
 <div class="card"><h3>The movement</h3>${BODIES.map(([n,t])=>`<p style="margin:4px 0;font-size:14px"><b>${n}.</b> <span style="color:var(--mute)">${t}</span></p>`).join('')}<p class="note" style="margin:6px 0 0">These bodies back you whatever you do. They set the backdrop, not the choices.</p></div>
 <p class="note">Hard operations hit the British and win support at home, but raise pressure and cost you Weizmann’s diplomacy. Soft operations build sympathy abroad. The UN votes on partition in late 1947. When the British leave in May 1948, arms and fighters decide what comes next.</p></div>`;
 el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{G.asg[b.dataset.f]=G.asg[b.dataset.f]===b.dataset.k?null:b.dataset.k;hqDraw()});
 el.querySelectorAll('[data-fac]').forEach(b=>b.onclick=()=>{G.fac[b.dataset.fac].pol=b.dataset.p;hqDraw()});
 el.querySelectorAll('[data-op-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.opId;G.sel=G.sel.includes(id)?G.sel.filter(x=>x!==id):[...G.sel,id].slice(-4);hqDraw()});
 el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{G.op=b.dataset.op;hqDraw()});
 $('hqGo').onclick=hqGo;
}
const coopAny=()=>FAC.some(f=>G.fac[f.id].pol==='coop')&&!G.b.jrmOver;
function rep(){const R=G.report;return R.map(([h,l])=>`${h?`<p class="news">${h}</p>`:''}${l.length?`<ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}`).join('')}
function squadPick(){const ok=o=>!o.wounded&&!o.dead;let sq=G.roster.filter(o=>G.sel.includes(o.id)&&ok(o));for(const o of G.roster.filter(ok).sort((a,b)=>b.xp-a.xp))if(sq.length<4&&!sq.includes(o))sq.push(o);return sq.slice(0,4)}
function hqGo(){
 const op=opOf(G.op);
 if(op.play){if(G.r.fig<4)return;const sq=squadPick();if(sq.length<4)return;const o={mission:op.play,seed:op.seed,place:op.place,squad:sq,campaign:1,aim:G.asg.ys==='train'?5:0,vis:G.asg.ms==='intel'?-1:0,extra:G.r.pre>=60,relief:G.r.pre>=60?2:3};view('raid');newGame(o);
  $('raidIntro').textContent=`${QS[G.q]}. ${missionIntro()} ${o.extra?'British pressure is high: an extra sentry and a faster relief column. ':''}${o.aim?'Sadeh’s training: +5 aim. ':''}${o.vis?'Sneh’s intelligence: sentries see 1 tile less. ':''}`;return}
 resolve(null)}
function back(res){resolve(res)}
function resolve(res){
 const out=[],r=G.r,op=opOf(G.op),R=[];let hard=op.hard;
 // leaders
 for(const f of FIGS){const k=G.asg[f.id];if(!avail(f)||!k)continue;const a=f.acts.find(x=>x[0]===k);
  if(f.id==='sa'&&k==='ship'){add({fun:-10},'Refugee ship',out);G.ships++;if(Math.random()<.6)add({sup:5},'The ship lands its passengers',out);else{G.int=(G.int||0)+1;add({opi:6},'The ship is intercepted, its passengers sent to Cyprus camps',out)}continue}
  if(f.id==='gm'&&k==='fund'&&G.q===9){add({fun:50},'Meyerson’s American tour raises far more than anyone expected',out);continue}
  add(a[2],`${f.name.split(' ')[1]}, ${a[1].toLowerCase()}`,out,f.id==='wz'&&hard?.5:1)}
 // operation
 if(op.play==='depot'){if(res.ok){add({arm:30,sup:4},'Depot raid succeeds',out);if(coopAny())add({sup:3},'Joint resistance credit',out)}else add({sup:-3},'Depot raid fails',out);
  add({pre:6},'British search the area',out)}
 if(op.play&&op.play!=='depot'){add(res.ok?op.win:op.lose,`${op.name}: ${res.ok?'success':'it goes wrong'}`,out);if(M.kind==='escort')out.push(`${res.saved} of 6 ${M.civWord}s brought out.`)}
 if(op.play){if(res.kia)add({fig:-res.kia},'Fighters lost in the raid',out);for(const p of res.promos)out.push('Promoted: '+p);for(const n of res.kiaN)out.push('Killed in action: '+n);if(res.kills)out.push(`${res.kills} ${res.kills===1?res.side.one:res.side.many} fell in the raid.`)}
 else if(op.auto)add(op.auto,op.name,out);
 else{const odds=op.odds+(G.asg.ms==='intel'?10:0)+(G.asg.ys==='plan'?15:0),ok=Math.random()*100<odds;add(ok?op.win:op.lose,`${op.name}: ${ok?'success':'it goes wrong'}`,out);if(ok&&hard&&coopAny())add({sup:3},'Joint resistance credit',out)}
 if(hard)G.hard++;
 if(G.asg.ms==='liaise'&&avail(FIGS[2]))for(const f of FAC)G.fac[f.id].st=Math.min(100,G.fac[f.id].st+10);
 for(const f of FAC){const s=G.fac[f.id],p=s.pol;
  s[p]=(s[p]||0)+1;if(p==='coop')s.st=Math.min(100,s.st+5);
  if(p==='sup'){s.st=Math.max(0,s.st-15);s.str=Math.max(1,s.str-1);add({sup:-4,opi:3,pre:-3},`Suppressing the ${f.name}`,out);if(s.st<20&&Math.random()<.5)add({fig:-1},`${f.name} gunmen clash with your people`,out)}else s.str++;
  if(Math.random()*100<f.odds[p])add(f.hit[p],`${f.name} attack${p==='coop'?', planned with you':', on their own'}`,out)}
 // income and drift
 add({fig:Math.floor(r.sup/50)},'Va\u2019ad Leumi recruits',out);add({fun:Math.floor(r.sup/15)+Math.floor(r.opi/15)},'Zionist Congress and Yishuv donations',out);
 if(r.pre>=80&&G.q<10)add({arm:-10,fig:-2},'British cordon-and-search operations find caches and make arrests',out);add({arm:-5},'Caches found or spoiled',out);
 add({sup:-4,opi:-3},'War-weariness at home, and the news abroad moves on',out);add({pre:hard?2:-2},hard?'The British tighten their grip':'A quiet quarter',out);
 if(G.q>=9)add({arm:-25},'Fighting along the roads uses up arms',out);
 R.push([`${QS[G.q]}: report`,out]);
 // historical events at quarter end
 const ev=(h,o,why)=>{const l=[];if(o)add(o,why||'Effect',l);R.push([h,l])};
 if(G.q===2){if(r.pre>=45){ev('29 June 1946, Black Saturday: British troops occupy the Jewish Agency and arrest thousands. Sneh slips away to Paris.',{fig:-3,arm:-10,sup:5},'Arrests and seized caches');G.gone.ms='Left for Paris after Black Saturday.'}else ev('The British plan a mass crackdown but hold off. Pressure was low enough to keep the leaders free.')}
 if(G.q===3){ev('22 July 1946: the Irgun bombs the British administration wing of the King David Hotel. 91 people are killed. The Haganah breaks with the joint resistance.',{opi:-8},'Shock abroad');if(coopAny())add({opi:-4},'You were in the joint movement with them',R[R.length-1][1]);G.b.jrmOver=1;for(const f of FAC)if(G.fac[f.id].pol==='coop')G.fac[f.id].pol='tol'}
 if(G.q===4){if(G.hard>=3){ev('December 1946, the Zionist Congress in Basel: delegates angry at his caution vote Weizmann out as president.');G.gone.wz='Lost the presidency at the December 1946 Congress.'}else ev('December 1946, the Zionist Congress in Basel: in this timeline, your restraint keeps Weizmann in office. (Historically he lost the presidency.)',{opi:3},'Weizmann keeps his voice')}
 if(G.q===6)ev('The UN sends a special committee, UNSCOP, to tour the country.',r.sup>=55?{opi:5}:null,'A united Yishuv impresses the committee');
 if(G.q===7)ev('July 1947: the British seize the refugee ship Exodus 1947 and send its 4,500 passengers back to Europe. The world watches.',{opi:(G.int||0)>=1?12:6},'Sympathy abroad');
 if(G.q===8){G.vote=r.opi>=55;ev(G.vote?'29 November 1947: the UN General Assembly votes for partition, 33 to 13. Crowds dance in the streets.':'29 November 1947: in this timeline the partition plan falls short at the UN. (Historically it passed 33 to 13.)',G.vote?{sup:10}:{sup:-5},'The vote');ev('Fighting breaks out across the country the next day. From now on, arms are used up every quarter.')}
 {const l=[];if(res)for(const o of G.roster)if(o.dead){G.fallen.push(o.name+' '+o.last);}G.roster=G.roster.filter(o=>!o.dead);G.sel=G.sel.filter(id=>G.roster.some(o=>o.id===id));
  for(const o of G.roster)if(o.wounded)o.wounded--;
  if(G.asg.ys==='train'&&avail(FIGS[4]))for(const o of G.roster)o.xp++;
  while(G.roster.length<6&&G.r.fig>G.roster.length){const o=newOp(pick(Object.keys(CLASSES)),G.roster);G.roster.push(o);l.push(`New recruit: ${o.name} ${o.last}, ${o.cls}`)}
  if(l.length)R.push(['',l])}
 G.report=R;G.asg={};G.q++;
 if(G.q>=QS.length)return finish();
 if(!opsNow().some(o=>o.id===G.op))G.op='raid';
 hqDraw();scrollTo(0,0)}

function epilogue(){
 const I=G.fac.irg,L=G.fac.lehi,cred=s=>Math.max(0,Math.min(100,Math.round(s.st+(s.coop||0)*4-(s.sup||0)*8)));
 const hg=Math.max(0,Math.min(100,Math.round(G.r.sup*.6+(G.vote?25:0)+(G.gone.wz?0:10)+(G.hard<=4?10:0))));
 const ci=cred(I),cl=cred(L);
 const row=(who,c,txt)=>`<div class="fig" style="margin-bottom:10px"><div class="fh"><div style="flex:1"><b>${who}</b><div class="res" style="display:block"><div class="bar"><i style="width:${c}%;background:${c<35?'var(--red)':c<65?'var(--gold)':'var(--us)'}"></i></div></div></div><b style="font-size:20px">${c}</b></div><p style="color:var(--ink);font-size:14px">${txt}</p></div>`;
 const out=[];
 out.push(row('Credit with the Haganah establishment',hg,hg>=65?'Ben-Gurion becomes the first prime minister and the Palmach veterans who served under you fill the new army’s officer corps. Your name is in the official histories.':hg>=35?'Ben-Gurion becomes prime minister. You are remembered as capable, though some at the Jewish Agency thought you reckless or too cautious.':'The Agency’s men write the histories, and you are mostly left out of them.'));
 out.push(row('Credit in the Revisionist camp (Irgun)',ci,(ci>=65?'Begin calls you one of the few Haganah men who treated the Irgun as comrades. ':ci>=35?'Begin respects you as an opponent who kept the door open. ':(I.sup||0)?'Begin never forgives the hunting season you ran against his men. ':'Begin barely knows your name. ')+'He leads the opposition for almost thirty years and in 1977 becomes prime minister.'+(ci>=65?' At the swearing-in, your old squad is invited to the gallery.':'')));
 out.push(row('Credit with Lehi veterans',cl,(cl>=65?'Shamir remembers the joint operations and the arms you shared. ':cl>=35?'Shamir keeps a wary respect for you. ':(L.sup||0)?'Shamir remembers who handed his people to the British. ':'Lehi veterans remember you as a stranger. ')+'He enters the Mossad, then politics, and serves as prime minister in 1983 to 1984 and again from 1986 to 1992.'+(cl>=65?' He asks you to join his first cabinet.':'')));
 out.push(`<p class="note">${G.gone.wz?'Weizmann, pushed out of the Zionist presidency, is still chosen as Israel’s first president in 1949.':'Weizmann becomes Israel’s first president in 1949.'} Begin and Shamir reaching the premiership is history; the credit you get with each camp is yours.</p>`);
 return out.join('')}
function finish(){const r=G.r;let merge=0;for(const f of FAC){const s=G.fac[f.id];if(s.st>=40)merge+=Math.floor(s.str/2)}r.fig+=merge;const str=Math.min(r.fig*3,r.arm),sc=str+r.sup/2+r.opi/4+(G.vote?15:0);
 const t=sc>=140?['14 May 1948: independence, on strong footing','Ben-Gurion reads the declaration of independence in Tel Aviv. Your caches, fighters and friends abroad leave the new state ready for the invasion that comes the next morning.']:sc>=100?['14 May 1948: independence, at a cost','The state is declared, but arms are thin and the coming war will be close-run.']:['May 1948: the British leave a vacuum','Short of arms, fighters and friends, the Yishuv faces the invasion badly prepared. This ending is a loss.'];
 G.done={epi:epilogue(),title:t[0],text:`${t[1]} ${merge?`The Irgun and Lehi fighters who still trust you join the new army: +${merge} fighters. `:'The Irgun and Lehi distrust you and hold back their fighters. '}Final score ${Math.round(sc)}: armed strength ${str} (fighters times 3, capped by arms), plus half of support, a quarter of opinion${G.vote?', plus 15 for the UN vote':''}. 140 or more is the best ending.`};hqDraw()}
const HQ={back};
function view(v){$('hq').hidden=v!=='hq';$('raid').hidden=v!=='raid';$('vHq').classList.toggle('on',v==='hq');$('vRaid').classList.toggle('on',v==='raid');if(v==='raid')size();musScene()}
$('vHq').onclick=()=>{if(S.opt.campaign&&S.phase!=='over')return banner('Finish the raid first','#e8c66a');view('hq')};
$('vRaid').onclick=()=>{view('raid');if(S.opt.campaign&&S.phase==='over'){}};

