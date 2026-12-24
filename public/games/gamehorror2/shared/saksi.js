// Branch stage for episodes 01–05. All puzzles, decisions and art live in each game.
(function(){
  'use strict';
  const sheet=document.createElement('style');
  sheet.textContent=`
    dialog.saksi{position:fixed;inset:0;color:#eadfd4;margin:auto;width:min(96vw,445px);height:fit-content;max-width:none;
      padding:14px;border:1px solid #635246;background:#101315;box-sizing:border-box;
      overflow:auto;max-height:96dvh;overscroll-behavior:contain;font:15px/1.45 system-ui;text-align:left}
    dialog.saksi::backdrop{background:rgba(3,4,6,.92)}
    .saksi h2{margin:3px 0 8px;color:#fcf0d9;font:normal 23px/1.12 Georgia,serif}
    .saksi small{display:block;color:var(--tint);letter-spacing:.09em;font:bold 11px/1.5 monospace}
    .saksi canvas{position:static;display:block;height:auto;width:100%;max-height:29dvh;object-fit:contain;
      filter:none;transform:none;opacity:1;background:#030406}
    .saksi p{font:inherit;color:inherit;margin:9px 0;min-height:3em}
    .saksi .clue{color:var(--tint);font:13px/1.45 system-ui;padding:7px 0 11px;border-top:1px solid #363737}
    .saksi .options{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .saksi button{font:600 13px/1.3 system-ui;letter-spacing:normal;text-transform:none;white-space:normal;
      color:#efe7d9;position:static;display:block;height:auto;min-height:45px;min-width:0;width:100%;
      border-radius:3px;padding:8px 4px;background:#24292a;border:1px solid #434748;touch-action:manipulation}
    .saksi button:last-child:nth-child(odd){grid-column:1/-1}
    .saksi button:focus-visible,.saksi button:hover{outline:1px solid var(--tint);background:#363934}
    .saksi button[data-act="cancel"]{font-size:12px;color:#bcb6ad;background:#141718}
    .saksi button[data-act="save"]{border-color:var(--tint)}
    .saksi button[data-act="leave"]{color:#f8b6ab}
    @media(max-height:540px){dialog.saksi{padding:8px;font-size:13px}.saksi h2{font-size:18px}
      .saksi canvas{float:left;width:40%;margin-right:9px}.saksi .options{clear:both;grid-template-columns:repeat(3,1fr)}}
  `;
  document.head.append(sheet);
  const box=document.createElement('dialog');
  box.className='saksi';box.setAttribute('aria-labelledby','chapter-location');
  box.innerHTML='<small></small><h2 id="chapter-location"></h2><canvas width="320" height="176" aria-hidden="true"></canvas><p aria-live="polite"></p><div class="clue"></div><div class="options"></div>';
  document.body.append(box);
  const [tag,place,canvas,note,log,buttons]=box.children;
  const g=canvas.getContext('2d',{alpha:false});
  const brush={
    g,
    rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h);},
    label(str,x,y,color='#e9dbbf',size=12){
      g.font='bold '+size+'px monospace';g.fillStyle=color;g.textAlign='center';g.fillText(str,x,y);
    },
    line(color,width,...pts){
      g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke();
    },
    glow(x,y,r,col){
      const glow=g.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,col);glow.addColorStop(1,'#11151a00');
      g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r);
    },
    face(x,y,size,alpha,archetype='old_woman'){
      const art=window.HorrorArtisanal;
      if(!art)return;
      g.save();g.globalAlpha=Math.min(1,alpha);
      g.drawImage(art.bakePortrait(archetype,Math.floor(performance.now()/320)%2),x-size/2,y-size*.66,size,size*1.32);
      g.restore();
    }
  };
  let run=null, frame=0, last=0, leaving=false;
  function paint(t){
    if(!run)return;
    if(t-last>94||!last){
      last=t;
      g.save();brush.rect(0,0,320,176,'#0a0d0e');
      run.paint(brush,t/1000);
      for(let y=0;y<176;y+=3)brush.rect(0,y,320,1,'#00000030');
      if(run.cracks){
        for(let i=0;i<Math.min(5,run.cracks);i++){
          let x=27+61*i;
          brush.line('#cddbd885',1,x,0,x-8,11,x+3,19,x-10,36,x-12,51,x-33,68);
          brush.line('#a7b6bc70',1,x+3,19,x+26,24,x+33,43);
        }
      }
      g.restore();
    }
    frame=requestAnimationFrame(paint);
  }
  function reset(){
    if(box.open)box.close();
    cancelAnimationFrame(frame);run=null;
  }
  function refresh(){
    let view=run.view();
    tag.textContent=run.tag;
    place.textContent=view.place;
    note.textContent=leaving?'Kalau pergi sekarang, orang yang meminta bantuan akan tertinggal. Tetap pergi?':run.text;
    log.textContent=view.hint;
    buttons.replaceChildren();
    let choices=view.actions;
    if(leaving)choices=[['stay','Teruskan pencarian'],['leave','Tinggalkan dia']];
    else if(!choices.some(([id])=>id==='resume'||id==='leave'))choices=choices.concat([['cancel','Batalkan pencarian']]);
    for(let [id,label] of choices){
      const button=document.createElement('button');
      button.type='button';button.dataset.act=id;button.textContent=label;
      button.onclick=()=>{
        if(!run||!button.isConnected)return;
        if(id==='resume'){reset();return;}
        leaving=id==='cancel';
        if(id!=='stay'&&id!=='cancel')run.act(id);
        refresh();
      };
      buttons.append(button);
    }
    buttons.firstElementChild?.focus({preventScroll:true});
    box.scrollTop=0;
  }
  function start(branch){
    reset();leaving=false;run=branch;
    box.style.setProperty('--tint',branch.tint);
    refresh();box.showModal();last=0;paint(performance.now());
  }
  // Keep game hotkeys from firing through the modal. Tab and Enter retain native behavior.
  window.addEventListener('keydown',e=>{if(box.open)e.stopImmediatePropagation();},true);
  box.addEventListener('cancel',e=>{
    e.preventDefault();
    if(!run)return;
    if(buttons.querySelector('[data-act="resume"]')){reset();return;}
    leaving=!leaving;refresh();
  });
  function chapter(){
    reset();
    const story={opened:false,done:false,saved:false,memory:0,damaged:false,haunted:!!window.Malam?.haunted,
      remember(token){
        let n=window.Malam?.habit?.(token)||0;
        this.memory=Math.max(this.memory,n);
        return n;
      },
      finish(saved){
        this.done=true;this.saved=saved;
        window.Malam?.fate?.(saved);
      }
    };
    return story;
  }
  window.Saksi={start,reset,chapter,get active(){return box.open;}};
})();
