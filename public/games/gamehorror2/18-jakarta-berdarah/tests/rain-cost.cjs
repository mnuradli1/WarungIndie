// Mobile-layout software WebGL load probe. These are not device FPS.
const {chromium}=require("playwright-core"),path=require("node:path");
(async()=>{
 const b=await chromium.launch({channel:"chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
 const p=await b.newPage({viewport:{width:640,height:360},hasTouch:true,isMobile:true});
 await p.context().setOffline(true);
 await p.goto(require("node:url").pathToFileURL(path.resolve(process.argv[2]||"index.html")).href);
 for(const id of ["start","briefStart","skip"])await p.click("#"+id,{timeout:60000});
 console.log(await p.evaluate(()=>{
   state="bench";opt.calm=false;opt.quality=0;autoResolution=.7;resize();
   Object.assign(g,{x:0,z:133,yaw:0,pitch:0,lamp:true});
   for(const a of enemies.splice(0))retire(a);
   for(let i=0;i<12;i++){
     const e=enemy(i%3*1.66-1.66,130-4*Math.floor(i/3),i%3);
     Object.assign(e,{phase:i*.73,walk:1,stride:2});
   }
   elapsed=4;render();
   const gl=renderer.getContext(),pixel=new Uint8Array(4);
   const samples={},info={};
   const chosen=enemies.map(e=>e.reduce);
   for(let i=0;i<4;i++){
     for(const variant of (i%2?["full","dry","noGlow","low"]:["low","noGlow","dry","full"])){
       rainMesh.visible=variant!=="dry";
       puddleRings.visible=variant!=="dry" && puddleRings.count>0;
       roadGlow.visible=variant!=="noGlow" && roadGlow.count>0;
       enemies.forEach((e,index)=>{e.reduce=variant==='low'||chosen[index]});
       for(const e of enemies)pose(e,elapsed);
       const start=performance.now();
       drawWorld();
       gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
       const time=performance.now()-start;
       if(i) (samples[variant]??=[]).push(Math.round(time));
       const {triangles,calls,lines}=renderer.info.render;
       info[variant]=[triangles,calls,lines];
     }
   }
   return {glow:roadGlow.count,rings:puddleRings.count,casters:contactShadows.count,info,samples};
 }));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})