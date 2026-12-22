import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

const repo = String(process.env.GITHUB_REPOSITORY || '').split('/').at(-1) || path.basename(process.cwd());
const apply = process.argv.includes('--apply');
const check = process.argv.includes('--check');
const root = process.cwd();
const skipDirs = new Set(['.git','node_modules','.cache','.tmp','.venv','__pycache__','dist','build','coverage','out','target','.next','.vite']);
const ZERO_ID = 'crypy-zero-effects-v1';
const ZERO_STYLE = '<style id="' + ZERO_ID + '">\n' +
'html{scroll-behavior:auto!important}body *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}\n' +
'[aria-hidden="true"]:is(.particles,.glow,.scanline,.scanlines,.stars,.starfield,.matrix-rain,.hologram-glow,.decorative),[data-perf-decorative],.particles,.scanlines,.starfield,.matrix-rain,.hologram-glow{animation:none!important;transition:none!important;filter:none!important;box-shadow:none!important}\n' +
'#crypy-custom-cursor,#crypy-nanobee-layer,#crypy-enxame,#nano-hologram-pro,canvas[data-crypy-group1-flight],canvas[data-crypy-swarm-image]{display:none!important}\n' +
'#babyFloatingIcon,#babyFloatingIcon::before,#babyFloatingIcon img.baby-float-photo{animation:none!important;transition:none!important;box-shadow:none!important}\n' +
'</style>\n';
function walk(dir,out=[]) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    const absolute=path.join(dir,entry.name);
    if(entry.isDirectory()&&!skipDirs.has(entry.name.toLowerCase())) walk(absolute,out);
    else if(entry.isFile()&&/\.html?$/i.test(entry.name)) out.push(path.relative(root,absolute).split(path.sep).join('/'));
  }
  return out;
}
function attr(tag,name) {
  const re = new RegExp('(\\s)'+name+'\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))','i');
  const m=re.exec(tag);
  return m?{match:m[0],value:m[2]??m[3]??m[4],index:m.index}:null;
}
function safeAttr(s){return s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
function classify(url,kind) {
  if(!url)return false;
  const name=url.split(/[?#]/,1)[0].split('/').at(-1).toLowerCase();
  return kind==='script'?['crypy-nanobots.js','nano-hologram-pro.js'].includes(name):name==='crypy-nanobots.css';
}
function inert(tag,kind){
  if(attr(tag,'data-crypy-zero-disabled')?.value==='true')return tag;
  const key=kind==='script'?'type':'rel', value=kind==='script'?'application/x-crypy-zero-effect':'crypy-disabled-style';
  const old=attr(tag,key);
  if(old){
    tag=tag.slice(0,old.index)+' '+key+'="'+value+'" data-crypy-zero-original-'+key+'="'+safeAttr(old.value)+'"'+tag.slice(old.index+old.match.length);
  }else tag=tag.replace(new RegExp('^<'+kind+'\\b','i'),m=>m+' '+key+'="'+value+'"');
  return tag.replace(new RegExp('^<'+kind+'\\b','i'),m=>m+' data-crypy-zero-disabled="true"');
}
// Scan actual opening tags only. Do not rewrite strings in inline scripts,
// styles, textarea, title, comments or srcdoc values.
function tagEnd(s,start){let q='';for(let i=start;i<s.length;i++){
  const c=s[i];if(q){if(c===q)q='';}else if(c==='"'||c==="'")q=c;else if(c==='>')return i+1;
}return -1;}
function transform(html){
  let i=0,head=-1,body=-1,hasMarker=false,disabled=0;const edits=[];
  while((i=html.indexOf('<',i))!==-1){
    if(html.startsWith('<!--',i)){const end=html.indexOf('-->',i+4);i=end<0?html.length:end+3;continue;}
    const m=/^<([A-Za-z][A-Za-z0-9:-]*)\b/.exec(html.slice(i,i+55));
    if(!m){i++;continue;}
    const kind=m[1].toLowerCase(),end=tagEnd(html,i+m[0].length);if(end<0)break;
    if(kind==='head'&&head<0)head=end;
    if(kind==='body'&&body<0)body=i;
    if(kind==='style'||kind==='script'||kind==='link'){
      const tag=html.slice(i,end);
      if(kind==='style'&&attr(tag,'id')?.value===ZERO_ID)hasMarker=true;
      if((kind==='script'||kind==='link')&&classify(attr(tag,kind==='script'?'src':'href')?.value,kind)){
        const updated=inert(tag,kind);if(updated!==tag){edits.push([i,end,updated]);disabled++;}
      }
    }
    if(['script','style','textarea','title'].includes(kind)){
      const close=new RegExp('</'+kind+'\\s*>','ig');close.lastIndex=end;const found=close.exec(html);i=found?close.lastIndex:html.length;
    }else i=end;
  }
  if(!hasMarker){const doctype=/^\uFEFF?\s*<!doctype[^>]*>/i.exec(html);
    const at=head>=0?head:body>=0?body:doctype?doctype[0].length:0;
    edits.push([at,at,'\n'+ZERO_STYLE]);
  }
  edits.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  let result=html;for(const [start,end,replacement] of edits)result=result.slice(0,start)+replacement+result.slice(end);
  return {result,disabled};
}
function selfTest(){
  const fixture="<!doctype html><html><head><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script>const literal=\"&lt;script src=crypy-nanobots.js&gt;\";</script><script src=\"crypy-nanobots.js\" defer></script><link rel=\"stylesheet\" href=\"crypy-nanobots.css\"><script src=\"crypy-nanobee-swarm-runtime.v1.js\" defer></script></head><body><button id=\"btn\" onclick=\"this.textContent='OK'\">Test</button><canvas id=\"functional\"></canvas><script>addEventListener(\"DOMContentLoaded\",()=>{document.getElementById(\"btn\").click();document.body.dataset.androidUa=String(navigator.userAgent.includes(\"Android\"));document.body.dataset.mobileViewport=String(innerWidth<=600);});</script></body></html>";
  const first=transform(fixture),second=transform(first.result);
  assert.equal(first.disabled,2);
  assert.equal(second.result,first.result);
  assert.ok(first.result.indexOf('id="'+ZERO_ID+'"')<first.result.indexOf('<script>'));
  assert.ok(first.result.includes('<script src="crypy-nanobee-swarm-runtime.v1.js" defer></script>'));
  assert.ok(first.result.includes('<canvas id="functional"></canvas>'));
  assert.ok(first.result.includes('const literal="&lt;script src=crypy-nanobots.js&gt;";'));
  console.log('SELF_TEST_OK: idempotent; data and logical runtime preserved.');
  const binary=['google-chrome','chromium','chromium-browser'].find(p=>spawnSync(p,['--version'],{stdio:'ignore',timeout:5000}).status===0);
  if(!binary){console.log('ANDROID_EMULATION_SKIPPED: no working Chrome/Chromium binary; no physical Android claimed.');return;}
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'crypy-zero-mobile-'));
  try{
    fs.writeFileSync(path.join(temp,'fixture.html'),first.result);
    fs.writeFileSync(path.join(temp,'crypy-nanobots.js'),'document.body.dataset.visualRan="true";');
    fs.writeFileSync(path.join(temp,'crypy-nanobots.css'),'body{background:red!important}');
    fs.writeFileSync(path.join(temp,'crypy-nanobee-swarm-runtime.v1.js'),'document.body.dataset.logicalReady="169";');
    const result=spawnSync(binary,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-gpu','--window-size=390,844','--user-agent=Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36','--dump-dom','--virtual-time-budget=1500','--user-data-dir='+path.join(temp,'profile'),'file://'+path.join(temp,'fixture.html')],{encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
    if(result.status!==0){console.log('ANDROID_EMULATION_SKIPPED: headless browser unavailable; no physical Android claimed.');return;}
    assert.ok(result.stdout.includes('data-logical-ready="169"'));
    assert.ok(result.stdout.includes('data-android-ua="true"'));
    assert.ok(result.stdout.includes('data-mobile-viewport="true"'));
    assert.ok(result.stdout.includes('>OK</button>'));
    assert.ok(!/<body\b[^>]*data-visual-ran=/.test(result.stdout));
    console.log('ANDROID_EMULATION_OK: Chrome UA Android 13 / mobile viewport, logical runtime and controls active, visual script not executed. Synthetic fixture, not physical device.');
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
if(check)selfTest();
const files=walk(root).sort();let changed=0,already=0,skipped=0,protectedHome=0,disabled=0;const missing=[];
for(const file of files){
  if(repo.toUpperCase()==='WEB3.1'&&file.toLowerCase()==='index.html'){protectedHome++;continue;}
  const absolute=path.join(root,file),raw=fs.readFileSync(absolute),html=raw.toString('utf8');
  if(html.includes('\0')||html.startsWith('version https://git-lfs.github.com/spec/v1')||!Buffer.from(html,'utf8').equals(raw)){skipped++;continue;}
  const next=transform(html);disabled+=next.disabled;
  if(next.result!==html){changed++;if(apply)fs.writeFileSync(absolute,next.result,'utf8');else if(check)missing.push(file);}
  else already++;
}
console.log(JSON.stringify({repository:'cryptoecrypto/'+repo,mode:apply?'APPLY':check?'CHECK':'DRY_RUN',totalHtmlFiles:files.length,changedOrPlanned:changed,alreadyCovered:already,protectedImmutableHome:protectedHome,skippedBinaryOrLFS:skipped,disabledVisualTags:disabled,missing:missing.length,policy:'ZERO_OVERLAYS_V1',topology:{officialBees:13,swarms:169,virtualUnits:16900},logicalAndCognitiveScripts:'preserved byte-for-byte'},null,2));
if(check&&missing.length)throw Error('Modo zero ainda ausente ou sobreposição automática em '+missing.length+' HTMLs: '+missing.slice(0,20).join(', '));
