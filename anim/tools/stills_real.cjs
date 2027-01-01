// from anim/: [ONLY=0,5] node tools/stills_real.cjs <slug> <frac> ...  every scene at these moments, real timing from build/<slug>/props.json (after --prep)
const {bundle}=require('@remotion/bundler'),{renderStill,selectComposition,openBrowser}=require('@remotion/renderer'),path=require('path'),fs=require('fs');
(async()=>{const [slug,...A]=process.argv.slice(2),D=path.resolve('../build',slug),p=JSON.parse(fs.readFileSync(path.join(D,'props.json'),'utf8')),fr=A.map(Number);
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')}),b=await openBrowser('chrome'),c=await selectComposition({serveUrl,id:'Long',inputProps:p,puppeteerInstance:b});
const only=(process.env.ONLY||"").split(",").filter(Boolean).map(Number);const L=p.scenes.flatMap((s,i)=>only.length&&!only.includes(i)?[]:fr.map((q,k)=>[i,k,Math.round((s.start+q*s.dur)*30)]));
await Promise.all([0,1].map(async()=>{while(L.length){const [i,k,frame]=L.shift();await renderStill({serveUrl,composition:c,inputProps:p,frame,scale:.25,output:path.join(D,`r${k}_${String(i).padStart(2,'0')}.png`),puppeteerInstance:b}).catch(e=>console.log('ERR',i,String(e).slice(0,300)));}}));
await b.close({silent:true});require('fs').rmSync(serveUrl,{recursive:true,force:true});process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
