// npm run dev: rebuilds on every change under src/ or assets/ and serves dist/ with live reload.
import {createServer} from 'node:http';
import {readFileSync,watch} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from './build.mjs';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),port=+process.env.PORT||5173;
let ver=0;const rebuild=()=>{try{build();ver++;console.log(new Date().toLocaleTimeString(),'rebuilt')}catch(e){console.error(e.message)}};
rebuild();let t;for(const d of['src','assets'])watch(join(root,d),{recursive:true},()=>{clearTimeout(t);t=setTimeout(rebuild,80)});
const reload=`<script>let v=null;setInterval(async()=>{try{const n=await(await fetch('/__ver')).text();if(v&&n!==v)location.reload();v=n}catch(e){}},700)</script>`;
createServer((q,r)=>{
  if(q.url==='/__ver'){r.end(String(ver));return}
  r.setHeader('content-type','text/html; charset=utf-8');
  r.end(readFileSync(join(root,'dist','index.html'),'utf8').replace('</body>',reload+'</body>'));
}).listen(port,()=>console.log(`Holy Land covert ops: http://localhost:${port}`));
