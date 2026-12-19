/* Operative portraits: 36 painted faces (assets/portraits/, inlined by the build as PORTRAITS), each
 * tagged with whether it's a woman's. An operative gets one when recruited (op.por), picked from the
 * faces of the right sex that nobody else in the roster wears, and keeps it all campaign. Operatives
 * from before op.por existed get one from a hash of their id. */
function seedOf(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
const porPool=f=>PORTRAITS.map((p,i)=>i).filter(i=>!!PORTRAITS[i].f===!!f);
// a face for a new operative: unused in `taken` (other operatives) if one is left
function pickPor(f,taken=[]){const pool=porPool(f);if(!pool.length)return null;const used=new Set(taken.map(o=>o.por)),free=pool.filter(i=>!used.has(i));return pick(free.length?free:pool)}
function porIndex(op){if(op.por!=null&&PORTRAITS[op.por])return op.por;const pool=porPool(op.f);return pool.length?pool[seedOf(op.id||'')%pool.length]:null}
// the portrait's image source (px is kept so callers can ask for a size; one image serves all sizes)
function portrait(op,px=64){const i=porIndex(op);return i==null?'':PORTRAITS[i].src}
const porImg=(op,px,cls='por')=>`<img class="${cls}" src="${portrait(op,px)}" width="${px}" height="${px}" alt="">`;
