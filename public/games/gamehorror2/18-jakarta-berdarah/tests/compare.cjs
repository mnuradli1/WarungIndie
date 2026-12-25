// Build a standalone visual audit from two gauntlet folders. This never enters the game.
const fs=require('node:fs'),path=require('node:path');
const [before,after]=process.argv.slice(2);
if(!before||!after)throw Error("Specify two output folders from gauntlet.cjs");
const review11 = process.argv.includes('--v11');
const frames={};
for(const w of [1100,812]){
const stats=[before,after].map(root=>JSON.parse(fs.readFileSync(path.join(root,w+'.json'))));
frames[w]=Object.fromEntries(Object.keys(stats[0]).map(k=>[k,[before,after].map((dir,i)=>({...stats[i][k],url:'data:image/jpeg;base64,'+fs.readFileSync(path.join(dir,k+w+'.jpg'),'base64')}))]));
}
const plate=(dir,key)=>"data:image/jpeg;base64,"+fs.readFileSync(path.join(dir,key+".jpg")).toString("base64");
const v11Scenes={
intro:['Sudirman','The vitals monitor, heading strip and ammunition indicator frame the approach to Bundaran HI. Check the drain cover and sleeve patch.'],
van:['Ambulance','Look at the side windows, bodywork and weathering of the vehicle.'],
cross:['Crossing','Look up at the upper facades, the signs and landing rails.'],
station:['Gambir','Compare the station approach, ground materials and the weapon sight.'],
clinic:['Cikini ER','Look at the isolation bays, printed signs and the route through the ward.'],
infected:['Close contact','Compare sight alignment and the space left around a threat at close range.']
};
const panels=review11 ? [
['Radio and menu','menu1280'],['Story difficulty','dial1366'],['Weapon locker','rack1366'],['Touch controls','hud844'],['Camp 04 · story spoilers','tins']
].map(([title,key])=>'<details><summary>'+title+'</summary><img loading="lazy" alt="'+title+'" src="'+plate(after,key)+'"></details>').join("") : "";
if(review11)for(const set of Object.values(frames)) for(const scene of Object.keys(set))if(!v11Scenes[scene])delete set[scene];
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jakarta Bleeds · Field review</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;background:#090e10;color:#e6edeb;font:15px system-ui;max-width:1110px;padding:24px}h1{font-size:clamp(26px,4vw,48px);text-transform:uppercase;margin:.2em 0;letter-spacing:-.04em}small,label,figcaption{font:12px monospace;letter-spacing:.08em;text-transform:uppercase;color:#96aeac}small{color:#fab96b}nav{display:flex;gap:5px;flex-wrap:wrap;margin:16px 0}button,select{font:inherit;border:1px solid #374649;background:#111d1e;color:#eff;padding:10px;cursor:pointer}button[aria-pressed=true]{background:#ffe0a5;color:#13171b}select{float:right}figure{position:relative;margin:0;overflow:hidden;background:black}img{display:block;width:100%}#new{position:absolute;inset:0}#line{position:absolute;top:0;height:100%;width:2px;background:#fff7cc;pointer-events:none}b{position:absolute;bottom:8px;background:#061015cf;padding:5px 8px;font:12px monospace;color:white}#slider{width:100%;accent-color:#ffbd62;cursor:ew-resize}footer{border-top:1px solid #334142;color:#91a3a5;line-height:1.55;margin-top:18px;padding:14px 0;font-size:13px}figure{touch-action:pan-y;cursor:ew-resize}p{line-height:1.55} @media(max-width:650px){body{padding:12px}select{float:none;display:block;margin-bottom:12px}button{font-size:13px;padding:8px}}
details{margin:17px 0;background:#121e20;padding:14px}summary{color:#ffdb94;font-weight:600;cursor:pointer}details img{margin:12px auto 22px;max-width:972px}#cost{font:13px monospace;color:#a8c5c2}
</style></head><body>
<select aria-label="Viewport" id="view"><option value="1100">Desktop · 1100 × 660</option><option value="812">Phone · 812 × 375</option></select>
<small>Senju Studio　/　Visual review　${review11 ? "11" : "09"}</small><h1>Jakarta Bleeds</h1>
<nav></nav>
<figure><img id="old" alt="Original scene"><img id="new" alt="Revised scene"><div id="line"></div><b style="left:8px">${review11 ? "10.0" : "8.0"}</b><b style="right:8px">${review11 ? "11.0" : "9.0"}</b></figure>
<input id="slider" type="range" min="0" max="100" value="44" aria-label="Before and after split">
<p id="desc"></p><div id="cost"></div>
${review11 ? panels : `<details><summary>Attack sequences</summary>
<p>Read each row from preparation through contact and recovery. The walker swipes across its body, the runner reaches with both hands and the heavy winds up over its shoulder. The four snapshots use the same attack times in each build.</p>
<small>8.0　 /　 Walker　 ·　 Runner　 ·　 Heavy</small><img alt="Original attack poses" src="${plate(before,'motion')}">
<small>9.0　 /　 Walker　 ·　 Runner　 ·　 Heavy</small><img alt="New attack poses" src="${plate(after,'motion')}"></details>
<details><summary>Survivor portraits</summary>
<p>Bayu, Dr. Mira and Ratih above Dini, Iwan and Mrs. Yati. Captured in the same street lighting for comparison.</p>
<img alt="Six survivor rigs" src="${plate(after,'cast')}"></details>`}
<footer>Drag across the image or move the slider to compare. These are fixed-camera Chrome captures from the offline game. The scenes isolate geometry and lighting. The opening comparison excludes live enemies. Rain and animated details can vary. Draw calls and triangles describe a rendered frame. They cannot predict device frame rates.</footer>
<script>
const frames=${JSON.stringify(frames)};
const scenes=${review11 ? JSON.stringify(v11Scenes) : `{
mira:['Dr. Mira','Look at the cheekbones, lower eyelids and mask. The collar, fabric, buckles and medical patch follow a single skeleton.'],
bayu:['Bayu','Compare the hard hat, stubble, reflective stripes and the position of the hand holding the radio.'],
walker:['Walker','A closer view of the iris, irregular gum line, teeth and hair under the lamp.'],
runner:['Runner','The fringe and side locks flex when the head moves. Look for the torn scrubs and hospital ID.'],
pack:['Horde','Compare the three silhouettes, vest, collars, sleeve bands and work badges.'],
attack:['Strike','The same fraction of a second before impact. Compare shoulder rotation and claw orientation.'],
infected:['In play','The normal field of view with the rifle, HUD and route arrows visible.'],
clinic:['Cikini ER','Count the seven vials and follow the trail of shoe prints.'],
station:['Gambir','Compare the departure boards, utility hatches, service cables and route markers.'],
intro:['Sudirman','Look at the red and white pennants, service ledges, road surface and ambulance approach.'],
cross:['Crossing','Compare the depth of the windows and ledges on the upper floors.'],
van:['Ambulance','Look for scattered paperwork and pavement damage near the vehicle.']}`};
const $=id=>document.getElementById(id),fig=document.querySelector("figure");let current=Object.keys(scenes)[0];
function show(){
const [a,b]=frames[$("view").value][current];$("old").src=a.url;$("new").src=b.url;
$("desc").textContent=scenes[current][1];$("cost").textContent="Draw calls  "+a.calls+" → "+b.calls+"　 /　 Triangles  "+a.triangles.toLocaleString('en')+" → "+b.triangles.toLocaleString('en');
for(const el of document.querySelectorAll("button"))el.setAttribute("aria-pressed",el.dataset.key===current);
}
for(const [k,[label]] of Object.entries(scenes)){const el=document.createElement("button");el.textContent=label;el.dataset.key=k;el.onclick=()=>{current=k;show()};document.querySelector("nav").append(el)}
function split(){const x=$("slider").value+"%";$("new").style.clipPath="inset(0 0 0 "+x+")";$("line").style.left=x}
function drag(e){const r=fig.getBoundingClientRect();$("slider").value=100*(e.clientX-r.left)/r.width;split()}
fig.onpointerdown=e=>{fig.setPointerCapture(e.pointerId);drag(e)};fig.onpointermove=e=>{if(fig.hasPointerCapture(e.pointerId))drag(e)};fig.ondragstart=()=>false;
$("view").onchange=show;$("slider").oninput=split;show();split();
</script></body></html>`;
fs.writeFileSync(path.join(__dirname,review11?'../docs/visual-review-v11.html':'../docs/visual-review.html'),html);
