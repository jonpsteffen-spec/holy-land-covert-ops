// Shared test setup: opens dist/index.html in headless Chromium with timers sped up.
import {chromium,devices} from 'playwright';
import {join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
export const PAGE=pathToFileURL(join(root,'dist','index.html')).href;
export const OUT=join(root,'test-output');mkdirSync(OUT,{recursive:true});
// speed: game timers run this many times faster (animations, AI pauses)
export async function open({speed=40,device=null,viewport={width:1300,height:900}}={}){
  const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
  const ctx=await browser.newContext(device?{...devices[device]}:{viewport});
  const page=await ctx.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message+'\n'+e.stack));
  await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  if(speed>1)await page.addInitScript(s=>{const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,(ms||0)/s,...a);window.__speed=s},speed);
  await page.goto(PAGE,{waitUntil:'domcontentloaded'});await page.waitForTimeout(300);
  return {browser,page,errors,close:()=>browser.close()};
}
export function check(ok,msg){console.log((ok?'  ok   ':'  FAIL ')+msg);if(!ok)process.exitCode=1}
