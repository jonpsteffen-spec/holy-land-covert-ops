// Builds dist/index.html: one self-contained page, the form the game ships in.
// src/js/*.js are classic scripts that share one scope. They are joined in file-name
// order and wrapped in a single block, so top-level names stay out of `window`.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
export function build(){
  const src=join(root,'src'),js=join(src,'js');
  const files=readdirSync(js).filter(f=>f.endsWith('.js')).sort();
  const script='{\n'+files.map(f=>readFileSync(join(js,f),'utf8').replace(/\n$/,'')).join('\n\n')+'\n}';
  const css=readFileSync(join(src,'style.css'),'utf8').replace(/\n$/,'');
  const html=readFileSync(join(src,'index.html'),'utf8').replace('/* @style */',()=>css).replace('/* @script */',()=>script);
  mkdirSync(join(root,'dist'),{recursive:true});
  writeFileSync(join(root,'dist','index.html'),html);
  return {files:files.length,bytes:html.length};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const r=build();console.log(`dist/index.html: ${r.files} scripts, ${(r.bytes/1024).toFixed(1)} KB`)}
