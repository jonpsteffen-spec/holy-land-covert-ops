// Builds dist/index.html: one self-contained page, the form the game ships in.
// src/js/*.js are classic scripts that share one scope. They are joined in file-name
// order and wrapped in a single block, so top-level names stay out of `window`.
// assets/sprites/ (written by scripts/import-sprites.py) is inlined first as SPRITE_META
// and SPRITE_SRC, data URLs keyed by sheet name, and assets/portraits/ (scripts/import-portraits.py)
// as PORTRAITS, and assets/terrain/ (scripts/import-terrain.py) as TERRAIN_META and TERRAIN_SRC,
// so the page needs no other files. The one exception is music: assets/music/*.mp3 is copied to
// dist/music/, published beside index.html.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync,cpSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
export function build(){
  const src=join(root,'src'),js=join(src,'js');
  const files=readdirSync(js).filter(f=>f.endsWith('.js')).sort();
  const spr=join(root,'assets','sprites'),hasSpr=existsSync(join(spr,'sprites.json'));
  const src64=hasSpr?Object.fromEntries(readdirSync(spr).filter(f=>f.endsWith('.webp')).sort().map(f=>[f.slice(0,-5),'data:image/webp;base64,'+readFileSync(join(spr,f)).toString('base64')])):{};
  const por=join(root,'assets','portraits'),hasPor=existsSync(join(por,'portraits.json'));
  const pors=hasPor?JSON.parse(readFileSync(join(por,'portraits.json'),'utf8')).map(p=>({...p,src:'data:image/webp;base64,'+readFileSync(join(por,p.id+'.webp')).toString('base64')})):[];
  const ter=join(root,'assets','terrain'),hasTer=existsSync(join(ter,'terrain.json'));
  const ter64=hasTer?Object.fromEntries(readdirSync(ter).filter(f=>f.endsWith('.webp')).sort().map(f=>[f.slice(0,-5),'data:image/webp;base64,'+readFileSync(join(ter,f)).toString('base64')])):{};
  const assets=`const TERRAIN_META=${hasTer?readFileSync(join(ter,'terrain.json'),'utf8').trim():'null'};\nconst TERRAIN_SRC=${JSON.stringify(ter64)};\nconst SPRITE_META=${hasSpr?readFileSync(join(spr,'sprites.json'),'utf8').trim():'null'};\nconst SPRITE_SRC=${JSON.stringify(src64)};\nconst PORTRAITS=${JSON.stringify(pors)};`;
  const script='{\n'+assets+'\n\n'+files.map(f=>readFileSync(join(js,f),'utf8').replace(/\n$/,'')).join('\n\n')+'\n}';
  const css=readFileSync(join(src,'style.css'),'utf8').replace(/\n$/,'');
  const html=readFileSync(join(src,'index.html'),'utf8').replace('/* @style */',()=>css).replace('/* @script */',()=>script);
  mkdirSync(join(root,'dist'),{recursive:true});
  writeFileSync(join(root,'dist','index.html'),html);
  // music is the one part kept out of the page: copied beside it, loaded when needed
  const mu=join(root,'assets','music'),dm=join(root,'dist','music');rmSync(dm,{recursive:true,force:true});
  const tracks=existsSync(mu)?readdirSync(mu).filter(f=>/\.(mp3|m4a)$/.test(f)):[];
  if(tracks.length){mkdirSync(dm,{recursive:true});for(const f of tracks)cpSync(join(mu,f),join(dm,f))}
  return {files:files.length,bytes:html.length,tracks:tracks.length};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const r=build();console.log(`dist/index.html: ${r.files} scripts, ${(r.bytes/1024).toFixed(1)} KB; ${r.tracks} music tracks in dist/music`)}
