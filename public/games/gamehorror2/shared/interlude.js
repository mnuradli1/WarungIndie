// Only loaded by 15 and 16. A held gameplay button cannot bleed into a scene.
window.openInterlude=function({name,tint,draw,play,finish}){
 const panel=document.createElement('dialog');
 panel.id='interlude';
 panel.setAttribute('aria-labelledby','interlude-name');
 panel.style.setProperty('--accent',tint);
 panel.innerHTML=`<style>
 #interlude{box-sizing:border-box;margin:auto;width:min(96vw,440px);max-width:none;max-height:96dvh;overflow:auto;overscroll-behavior:contain;border:1px solid color-mix(in srgb,var(--accent) 54%,#111);text-align:left;padding:14px;background:linear-gradient(130deg,#191818,#08090a);color:#ece4d5;font:15px/1.4 system-ui;letter-spacing:normal;touch-action:pan-y}
 #interlude::backdrop{background:#030305e8}
 #interlude h2{color:var(--accent);font:600 14px monospace;letter-spacing:1.2px;margin:0 0 10px}
 #interlude canvas{display:block;position:static;inset:auto;width:100%;height:auto;max-height:39dvh;object-fit:contain;background:#040505;image-rendering:pixelated;transform:none}
 #interlude p{font:16px/1.38 Georgia,serif;min-height:3em;margin:10px 0}
 #interlude small{display:block;color:var(--accent);font:12px/1.4 monospace;margin:10px 0}
 #interlude section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
 #interlude button{display:block;border:1px solid #695849;color:#efe2cd;padding:7px 4px;height:auto;min-height:46px;white-space:normal;font:600 13px/1.3 system-ui;letter-spacing:normal;cursor:pointer;text-transform:none;background:#211f20;touch-action:manipulation}
 #interlude button:only-child,#interlude button.wide{grid-column:1/-1}
 #interlude button:disabled{opacity:.5}
 #interlude button:hover,#interlude button:focus-visible{border-color:var(--accent);background:#36302e}
 @media(max-height:460px) and (min-width:570px){#interlude{width:min(94vw,780px)}#interlude canvas{float:left;width:48%;max-height:70dvh;margin-right:14px}#interlude p{margin-left:51%}}
 </style>
 <h2 id="interlude-name"></h2><canvas width="320" height="184" aria-hidden="true"></canvas>
 <small></small><p role="status"></p><section></section>`;
 document.body.append(panel);
 const head=panel.querySelector('h2'),cue=panel.querySelector('small'),line=panel.querySelector('p'),bar=panel.querySelector('section'),ctx=panel.querySelector('canvas').getContext('2d');
 head.textContent=name;
 panel.addEventListener('cancel',e=>e.preventDefault());
 panel.addEventListener('keydown',e=>e.stopPropagation());
 panel.showModal();
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches||window.NightOptions?.gentle;
 let frame,last=0;
 function paint(now){
   if(!panel.open)return;
   if(!document.hidden && now-last>=(still?350:65)){
     ctx.save();draw(ctx,still?1:now/1000);ctx.restore();last=now;
   }
   frame=requestAnimationFrame(paint);
 }
 function done(result){
   if(!panel.open)return;
   cancelAnimationFrame(frame);panel.close();panel.remove();finish(result);
 }
 function page(status,words,actions){
   const focused=document.activeElement?.dataset?.act;
   cue.textContent=status;line.textContent=words;bar.replaceChildren();
   for(const [key,title,action,disabled,wide] of actions){
     const b=document.createElement('button');b.type='button';b.dataset.act=key;
     b.textContent=title;b.disabled=!!disabled;if(wide)b.className='wide';
     b.onclick=()=>{if(panel.open&&!b.disabled)action()};bar.append(b);
   }
   const valid=[...bar.querySelectorAll('button:enabled')];
   if(focused)(valid.find(b=>b.dataset.act===focused)||valid[0])?.focus({preventScroll:true});
   ctx.save();draw(ctx,still?1:performance.now()/1000);ctx.restore();
 }
 play(page,done);
 frame=requestAnimationFrame(paint);
};
