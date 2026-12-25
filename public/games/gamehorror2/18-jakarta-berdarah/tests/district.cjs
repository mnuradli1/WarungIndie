// Exercise world interactions and both endings of the new lead in actual offline WebGL scenes.
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
(async()=>{
  const b=await chromium.launch({channel:"chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try {
    const p=await b.newPage({viewport:{width:930,height:584},hasTouch:true,isMobile:true});
    const errors=[];
    p.on("pageerror",e=>{console.error(e.message);errors.push(e.message)});
    await p.context().setOffline(true);
    const shot=async name=>{
      if(!process.argv[2])return;
      fs.mkdirSync(process.argv[2],{recursive:true});
      await p.screenshot({path:path.join(process.argv[2],name+".jpg"),quality:93});
    };
    await p.goto(require("node:url").pathToFileURL(path.resolve(__dirname,"../index.html")).href);
    await p.tap("#start");
    await p.tap("#briefStart");
    await p.tap("#skip");
    await p.waitForFunction(()=>state==="play");
    const stats = await p.evaluate(()=>{
      function check(ok,why){if(!ok)throw Error(why)}
      stopDialogue();
      Object.assign(g,{radio:0,shock:0,message:0,blackout:0,coldOpen:false,time:2});
      for(const e of enemies.splice(0)) retire(e);
      quietFoley();
      for(const id of ["recoil","slide","brass","chip","ping","water","rain","relay","draft","string"]){
        const a=foleyBuffer(id).getChannelData(0);
        check(a.every(Number.isFinite)&&a.some(x=>x!==0),id+" samples");
        foley(id,.1,.15,.95);
      }
      check(foleyVoices.size===8,"voice budget "+foleyVoices.size);
      quietFoley();check(!foleyVoices.size,"cleanup");
      opt.sound=false;
      foley("string",.1,.1,1);check(!foleyVoices.size,"mute");
      const k=kit();
      k.battery=40;
      const shops=[];
      for(let i=0;i<8;i++){
        state="play";
        const b=buildings.find(b=>b.props&&b.shop===i);
        check(b,"shop "+i);
        Object.assign(g,{x:b.x+3.53,z:b.z-10.3,y:0,yaw:0,pitch:0});
        check(!collides(g.x,g.z,.36),"printer obstructed "+i);
        check(localAction()?.dispatch===b,"no dispatch prompt "+i);
        contextAction();
        check(modal==="room"&&$("panel").textContent.includes("Night bus 604"),"dispatch "+i);
        if(i===0){
          $("panel").querySelector("button").click();
          check(k.battery===60,"charge");
          contextAction();
          check(!$("panel").textContent.includes("Charge flashlight"),"recharge");
        }
        shops.push(b.room);
      }
      check(k.slips===255&&checkpoint.field.survival.slips===255,"saved slips");
      check($("panel").textContent.includes(lastDispatch),"driver");
      return shops;
    });
    console.log(stats.join(", "));
    await shot("slips");
    await p.evaluate(()=>{
      journal();
      if(!$("logs").textContent.includes(lastDispatch))throw Error("driver absent from log");
      g.field.track="tins";
      for(const n of [neighbors[1],neighbors[0],neighbors[2]]){
        searchRoom(n.b);
        if(!$("panel").textContent.includes("The Fourth Tin"))throw Error("tin");
      }
      Object.assign(g,{x:shelter.x,z:shelter.z,y:0});
      state="play";
      contextAction();
      if(!atTinTable()||modal!=="memory")throw Error("not at table");
    });
    await shot("tins");
    const choices=await p.evaluate(()=>{
      const out=[];
      for (const choice of ["helmet","mic"]){
        if (choice==="mic"){
          kit().tin=null;
          state="play";contextAction();
        }
        const buttons=$("panel").querySelectorAll("button");
        buttons[choice==="helmet"?0:1].click();
        if(checkpoint.field.survival.tin!==choice)throw Error("tin choice");
        if(choice==="helmet"&&(kit().battery!==100||g.quiet<22))throw Error("quiet");
        if(choice==="mic"){
          if(g.noise!==100)throw Error("loud");
          state="play";
          const prev=enemies.length;
          combatStep(.02);
          if(enemies.length<=prev)throw Error("horde");
          state="paused";
        }
        out.push(kit().tin);
      }
      return out;
    });
    assert.deepEqual(choices,["helmet","mic"]);
    assert.deepEqual(errors,[]);
    console.log("OK district, both tin choices, audio");
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

