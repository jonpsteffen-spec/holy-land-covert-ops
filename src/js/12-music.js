/* Music: tracks are separate files in music/ beside index.html (copied there by the build from
 * assets/music/, filled by scripts/import-music.py), loaded only when needed. The game sets a mood;
 * the mood picks a track from its list, cross-fades to it, and moves on to another track from the same
 * list when it ends. A file that's missing is skipped for good, so the game runs, silently, with any
 * set of tracks or none. Phones block sound until the first tap, so nothing starts before that.
 * Track names follow docs/suno-brief.md. */
const MUSIC={
 base:'music/',ext:'.mp3',fade:2.2,
 moods:{
  title:{tracks:['mus_theme'],then:'command'},                 // first thing heard, then the command screen
  command:{tracks:['mus_command','mus_chill_kibbutz','mus_chill_lofi','mus_chill_downtempo','mus_chill_nigun','mus_news','mus_briefing']},
  stealth:{tracks:['mus_stealth','mus_curfew']},
  alarm:{tracks:['mus_alarm']},
  alarm48:{tracks:['mus_techno_raid','mus_alarm']},          // the alarm in the 1948 street fighting
  debrief:{tracks:['mus_aftermath','mus_chill_nigun','mus_night_drive']},
  lament:{tracks:['mus_lament','mus_aftermath']},            // after a lost raid, or one that cost lives
  end:{tracks:['mus_lament_long','mus_theme']},              // the end of the campaign
 },
 stings:{victory:'sting_victory',defeat:'sting_defeat',promotion:'sting_promotion',alarm:'sting_alarm'},
};
const mus={ctx:null,master:null,cur:null,mood:null,missing:new Set(),extra:{},played:[],
 vol:(()=>{try{const v=localStorage.getItem('hlco-musvol');return v==null?.6:+v}catch(e){return .6}})(),
 muted:(()=>{try{return localStorage.getItem('hlco-musoff')==='1'}catch(e){return false}})()};
const musUrl=id=>mus.extra[id]||MUSIC.base+id+MUSIC.ext;
function musGain(){if(mus.master)mus.master.gain.setTargetAtTime(mus.muted?0:mus.vol,mus.ctx.currentTime,.05)}
// the first tap or key press: phones only allow sound to start from one
function musUnlock(){if(mus.ctx){if(mus.ctx.state==='suspended')mus.ctx.resume();return}
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;mus.ctx=new C();mus.master=mus.ctx.createGain();mus.master.connect(mus.ctx.destination);musGain()}catch(e){mus.ctx=null;return}
 if(mus.mood){const m=mus.mood;mus.mood=null;musMood(m)}}
addEventListener('pointerdown',musUnlock,{capture:true});addEventListener('keydown',musUnlock,{capture:true});
// one track: an audio element through its own gain node, so it can fade (iPhones ignore element volume)
function musVoice(id,loop){const el=new Audio();el.preload='auto';el.loop=!!loop;el.src=musUrl(id);
 const v={id,el,g:mus.ctx.createGain()};v.g.gain.value=0;try{mus.ctx.createMediaElementSource(el).connect(v.g)}catch(e){}v.g.connect(mus.master);return v}
function musFade(v,to,sec,then){const t=mus.ctx.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(v.g.gain.value,t);v.g.gain.linearRampToValueAtTime(to,t+sec);if(then)setTimeout(then,sec*1000+50)}
function musStop(v,sec=MUSIC.fade){if(!v)return;musFade(v,0,sec,()=>{v.el.pause();v.el.removeAttribute('src');v.el.load()})}
// choose the mood's next track: not missing, and not the one just played if there's another
function musPick(m){const ts=(MUSIC.moods[m]?.tracks||[]).filter(t=>!mus.missing.has(t));if(!ts.length)return null;
 const fresh=ts.filter(t=>t!==mus.cur?.id&&!mus.played.slice(-2).includes(t));return(fresh.length?fresh:ts)[Math.floor(Math.random()*(fresh.length?fresh:ts).length)]}
function musNext(){const m=mus.mood;if(!mus.ctx||!m)return;const id=musPick(m),old=mus.cur;
 if(!id){mus.cur=null;musStop(old);const nx=MUSIC.moods[m]?.then;if(nx&&nx!==m){mus.mood=null;musMood(nx)}return}
 const v=musVoice(id,false);mus.cur=v;
 v.el.onerror=()=>{mus.missing.add(id);if(mus.cur===v){mus.cur=old;musNext()}};
 v.el.onended=()=>{if(mus.cur!==v)return;mus.played.push(id);const nx=MUSIC.moods[m]?.then;if(nx){mus.mood=null;musMood(nx)}else musNext()};
 v.el.play().then(()=>{if(mus.cur!==v){musStop(v,.1);return}musFade(v,1,MUSIC.fade);if(old&&old!==v)musStop(old)}).catch(()=>{})}
// the game calls this whenever the scene changes; the same mood again does nothing
function musMood(m){if(mus.mood===m)return;mus.mood=m;if(mus.ctx)musNext()}
// a short cue over the music, which dips while it plays
function musSting(k){const id=MUSIC.stings[k];if(!mus.ctx||!id||mus.missing.has(id)||mus.muted)return;const v=musVoice(id,false),c=mus.cur;
 v.el.onerror=()=>mus.missing.add(id);v.el.onended=()=>{if(c)musFade(c,1,.8);musStop(v,.1)};
 v.el.play().then(()=>{v.g.gain.value=1;if(c)musFade(c,.35,.3)}).catch(()=>{})}
// the mood for the scene on screen
function musScene(){if(!$('hq').hidden){if(mus.mood==='title'&&!(G&&G.done))return;return musMood(G&&G.done?'end':'command')}if(!S)return;
 if(S.phase==='over')return musMood(S.result&&S.result.ok&&!S.result.kia?'debrief':'lament');
 musMood(S.alarm?(sideOf(M)===SIDES.jaffa?'alarm48':'alarm'):'stealth')}
// header controls: on/off and volume, remembered between visits
function musUI(){const b=$('musBtn'),r=$('musVol');if(!b)return;b.textContent=mus.muted?'Music off':'Music on';b.classList.toggle('on',!mus.muted);r.value=Math.round(mus.vol*100);
 b.onclick=()=>{mus.muted=!mus.muted;try{localStorage.setItem('hlco-musoff',mus.muted?'1':'0')}catch(e){}musUnlock();musGain();musUI()};
 r.oninput=()=>{mus.vol=r.value/100;try{localStorage.setItem('hlco-musvol',mus.vol)}catch(e){}musGain()}}
