// Deterministic scene checks in a fresh offline page. Never touch an existing save.
module.exports=async function malam(page){
return page.evaluate(async()=>{
 const checks=[];
 function check(label,ok){if(!ok)throw new Error(label+" "+modal+" "+state);checks.push(label)}
 await startGame();saveProgress(safeStreet);
 const btn=(name,idx=0)=>Array.from($("panel").querySelectorAll("button")).filter(b=>b.textContent.startsWith(name))[idx];
 function act(name,i=0){const b=btn(name,i);if(!b||b.disabled)throw Error("Button "+name+" missing: "+$("panel").textContent.slice(0,350));b.click()}
 openBag();act("Rakit +1",2);check("molotov crafted",kit().stash.molotov===1&&kit().stash.scrap===1);
 act("Molotov");check("molotov thrown",g.devices.length===1);survivalTick(.1);kitVisual();
 addSupply(50);check("capacity",packLoad(kit().stash)===8);
 openBag();act("Magazen");act("Peredam");act("Optik");check("rifle mods",weapons[0].size===45&&equippedMod("silencer")&&equippedMod("scope"));resumeGame();render();
 for(let i=1;i<=4;i++){openBag();act(handTools[i].name);render();check("tool "+i,g.slot===6&&knife.children[i+2].visible&&weapons[6].name===handTools[i].name)}
 kit().infection=97;openBag();act("Antivirus");check("serum",kit().infection===0);
 let gate=gates.find(a=>!a.glass&&!a.b.district&&!a.open);g.x=gate.x+Math.sign(gate.b.x);g.z=gate.z;
 addSupply(5);openBag();act("Ganjal");check("boards",damageBarricade(gate,4)&&kit().boards[gate.b.id]===2);damageBarricade(gate,2);check("breach",!damageBarricade(gate,1));resumeGame();
 g.x=gate.b.x;g.z=gate.b.z;openBag();act("Bangun markas");resumeGame();g.hp=90;survivalTick(.1);check("base",insideBase()&&g.hp>90);
 kit().stash.trip=1;openBag();act("Ranjau");const victim=enemy(g.x,g.z+.5,0);survivalTick(.025);check("trip",victim.dead);
 g.field.checked={1:true,2:true,3:true,4:true,5:true};g.field.secret=g.field.dual=true;g.field.saved.fill(true);
 for(let i=0;i<3;i++){openBag();act("Pulihkan data");act("Diam dan")}
 check("secret",fourthSignal()&&ending()===lastSignal);
 saveProgress();const before=JSON.stringify(checkpoint);
 await startGame(checkpoint);check("restore",weapons[6].name===handTools[4].name&&weapons[0].size===45&&fourthSignal());
 await startGame(null,false,"nightmare");check("nightmare",g.med===1&&g.mode===2&&weapons[0].size===30);saveProgress();endGame(false);check("permadeath",!btn("Ulang dari checkpoint")&&state==="end");
 await startGame(null,false,"horde");check("intro",modal==="arcade");resumeGame();for(let i=0;i<15;i++)arcadeTick(1);check("wave",g.trial.wave===1&&!g.trial.left&&enemies.length>=7);
 for(const e of enemies)strike(e,2000,true);arcadeTick(.1);check("wave record",read("wave")===1);endGame(false);
 await startGame(null,false,"extraction");resumeGame();for(let j=0;j<4;j++){
 const a=arcadeTarget();g.x=a.x;g.z=a.z;field();districtTick(.016);arcadeTick(j===3?10.1:.02);
 if(j<3)check("samples "+j,g.trial.pack===j+1)
 }
 check("extracted",state==="end"&&$("panel").textContent.includes("Sampel aman"));
 await startGame(null,false,"roam");resumeGame();step(.016);render();check("roam",available(10)&&available(9));
 check("save isolated",JSON.stringify(checkpoint)===before&&JSON.stringify(read("checkpoint"))===before);state="bench";return checks;
})
}
