// All custom cards live in memory. No speech or code is copied to the classic save.
const Mail=(()=>{
  "use strict"
  const K=Kiriman,A=PostArt,$=id=>document.getElementById(id)
  const root=$("mail"),dialog=$("mailDialog"),body=$("mBody"),strip=$("mStrip"),canvas=$("mScene")
  const motion=matchMedia("(prefers-reduced-motion: reduce)")
  const role={day:"Misi harian",friend:"Dari teman",story:"Misi cerita",premium:"Pos Jemuran"}
  const copy=post=>({...post,deck:post.deck.map(c=>({...c}))})
  const symbol=key=>'<svg aria-hidden="true"><use href="#i-'+key+'"/></svg>'
  const active=()=>!root.hidden
  const isResult=()=>phase==="won"||phase==="lost"
  const card=i=>strip.children[i]
  const fixed=()=>mode!=="premium"
  let mode="premium",phase="edit",post,initial,home,savedChallenge=null
  let selected=-1,drag=null,preview=null,history=[],draft,editing=0
  let film=null,frame=0,last=0,step=-1,elapsed=0,cue=0,revealed=false,paused=false,started=false,rerun=false
  let examining=false,talked=false
  let breath=0,clock=0,inputNote="",imageUrl="",printToken=0
  const brief=(tag,title,line)=>{
    $("mTag").textContent=tag
    $("mTitle").textContent=title
    $("mText").textContent=line
  }
  function notice(line,tone=""){
    $("mNotice").textContent=line
    $("mNotice").dataset.tone=tone
  }
  function syncAudio(){
    const mute=Portal.muted()
    const b=$("mAudio")
    b.title=mute?"Nyalakan suara":"Matikan suara"
    b.setAttribute("aria-label",b.title)
    b.innerHTML=symbol(mute?"off":"on")
  }
  function setPhase(next){
    phase=root.dataset.phase=next
    $("mWelcome").hidden=next!=="welcome"
    $("mEdit").hidden=next!=="edit"
    $("mRun").hidden=next!=="run"
    $("mStop").innerHTML=symbol(examining?"undo":"close")+(examining?"Hasil":"Stop")
    $("mSkip").innerHTML=symbol(examining?"next":"skip")+(examining?"Berikut":"Lewati")
    $("mResult").hidden=!isResult()
    $("mCode").hidden=next==="run"||next==="welcome"
    $("mProgress").hidden=next!=="run"
    root.querySelector(".mTools").hidden=next!=="edit"&&!isResult()
    $("mShuffle").innerHTML=symbol(fixed()?"reset":"shuffle")+"<span>"+(fixed()?"Awal":"Acak")+"</span>"
    $("mShuffle").title=fixed()?"Kembalikan misi awal":"Acak panel"
    $("mShuffle").setAttribute("aria-label",$("mShuffle").title)
    $("mPick").querySelector("span").textContent=fixed()?"Buat versi":"Ubah panel"
    $("mCode").setAttribute("aria-label","Kirim atau buka kode")
    $("mCode").title="Kirim atau buka kode"
    $("mHint").disabled=next==="won"
    $("mRetry").innerHTML=symbol("swap")+(next==="won"?"Susun lagi":"Coba lagi")
    $("mScene").setAttribute("aria-label","Pos Jemuran. "+objective())
    syncAudio()
  }
  function objective(){
    const food=K.cargo(post.deck)
    return "Antar "+food.short+" ke Pos "+post.pos
  }
  function editBrief(){
    const goal=K.target(post),food=K.cargo(post.deck)
    if(selected>=0){
      const item=post.deck[selected]
      brief("Panel "+(selected+1),K.words(item),K.cast[item.who]+" · "+K.rule(item))
    }else{
      const title=food.short==="es teh"?"Es teh ke Pos "+post.pos:food.short[0].toUpperCase()+food.short.slice(1)+" ke Pos "+post.pos
      const label=phase==="welcome"?role[mode]:fixed()?"Pos Jemuran":post.look==="klasik"?"Bengkel komik":post.look
      brief(label,title,"Isi, ikat, lalu luncurkan dengan tepat "+goal+" tenaga. Beban "+food.short+" "+food.weight+".")
    }
    canvas.setAttribute("aria-label",objective()+". "+$("mText").textContent)
  }
  function updateNotice(){
    if(phase==="welcome"){
      const code=Portal.seed||"RT11"
      const label=Portal.invalid?"Kode misi tak valid. Pakai RT11.":role[mode]+" · "+code
      notice(label+" · Ketuk dua panel untuk menukar.")
    }else if(phase==="edit"){
      if(drag?.live)notice(preview?"Lepas untuk tukar "+(preview.a+1)+" dan "+(preview.b+1)+".":"Lepas di luar untuk batal.","active")
      else if(preview)notice("Tukar "+(preview.a+1)+" dan "+(preview.b+1)+"? Pilih untuk tukar.","active")
      else if(selected>=0)notice("Panel "+(selected+1)+" dipilih. Ketuk panel lain.","active")
      else if(inputNote)notice(inputNote,"active")
      else notice(fixed()?"Tukar dua panel, lalu putar.":"Ketuk dua panel atau ubah ceritanya.")
    }else if(phase==="run"){
      const item=film.steps[step]
      if(examining)notice(elapsed>=item.ms?"Ketuk panel lain untuk melihat aksinya.":"Tinjau panel "+(step+1)+" · "+K.cast[item.c.who])
      else notice(paused?"Jeda · Panel "+(step+1):K.cast[item.c.who]+" · "+K.words(item.c))
    }else if(isResult()){
      notice("Ketuk panel "+(film.state.mark+1)+" · "+film.score+" poin",film.success?"active":"bad")
    }
    $("mUndo").disabled=selected<0&&!history.length
    $("mShuffle").disabled=fixed()&&equal(post,initial)
  }
  function equal(a,b){return JSON.stringify(a)===JSON.stringify(b)}
  function face(b,item,index){
    const art=b.querySelector("canvas")
    if(art.width!==320)art.width=320
    if(art.height!==202)art.height=202
    A.thumb(art,item,post.look)
    b.querySelector(".mName").textContent=K.words(item)
    b.querySelector(".mWho").textContent=K.cast[item.who]
    b.setAttribute("aria-label","Panel "+(index+1)+", "+K.words(item)+", "+A.spoken(item))
    b.classList.remove("mStill","mCaught","mDone")
  }
  function makeDeck(){
    const n=post.deck.length
    root.dataset.n=n
    strip.style.setProperty("--n",n)
    while(strip.children.length>n)strip.lastElementChild.remove()
    for(let i=0;i<n;i++){
      let b=card(i)
      if(!b){
        b=document.createElement("button")
        b.className="mCard";b.dataset.i=i
        b.innerHTML='<span class="mArt"><canvas aria-hidden="true"></canvas></span><span class="mIndex">'+(i+1)+'</span><span class="mWho"></span><span class="mName"></span>'
        strip.append(b)
      }
      face(b,post.deck[i],i)
      b.disabled=phase==="welcome"||phase==="run"
      b.classList.remove("mFrom","mTo","mPlaying")
      b.setAttribute("aria-pressed",selected===i)
    }
    updateNotice()
    requestAnimationFrame(touchPolicy)
  }
  function snapshot(i){
    const b=card(i)
    if(!b||b.classList.contains("mStill"))return
    const im=b.querySelector("canvas")
    im.width=420;im.height=185
    const item=film.steps[i]
    A.paint(im,post,item,1,{still:true})
    b.classList.add("mStill")
    b.setAttribute("aria-label","Panel "+(i+1)+". "+A.spoken(item.c)+". "+item.reaction)
  }
  function stageSize(){
    if(!active()||!canvas.clientWidth)return
    // Keep an exact 25:11 world. Avoid repainting 440k pixels on every frame
    // of a 300px phone stage. The print and card rasters are independent.
    const density=Math.max(1.15,Math.min(2,window.devicePixelRatio||1))
    const k=Math.max(26,Math.min(40,Math.round(canvas.clientWidth*density/25)))
    if(canvas.width!==25*k){canvas.width=25*k;canvas.height=11*k}
  }
  function refresh(){
    if(!active())return
    if(phase==="run"){
      const item=film.steps[step]
      A.paint(canvas,post,item,elapsed/item.ms,{reduce:motion.matches,review:examining})
    }else if(isResult())A.paint(canvas,post,film.steps.at(-1),1,{final:true})
    else A.paint(canvas,post,null,0,{card:post.deck[preview?.b??(selected<0?0:selected)],breath:motion.matches?0:breath})
  }
  function replayView(){
    const base={image:canvas,title:$("mTitle").textContent,line:$("mText").textContent,
      cards:Array.from(strip.querySelectorAll("canvas")),labels:Array.from(strip.querySelectorAll(".mName"),node=>node.textContent),focus:phase==="run"?step:isResult()?film.state.mark:selected,success:phase==="won"}
    if(phase==="run")base.title="Panel "+(step+1)+"  /  "+K.cast[film.steps[step].c.who]+" · "+K.words(film.steps[step].c)
    return base
  }
  function later(){
    cancelAnimationFrame(frame);last=0;clock=0
    if(!active()||document.hidden||paused||dialog.open)return
    if(phase==="run")frame=requestAnimationFrame(tick)
    else if(!motion.matches&&!isResult())frame=requestAnimationFrame(idle)
  }
  function idle(now){
    // Hold the paper after one short living illustration. No idle render loop.
    if(!active()||document.hidden||dialog.open||motion.matches||phase==="run"||isResult())return
    if(!clock)clock=now
    const ms=now-clock
    if(ms-last>55||!last){last=ms;breath=Math.min(1,ms/3310);refresh()}
    if(ms<3310)frame=requestAnimationFrame(idle)
  }
  function edit(note=""){
    cancelAnimationFrame(frame)
    cancelDrag()
    Sound.clear();Sound.scene(false,false,"workshop")
    selected=-1;film=null;step=-1;elapsed=0;paused=false;breath=0;rerun=false;examining=false
    inputNote=note
    setPhase("edit");makeDeck();editBrief();refresh();later()
  }
  function abandon(){
    cancelAnimationFrame(frame);cancelDrag()
    Sound.clear();Sound.scene(false)
    if(dialog.open)dialog.close()
    if(phase==="run"||isResult())edit()
    cancelAnimationFrame(frame);Sound.scene(false)
    started=false;root.hidden=true
    document.body.classList.remove("mailOn")
    $("game").hidden=false
    home()
  }
  function open(query=false){
    $("game").hidden=true;root.hidden=false;document.body.classList.add("mailOn")
    Portal.content(replayView)
    stageSize()
    if(query){
      mode=Portal.mode
      post=K.generate(mode,Portal.seed,Portal.look);initial=copy(post)
      history=[];selected=-1;started=false
      setPhase("welcome");makeDeck();editBrief();refresh();later()
    }else{
      if(!post){post=K.example(Portal.look);initial=copy(post)}
      edit()
      $("mPlay").focus({preventScroll:true})
    }
  }
  function begin(){
    if(phase!=="welcome")return
    Sound.unlock();Portal.begin(mode,false);started=true
    edit("Ketuk dua panel untuk menukar.")
    Sound.foley("paper")
    card(0).focus({preventScroll:true})
  }
  function focusCard(i){card(i)?.focus({preventScroll:true})}
  function change(next,message="",animate=false){
    const old=post
    const was=Number(document.activeElement?.dataset.i)
    if(!equal(old,next)){
      history.push(copy(old))
      if(history.length>40)history.shift()
    }
    const from=animate?old.deck.map((o,i)=>card(i).getBoundingClientRect()):[]
    post=next;edit(message);Sound.foley("flip")
    if(animate&&!motion.matches)post.deck.forEach((o,i)=>{
      const j=old.deck.indexOf(o)
      if(j<0||j===i)return
      const to=card(i).getBoundingClientRect()
      const dx=from[j].left-to.left,dy=from[j].top-to.top
      card(i).animate([{translate:dx+"px "+dy+"px"},{translate:"0px 0px"}],{duration:244,easing:"cubic-bezier(.2,.76,.18,1)"})
    })
    if(Number.isInteger(was))focusCard(was)
  }
  function swap(a,b){
    if(a===b||!card(a)||!card(b))return
    const deck=post.deck.slice()
    ;[deck[a],deck[b]]=[deck[b],deck[a]]
    change({...post,deck},"Panel "+(a+1)+" dan "+(b+1)+" ditukar.",true)
  }
  function pick(i){
    if(i<0||!card(i)||phase==="welcome")return
    if(isResult()||examining)return study(i)
    if(phase==="run")return
    clearPreview()
    if(selected>=0&&selected!==i){swap(selected,i);return}
    selected=selected===i?-1:i
    for(const b of strip.children)b.setAttribute("aria-pressed",+b.dataset.i===selected)
    inputNote="";editBrief();updateNotice();refresh();Sound.foley("pick")
  }
  function undo(){
    if(selected>=0)pick(selected)
    else if(history.length){
      post=history.pop();edit("Perubahan diurungkan.");Sound.foley("flip")
    }
  }
  function clearPreview(){
    if(!preview)return
    const {a,b}=preview
    preview=null
    for(const i of [a,b]){
      card(i).classList.remove("mFrom","mTo")
      face(card(i),post.deck[i],i)
    }
    updateNotice();refresh()
  }
  function showSwap(a,b){
    if(preview?.a===a&&preview.b===b)return
    clearPreview()
    if(!card(a)||!card(b)||a===b||phase!=="edit")return
    preview={a,b}
    card(a).classList.add("mFrom");card(b).classList.add("mTo")
    face(card(a),post.deck[b],a);face(card(b),post.deck[a],b)
    updateNotice();refresh()
  }
  function cancelDrag(){
    const id=drag?.id
    drag=null
    if(id!==undefined&&strip.hasPointerCapture(id))strip.releasePointerCapture(id)
    if(id!==undefined)for(const b of strip.children)b.setAttribute("aria-pressed",+b.dataset.i===selected)
    clearPreview()
    if(active()&&post&&phase==="edit")updateNotice()
  }
  function locate(e){
    const node=document.elementFromPoint(e.clientX,e.clientY)?.closest(".mCard")
    return node&&strip.contains(node)?+node.dataset.i:-1
  }
  function touchPolicy(){
    const fits=document.documentElement.scrollHeight<=innerHeight+1
    strip.style.touchAction=fits?"none":"pan-y"
    for(const b of strip.children)b.style.touchAction=fits?"none":"pan-y"
  }
  strip.addEventListener("pointerdown",e=>{
    if(phase!=="edit"||e.button!==0||!e.isPrimary)return
    const i=locate(e)
    if(i<0)return
    clearPreview()
    drag={id:e.pointerId,i,x:e.clientX,y:e.clientY,live:false,time:performance.now()}
    strip.setPointerCapture(e.pointerId)
  })
  strip.addEventListener("pointermove",e=>{
    if(!drag){
      if(selected>=0&&e.pointerType==="mouse")showSwap(selected,locate(e))
      return
    }
    if(e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.live){
      if(Math.hypot(dx,dy)<(e.pointerType==="touch"?13:7))return
      if(e.pointerType==="touch"&&Math.abs(dy)>Math.abs(dx)*1.7&&strip.style.touchAction!=="none")return cancelDrag()
      drag.live=true
      for(const b of strip.children)b.setAttribute("aria-pressed",+b.dataset.i===drag.i)
      Sound.foley("pick")
    }
    showSwap(drag.i,locate(e))
    updateNotice()
  })
  strip.addEventListener("pointerup",e=>{
    if(!drag||e.pointerId!==drag.id)return
    const {live,i,x,y}=drag
    const b=locate(e),commit=live&&preview?.a===i&&preview?.b===b
    cancelDrag();Sound.unlock()
    if(commit)swap(i,b)
    else if(!live&&b===i&&Math.hypot(x-e.clientX,y-e.clientY)<14)pick(i)
    else for(const b of strip.children)b.setAttribute("aria-pressed",+b.dataset.i===selected)
  })
  for(const type of ["pointercancel","lostpointercapture"])strip.addEventListener(type,e=>{
    if(drag?.id===e.pointerId)cancelDrag()
  })
  window.addEventListener("blur",()=>{if(active())cancelDrag()})
  document.addEventListener("pointerdown",e=>{
    if(!active())return
    if(drag&&e.pointerId!==drag.id)cancelDrag()
    if(!e.target.closest("#mAudio"))Sound.unlock()
  },true)
  strip.addEventListener("pointerleave",()=>{if(!drag)clearPreview()})
  strip.addEventListener("focusout",e=>{if(!strip.contains(e.relatedTarget)&&!drag)clearPreview()})
  strip.addEventListener("contextmenu",e=>e.preventDefault())
  strip.addEventListener("click",e=>{
    if((e.detail===0||examining||isResult())&&e.target.closest(".mCard")){Sound.unlock();pick(+e.target.closest(".mCard").dataset.i)}
  })
  function showStep(){
    const item=film.steps[step],name=K.words(item.c)
    const line=revealed?item.reaction:item.c.say?"“"+item.c.say+"”":K.cast[item.c.who]+" bersiap…"
    brief("Panel "+(step+1)+" / "+film.steps.length,name,line)
    canvas.setAttribute("aria-label",name+". "+line)
  }
  function startStep(n,carry=0){
    step=n;elapsed=carry;cue=0;revealed=false;talked=false
    const item=film.steps[n]
    Sound.scene(true,false,item.c.p===7?"send":item.c.p>=4?"tension":"")
    if(n>0&&!item.before.launched)Sound.foley("flit")
    for(const b of strip.children)b.classList.toggle("mPlaying",+b.dataset.i===n)
    showStep();updateNotice()
  }
  function tick(now){
    if(phase!=="run"||paused||document.hidden||dialog.open||!active())return
    if(last)elapsed+=Math.max(0,Math.min(95,now-last))
    last=now
    let item=film.steps[step]
    if(elapsed>=item.ms){
      if(examining)return freezeStudy()
      snapshot(step)
      if(step+1===post.deck.length)return finish(false)
      startStep(step+1,elapsed-item.ms)
      item=film.steps[step]
    }
    const f=elapsed/item.ms
    if(item.c.say&&elapsed>=114&&!talked){
      talked=true;Sound.chatter(item.c.who)
    }
    while(cue<item.sfx.length&&f>=item.sfx[cue][0])Sound.foley(item.sfx[cue++][1])
    let draw=!motion.matches||elapsed<105
    if(!revealed&&f>=item.at){
      revealed=true;draw=true;showStep()
      if(!examining&&step===film.state.mark)Portal.moment(item.word,film.cue)
    }
    if(f>.93)snapshot(step)
    $("mProgress").firstElementChild.style.transform="scaleX("+(examining?f:(step+f)/film.steps.length)+")"
    if(draw)refresh()
    frame=requestAnimationFrame(tick)
  }
  // Revisit the exact causal instant on the full stage, without creating
  // another challenge round or touching any collection record.
  function study(i){
    if(!(examining||isResult())||!film.steps[i])return
    cancelAnimationFrame(frame)
    paused=false;examining=true
    Sound.clear();Sound.pause(false)
    setPhase("run")
    $("mPause").innerHTML=symbol("pause")+"Jeda"
    $("mProgress").firstElementChild.style.transform="scaleX(0)"
    startStep(i);refresh();later()
  }
  function freezeStudy(){
    elapsed=film.steps[step].ms;paused=true;revealed=true
    Sound.pause(true)
    $("mPause").innerHTML=symbol("reel")+"Ulangi"
    $("mProgress").firstElementChild.style.transform="scaleX(1)"
    showStep();refresh();updateNotice()
  }
  function play(replay=false){
    if(phase==="run"||phase==="welcome")return
    cancelDrag()
    if(!started||replay)Portal.begin(mode,replay)
    started=false;rerun=replay;paused=false;selected=-1;step=0
    Sound.unlock();Sound.clear();Sound.pause(false)
    film=K.simulate(post)
    setPhase("run");makeDeck()
    $("mPause").innerHTML=symbol("pause")+"Jeda"
    $("mProgress").firstElementChild.style.transform="scaleX(0)"
    startStep(0);refresh();later()
    $("mPause").focus({preventScroll:true})
  }
  function toggle(){
    if(phase!=="run")return
    if(examining&&elapsed>=film.steps[step].ms)return study(step)
    paused=!paused
    $("mPause").innerHTML=symbol(paused?"play":"pause")+(paused?"Lanjut":"Jeda")
    Sound.pause(paused)
    updateNotice();later()
  }
  function finish(skip){
    if(phase!=="run")return
    cancelAnimationFrame(frame)
    const reviewing=examining
    examining=false;paused=false
    Sound.clear();Sound.scene(false,false,film.success?"won":"oops")
    setPhase(film.success?"won":"lost")
    step=film.steps.length-1;elapsed=film.steps[step].ms
    for(let i=0;i<film.steps.length;i++){
      snapshot(i)
      const b=card(i)
      b.disabled=false
      b.classList.remove("mPlaying")
      if(i===film.state.mark)b.classList.add(film.success?"mDone":"mCaught")
    }
    brief(rerun?"Tayang ulang":film.success?"Sampai!":"Akhir kocak",film.title,film.detail)
    canvas.setAttribute("aria-label",film.title+". "+film.detail)
    updateNotice();refresh()
    if(!skip)Sound.foley(film.success?"won":"lost")
    if(!reviewing)Portal.result(film.success,film.score,film.title,film.detail)
    $("mRetry").focus({preventScroll:true})
  }
  function retry(){
    started=true;Portal.begin(mode,false)
    edit("Tukar panel, lalu putar lagi.")
    Sound.foley("paper");focusCard(0)
  }
  function shuffle(){
    if(fixed())change(copy(initial),"Misi dikembalikan ke awal.")
    else change(K.scramble(post),"Teracak! Coba temukan jalannya.",true)
  }
  function showDialog(title,view,markup){
    cancelDrag()
    cancelAnimationFrame(frame)
    if(phase==="run")Sound.pause(true)
    $("mHeading").textContent=title
    dialog.dataset.view=view
    // markup is authored here. User data only enters .value or .textContent.
    body.innerHTML=markup
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  function close(){dialog.close()}
  function cleanPrint(){
    printToken++
    if(imageUrl)URL.revokeObjectURL(imageUrl)
    imageUrl=""
  }
  dialog.addEventListener("close",()=>{
    cleanPrint()
    if(!dialog.open){body.replaceChildren();draft=null}
    if(active()&&!dialog.open){
      if(phase==="run")Sound.pause(paused)
      later()
    }
  })
  dialog.addEventListener("click",e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)close()
  })
  $("mClose").onclick=close
  function help(){
    showDialog("Pos Jemuran","help",`
      <p class="mTip" id="mGoal"></p>
      <p><b>1. Ketuk dua panel</b> atau seret satu ke panel lain. Lepas di luar panel untuk batal. Putar dan lihat apa yang terjadi.</p>
      <p><b>2. Isi, ikat, luncurkan.</b> Keranjang berangkat sekali. Masih terbuka? Makanan bisa terlempar!</p>
      <p><b>3. Atur tenaga.</b> Jali menyumbang 2, Oyen 1. Pegas menyimpan tenaga. Rem mengurangi pegas sampai nol. Kipas menambah tenaga hanya untuk satu panel berikutnya.</p>
      <p><b>Ketuk kartu hasil</b> untuk mengulang satu panel di panggung. Kembali lewat <b>Hasil</b>.</p>
      <p><b>Ubah panel</b> untuk mengganti tokoh, pesanan, tenaga, dan ucapan. <b>Kode</b> untuk mengirim atau menerima tantangan. Cetak PNG di layar hasil.</p>
      <p class="mSmall">Papan ketik · angka 1–6 atau panah dan Enter untuk memilih. Spasi putar atau jeda, Ctrl + Z urung, Esc batal.</p>
      <button id="mOK" class="mPrimary">Paham!</button>`)
    $("mGoal").textContent=objective()+". Pos "+post.pos+" + beban "+K.cargo(post.deck).weight+" = "+K.target(post)+" tenaga."
    $("mOK").onclick=close
  }
  function hint(n=0){
    showDialog("Petunjuk "+(n+1)+" / 3","hint",`
      <p id="mAdvice" class="mTip"></p>
      <div class="mPair"><button id="mOK">Kembali</button><button id="mNextHint" class="mPrimary">Lanjut</button></div>`)
    $("mAdvice").textContent=K.hint(post,n)
    $("mOK").onclick=close
    $("mNextHint").hidden=n===2||K.win(post)
    $("mNextHint").textContent=n===1?"Saran tukar":"Lanjut"
    $("mNextHint").onclick=()=>{Sound.foley("paper");hint(n+1)}
  }
  function authorizeCopy(){
    showDialog("Buat versimu","copy",`
      <p>Misi ini memakai panel yang sama untuk semua pemain. Ubah salinannya di bengkel komik. Nilai salinan terpisah dari misi.</p>
      <div class="mPair"><button id="mOK">Tetap di misi</button><button id="mClone" class="mPrimary">Buat salinan</button></div>`)
    $("mOK").onclick=close
    $("mClone").onclick=()=>{
      savedChallenge={mode,post:copy(post),initial:copy(initial),history:[...history]}
      mode="premium";started=false;history=[];initial=copy(post)
      edit("Salinan siap diubah.")
      editor()
    }
  }
  function backToMission(){
    if(!savedChallenge)return
    const temp=savedChallenge
    mode=temp.mode;initial=temp.initial;post=temp.post;history=temp.history
    savedChallenge=null;started=false
    close();edit("Kembali ke misi.")
  }
  function options(el,values,value){
    el.replaceChildren(...values.map(([v,text])=>new Option(text,String(v))))
    el.value=String(value)
  }
  function editor(){
    if(fixed())return authorizeCopy()
    editing=selected<0?0:selected;draft=copy(post)
    showDialog("Bengkel komik","editor",`
      <div id="mPanelNav" aria-label="Pilih panel"></div>
      <div class="mPair">
        <div class="mArtBox"><canvas id="mEditPic" aria-hidden="true" width="320" height="202"></canvas></div>
        <p id="mInfo"></p>
      </div>
      <div class="mSpread">
        <label><span>Tokoh</span><select id="mCast"></select></label>
        <label><span>Properti</span><select id="mProp"></select></label>
      </div>
      <label><span>Balon ucapan · maks. 32</span><input type="text" id="mSay" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Tanpa ucapan" maxlength="64"></label>
      <div id="mEditorStep">
        <select id="mQuip" aria-label="Ucapan siap pakai"></select>
        <button id="mAdd" aria-label="Tambah panel tenaga">+ Panel</button>
        <button id="mRemove" aria-label="Hapus panel tenaga ini">Hapus</button>
      </div>
      <p id="mEditError" role="alert" class="mWarn"></p>
      <div class="mSpread">
        <label><span>Alamat tujuan</span><select id="mPos"></select></label>
        <label><span>Suasana</span><select id="mLook"></select></label>
      </div>
      <p id="mPossible" class="mSmall"></p>
      <div class="mPair mSticky"><button id="mOK">Batal</button><button class="mPrimary" id="mSave">Terapkan</button></div>`)
    options($("mCast"),K.cast.map((v,i)=>[i,v]),0)
    options($("mQuip"),[["","Pilih ucapan"],...K.quips.map((q,i)=>[i,q||"Tanpa ucapan"])],"")
    options($("mLook"),K.looks.map(v=>[v,v[0].toUpperCase()+v.slice(1)]),draft.look)
    $("mOK").onclick=close
    $("mLook").onchange=e=>{draft.look=e.target.value;validateEditor()}
    $("mPos").onchange=e=>{draft.pos=+e.target.value;validateEditor()}
    $("mCast").onchange=e=>{draft.deck[editing].who=+e.target.value;validateEditor()}
    $("mProp").onchange=e=>{
      const item=draft.deck[editing],key=+e.target.value
      const from=K.group(item.p),to=K.group(key)
      if(from!==to){
        const partner=draft.deck.find((c,i)=>i!==editing&&K.group(c.p)===to&&(to!=="power"||c.p===key))||
          draft.deck.find((c,i)=>i!==editing&&K.group(c.p)===to)
        if(!partner)return
        partner.p=item.p
      }
      item.p=key;validateEditor()
    }
    $("mQuip").onchange=e=>{
      if(e.target.value==="")return
      $("mSay").value=draft.deck[editing].say=K.quips[+e.target.value]
      e.target.value="";validateEditor()
    }
    $("mSay").oninput=e=>{draft.deck[editing].say=e.target.value;validateEditor(false)}
    $("mAdd").onclick=()=>{
      if(draft.deck.length===6)return
      draft.deck.splice(++editing,0,{p:4,who:1,say:"Hap!"});showEditor()
    }
    $("mRemove").onclick=()=>{
      if(draft.deck.length<=4||K.group(draft.deck[editing].p)!=="power")return
      draft.deck.splice(editing,1);editing=Math.max(0,editing-1);showEditor()
    }
    $("mSave").onclick=()=>{
      if(!validateEditor())return
      const next=copy(draft)
      close();change(next,"Komik diubah. Coba putar!")
    }
    showEditor()
  }
  function showEditor(){
    const item=draft.deck[editing],n=draft.deck.length
    const labels=draft.deck.map((card,i)=>{
      const b=document.createElement("button")
      b.textContent=i+1
      b.setAttribute("aria-pressed",i===editing)
      b.setAttribute("aria-label","Panel "+(i+1)+", "+K.words(card))
      b.onclick=()=>{editing=i;showEditor();Sound.foley("paper")}
      return b
    })
    $("mPanelNav").replaceChildren(...labels)
    options($("mProp"),K.props.map((pr,i)=>[i,pr.name]),item.p)
    $("mCast").value=item.who
    $("mSay").value=item.say
    $("mAdd").disabled=n===6
    $("mQuip").value=""
    validateEditor()
  }
  function validateEditor(repaint=true){
    const item=draft.deck[editing]
    $("mRemove").disabled=draft.deck.length<=4||K.group(item.p)!=="power"
    if(repaint){
      A.thumb($("mEditPic"),item,draft.look)
      $("mInfo").textContent=K.words(item)+". "+K.rule(item)
      $("mPanelNav").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-label","Panel "+(i+1)+", "+K.words(draft.deck[i])))
    }
    const bad=draft.deck.findIndex(c=>!K.validText(c.say))
    const routes=K.routes(draft.deck)
    const warning=bad>=0?"Panel "+(bad+1)+" · Maks. 32 huruf, angka atau tanda baca sederhana. Hindari tautan dan nomor kontak.":
      !routes.length?"Tak cukup tenaga. Ubah tarikan ke Jali, kurangi beban, atau tambahkan pegas.":""
    $("mEditError").textContent=warning
    $("mSave").disabled=!!warning
    if(routes.length&&!routes.includes(draft.pos))draft.pos=routes[0]
    options($("mPos"),routes.map(n=>[n,"Pos "+n]),draft.pos)
    $("mPos").disabled=!routes.length
    $("mPossible").textContent=warning?"":draft.deck.length+" panel · "+K.target(draft)+" tenaga. Semua pos di daftar bisa dicapai."
    return !warning
  }
  function share(){
    const send=K.win(post)?K.scramble(post):post
    showDialog("Kode kiriman","share",`
      <label><span>Kirim tantanganmu</span><textarea readonly spellcheck="false" id="mOut" rows="2"></textarea></label>
      <div class="mPair"><button id="mMix" class="mSoft">Acak kode</button><button id="mCopy" class="mPrimary">Salin kode</button></div>
      <p id="mCopyHint" role="status"></p>
      <p class="mSmall">Kode berisi susunan dan ucapan. Bagikan sendiri tanpa menyertakan data pribadi. Tidak ada unggahan. Kode tidak dirahasiakan.</p>
      <label><span>Buka kiriman teman</span><textarea id="mIn" rows="2" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="KK1-…"></textarea></label>
      <p id="mError" class="mWarn" role="alert"></p>
      <button class="mPrimary" id="mImport">Buka kode</button>
      <button id="mBack">Kembali ke misi</button>`)
    let outgoing=send
    $("mOut").value=K.encode(send)
    $("mCopyHint").textContent=send===post?"Susunan sama seperti di layar.":"Diacak untuk teman. Solusimu tetap di sini."
    $("mBack").hidden=!savedChallenge
    $("mBack").onclick=backToMission
    $("mMix").onclick=()=>{
      outgoing=K.scramble(outgoing)
      $("mOut").value=K.encode(outgoing)
      $("mCopyHint").textContent="Urutan kiriman diacak. Komikmu tetap."
      Sound.foley("flip")
    }
    $("mCopy").onclick=async()=>{
      const el=$("mOut"),status=$("mCopyHint"),v=el.value
      el.focus();el.select();el.setSelectionRange(0,v.length)
      let ok=false
      try{await navigator.clipboard.writeText(v);ok=true}catch{
        if(el.isConnected&&el.value===v){
          try{ok=document.execCommand("copy")}catch{}
        }
      }
      if(el.value===v)status.textContent=ok?"Kode disalin. Tempel di pesan untuk temanmu.":"Pilih Salin di perangkatmu atau tekan Ctrl + C."
    }
    $("mIn").oninput=()=>$("mError").textContent=""
    $("mImport").onclick=()=>{
      let next
      try{next=K.decode($("mIn").value)}
      catch(e){$("mError").textContent=e.message;Sound.foley("boink");return}
      if(fixed()){
        savedChallenge={mode,post:copy(post),initial:copy(initial),history:[...history]}
        mode="premium";history=[]
      }
      initial=copy(next);started=false
      close();change(next,"Kiriman siap. Pecahkan urutannya!")
    }
  }
  function print(){
    if(!isResult())return
    cleanPrint()
    const token=printToken
    showDialog("Ekspor komik","print",`
      <p id="mPrintNotice" class="mSmall" role="status">Mencetak panel…</p>
      <img id="mPng" alt="Lembar komik buatan pemain" hidden>
      <div class="mPair"><button id="mOK">Kembali</button>
      <a id="mDownload" download="komik-kiriman.png" hidden>Simpan PNG</a></div>`)
    $("mOK").onclick=close
    const fail=()=>{if(token===printToken&&$("mPrintNotice"))$("mPrintNotice").textContent="Gagal mencetak. Coba lagi di edisi offline.html."}
    const order=copy(post),current=film
    Promise.all([document.fonts.ready,Stage.ready]).then(()=>{
      if(token!==printToken||!dialog.open)return
      const page=A.sheet(order,current)
      page.toBlob(blob=>{
        page.width=page.height=1
        if(token!==printToken||!dialog.open)return
        if(!blob)return fail()
        const img=$("mPng")
        imageUrl=URL.createObjectURL(blob)
        img.src=imageUrl;img.hidden=false
        $("mDownload").href=imageUrl;$("mDownload").hidden=false
        $("mPrintNotice").textContent="Termasuk balon ucapanmu. Jika unduhan dibatasi, tahan gambar untuk menyimpan."
      },"image/png")
    }).catch(fail)
  }
  const handlers={
    mHome:abandon,mBegin:begin,mPlay:()=>play(),mPause:toggle,mStop:()=>examining?finish(true):edit("Dihentikan. Susunan tetap."),
    mSkip:()=>examining?study((step+1)%film.steps.length):finish(true),mReplay:()=>play(true),mRetry:retry,mHelp:help,mUndo:undo,
    mShuffle:shuffle,mHint:()=>hint(),mPick:editor,mCode:share,mExport:print,
    mAudio(){Portal.mute(!Portal.muted());syncAudio()}
  }
  root.addEventListener("click",e=>{
    const b=e.target.closest("button")
    if(!b||b.disabled||!handlers[b.id])return
    if(b.id!=="mAudio")Sound.unlock()
    if(!["mAudio","mPause","mSkip","mStop","mPlay","mReplay","mBegin"].includes(b.id))Sound.foley("pick")
    handlers[b.id]()
  })
  document.addEventListener("keydown",e=>{
    if(!active()||dialog.open||e.repeat||e.altKey)return
    const k=e.key
    if(drag){if(k==="Escape"){cancelDrag();e.preventDefault()}return}
    if(e.ctrlKey||e.metaKey){
      if(k.toLowerCase()==="z"&&phase!=="run"&&phase!=="welcome"){e.preventDefault();undo()}
      return
    }
    if(k==="Escape"){
      if(examining)finish(true)
      else if(phase==="run"||isResult())edit()
      else if(selected>=0)pick(selected)
      else abandon()
      e.preventDefault()
    }else if(k===" "){
      e.preventDefault();Sound.unlock()
      if(phase==="run")toggle()
      else if(phase==="welcome")begin()
      else play(isResult())
    }else if((phase!=="run"||examining)&&phase!=="welcome"){
      if(/^[1-6]$/.test(k)&&card(+k-1)){
        e.preventDefault();Sound.unlock();focusCard(+k-1);pick(+k-1)
      }else if(k.startsWith("Arrow")){
        e.preventDefault()
        const i=+(document.activeElement?.dataset.i??-1),n=post.deck.length
        const cols=card(n-1).offsetTop-card(0).offsetTop>20?Math.ceil(n/2):1
        const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:cols,ArrowUp:-cols}[k]
        const to=i<0?0:(i+n+delta)%n
        focusCard(to)
        if(selected>=0)showSwap(selected,to)
      }
    }
  })
  document.addEventListener("visibilitychange",()=>{
    if(!active())return
    if(document.hidden){
      cancelDrag();cancelAnimationFrame(frame);Sound.clear()
    }else later()
  })
  window.addEventListener("resize",()=>{
    if(!active())return
    cancelDrag();touchPolicy();stageSize();refresh()
  })
  motion.addEventListener?.("change",()=>{if(active()){refresh();later()}})
  function init(onHome){
    home=onHome
    if(Portal.mode)open(true)
    Promise.all([document.fonts.ready,Stage.ready]).then(()=>{
      if(!active())return
      if(phase!=="run"&&!isResult())makeDeck()
      stageSize();refresh();touchPolicy()
    })
  }
  return {init,active,open}
})()
