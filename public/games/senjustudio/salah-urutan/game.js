(()=>{
  "use strict"
  const $=id=>document.getElementById(id)
  const {episodes,names,simulate,hint,compare,objects,changes}=Comic
  const {foley}=Sound
  const game=$("game"),strip=$("strip"),modal=$("modal"),actions=$("actions")
  const motion=matchMedia("(prefers-reduced-motion: reduce)")
  const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>'
  const pad=n=>String(n).padStart(2,"0")
  const artSrc=id=>"assets/"+id+".webp"
  const cover=n=>n?artSrc("ep"+(n+1)):"cover.webp"
  const posters=["Jali mengejar nota saat Oyen terbang bersama payung merah","Es teh muncrat ke Jali dan Oyen","Oyen menyambar ikan sebelum ditutup Jali","Oyen meniup lilin di atas kue","Jali memotret Oyen yang terbang di antara konfeti","Oyen menunjukkan kaki biru. Ada dua cap, di surat dan pipi Jali."]
  const saveKey="senju.salahUrutan.v1"
  let data
  try{data=JSON.parse(localStorage.getItem(saveKey))}catch{}
  const save=Comic.restore(data)
  const {stories:records,cleared}=save
  const solved=i=>cleared[i]
  const total=()=>cleared.filter(Boolean).length
  const found=()=>records.reduce((k,r)=>k+Object.keys(r.endings).length,0)
  const count=episodes.length,maxEnd=count*5
  const requested=new URLSearchParams(location.search).get("cerita")
  let current=requested&&episodes[Number(requested)-1]?Number(requested)-1:save.i
  if(save.muted)Portal.mute(true,false)
  function persist(){
    save.i=current
    try{localStorage.setItem(saveKey,JSON.stringify(save))}catch{}
  }
  let selected=-1,history=[],drag=null,preview=null,mode="edit",replay=null,fresh=false
  let film=null,frame=0,progress=0,last=0,step=-1,paused=false,cue=0,shown=false
  const list=()=>replay||records[current].list
  const ep=()=>episodes[current]
  const card=i=>strip.children[i]
  const button=(id,text,sym,red=false)=>'<button class="big '+(red?'red':'')+'" id="'+id+'">'+(sym?icon(sym):"")+text+'</button>'
  function setButtons(){
    const active=document.activeElement
    const hadFocus=actions.contains(active)
    let markup=button("play","Putar adegan","play",true)
    if(mode==="run")markup=button("stop","Stop","close")+button("pause",paused?"Lanjut":"Jeda",paused?"play":"pause",true)+button("skip","Lewati","skip")
    else if(replay)markup=button("edit","Kembali","undo")+button("play","Putar lagi","play",mode!=="won")+(mode==="won"?button("next",total()===count?"Tamat!":"Lanjut","next",true):"")
    else if(mode==="won")markup=button("edit","Susun","swap")+button("play","Putar lagi","reset")+button("next",total()===count?"Tamat!":"Lanjut","next",true)
    else if(mode==="lost")markup=button("play","Putar lagi","reset")+button("edit","Susun lagi","swap",true)
    actions.classList.toggle("single",mode==="edit")
    actions.innerHTML=markup
    if(hadFocus)($(active.id)||actions.querySelector(".red")).focus({preventScroll:true})
  }
  function renderCards(){
    const n=list().length
    game.style.setProperty("--count",n)
    game.dataset.count=n
    strip.innerHTML=list().map((id,i)=>'<button class="card" data-index="'+i+'" data-id="'+id+'" aria-label="Panel '+(i+1)+', '+names[id]+'" aria-pressed="false"><span class="art"><img draggable="false" src="'+artSrc(id)+'" alt=""><canvas hidden></canvas></span><strong>'+names[id]+'</strong><span class="number">'+(i+1)+'</span><span class="mark" aria-hidden="true">'+icon("done")+'</span></button>').join("")
    requestAnimationFrame(flow)
  }
  function flow(){
    // The path is drawn in the gutters, including the return to the next row.
    const cells=[...strip.children]
    let d=""
    for(let i=1;i<cells.length;i++){
      const a=cells[i-1],b=cells[i]
      const x=a.offsetLeft+a.offsetWidth,y=Math.round(a.offsetTop+a.offsetHeight*.43)
      const dx=b.offsetLeft-x
      if(dx>0){
        const h=Math.min(12,Math.max(5,dx*.49)),m=x+dx*.48
        d+="M"+(m-1.32*h)+" "+(y-h*.42)+"h"+(h*1.26)+"v"+(-h*.6)+"l"+(h*1.44)+" "+h+"l"+(-h*1.44)+" "+h+"v"+(-h*.59)+"h"+(-h*1.26)+"Z"
      }else{
        const mid=(a.offsetTop+a.offsetHeight+b.offsetTop)*.5
        const start=x-a.offsetWidth*.43,finish=b.offsetLeft+b.offsetWidth*.47
        d+="M"+start+" "+(mid-6)+"v6H"+finish+"v4h-4l4 4 4 -4h-4v-4H"+start+"Z"
      }
    }
    $("flow").innerHTML='<path d="'+d+'" fill="#fffdf3" stroke="#191418" stroke-width="'+(strip.offsetWidth>680?3:1.85)+'" stroke-linejoin="round"/>'
    let scrollable=document.scrollingElement.scrollHeight>innerHeight+2
    try{
      if(parent!==window)scrollable||=parent.document.scrollingElement.scrollHeight>parent.innerHeight+2
    }catch{scrollable=true}
    game.classList.toggle("canScroll",scrollable)
  }
  function fitTitle(){
    const t=$("title")
    t.style.removeProperty("font-size")
    const width=$("caption").getBoundingClientRect().width
    const sameRow=getComputedStyle(t.parentElement).display==="grid"
    const available=width-(sameRow?$("tag").offsetWidth+16:0)
    if(t.offsetWidth>available&&available>90)t.style.fontSize=(parseFloat(getComputedStyle(t).fontSize)*available/t.offsetWidth)+"px"
  }
  function show(tag,title,caption){
    $("tag").textContent=tag
    $("title").textContent=title
    $("caption").textContent=caption
    fitTitle()
  }
  function guide(){
    if(drag?.active)return preview?"Lepas untuk tukar "+(preview.a+1)+" dan "+(preview.b+1)+".":"Lepas di luar panel untuk batal."
    if(preview)return "Tukar "+(preview.a+1)+" dengan "+(preview.b+1)+"? Pilih untuk menukar."
    if(mode==="run")return paused?"Adegan dijeda.":"Panel "+(step+1)+" dari "+list().length+" sedang diputar."
    if(replay)return "Putar ulang dari album. Susunanmu tetap."
    if(selected>=0)return "Panel "+(selected+1)+" dipilih. Ketuk panel lain."
    if(mode!=="edit")return (fresh?"Akhir baru":"Akhir terkumpul")+" · "+Object.keys(records[current].endings).length+"/5. Tukar lagi?"
    return !save.swapped?"Ketuk dua panel atau seret satu ke yang lain.":"Tukar dua panel, lalu putar adegan."
  }
  function update(){
    const run=mode==="run",locked=run||!!replay
    $("undo").disabled=locked||(!history.length&&selected<0)
    $("reset").disabled=$("hint").disabled=locked
    const attempts=records[current].attempts.length
    const offer=!locked&&(attempts===2||mode==="lost"||mode==="won")
    $("compare").hidden=!offer
    $("label").hidden=offer
    $("label").textContent=run?"Sedang tayang":replay?"Dari album":"Susun panel"
    if(offer)$("compare").innerHTML=attempts===2?icon("compare")+"Bandingkan":icon("reel")+"Lihat momen"
    game.dataset.first=String(!save.swapped&&mode==="edit"&&selected<0)
    for(const [i,b] of Array.from(strip.children).entries()){
      b.disabled=locked
      b.classList.toggle("selected",selected===i)
      b.setAttribute("aria-pressed",selected===i)
      b.classList.toggle("playing",run&&step===i)
      b.style.zIndex=(selected===i||step===i&&run)?10:7-i
    }
    $("guideText").textContent=guide()
  }
  function changeMode(next){
    mode=game.dataset.mode=next
    selected=-1
    setButtons()
    update()
  }
  function restorePanels(){
    for(const b of strip.children){
      b.querySelector("canvas").hidden=true
      b.classList.remove("filmed")
      b.setAttribute("aria-label","Panel "+(+b.dataset.index+1)+", "+names[b.dataset.id])
    }
  }
  function edit(){
    cancelAnimationFrame(frame)
    Sound.clear()
    Sound.scene(false)
    film=null;paused=false;step=-1
    if(replay){replay=null;renderCards()}
    else restorePanels()
    changeMode("edit")
    show("Cerita "+pad(current+1)+" / "+pad(count),ep().title,ep().goal)
  }
  function load(i){
    cancelDrag()
    current=i
    replay=null
    history=[]
    $("poster").src=cover(i)
    $("poster").alt=posters[i]
    renderCards()
    edit()
  }
  function arrange(order,remember=true){
    clearPreview()
    const before={}
    const focus=document.activeElement.dataset.index
    if(mode!=="edit")edit()
    for(const el of strip.children)before[el.dataset.id]=el.getBoundingClientRect()
    if(remember&&list().join()!==order.join())history.push(list())
    if(history.length>100)history.shift()
    records[current].list=order.slice()
    selected=-1
    renderCards()
    update()
    if(!motion.matches)for(const el of strip.children){
      const from=before[el.dataset.id],to=el.getBoundingClientRect()
      if(Math.abs(from.x-to.x)+Math.abs(from.y-to.y)>1)
        el.animate([{transform:"translate("+(from.x-to.x)+"px,"+(from.y-to.y)+"px) scale(.95)"},{transform:"translate(0,0)"}],{duration:255,easing:"cubic-bezier(.2,.85,.26,1.12)"})
    }
    if(focus!=null)card(focus)?.focus({preventScroll:true})
    persist()
    foley("flip")
    $("announce").textContent="Urutan sekarang, "+order.map(x=>names[x]).join(", ")
  }
  function swap(a,b){
    const order=list().slice()
    ;[order[a],order[b]]=[order[b],order[a]]
    save.swapped=true
    arrange(order)
  }
  function pick(i){
    if(mode==="run"||replay||!card(i))return
    clearPreview()
    if(mode!=="edit")edit()
    if(selected>=0&&i!==selected)return swap(selected,i)
    selected=i===selected?-1:i
    update()
    foley("pick")
    $("announce").textContent=$("guideText").textContent
  }
  function undo(){
    if(mode==="run"||replay)return
    clearPreview()
    if(selected!==-1){selected=-1;update();foley("tap")}
    else if(history.length)arrange(history.pop(),false)
  }
  // Keep the actual order untouched through preview, cancellation and scroll.
  function present(i,id){
    const b=card(i)
    if(!b)return
    b.querySelector("img").src=artSrc(id)
    b.querySelector("strong").textContent=names[id]
  }
  function clearPreview(){
    if(!preview)return
    for(const i of [preview.a,preview.b]){
      present(i,list()[i])
      card(i)?.classList.remove("target","origin")
    }
    preview=null
    $("guideText").textContent=guide()
  }
  function trySwap(a,b){
    if(preview&&preview.a===a&&preview.b===b)return
    clearPreview()
    if(a<0||a===b||!card(b))return
    preview={a,b}
    present(a,list()[b]);present(b,list()[a])
    card(a).classList.add("origin")
    card(b).classList.add("target")
    $("guideText").textContent=guide()
    $("announce").textContent="Pratinjau. Panel "+(a+1)+" menjadi "+names[list()[b]]+", panel "+(b+1)+" menjadi "+names[list()[a]]+". Esc untuk batal."
  }
  function cancelDrag(){
    clearPreview()
    if(!drag)return
    const prev=drag
    drag=null
    prev.el.classList.remove("source")
    strip.classList.remove("dragging")
    $("swapBadge").hidden=true
    if(prev.el.hasPointerCapture(prev.p))prev.el.releasePointerCapture(prev.p)
    $("guideText").textContent=guide()
  }
  function locate(e){
    const el=document.elementFromPoint(e.clientX,e.clientY)?.closest("#strip .card")
    if(!el)return -1
    const b=el.getBoundingClientRect()
    if(drag?.active&&(e.clientX<b.left+3||e.clientX>b.right-3||e.clientY<b.top+3||e.clientY>b.bottom-3))return -1
    return +el.dataset.index
  }
  strip.addEventListener("pointerdown",e=>{
    const el=e.target.closest(".card")
    if(!el||mode==="run"||replay||drag||e.button!==0||!e.isPrimary)return
    if(!preview||+el.dataset.index!==preview.b||preview.a!==selected)clearPreview()
    drag={el,x:e.clientX,y:e.clientY,p:e.pointerId,start:+el.dataset.index,handle:!!e.target.closest(".number")}
    el.setPointerCapture(e.pointerId)
  })
  strip.addEventListener("pointermove",e=>{
    if(!drag){
      if(e.pointerType==="mouse"&&selected!==-1)trySwap(selected,locate(e))
      return
    }
    if(drag.p!==e.pointerId)return
    const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y
    if(!d.active){
      if(Math.hypot(dx,dy)<(e.pointerType==="touch"?11:6))return
      if(!d.handle&&e.pointerType==="touch"&&game.classList.contains("canScroll")&&Math.abs(dy)>Math.abs(dx))return cancelDrag()
      if(mode!=="edit")edit()
      selected=-1;update()
      d.active=true
      d.el.classList.add("source")
      strip.classList.add("dragging")
      d.bounds=strip.getBoundingClientRect()
      $("swapBadge").hidden=false
      foley("pick")
    }
    const to=locate(e)
    trySwap(d.start,to)
    const badge=$("swapBadge")
    badge.textContent=preview?(preview.a+1)+" ⇄ "+(preview.b+1):"Panel "+(d.start+1)
    const target=preview?card(preview.b):null
    const x=target?target.offsetLeft+target.offsetWidth*.5:e.clientX-d.bounds.left
    const y=target?target.offsetTop-badge.offsetHeight*.72:e.clientY-d.bounds.top-50
    badge.style.left=Math.max(34,Math.min(d.bounds.width-34,x))+"px"
    badge.style.top=y+"px"
    $("guideText").textContent=guide()
  })
  strip.addEventListener("pointerup",e=>{
    if(!drag||drag.p!==e.pointerId)return
    Sound.unlock()
    const {start,active,x,y}=drag,to=locate(e)
    const commit=active&&preview?.b===to&&to>=0&&start!==to
    cancelDrag()
    if(commit)swap(start,to)
    else if(!active&&to===start&&Math.hypot(e.clientX-x,e.clientY-y)<12)pick(start)
  })
  strip.addEventListener("pointerleave",()=>{if(!drag)clearPreview()})
  for(const ev of ["pointercancel","lostpointercapture"])strip.addEventListener(ev,e=>{if(drag?.p===e.pointerId)cancelDrag()})
  window.addEventListener("blur",cancelDrag)
  document.addEventListener("pointerdown",e=>{if(drag&&drag.p!==e.pointerId)cancelDrag()},true)
  strip.addEventListener("click",e=>{
    if(e.detail===0&&e.target.closest(".card"))pick(+e.target.closest(".card").dataset.index)
  })
  strip.addEventListener("contextmenu",e=>e.preventDefault())
  strip.addEventListener("focusout",e=>{if(!strip.contains(e.relatedTarget)&&!drag)clearPreview()})

  // A completed panel becomes a crop of its own state, not a generic outcome.
  const proof=document.createElement("canvas")
  proof.width=650;proof.height=286
  const focalPoint={cat:695,fan:410,press:461,open:666,fish:522,ball:753,lid:498,light:490,pop:624,stick:534,snap:415,ink:690,stamp:541,wipe:645}
  function panelPicture(n){
    const el=card(n)
    if(el.classList.contains("filmed"))return
    const item=film.steps[n]
    const miniature=el.querySelector("canvas")
    const art=el.querySelector(".art")
    const aspect=art.offsetWidth/Math.max(1,art.offsetHeight)
    // Keep the contact point large enough to see on 90-pixel mobile cards.
    const s=item.after
    const detail=current===5?({
      letter:[s.stamp==="meja"?409:485,271,1.35],ink:[685,298,1.5],
      cat:[760,211,1.12],wipe:!s.cat?[248,225,1.21]:[535,282,1.2],
      stamp:({jempol:[249,204,1.23],kering:[555,273,1.24],meja:[552,267,1.29],surat:s.cheek?[408,235,1]:[535,277,1.38]})[s.stamp]
    })[item.id]:null
    const [aim,level,zoom]=detail||[focusOf(item),221,item.id==="snap"?1:1.065]
    const sw=Math.min(proof.width,proof.height*aspect)/zoom,sh=sw/aspect
    function focusOf(it){
      if(it.id==="fan")return it.after.loose?385:it.after.cat==="fly"?693:236
      if(it.id==="ball"&&it.after.lost)return 780
      if(it.id==="snap")return 531
      if(it.id==="stir"&&(it.after.bonk||it.after.dust))return 733
      return focalPoint[it.id]||500
    }
    const sx=Math.max(0,Math.min(proof.width-sw,aim*.65-sw/2)),sy=Math.max(0,Math.min(proof.height-sh,level*.65-sh/2))
    miniature.width=Math.max(1,Math.round(sw));miniature.height=Math.max(1,Math.round(sh))
    Stage.draw(current,item,1,null,false,proof,item.id==="snap"?"photo":"after")
    miniature.getContext('2d').drawImage(proof,sx,sy,sw,sh,0,0,miniature.width,miniature.height)
    miniature.hidden=false
    el.classList.add("filmed")
    el.setAttribute("aria-label","Panel "+(n+1)+", "+names[item.id]+". "+item.line)
  }
  function refreshPanels(){
    if(!film)return
    const until=mode==="run"?step+(card(step)?.classList.contains("filmed")?1:0):film.steps.length
    for(let n=0;n<until;n++){
      card(n).classList.remove("filmed")
      panelPicture(n)
    }
  }
  function render(){
    if(!film)return
    const item=film.steps[step]
    Stage.draw(current,item,Math.min(1,progress/item.ms),mode==="run"?null:film,motion.matches)
  }
  function panelCaption(item){
    const line=shown?item.line:anticipation(item)
    $("caption").textContent=line
    $("stage").setAttribute("aria-label",names[item.id]+". "+line)
  }
  function anticipation(item){
    if(current===5)return ({
      letter:"Jali menyiapkan surat untuk Pak RT.",
      ink:"Jali membuka tutup bantalan.",
      cat:"Oyen mendengar panggilan Jali.",
      wipe:"Lap di tangan. Mana kakinya?",
      stamp:"Jali hitung mundur. Tiga… dua…"
    })[item.id]
    return ({
      fan:"Jali meraih tombol kipas.",press:"Segelas es teh untuk menahan nota.",
      open:"Jali menekan pengunci payung.",cat:"Pus, pus, pus… Oyen!",
      pour:"Jali memiringkan teko panas.",sugar:"Satu sendok gula, siap meluncur.",
      stir:"Jali menurunkan sendok.",ice:"Tiga potong es siap dicemplungkan.",
      fish:"Pesanan tongkol untuk meja sebelas!",lid:"Jali mengambil tudung saji.",
      ball:"Jali membidik, lalu melempar.",snap:"Senyum dulu… satu, dua…",
      cake:"Jali datang membawa kue.",stick:"Mana tempat lilinnya?",
      light:"Jali menggesek sebatang korek.",pop:"Tabung konfeti siap meletus."
    })[item.id]
  }
  function setStep(n,carry=0){
    step=n
    progress=carry;cue=0;shown=false
    const item=film.steps[n]
    Sound.scene(true,item.id==="stamp")
    show("Panel "+pad(n+1)+" / "+pad(list().length),names[item.id],anticipation(item))
    $("stage").setAttribute("aria-label",names[item.id])
    update()
  }
  function tick(now){
    if(!film||mode!=="run"||paused||modal.open||document.hidden)return
    if(last)progress+=Math.min(80,now-last)
    last=now
    let item=film.steps[step]
    if(progress>=item.ms){
      if(step+1===list().length)return finish(false)
      setStep(step+1,progress-item.ms)
      item=film.steps[step]
    }
    const t=progress/item.ms
    while(cue<item.cues.length&&t>=item.cues[cue][0])foley(item.cues[cue++][1])
    if(!shown&&t>=item.reveal){
      shown=true
      panelCaption(item)
      if(step===film.steps.length-1)Portal.moment(item.word,film.win?"trick":"oops")
    }
    if(t>.91&&!card(step).classList.contains("filmed"))panelPicture(step)
    if(!motion.matches||progress<=90||Math.abs(t-item.reveal)<.062)render()
    frame=requestAnimationFrame(tick)
  }
  function resume(){
    last=0
    cancelAnimationFrame(frame)
    if(mode==="run"&&!paused&&!modal.open&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  function settle(){
    cancelDrag()
    for(const b of strip.children)for(const anim of b.getAnimations())anim.cancel()
  }
  function play(){
    settle()
    Portal.begin("classic",!!replay)
    Sound.pause(false)
    Sound.clear()
    Sound.scene(true)
    restorePanels()
    film=simulate(current,list())
    fresh=false
    paused=false;step=0
    changeMode("run")
    setStep(0)
    render()
    resume()
  }
  function finish(skipped){
    cancelAnimationFrame(frame)
    Sound.clear();Sound.scene(false)
    if(!replay){
      fresh=Comic.record(save,current,list(),film)
      persist()
    }
    step=list().length-1;progress=film.steps[step].ms
    for(let n=0;n<list().length;n++)panelPicture(n)
    changeMode(film.win?"won":"lost")
    show(replay?"Dari album":film.win?"Cerita tuntas":"Akhir kocak",film.title,film.line)
    $("stage").setAttribute("aria-label",film.title+" "+film.line)
    render()
    Portal.result(film.win,(film.win?500:50)+film.steps.length*(film.win?75:10),film.title,film.line)
    if(!skipped)foley(film.win?"won":"lost")
  }
  function togglePause(){
    paused=!paused
    Sound.pause(paused)
    setButtons()
    update()
    resume()
  }
  function next(){
    if(total()===count)return complete()
    for(let j=1;j<=count;j++){
      const i=(current+j)%count
      if(!solved(i)){load(i);persist();return}
    }
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){cancelDrag();cancelAnimationFrame(frame);Sound.clear();stopReview()}
    else{resume();drawReview()}
  })
  window.addEventListener("resize",()=>{settle();fitTitle();render();refreshPanels();flow();drawReview()})
  Stage.ready.then(()=>{render();refreshPanels()})
  document.fonts.ready.then(()=>{fitTitle();render();flow()})
  function open(title,content,kind=""){
    cancelDrag()
    cancelAnimationFrame(frame)
    if(mode==="run")Sound.clear()
    if(kind!=="review"){stopReview();review=null}
    modal.dataset.kind=kind
    $("dialogBody").innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+content
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
  }
  modal.addEventListener("close",()=>{
    stopReview()
    review=null
    resume()
  })
  modal.addEventListener("click",e=>{
    if(e.target===modal){
      const r=modal.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
    }
  })
  const row=buttons=>'<div class="dialogActions">'+buttons+'</div>'
  function instructions(){
    open("Cara main",'<p>1. Baca misi di bidang kuning. Urutan panel mengikuti nomor dari kiri ke kanan, mulai di baris atas.</p><p>2. Ketuk dua panel, atau seret satu ke panel lain. Periksa pratinjau dan lepas di tujuan. Lepas di luar panel untuk batal.</p><p>3. Tekan <b>Putar adegan</b>. Lihat kembali tiap momen. Setelah mencoba dua urutan berbeda, tekan <b>Bandingkan</b>.</p><p><kbd>1</kbd>–<kbd>6</kbd> memilih panel. Gunakan panah dan Enter untuk pratinjau lalu tukar. <kbd>Esc</kbd> batal, <kbd>Spasi</kbd> putar atau jeda, <kbd>Ctrl Z</kbd> urungkan dan <kbd>R</kbd> susun ulang.</p>'+row(button("ok","Siap!","done",true)))
  }
  function help(n){
    const h=ep().hints
    const pair=n===2?hint(current,list()):null
    const line=n<2?h[n]:pair.length?"Tukar panel "+(pair[0]+1)+" ("+names[list()[pair[0]]]+") dengan panel "+(pair[1]+1)+" ("+names[list()[pair[1]]]+").":"Susunan ini sudah pas. Putar adegannya!"
    open("Petunjuk "+(n+1)+" / 3","<p><b>"+ep().goal+"</b></p><p>"+line+"</p>"+row((n<2?button("hint"+(n+1),n?"Saran tukar":"Lihat lagi","hint"):"")+button("ok","Coba dulu","done",true)))
  }
  function library(){
    const rows=episodes.map((e,i)=>{
      const k=Object.keys(records[i].endings).length
      return '<button class="episode" data-episode="'+i+'" aria-current="'+(current===i)+'"><img src="'+cover(i)+'" alt=""><span>'+pad(i+1)+' · '+e.title+'<small>'+(solved(i)?"Tuntas · ":"")+k+'/5 akhir cerita</small></span>'+icon(solved(i)?"done":"next")+'</button>'
    }).join("")
    const variants=Object.keys(records[current].endings).map((name,j)=>'<button class="ending" data-replay="'+j+'"><canvas width="340" height="150" aria-hidden="true"></canvas><span>'+icon("play")+name+'</span></button>').join("")
    const album=variants?'<div class="album"><h3>Album · '+ep().title+'</h3><div class="endingList">'+variants+'</div></div>':""
    open("Pilih cerita",'<p>'+total()+'/'+count+' misi tuntas &nbsp; · &nbsp; '+found()+'/'+maxEnd+' akhir</p>'+album+'<div class="episodes">'+rows+'</div>'+(total()===count?row(button("final","Tamat!","done",true)):""),"library")
    const saved=Object.values(records[current].endings)
    document.querySelectorAll(".ending canvas").forEach((canvas,i)=>{
      const movie=simulate(current,saved[i])
      Stage.draw(current,movie.steps.at(-1),1,movie,false,canvas)
    })
  }
  function complete(){
    open("Sutradara RT 11!",'<img alt="Jali memegang surat berstempel Oyen" style="width:100%;border:var(--border)" src="'+cover(5)+'"><p>Enam misi tuntas! Oyen resmi jadi bintang Kampung Apes. Sekarang semua surat RT harus lewat satu telapak kecil.</p><p>'+found()+' dari '+maxEnd+' akhir cerita ditemukan.</p>'+row(button("storiesAgain","Album","list")+button("restart","Main lagi","reset",true)))
  }
  // Review is read-only. The film clocks and the current edit stay independent.
  let review=null,reviewFrame=0
  function openReview(){
    const attempts=records[current].attempts
    if(!attempts.length)return
    const both=attempts.length===2
    const comparison=both?compare(current,...attempts):{films:[simulate(current,attempts[0])],pivot:0}
    review={...comparison,n:comparison.pivot,side:0,view:"after",both}
    const timeline=list().map((_,i)=>'<button data-moment="'+i+'" aria-label="Panel '+(i+1)+'" class="'+(both&&review.pivot===i?'pivot':'')+'">'+(i+1)+'</button>').join("")
    const tabs=both?'<div class="sides"><button data-side="0">A · Sebelumnya<span></span></button><button data-side="1">B · Terakhir<span></span></button></div>':""
    const pictures=review.films.map((f,i)=>{
      const who=i?"B · Terakhir":"A · Sebelumnya"
      const label=(save.muted?"Putar dari sisi ":"Putar dengan suara ")+(i?"B":"A")
      const heading=both?'<button class="takeHead" data-listen="'+i+'" aria-label="'+label+'" title="'+label+'"><b>'+icon(save.muted?"play":"on")+who+'</b><span></span></button>':'<div class="takeHead"><b>Percobaan terakhir</b><span></span></div>'
      return '<article class="take" data-take="'+i+'">'+heading+'<canvas role="img" width="800" height="352"></canvas><p class="line"></p><div class="changes"></div></article>'
    }).join("")
    const bar='<div class="views"><button data-view="before">Sebelum</button><button data-view="motion">'+icon("play")+'Gerak</button><button data-view="after">Sesudah</button></div>'
    delete modal.dataset.phase
    open(both?"Bandingkan":"Lihat momen",'<div class="timeline">'+timeline+'</div><p id="explain" role="status"></p>'+tabs+'<section id="takes" class="'+(both?"dual":"solo")+'">'+pictures+'</section>'+bar,"review")
    showMoment(review.n)
  }
  function stopReview(){
    if(reviewFrame)cancelAnimationFrame(reviewFrame)
    if(review?.view==="motion"){Sound.clear();Sound.scene(false);review.view="after"}
    reviewFrame=0
  }
  function showMoment(n){
    stopReview()
    const r=review
    r.n=n;r.view="after"
    $("explain").textContent="Panel "+(n+1)+" · "+(!r.both?ep().title:r.independent?"Urutan beda, efeknya sama.":n===r.pivot?"Efek pertama yang berbeda.":n<r.pivot?"Sebelum efeknya berbeda.":"Lihat akibatnya.")
    for(const b of modal.querySelectorAll("[data-moment]"))b.setAttribute("aria-pressed",+b.dataset.moment===n)
    r.films.forEach((f,i)=>{
      const item=f.steps[n]
      const slot=modal.querySelector('[data-take="'+i+'"]')
      slot.querySelector(".takeHead span").textContent=names[item.id]
      if(r.both)modal.querySelector('[data-side="'+i+'"] span').textContent=names[item.id]
      const diffs=changes(current,item)
      slot.querySelector(".changes").innerHTML=diffs.map(d=>'<div><b>'+d.key+'</b><span class="was">'+d.from+'</span>'+icon("next")+'<span class="now">'+d.to+'</span></div>').join("")||"<div>Tidak ada benda yang berubah.</div>"
    })
    drawReview()
  }
  function drawReview(t){
    if(!review||!modal.open)return
    const {films,side,n,view}=review
    const changed=modal.dataset.phase!==view||modal.dataset.side!==String(side)
    if(changed){
      modal.dataset.phase=view
      modal.dataset.side=side
      for(const btn of modal.querySelectorAll("[data-view]"))btn.setAttribute("aria-pressed",btn.dataset.view===view)
      for(const btn of modal.querySelectorAll("[data-side],[data-listen]"))btn.setAttribute("aria-pressed",+(btn.dataset.side??btn.dataset.listen)===side)
    }
    t=review.t=view==="motion"?(t??review.t??0):1
    films.forEach((f,i)=>{
      const item=f.steps[n]
      const slot=modal.querySelector('[data-take="'+i+'"]')
      slot.classList.toggle("active",i===side)
      const spoken=view==="before"||view==="motion"&&t<item.reveal?anticipation(item):item.line
      const caption=slot.querySelector(".line")
      if(caption.textContent!==spoken)caption.textContent=spoken
      if(i!==side&&innerWidth<=620&&(innerWidth<=innerHeight||innerWidth<500))return
      const canvas=slot.querySelector("canvas")
      const snap=view==="motion"?"":view
      const photo=item.id==="snap"&&view==="after"
      Stage.draw(current,item,t,null,motion.matches,canvas,photo?"photo":snap)
      const description=names[item.id]+". "+spoken
      if(canvas.getAttribute("aria-label")!==description)canvas.setAttribute("aria-label",description)
    })
  }
  function viewMoment(view){
    stopReview()
    review.view=view
    if(view!=="motion")return drawReview()
    const first=review.films[review.side].steps[review.n]
    Sound.clear()
    Sound.scene(true,first.id==="stamp")
    review.t=0
    const duration=Math.max(...review.films.map(f=>f.steps[review.n].ms))
    let start=null,idx=0
    function playBeat(now){
      if(!review||!modal.open||document.hidden)return
      start??=now
      const t=Math.min(1,(now-start)/duration)
      while(idx<first.cues.length&&first.cues[idx][0]<=t)foley(first.cues[idx++][1])
      if(t>=1){
        Sound.scene(false)
        review.view="after"
        reviewFrame=0
        drawReview()
        return
      }
      drawReview(t)
      reviewFrame=requestAnimationFrame(playBeat)
    }
    reviewFrame=requestAnimationFrame(playBeat)
  }

  function soundButton(){
    const label=save.muted?"Nyalakan suara":"Matikan suara"
    $("audio").innerHTML=icon(save.muted?"off":"on")
    $("audio").title=label
    $("audio").setAttribute("aria-label",label)
  }
  document.addEventListener("pointerdown",e=>{if(!Mail.active()&&!e.target.closest("#audio"))Sound.unlock()},{capture:true})
  // Some touch browsers suppress the first synthetic click following a swipe.
  let finger=null,handled=null
  document.addEventListener("pointerdown",e=>{
    if(Mail.active())return
    const b=e.target.closest("button:not(.card)")
    if(e.pointerType==="touch"&&b&&e.isPrimary)finger={b,id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  document.addEventListener("pointercancel",()=>{finger=null})
  document.addEventListener("pointerup",e=>{
    const f=finger
    finger=null
    if(!f||f.id!==e.pointerId||Math.hypot(e.clientX-f.x,e.clientY-f.y)>14)return
    if(document.elementFromPoint(e.clientX,e.clientY)?.closest("button")!==f.b)return
    handled={x:e.clientX,y:e.clientY,t:performance.now()}
    f.b.click()
  })
  document.addEventListener("click",e=>{
    if(e.detail&&handled&&performance.now()-handled.t<480&&Math.hypot(e.clientX-handled.x,e.clientY-handled.y)<20){
      e.stopPropagation()
      e.preventDefault()
      handled=null
    }
  },true)
  document.addEventListener("click",e=>{
    const b=e.target.closest("button")
    if(Mail.active()||!b||b.disabled||b.classList.contains("card")||b.closest("#mail,#mailDialog"))return
    if(b.id!=="audio")Sound.unlock()
    if(b.dataset.moment!==undefined){showMoment(+b.dataset.moment);foley("pick");return}
    if(b.dataset.side!==undefined){stopReview();review.side=+b.dataset.side;drawReview();foley("pick");return}
    if(b.dataset.listen!==undefined){review.side=+b.dataset.listen;viewMoment("motion");return}
    if(b.dataset.view!==undefined){viewMoment(b.dataset.view);return}
    if(b.dataset.episode!==undefined){
      modal.close();load(+b.dataset.episode);persist();foley("flip");return
    }
    if(b.dataset.replay!==undefined){
      const order=Object.values(records[current].endings)[+b.dataset.replay]
      modal.close();settle();replay=order.slice();renderCards();play();return
    }
    switch(b.id){
      case "undo":return undo()
      case "reset":return arrange(ep().order)
      case "audio":save.muted=!save.muted;Portal.mute(save.muted);soundButton();persist();break
      case "post":settle();Mail.open();foley("paper");return
      case "compare":openReview();break
      case "hint":help(0);break
      case "hint1":help(1);break
      case "hint2":help(2);break
      case "help":instructions();break
      case "stories":case "storiesAgain":library();break
      case "ok":case "close":modal.close();break
      case "stop":return edit()
      case "edit":edit();break
      case "play":return play()
      case "pause":togglePause();break
      case "skip":return finish(true)
      case "next":next();break
      case "final":complete();break
      case "restart":
        modal.close()
        cleared.fill(false)
        records.forEach((r,i)=>{r.list=episodes[i].order.slice();r.attempts=[]})
        load(0);persist()
        break
    }
    foley("tap")
  })
  document.addEventListener("keydown",e=>{
    if(Mail.active()||e.repeat||e.altKey)return
    if(modal.open){
      if(review&&["ArrowLeft","ArrowRight"].includes(e.key)){
        e.preventDefault()
        const n=Math.max(0,Math.min(list().length-1,review.n+(e.key==="ArrowRight"?1:-1)))
        showMoment(n)
        modal.querySelector('[data-moment="'+n+'"]').focus({preventScroll:true})
      }
      return
    }
    if(drag){if(e.key==="Escape"){cancelDrag();e.preventDefault()}return}
    Sound.unlock()
    if(e.ctrlKey||e.metaKey){
      if(e.key.toLowerCase()==="z"){e.preventDefault();undo()}
      return
    }
    const k=e.key
    if(k==="Escape"){if(mode!=="edit")edit();else if(selected!==-1)pick(selected)}
    else if(k===" "){e.preventDefault();mode==="run"?togglePause():play()}
    else if(mode!=="run"&&!replay){
      if(/^[1-6]$/.test(k)){card(+k-1)?.focus({preventScroll:true});pick(+k-1)}
      if(k.toLowerCase()==="r")arrange(ep().order)
      if(k.startsWith("Arrow")){
        e.preventDefault()
        const i=+(document.activeElement.dataset.index??-1)
        const n=list().length
        const row=card(n-1).offsetTop>card(0).offsetTop+40?Math.ceil(n/2):1
        const jump={ArrowLeft:-1,ArrowRight:1,ArrowUp:-row,ArrowDown:row}
        const target=i<0?0:(i+jump[k]+n)%n
        card(target).focus({preventScroll:true})
        if(selected!==-1)trySwap(selected,target)
      }
    }
  })
  function classicView(){
    return {
      image:mode==="edit"?$("poster"):$("stage"),
      title:$("title").textContent,line:$("caption").textContent,success:mode==="won",
      cards:Array.from(strip.children,b=>b.querySelector(b.classList.contains("filmed")?"canvas":"img")),
      labels:list().map(id=>names[id]),focus:mode==="run"?step:selected
    }
  }
  soundButton()
  load(current)
  Portal.content(classicView)
  Mail.init(()=>{
    save.muted=Portal.muted()
    soundButton();fitTitle();flow();Portal.content(classicView)
    $("post").focus({preventScroll:true})
  })
  Portal.ready()
})()




