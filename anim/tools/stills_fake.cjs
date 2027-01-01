// from anim/: node tools/stills_fake.cjs <slug> <scale> visual:frac[:suffix] ...  long-video stills with fake word times (before the voice) -> build/<slug>/
const {bundle}=require('@remotion/bundler'),{renderStill,selectComposition,openBrowser}=require('@remotion/renderer'),path=require('path'),fs=require('fs');
(async()=>{const [slug,sc,...L]=process.argv.slice(2),D=path.resolve('../build',slug),t=JSON.parse(fs.readFileSync(path.resolve('../topics',slug+'.json'),'utf8'));fs.mkdirSync(D,{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')}),b=await openBrowser('chrome');
let cur=0;const S=t.sections.flatMap(q=>q.scenes).map(c=>{const ws=c.hi.replace(/<[^>]*>\s*/g,'').split(/\s+/),dur=ws.length*.33+.3,s={...c,sfx:[],start:cur,dur,words:ws.map((x,i)=>[x,cur+i*.33,cur+i*.33+.3])};cur+=dur;return s;});
const inputProps={total:cur,voice:'',title:t.title,scenes:S},c=await selectComposition({serveUrl,id:'Long',inputProps,puppeteerInstance:b});
await Promise.all([0,1].map(async()=>{while(L.length){const q=L.shift(),[v,fr]=q.split(':'),s=S.find(x=>x.visual===v),frame=Math.round((s.start+ +fr*s.dur)*30);
try{await renderStill({serveUrl,composition:c,inputProps,frame,scale:+sc,output:path.join(D,`${v}${q.split(":")[2]||""}.png`),puppeteerInstance:b});}catch(e){console.log('ERR',v,String(e).slice(0,500));}}}));
await b.close({silent:true});require('fs').rmSync(serveUrl,{recursive:true,force:true});process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
