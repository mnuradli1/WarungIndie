/* Optional playable interludes, titles 06–10. Each game supplies its own
   scene graph, rules, illustration and consequences. No autonomous timers. */
(function(){
  'use strict';
  const modal=document.createElement('dialog');
  modal.id='night-room';
  modal.setAttribute('aria-labelledby','room-title');
  modal.addEventListener('cancel',e=>e.preventDefault());
  document.body.append(modal);
  const style=document.createElement('style');
  style.textContent=`
#night-room:not([open]){display:none}
#night-room::backdrop{background:#030405ea}
#night-room{position:fixed;inset:0;margin:auto;padding:clamp(12px,4vw,24px);background:#0a0d0e;color:#d8d2c5;border:1px solid #4c4943;border-top:2px solid var(--ink);width:min(94vw,460px);max-height:92dvh;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;user-select:none;text-align:left;text-transform:none;letter-spacing:0;line-height:1.35}
#night-room header{position:static;display:block;margin:0;color:var(--ink);font:600 11px/1.5 monospace;text-transform:uppercase;letter-spacing:.14em}
#night-room #room-title{margin:3px 0 12px;font:normal 23px/1.16 Georgia,serif;color:#f0eadd;text-transform:none;letter-spacing:0}
#night-room svg{display:block;width:100%;max-height:29dvh;color:var(--ink);background:#050607;overflow:hidden}
#night-room svg text{font:600 12px monospace;fill:currentColor;stroke:none}
#night-room .story{margin:13px 0;font:normal 16px/1.42 Georgia,serif;color:#e0dcd5;min-height:3em}
#night-room .clue{margin:8px 0 12px;color:var(--ink);font:12px/1.42 monospace}
#night-room .ways{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#night-room .ways button{position:static;display:block;transform:none;height:auto;min-height:46px;white-space:normal;touch-action:manipulation;margin:0;padding:9px 5px;box-shadow:none;background:#15181a;border:1px solid #514e48;border-radius:2px;text-align:center;color:#e5ded2;letter-spacing:0;text-transform:none;font:600 13px/1.24 system-ui,sans-serif;cursor:pointer}
#night-room .ways button:last-child:nth-child(odd){grid-column:1/-1}
#night-room .ways button:focus-visible,#night-room .ways button:hover{border-color:var(--ink);color:var(--ink)}
#night-room .pulse{animation:lamp-flutter 3.6s ease-in-out infinite}
@keyframes lamp-flutter{0%,63%,69%,100%{opacity:.87}58%,65%,79%{opacity:.22}}
@media(prefers-reduced-motion:reduce){#night-room .pulse{animation:none}}
@media(max-height:500px){#night-room svg{max-height:18dvh}#night-room .story{font-size:14px;margin:6px 0}}
`;
  document.head.append(style);
  // Keep held inputs from leaking into the world. Native Tab, Enter and
  // Space still activate buttons. Key releases must reach movement handlers.
  window.addEventListener('keydown',e=>{if(modal.open)e.stopImmediatePropagation();},true);
  window.MalamInvestigation=function(chapter,color,visit,apply){
    const r={};
    r.reset=()=>{
      if(modal.open)modal.close();
      r.done=false;r.active=false;r.result='';r.damaged=false;r.traces={};
      r.cut=!!window.Malam?.cut;
      r.haunted=!!window.Malam?.haunted;
    };
    r.track=key=>r.traces[key]=window.Malam?.habit?.(key)??(r.traces[key]||0)+1;
    // Use a handful of compositor animations only when the player destroys
    // a prop. The overlaid debris never blocks game controls.
    r.breakProp=(shape)=>{
      if(!Element.prototype.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
      const box=modal.querySelector('svg').getBoundingClientRect();
      const pieces=document.createElement('div');
      pieces.style.cssText='position:fixed;inset:0;z-index:1100;pointer-events:none;overflow:hidden';
      pieces.setAttribute('aria-hidden','true');document.body.append(pieces);
      const ember=shape==='ash',links=shape==='chain',glass=shape==='glass';
      for(let i=0;i<14;i++){
        const part=document.createElement('div'),a=i*2.4,d=24+(i*31)%108;
        part.style.cssText='position:absolute;pointer-events:none;left:'+(box.x+box.width*.5+Math.cos(a)*43)+'px;top:'+(box.y+box.height*.5)+'px;'+
          (links?'width:8px;height:15px;border-radius:50%;border:2px solid '+color:
           'background:'+(ember?'#f89849':glass?'#c9e2e8':color)+';clip-path:polygon(0 0,100% 24%,22% 100%);width:'+(glass?13:5)+'px;height:'+(ember?7:24)+'px');
        pieces.append(part);
        const flight=part.animate([{opacity:.8,transform:'scale(.5)'},{opacity:.7,offset:.4,transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d-21)+'px) rotate('+i*57+'deg)'},{opacity:0,transform:'translate('+Math.cos(a)*1.5*d+'px,'+(ember?-147:177)+'px) rotate('+i*131+'deg)'}],{duration:610+i*15,easing:'ease-out'});
        if(i===13)flight.onfinish=()=>pieces.remove();
      }
    };
    r.finish=(alive,line,prop)=>{
      r.done=true;r.active=false;r.result=' '+line;
      window.Malam?.fate?.(alive);
      if(prop)r.breakProp(prop);
      modal.close();
      apply(alive,r);
    };
    r.enter=()=>{
      if(r.active||r.done||!r.cut)return;
      r.active=true;modal.style.setProperty('--ink',color);
      visit(r);
      modal.showModal();
    };
    r.room=(title,art,speech,clue,choices)=>{
      modal.innerHTML='<header></header><h2 id="room-title"></h2>'+
        '<svg aria-hidden="true" viewBox="0 0 320 142"><defs>'+
        '<radialGradient id="beam" cx=".47" cy=".32" r=".69"><stop stop-color="currentColor" stop-opacity=".36"/><stop offset="1" stop-color="#050608"/></radialGradient>'+
        '<pattern id="grain" width="31" height="21" patternUnits="userSpaceOnUse"><path stroke="#fff" opacity=".19" d="M1 3h2m10 10h1m10-5h.8M14 1h.4M3 19h1"/><path stroke="#000" opacity=".26" d="M0 2h31M0 9h31M0 16h31"/></pattern></defs>'+
        '<path fill="url(#beam)" d="M0 0h320v142H0z"/><g stroke="currentColor" stroke-width="1" fill="#101113">'+art+
        '</g><path fill="url(#grain)" d="M0 0h320v142H0z"/></svg><div class="story" role="status"></div><div class="clue"></div><div class="ways"></div>';
      const el=q=>modal.querySelector(q);
      el('header').textContent=chapter;el('h2').textContent=title;
      el('.story').textContent=speech;el('.clue').textContent=clue;
      for(const [code,label,act] of choices){
        const b=document.createElement('button');b.type='button';b.dataset.room=code;b.textContent=label;
        b.onclick=act;el('.ways').append(b);
      }
      modal.scrollTop=0;
      if(modal.open)el('button').focus({preventScroll:true});
    };
    r.reset();
    return r;
  };
})();
