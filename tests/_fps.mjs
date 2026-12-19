import {chromium,devices} from 'playwright';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({...devices['iPhone 13']});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/holy-land-covert-ops/dist/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>window.__hl.hqGo());
const meas=()=>p.evaluate(()=>new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else r(n/3)};requestAnimationFrame(f)}));
for(const m of ['depot','atlit','landing']){await p.evaluate(m=>window.__hl.newGame({mission:m,seed:4}),m);await p.waitForTimeout(1500);
 const a=await meas();await p.evaluate(()=>window.__hl.setTerrain(null,{}));await p.waitForTimeout(500);const c=await meas();
 console.log(m,'with terrain',a.toFixed(1),'without',c.toFixed(1));await p.goto('file:///home/user/holy-land-covert-ops/dist/index.html');await p.waitForTimeout(800);await p.evaluate(()=>window.__hl.hqGo());}
console.log(errs.join('\n')||'no errors');await b.close();
