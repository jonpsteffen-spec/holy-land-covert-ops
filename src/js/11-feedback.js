/* playtest feedback */
let fbAgain='',fbDb=null,fbUser=null;const SHOOT=['','too frustrating','a bit frustrating','balanced','a bit easy','too easy'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function fbShow(){const f=$('fb');f.hidden=false;$('fbMsg').textContent='';fbAgain='';$('fbAgain').querySelectorAll('button').forEach(b=>b.classList.remove('on'));$('fbMoment').value='';$('fbAnnoy').value='';$('fbShoot').value=3;$('fbShootO').textContent='balanced';f.scrollIntoView({block:'nearest'})}
$('fbAgain').onclick=e=>{const b=e.target.closest('button');if(!b)return;fbAgain=b.dataset.v;$('fbAgain').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
$('fbShoot').oninput=()=>$('fbShootO').textContent=SHOOT[$('fbShoot').value];
function fbEntry(){const r=S.result||{},L=S.L,ch={};for(const k in DEF)if(T[k]!==DEF[k])ch[k]=T[k];
 return{t:Date.now(),name:$('fbName').value.trim().slice(0,40),again:fbAgain,moment:$('fbMoment').value.trim().slice(0,600),annoy:$('fbAnnoy').value.trim().slice(0,600),shooting:+$('fbShoot').value,
  outcome:r.ok?'won':'lost',turn:S.turn,campaign:!!S.opt.campaign,ledger:{sat:L.sat,fru:L.fru,shots:L.shots,hits:L.hits,grazes:L.grazes,misses:L.misses,exp:+L.exp.toFixed(1),foeShots:L.foeShots,foeHits:L.foeHits},tuning:ch}}
function fbText(e){return`Depot raid playtest${e.name?' from '+e.name:''}\nOutcome: ${e.outcome} on turn ${e.turn}\nWant another mission: ${e.again||'no answer'}\nMoment remembered: ${e.moment||'-'}\nBored or annoyed: ${e.annoy||'-'}\nShooting felt: ${SHOOT[e.shooting]}\nLedger: ${e.ledger.sat} satisfying, ${e.ledger.fru} frustrating, ${e.ledger.hits}/${e.ledger.shots} hits`}
$('fbCopy').onclick=async()=>{try{await navigator.clipboard.writeText(fbText(fbEntry()));$('fbMsg').textContent='Copied. Paste it in a message to Jon.'}catch(x){$('fbMsg').textContent='Copying is blocked here. Select the text above and copy it by hand.'}};
$('fb').onsubmit=async e=>{e.preventDefault();const en=fbEntry(),m=$('fbMsg');
 if(!fbDb||!fbUser){m.textContent='This copy of the game can’t send answers. Use Copy answers and message them to Jon.';return}
 m.textContent='Sending…';
 try{const id=await fbUser.id(),ref=fbDb.doc('feedback/'+id),snap=await ref.get(),prev=snap.exists?(snap.data().entries||[]):[];await ref.set({entries:[...prev,en].slice(-40)});m.textContent='Sent. Thank you!';fbLoad()}
 catch(x){m.textContent='Couldn’t send from this account. Use Copy answers and message them to Jon.'}};
async function fbLoad(){if(!fbDb||!fbUser||!(await fbUser.isOwner()))return;
 try{const q=await fbDb.collection('feedback').get(),all=q.docs.flatMap(d=>d.data().entries||[]).sort((a,b)=>b.t-a.t);$('fbRes').hidden=false;
  const n=all.length,yes=all.filter(e=>e.again==='yes').length,avg=n?all.reduce((a,e)=>a+e.shooting,0)/n:0;
  $('fbList').innerHTML=n?`<p>${n} answer${n>1?'s':''}. ${Math.round(yes/n*100)}% wanted another mission. Average shooting feel ${avg.toFixed(1)} of 5, where 3 is balanced.</p>`+all.map(e=>`<div class="card" style="margin:8px 0"><b>${esc(e.name||'Anonymous')}</b>, ${esc(new Date(e.t).toLocaleString())}: ${esc(e.outcome)} on turn ${esc(e.turn)}, another mission: ${esc(e.again||'no answer')}, shooting ${esc(SHOOT[e.shooting]||'')}<br>Remembered: ${esc(e.moment||'-')}<br>Bored or annoyed: ${esc(e.annoy||'-')}<br><span class="note">Ledger ${esc(e.ledger?.sat)} satisfying, ${esc(e.ledger?.fru)} frustrating${e.tuning&&Object.keys(e.tuning).length?', tuning changed: '+esc(JSON.stringify(e.tuning)):''}</span></div>`).join(''):'<p class="note">No answers yet.</p>'}catch(x){}}
