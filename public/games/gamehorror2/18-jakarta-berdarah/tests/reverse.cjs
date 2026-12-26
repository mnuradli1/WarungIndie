// Real touch / keyboard events. Stage the encounter and advance it in fixed slices.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
(async()=>{
 const out=process.argv[2]||"tests/frames", file=process.argv[3]||"index.html";
 const mobile=!file.endsWith("Berdarah.html");
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({channel:"chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
   const p=await b.newPage({viewport:mobile?{width:360,height:740}:{width:960,height:540},isMobile:mobile,hasTouch:mobile});
   const errors=[];
   p.on("pageerror",e=>errors.push(e.message));
   await p.context().setOffline(true);
   await p.goto(require("node:url").pathToFileURL(path.resolve(file)).href);
   for(const id of ["start","briefStart","skip"])await p.click("#"+id,{timeout:60000});
   await p.evaluate(()=>{
     const raf=window.requestAnimationFrame.bind(window);
     window.requestAnimationFrame=fn=>fn===tick?0:raf(fn);
     state="bench";
   });
   await p.waitForTimeout(140);
   await p.evaluate(()=>{
     for(const e of enemies.splice(0))retire(e);
     state="play";stopDialogue();opt.sound=opt.speech=true;mix();
     Object.assign(g,{x:0,z:133,y:0,yaw:0,pitch:0,zone:false,mode:1,coldOpen:false,
       safe:0,hp:100,spawn:500,shock:0,noise:0,quiet:0,radio:0,message:0,lamp:true,
       sneak:false,guard:0,blackout:0,decoy:0,stamina:100,sheltered:false,broadcasts:[],stage:3});
     director.heard=0;
     terrorSpawn("peniru",1.4,124);
     Object.assign(enemy(-1,129),{speed:1.16,phase:.47});
     render();
   });
   await p.screenshot({path:path.join(out,"echo-ready.jpg")});
   if(mobile) await p.tap("#echo",{timeout:5000});else await p.keyboard.press("y");
   const stats=await p.evaluate(async()=>{
     const [source,walker]=enemies,checks={};
     function test(k,v){checks[k]=!!v}
     test("radio",g.echoSource===source && !g.decoy && !g.fire && !shooting);
     test("reply",talking?.actor===source && talking.id==="film-02");
     if(talking)await clipFor(talking.id);
     test("panned",talking?.source && talking.pan);
     const stepN=n=>{for(let i=0;i<n;i++){elapsed+=.025;g.time+=.025;echoTick();ai(.025)}};
     const gap=delta(source.x,source.z,walker);
     stepN(60);render();
     const diversion=gap-delta(source.x,source.z,walker);
     test("movement",diversion>.4);
     test("life",source.call>0&&g.hp===100);
     test("noBoss",!echoPull({type:4},5));
     test("close",!echoPull(walker,1.2));
     test("wall",!soundRoute({x:-10,z:140},{x:-6,z:140},13));
     return {checks,diversion};
   });
   await p.screenshot({path:path.join(out,"echo-active.jpg")});
   const more=await p.evaluate(()=>{
     const [source,walker]=enemies,checks={};
     const test=(k,v)=>checks[k]=!!v;
     for(let i=0;i<145;i++){elapsed+=.025;g.time+=.025;echoTick();ai(.025)}
     test("noSpawn",enemies.length===2 && !source.call && !g.echoSource);
     reverseCall();test("cooldown",!g.echoSource);
     g.echoReady=0;g.radio=0;stopDialogue();
     g.broadcasts=[{s:"Reserved",t:2}];reverseCall();test("story",!g.echoSource);
     g.broadcasts=[];g.stage=2;g.interference=source;reverseCall();test("station",!g.echoSource);
     g.interference=null;g.stage=3;
     opt.sound=false;borrowedCall(source,8);source.call=.08;reverseCall();
     test("interceptMuted",g.echoSource===source && source.call>4);
     strike(source,12,false);test("cut",!g.echoSource&&!source.call&&!g.radio);
     source.wound=0;source.stagger=0;g.echoReady=0;g.radio=0;
     reverseCall();g.hiding=true;echoTick();test("hide",!g.echoSource&&!source.call&&!g.radio);
     g.hiding=null;g.radio=0;g.echoReady=0;
     test("journal",signalLog().includes("keyed the radio"));
     reverseCall();decoy();echoTick();test("recorder",!g.echoSource && g.decoy>0);
     state="bench";
     return checks;
   });
   const gestures=await p.evaluate(()=>{
     return people.map((n,index)=>{
       const r=n.rig, arm=r.arms[index===2?1:0];
       let previous,peak=0,closest=10;
       const temp=new V();
       for(let f=0;f<=480;f++){
         const t=f/60;
         r.head.rotation.y=.56*Math.sin(t);
         r.head.rotation.x=.06;
         r.arm.rotation.x=-.14;
         actSurvivor(r,t,2.6+.81*Math.sin(2*t));
         r.root.updateMatrixWorld(true);
         const tip=arm.end.localToWorld(new V(index===2?0:.025,index===2?-.093:-.104,index===2?.012:.025));
         if(previous)peak=Math.max(peak,previous.distanceTo(tip));
         previous=tip;
         if(index>0){
           const point=r.head.localToWorld(temp.set(index===2?.164:-.135,.122,index===2?-.01:.03));
           closest=Math.min(closest,point.distanceTo(tip));
         }
       }
       return [n.name,Math.round(peak*1000),index>0?Math.round(closest*1000):null];
     });
   });
   console.log("Hand motion [name, peak mm per 60 Hz sample, closest mm at ear]",gestures);
   for(const row of gestures)assert.ok(row[1]<85 && (row[2]===null||row[2]<4),row[0]);
   console.log(file, stats.diversion, {...stats.checks,...more},errors);
   assert.deepEqual(errors,[]);
   for(const [k,v] of Object.entries({...stats.checks,...more}))assert.ok(v,k);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});