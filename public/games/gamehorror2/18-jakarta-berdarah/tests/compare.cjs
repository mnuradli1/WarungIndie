// Build a standalone visual audit from two gauntlet folders. This never enters the game.
const fs=require('node:fs'),path=require('node:path');
const [before,after]=process.argv.slice(2);
if(!before||!after)throw Error("Specify two output folders from gauntlet.cjs");
const frames={};
for(const w of [1100,812]){
const stats=[before,after].map(root=>JSON.parse(fs.readFileSync(path.join(root,w+'.json'))));
frames[w]=Object.fromEntries(Object.keys(stats[0]).map(k=>[k,[before,after].map((dir,i)=>({...stats[i][k],url:'data:image/jpeg;base64,'+fs.readFileSync(path.join(dir,k+w+'.jpg'),'base64')}))]));
}
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jakarta Bleeds · Field review</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;background:#090e10;color:#e6edeb;font:15px system-ui;max-width:1110px;padding:24px}h1{font-size:clamp(26px,4vw,48px);text-transform:uppercase;margin:.2em 0;letter-spacing:-.04em}small,label,figcaption{font:12px monospace;letter-spacing:.08em;text-transform:uppercase;color:#96aeac}small{color:#fab96b}nav{display:flex;gap:5px;flex-wrap:wrap;margin:16px 0}button,select{font:inherit;border:1px solid #374649;background:#111d1e;color:#eff;padding:10px;cursor:pointer}button[aria-pressed=true]{background:#ffe0a5;color:#13171b}select{float:right}figure{position:relative;margin:0;overflow:hidden;background:black}img{display:block;width:100%}#new{position:absolute;inset:0}#line{position:absolute;top:0;height:100%;width:2px;background:#fff7cc;pointer-events:none}b{position:absolute;bottom:8px;background:#061015cf;padding:5px 8px;font:12px monospace;color:white}#slider{width:100%;accent-color:#ffbd62;cursor:ew-resize}footer{border-top:1px solid #334142;color:#91a3a5;line-height:1.55;margin-top:18px;padding:14px 0;font-size:13px}figure{touch-action:pan-y;cursor:ew-resize}p{line-height:1.55} @media(max-width:650px){body{padding:12px}select{float:none;display:block;margin-bottom:12px}button{font-size:13px;padding:8px}}
</style></head><body>
<select aria-label="Viewport" id="view"><option value="1100">Desktop · 1100 × 660</option><option value="812">Phone · 812 × 375</option></select>
<small>Senju Studio　/　Visual review　07</small><h1>Jakarta Bleeds</h1>
<nav></nav>
<figure><img id="old" alt="Original scene"><img id="new" alt="Revised scene"><div id="line"></div><b style="left:8px">6.3</b><b style="right:8px">7.0</b></figure>
<input id="slider" type="range" min="0" max="100" value="44" aria-label="Before and after split">
<p id="desc"></p><div id="cost"></div>
<footer>Drag across the image or move the slider to compare. These are fixed-camera Chrome captures from the offline game. The scenes isolate geometry and lighting. The opening comparison excludes live enemies. Rain and animated details can vary. Draw calls and triangles describe a rendered frame. They cannot predict device frame rates.</footer>
<script>
const frames=${JSON.stringify(frames)};
const scenes={station:['Gambir','The two radio receivers flank the marked platform. Follow the hanging signs, then compare the signal on each side.'],van:['Ambulance','Check the window reflections, the seam along the door and the white paint under the flashlight.'],cross:['Crossing','The rear glass now reflects the skyline through rain, with heating wires, a wiper and segmented tail lamps.'],clinic:['Cikini ER','Ceiling fixtures and isolation curtains divide the treatment bays. The wet floor catches light at a low angle.'],infected:['Infected','Compare the edge of the face and the shoulder against the dark road, the fuel drum and the rifle sight.'],intro:['Sudirman','The opening gives the radio call room. Look at the road beside the ambulance.']};
const $=id=>document.getElementById(id),fig=document.querySelector("figure");let current="station";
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
fs.writeFileSync(path.join(__dirname,'../docs/visual-review.html'),html);
