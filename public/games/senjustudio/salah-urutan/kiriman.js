// Pos Jemuran. A post is a sequence of cards with its own cargo, actors,
// line length and dialogue. No submitted text becomes executable markup.
const Kiriman=(()=>{
  "use strict"
  const props=[
    {id:"fish",name:"Isi ikan",short:"ikan",weight:0,word:"Plup!"},
    {id:"cake",name:"Isi kue",short:"kue",weight:1,word:"Tada!"},
    {id:"tea",name:"Isi es teh",short:"es teh",weight:2,word:"Kluntang!"},
    {id:"tie",name:"Ikat pita",word:"Sret!"},
    {id:"pull",name:"Tarik pegas",word:"Kreeek!"},
    {id:"fan",name:"Kipas",word:"Wuus!"},
    {id:"brake",name:"Rem",word:"Cit!"},
    {id:"go",name:"Luncur",word:"Syut!"}
  ]
  const cast=["Jali","Oyen"]
  const quips=["","Titip, ya!","Buat Pak RT!","Gas, Yen!","Eiit, pelan!","Pegang erat!","Hap!","Hati-hati!","Bisa, dong.","Kirim kilat!","Lapar, nih.","Meong?","Awas, Li!","Satu, dua...","Siap, Bos!"]
  const looks=["klasik","senja","festival"]
  const MAX=32
  const group=p=>p<=2?"food":p===3?"tie":p===7?"go":"power"
  const power=c=>(c.who?1:2)*(c.p===6?-1:1)
  const cargo=deck=>props[deck.find(c=>c.p<3).p]
  const target=post=>post.pos+cargo(post.deck).weight
  const words=c=>props[c.p].name+(group(c.p)==="power"?" "+(power(c)>0?"+":"−")+Math.abs(power(c)):"")
  const rule=c=>({
    food:"Isi keranjang sebelum diikat. Beban "+(props[c.p].weight??0)+".",
    tie:"Pita menahan isi keranjang dari angin dan guncangan.",
    go:"Keranjang berangkat sekali. Sesudahnya sudah terlambat.",
    power:c.p===5?"Angin hanya bertahan hingga panel berikut. Ikat isi dulu.":c.p===4?"Pegas menyimpan tenaga sampai keranjang berangkat.":"Rem mengurangi tenaga pegas, paling rendah nol."
  })[group(c.p)]
  function validText(s){
    if(typeof s!=="string"||s.length>MAX)return false
    // Indonesian text, limited punctuation, no links or invisible characters.
    return (!s||!!s.trim())&&/^[a-zA-ZÀ-ÖØ-öø-ÿ0-9 ,.?!'’"()-]*$/.test(s)&&
      !/[\r\n]|(?:\d[\s().-]*){6}|(?:www\.|[a-z0-9-]+\.[a-z]{2,})/i.test(s)
  }
  function goodDeck(deck){
    if(!Array.isArray(deck)||deck.length<4||deck.length>6)return false
    const counts={food:0,tie:0,go:0,power:0}
    for(const c of deck){
      if(!c||!Number.isInteger(c.p)||!props[c.p]||(c.who!==0&&c.who!==1)||!validText(c.say))return false
      counts[group(c.p)]++
    }
    return counts.food===1&&counts.tie===1&&counts.go===1
  }
  function initial(){
    return {loaded:false,tied:false,charge:0,wind:0,lost:false,launched:false,
      distance:0,force:0,issue:"",late:0,mark:-1,culprit:-1,catcher:-1}
  }
  function advance(s,c,pos,item,n){
    const actor=cast[c.who],v=power(c),wind=s.wind
    s.wind=0
    if(s.launched){
      s.late++
      return [actor+" "+({
        food:"malah bawa pulang "+item.short+".",tie:"membungkus udara. Rapi sekali!",
        power:c.p===4?"menarik pegas kosong. Kena hidung!":c.p===5?"mengipasi jemuran saja.":"mengerem angin. Telat!"
      })[group(c.p)],"Telat!"]
    }
    switch(group(c.p)){
      case "food":
        if(s.tied){
          s.issue="locked";s.culprit=c.who
          return ["Pita sudah rapat. "+item.short[0].toUpperCase()+item.short.slice(1)+" tak bisa masuk!","Tok!"]
        }
        s.loaded=true
        return [actor+" menaruh "+item.short+". Beban "+item.weight+".",props[c.p].word]
      case "tie":
        s.tied=true
        if(!s.loaded&&s.mark<0)s.mark=n
        return [s.loaded?"Pita mengunci "+item.short+" di dalam.":"Rapi sekali. Keranjangnya kosong!",s.loaded?"Sret!":"Hah?"]
      case "power":
        if(c.p===5){
          s.wind=v
          if(s.loaded&&!s.tied){
            s.loaded=false;s.lost=true;s.issue="wind";s.mark=n;s.culprit=1-c.who
            return ["Belum diikat! "+item.short[0].toUpperCase()+item.short.slice(1)+" terbang ke muka "+cast[s.culprit]+"!","Plak!"]
          }
          return ["Angin +"+v+" untuk satu panel berikutnya.","Wuus!"]
        }
        s.charge=Math.max(0,s.charge+v)
        if(c.p===6)return ["Rem "+actor+" menyisakan "+s.charge+" tenaga pegas.","Ciiit!"]
        return [(wind?"Angin lewat. ":"")+actor+" menarik pegas. Tenaga "+s.charge+".","Kreeek!"]
      case "go":
        s.launched=true
        s.force=s.charge+wind
        s.distance=Math.max(0,s.force-(s.loaded?item.weight:0))
        s.catcher=1-c.who
        if(s.mark<0)s.mark=n
        if(!s.loaded){
          s.issue=s.lost?"wind":s.tied?"locked":"empty"
          return ["Keranjang berangkat tanpa pesanan!","Kosong!"]
        }
        if(!s.tied){
          s.loaded=false;s.lost=true;s.issue="spill";s.culprit=1-c.who
          return ["Tanpa pita, "+item.short+" lepas di tikungan!","Byur!"]
        }
        s.issue=s.distance===pos?"win":s.distance<pos?"short":"over"
        if(s.issue==="win")return ["Mendarat pas di Pos "+pos+"!","Pas!"]
        if(s.issue==="short")return ["Kurang "+(pos+item.weight-s.force)+" tenaga. Nyangkut!","Klek!"]
        return ["Kelebihan "+(s.distance-pos)+" tenaga. Bablas!","Waaah!"]
    }
  }
  function ending(s,post){
    const item=cargo(post.deck).short,delta=Math.abs(s.force-target(post))
    const gags={
      locked:["Bungkus angin!","Pita disegel duluan. Isi keranjang sebelum diikat."],
      wind:["Masker "+item+"!",cast[s.culprit]+" dapat perawatan wajah gratis. Ikat sebelum kena angin."],
      empty:["Paket gaib!","Keranjangnya sudah berangkat. Pesanannya masih di warung."],
      spill:["Paket di muka!",cast[s.culprit]+" menerima "+item+" langsung di wajah. Mana pitanya?"],
      short:["Paket nyangkut!",delta+" tenaga lagi menuju Pos "+post.pos+". Malah ikut dijemur!"],
      over:["Salah alamat!","Kelebihan "+delta+" tenaga. Atap tetangga ikut pesan?"],
      win:["Kiriman sampai!","Pos "+post.pos+" menerima "+item+" utuh. Ongkir dibayar pakai tos!"]
    }
    const [title,detail]=gags[s.issue]
    const success=s.issue==="win"
    const score=success?500+post.deck.length*75+(s.late===0?50:0):
      ["short","over"].includes(s.issue)?Math.max(80,350-65*delta):s.issue==="spill"?120:35
    return {title,detail,success,score,cue:success?"trick":delta===1&&s.loaded&&s.tied?"near":"oops"}
  }
  function timing(c,b,a){
    if(b.launched)return {ms:1260,at:.43,sfx:[[.18,"flit"],[.47,"boink"]]}
    switch(group(c.p)){
      case "food":return {ms:1630,at:.55,sfx:[[.12,"paper"],[.54,b.tied?"boink":c.p===2?"ice":"desk"]]}
      case "tie":return {ms:1550,at:.48,sfx:[[.18,"ribbon"],[.48,"knot"]]}
      case "power":return c.p===5?
        {ms:1580,at:!b.lost&&a.lost?.58:.4,sfx:!b.lost&&a.lost?[[.14,"fan"],[.575,"smack"]]:[[.14,"fan"],[.57,"flit"]]}:
        c.p===6?{ms:1450,at:.46,sfx:[[.21,"brake"],[.47,"knot"]]}:
        {ms:1590,at:.54,sfx:[[.16,"spring"],[.525,"catch"]]}
      case "go":return {ms:2580,at:.713,sfx:[[.165,"knot"],[.235,"zip"],[.693,a.issue==="win"?"arrive":a.issue==="spill"?"smack":"boink"]]}
    }
  }
  function simulate(post){
    const s=initial(),item=cargo(post.deck)
    const steps=post.deck.map((c,n)=>{
      const before={...s}
      const [reaction,word]=advance(s,c,post.pos,item,n)
      const after={...s}
      return {c,n,before,after,reaction,word,...timing(c,before,after)}
    })
    return {steps,state:{...s},item,need:target(post),...ending(s,post)}
  }
  // The solver uses the very same state transitions but never chooses moves
  // from a stored solution. Positions are integers, not answer keys.
  function evaluate(deck,pos){
    const s=initial(),item=cargo(deck)
    for(let i=0;i<deck.length;i++){
      advance(s,deck[i],pos,item,i)
      if(s.launched)break
    }
    return s
  }
  const win=post=>evaluate(post.deck,post.pos).issue==="win"
  function* permutations(list){
    if(!list.length)yield []
    for(let i=0;i<list.length;i++){
      if(list.slice(0,i).some(o=>o.p===list[i].p&&o.who===list[i].who))continue
      for(const row of permutations(list.filter((_,j)=>i!==j)))yield [list[i],...row]
    }
  }
  function routes(deck){
    if(!goodDeck(deck))return []
    const found=new Set()
    for(const row of permutations(deck)){
      const s=evaluate(row,1)
      if(s.loaded&&s.tied&&s.distance>0&&s.distance<=5)found.add(s.distance)
    }
    return [...found].sort((a,b)=>a-b)
  }
  function advice(post){
    const q=[{deck:post.deck,d:0}],seen=new Set()
    for(const row of q){
      const key=row.deck.map(c=>c.p*2+c.who).join(".")
      if(seen.has(key))continue
      seen.add(key)
      if(evaluate(row.deck,post.pos).issue==="win")return row
      for(let i=0;i<row.deck.length;i++)for(let j=i+1;j<row.deck.length;j++){
        const deck=row.deck.slice()
        ;[deck[i],deck[j]]=[deck[j],deck[i]]
        q.push({deck,d:row.d+1,pair:row.pair||[i,j]})
      }
    }
    return null
  }
  function hint(post,n){
    const s=simulate(post)
    if(s.success)return "Susunan sudah pas. Putar untuk melihat kirimanmu!"
    if(n===2){
      const result=advice(post)
      if(!result)return "Tenaga belum cukup. Ubah tokoh atau tambah tarikan."
      const [i,j]=result.pair
      return "Coba tukar panel "+(i+1)+" ("+words(post.deck[i])+") dengan panel "+(j+1)+" ("+words(post.deck[j])+")."
    }
    if(n===1)return "Butuh "+s.need+" tenaga saat luncur. Pegas menyimpan tenaga. Kipas hanya menambah tenaga bila tepat sebelum Luncur. Rem mengurangi pegas."
    return ({
      locked:"Pita menutup keranjang. Isi dulu, lalu ikat.",
      wind:"Angin menyapu makanan yang terbuka. Pasang pita sebelum mengipas.",
      empty:"Keranjang hanya berangkat sekali. Masukkan makanan dan ikat pita selagi masih di warung.",
      spill:"Makanan bisa terlempar. Kunci dengan pita sesudah mengisi, sebelum meluncur.",
      short:"Pegas bisa ditarik kapan saja sebelum meluncur. Tarikan Jali bernilai 2 dan Oyen 1.",
      over:"Tenaga berlebih juga bisa bikin nyasar. Lakukan aksi yang tak diperlukan sesudah Luncur atau biarkan angin lewat."
    })[s.state.issue]
  }
  const card=(p,who,q=0)=>({p,who,say:quips[q]})
  const validSeed=seed=>typeof seed==="string"&&/^[A-Z0-9]{1,12}$/.test(seed)&&!/[\r\n\u2028\u2029]/.test(seed)
  function random(label){
    let x=19471
    for(const ch of label)x=(Math.imul(x,131)+ch.charCodeAt(0))>>>0
    return length=>{
      // Mulberry32 scrambles neighbouring short seeds before the first draw.
      x=(x+0x6D2B79F5)>>>0
      let z=Math.imul(x^(x>>>15),1|x)
      z^=z+Math.imul(z^(z>>>7),61|z)
      return Math.floor(((z^(z>>>14))>>>0)/4294967296*length)
    }
  }
  const signature=d=>d.map(c=>c.p+"."+c.who).join("/")
  function scramble(post,pick=n=>Math.floor(Math.random()*n),depth=1){
    const sig=signature(post.deck)
    let fallback=null
    for(let pass=0;pass<42;pass++){
      const deck=post.deck.slice()
      for(let i=deck.length-1;i>0;i--){
        const j=pick(i+1)
        ;[deck[i],deck[j]]=[deck[j],deck[i]]
      }
      const next={...post,deck}
      if(signature(deck)===sig||win(next))continue
      fallback=next
      // Avoid making the first two actions after a launch a foregone conclusion.
      if(deck[0].p===7||deck[1]?.p===7)continue
      if(depth>1&&advice(next)?.d<depth)continue
      return next
    }
    if(fallback)return fallback
    for(const deck of permutations(post.deck))if(signature(deck)!==sig&&!win({...post,deck}))return {...post,deck}
    throw Error("Susunan ini tak bisa diacak.")
  }
  function example(look="klasik"){
    return {pos:2,look,deck:[card(1,0,2),card(3,1,5),card(4,0,6),card(7,0,3),card(5,1,4)]}
  }
  function generate(mode,seed,look="klasik"){
    const rng=random(mode+"/"+(validSeed(seed)?seed:"RT11"))
    const item=rng(3),a=rng(2),b=rng(2),kind=rng(4)
    // Construct a reachable route, then scramble the panels. A brake may be
    // applied before charging. Extra pulls may also come after departure.
    const deck=[card(item,a,1+rng(4)),card(3,b,5+rng(4)),card(4,rng(2),6)]
    deck.push(card(5,rng(2),1+rng(14)))
    if(kind===0)deck.push(card(6,rng(2),4))
    else if(kind!==1||mode==="day")deck.push(card(4,rng(2),9))
    deck.push(card(7,1-a,9+rng(6)))
    if(!routes(deck).length)deck[2].who=0
    const opts=routes(deck)
    const pos=opts[rng(opts.length)]
    return scramble({pos,deck,look},rng,2)
  }
  // Only handoff data travels in a code. A two-byte check catches common
  // copy mistakes. It is not a signature, password or account identifier.
  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
  function base64(bytes){
    let buf=0,bits=0,out=""
    for(const b of bytes){
      buf=(buf<<8)|b;bits+=8
      while(bits>=6){bits-=6;out+=alphabet[(buf>>>bits)&63]}
    }
    if(bits)out+=alphabet[(buf<<(6-bits))&63]
    return out
  }
  function bytes(text){
    let buf=0,bits=0
    const raw=[]
    for(const ch of text){
      const v=alphabet.indexOf(ch)
      if(v<0)throw Error("Ada karakter asing dalam kode.")
      buf=(buf<<6)|v;bits+=6
      if(bits>=8){bits-=8;raw.push((buf>>>bits)&255)}
    }
    if(base64(raw)!==text)throw Error("Ujung kode terpotong.")
    return raw
  }
  function check(raw){
    let sum=17,n=31
    for(const v of raw){sum=(sum+v)%256;n=(n+sum)%256}
    return [sum,n]
  }
  function encode(post){
    if(!goodDeck(post.deck)||!looks.includes(post.look)||!routes(post.deck).includes(post.pos))throw Error("Komik perlu setidaknya satu solusi.")
    const raw=[(post.pos-1)|((post.deck.length-4)<<3)|(looks.indexOf(post.look)<<5)]
    for(const c of post.deck){
      const i=quips.indexOf(c.say)
      raw.push(c.p|(c.who<<3)|((i<0?15:i)<<4))
      if(i<0){
        const text=new TextEncoder().encode(c.say)
        raw.push(text.length,...text)
      }
    }
    raw.push(...check(raw))
    return "KK1-"+base64(raw)
  }
  function decode(value){
    if(typeof value!=="string"||value.length>800)throw Error("Kode terlalu panjang.")
    const code=value.trim()
    if(!code.startsWith("KK1-")||code.length<14)throw Error("Tempel kode lengkap yang dimulai dengan KK1-.")
    const raw=bytes(code.slice(4))
    const tail=raw.splice(-2),expected=check(raw)
    if(expected[0]!==tail[0]||expected[1]!==tail[1])throw Error("Kode rusak atau terpotong. Salin ulang seluruh kode.")
    const bad=()=>{throw Error("Isi kode tidak cocok. Minta kode baru dari teman.")}
    const h=raw[0],pos=(h&7)+1,len=((h>>3)&3)+4,look=looks[h>>5]
    if(!look||len>6||pos>5)bad()
    let k=1
    const deck=[]
    for(let i=0;i<len;i++){
      if(k>=raw.length)bad()
      const v=raw[k++],q=v>>4
      let say=quips[q]
      if(q===15){
        const n=raw[k++]
        if(!n||n>MAX*3||k+n>raw.length)bad()
        try{say=new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(raw.slice(k,k+n)))}catch{bad()}
        k+=n
        if(!validText(say))throw Error("Ucapan di kode ini tidak diizinkan.")
      }
      deck.push({p:v&7,who:(v>>3)&1,say})
    }
    const post={pos,look,deck}
    if(k!==raw.length||!goodDeck(deck)||encode(post)!==code)bad()
    return post
  }
  return {props,cast,quips,looks,group,words,rule,validText,validSeed,goodDeck,cargo,power,target,initial,simulate,win,permutations,routes,advice,hint,example,generate,scramble,encode,decode,MAX}
})()
if(typeof module!=="undefined")module.exports=Kiriman
