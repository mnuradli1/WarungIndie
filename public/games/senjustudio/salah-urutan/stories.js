// Setiap aksi mengubah dunia saat ini. Tujuan hanya memeriksa keadaan akhir.
const Comic = (() => {
  const names = {
    fan:"Nyalakan kipas", press:"Tindih nota", open:"Buka payung", cat:"Panggil Oyen",
    pour:"Tuang teh", sugar:"Beri gula", stir:"Aduk teh", ice:"Masukkan es",
    fish:"Sajikan ikan", lid:"Tutup piring", ball:"Lempar bola", snap:"Jepret foto",
    cake:"Bawa kue", stick:"Pasang lilin", light:"Sulut korek", pop:"Tembak konfeti",
    letter:"Taruh surat", ink:"Buka tinta", stamp:"Cap telapak", wipe:"Lap kaki"
  }
  const speech = {
    fan:"Wuuus!", press:"Tuk!", open:"Fwapp!", cat:"Meong!", pour:"Currr!", sugar:"Srrt!",
    stir:"Kring!", ice:"Kluntang!", fish:"Tada!", lid:"Trang!", ball:"Boing!", snap:"Cekrek!",
    cake:"Taraaa!", stick:"Cup!", light:"Cres!", pop:"Dor!",
    letter:"Sret!", ink:"Klik!", stamp:"Plok!", wipe:"Swek!"
  }
  const end = (title,line,win=false)=>({title,line,win})
  function flight(s,id) {
    switch(id) {
      case "cat":
        if(s.open) {
          s.cat="sit"
          return s.away?"Oyen datang. Payungnya sudah berangkat.":"Payung sudah terbuka. Oyen malah berteduh."
        }
        s.cat="grip"
        return "Oyen mencengkeram gagang payung."
      case "open":
        s.open=true
        if(s.fan){
          s.away=false
          return "Payung telat mekar. Anginnya sudah lewat!"
        }
        return s.cat==="grip"?"Oyen siap lepas landas!":"Payung terbuka tanpa penumpang."
      case "fan":
        s.fan=true
        if(s.open && s.cat==="grip")s.cat="fly"
        else if(s.open)s.away=true
        if(s.paper && !s.press)s.loose=true
        if(s.loose)return "Nota melayang ke muka Jali!"
        if(s.cat==="fly")return "Oyen terbang di atas warung!"
        return s.open?"Payung terbang sendirian!":"Anginnya lewat. Payung masih kuncup."
    }
  }
  const episodes=[
    {
      title:"Oyen Naik Angin!", goal:"Terbangkan Oyen dengan payung. Jaga nota tetap di meja!",
      order:["fan","press","open","cat"], initial:{paper:true},
      hints:["Oyen suka mencengkeram gagang payung yang masih tertutup.","Kipas cuma berembus sekali. Anginnya mengangkat payung terbuka dan kertas yang tak ditahan."],
      act(s,id){
        if(id==="press"){
          s.press=true
          return s.loose?"Gelasnya datang, notanya sudah kabur.":"Segelas es teh menahan nota."
        }
        return flight(s,id)
      },
      result(s){
        if(s.cat==="fly")return s.loose?end("Dua penumpang!","Oyen terbang. Nota ikut terbang, mendarat di hidung Jali."):end("Misi berhasil!","Oyen mengudara, nota aman. Bandara RT 11 resmi dibuka!",true)
        if(s.loose)return end("Masker nota!","Jali baca tagihan dari jarak nol sentimeter. Tindih nota sebelum angin datang.")
        if(s.cat==="sit")return end("Ketinggalan!","Oyen kebagian tempat duduk di meja. Panggil dia sebelum payung terbuka.")
        return end("Gagal terbang!","Kipas sudah berhenti saat payung mekar. Jadwal terbang ditunda.")
      }
    },
    {
      title:"Es Teh Heboh!",goal:"Bikin es teh manis. Gula harus larut dan esnya masih utuh!",
      order:["ice","stir","sugar","pour"],initial:{cup:true},
      hints:["Gula larut kalau diaduk di dalam teh yang masih panas.","Panas teh bisa mencairkan es. Sendok yang berputar juga bisa menyenggol es."],
      act(s,id){
        switch(id){
          case "pour":
            s.pour=true
            if(s.ice){s.melt=true;return s.bonk?"Byur! Sisa es di gelas meleleh. Es di kepala Oyen aman.":"Byur! Teh panas melelehkan semua es."}
            return "Teh panas siap di gelas."
          case "sugar":
            s.sugar=true
            return s.ice&&!s.melt?"Gula turun di sela es dan mengendap.":"Gula mengendap di dasar gelas."
          case "ice":
            s.ice=true
            return s.pour?"Es mendinginkan teh. Kriuk!":s.sugar&&!s.dust?"Es mendarat di atas gula.":"Es menunggu di gelas kosong."
          case "stir":
            s.stir=true
            if(s.ice&&!s.melt){s.bonk=true;return "Sendok menyenggol es. Kepala Oyen kena!"}
            if(!s.pour){
              if(s.sugar){s.dust=true;return "Gula kering beterbangan jadi bedak!"}
              s.empty=true
              return "Gelas kosong diaduk. Rasanya angin."
            }
            if(!s.sugar)return "Teh berputar tanpa sebutir gula."
            s.sweet=true
            return "Gulanya larut. Manisnya pas!"
        }
      },
      result(s){
        if(s.bonk)return end("Es kepala!","Oyen pesan es teh, dapat kompres gratis. Aduk sebelum es masuk.")
        if(s.dust)return end("Bedak manis!","Yang manis malah kumis Oyen. Aduk gula bersama teh.")
        if(s.melt)return end("Esnya pensiun!","Teh panas meluluhkan hati es. Masukkan es setelah teh siap.")
        if(!s.sweet)return end("Teh tawar!","Semua manisnya ngumpul di dasar. Aduk saat teh dan gula sudah bertemu.")
        return end("Manis, Bos!","Gula larut, es masih utuh. Satu gelas, dua sedotan buat Jali dan Oyen!",true)
      }
    },
    {
      title:"Bandit Tongkol!",goal:"Dinginkan dan tutup ikan. Bikin Oyen sibuk main bola!",
      order:["cat","fish","lid","fan","ball"],initial:{},
      hints:["Kipas cuma berembus sekali. Ikan perlu terkena angin sebelum ditutup.","Oyen langsung menyambar ikan yang terbuka kalau sedang menganggur. Bola yang tak dikejar akan hilang."],
      act(s,id){
        switch(id){
          case "fish":
            s.fish=true
            if(s.cat==="sit"){s.eaten=true;return "Hap! Oyen lebih cepat dari pelayan."}
            if(s.lid)return "Ikan tersaji di atas tutup. Licin!"
            return "Tongkol panas mengepul di meja."
          case "fan":
            s.fan=true
            if(s.eaten)return "Kipas mendinginkan tulang ikan."
            if(s.fish&&!s.covered){s.cool=true;return "Tongkol kena angin. Sudah dingin!"}
            return s.covered?"Anginnya mentok di tutup.":"Angin lewat tanpa ketemu ikan."
          case "lid":
            s.lid=true
            if(s.fish&&!s.eaten){s.covered=true;return s.cool?"Tongkol dingin sudah aman.":"Uap panas terperangkap di dalam!"}
            return s.eaten?"Disimpan untuk nanti. Tulangnya.":"Piring kosong tertutup rapat."
          case "ball":
            s.ball=true
            if(!s.cat){s.lost=true;return "Bola menggelinding jauh. Tak ada yang mengejar."}
            s.cat="play"
            return "Oyen lupa dunia begitu melihat bola!"
          case "cat":
            s.cat="sit"
            if(s.fish&&!s.covered){s.eaten=true;return "Oyen menyambar tongkol dalam sekali hap!"}
            return s.covered?"Oyen cuma bisa mengendus tutup.":"Oyen datang mencari camilan."
        }
      },
      result(s){
        if(s.eaten)return end("Tinggal duri!","Oyen kenyang, pelanggan bengong. Lindungi ikan dari Oyen yang menganggur.")
        if(!s.covered)return end("Piring kebalik!","Tongkol duduk di atas tutup. Gayanya seperti naik UFO.")
        if(!s.cool)return end("Sauna ikan!","Uapnya masih terkurung. Kipasi ikan selagi terbuka.")
        if(s.lost)return end("Bola mudik!","Bola sudah sampai RT sebelah sebelum Oyen datang.")
        return end("Aman terkendali!","Ikan dingin di balik tutup. Oyen resmi masuk tim futsal RT 11!",true)
      }
    },
    {
      title:"Ultah Oyen!",goal:"Bikin Oyen meniup lilin kejutan tanpa mencicipi kuenya!",
      order:["light","pop","cake","cat","stick"],initial:{},
      hints:["Korek cuma menyala sesaat. Lilin yang rebah di meja tak bisa dinyalakan.","Hanya api lilin yang bisa menahan selera Oyen. Suara konfeti membuatnya meniup lilin."],
      act(s,id){
        switch(id){
          case "cake":
            s.cake=true
            if(s.cat){s.bite=true;return "Baru datang, krimnya sudah dicolek!"}
            return "Kue stroberi mendarat dengan mulus."
          case "stick":
            s.stick=true
            if(!s.cake){s.fell=true;return "Belum ada kue. Lilinnya rebah di meja."}
            return "Lilin menancap di atas kue."
          case "light":
            s.light=true
            if(s.stick&&!s.fell){s.lit=true;return "Lilin menyala. Semua siap?"}
            return "Korek habis sebelum ada lilin yang tegak."
          case "cat":
            s.cat="sit"
            if(s.cake&&!s.lit){s.bite=true;return "Tak ada api. Oyen menjilat krimnya!"}
            return s.lit?"Oyen terpaku melihat api lilin.":"Oyen datang dengan perut keroncongan."
          case "pop":
            s.pop=true
            if(!s.cat)return "Kejutan! Tapi yang ulang tahun belum datang."
            if(s.lit){s.blown=true;s.lit=false;return "Kaget, Oyen meniup api sampai padam!"}
            s.sneeze=true
            return "Haciiim! Oyen meniup udara kosong."
        }
      },
      result(s){
        if(s.fell)return end("Lilin rebahan!","Tanpa kue, lilin ikut tidur siang di meja.")
        if(!s.light||(!s.blown&&!s.lit))return end("Mati gaya!","Korek habis duluan. Sulut setelah lilin berdiri.")
        if(s.bite)return end("Tes rasa!","Ada kumis di krim. Dan ada krim di kumis. Nyalakan lilin sebelum Oyen datang.")
        if(!s.blown)return end("Salah kejutan!","Jali yang kaget. Tunggu Oyen dan lilin menyala sebelum menembakkan konfeti.")
        return end("Hore, setahun!","Sekali tiup, api padam. Jali kebagian sepotong kue utuh!",true)
      }
    },
    {
      title:"Foto Sampul!",goal:"Potret Oyen terbang bersama bola di tengah hujan konfeti!",
      order:["snap","ball","fan","cat","pop","open"],initial:{photo:true},
      hints:["Oyen mencengkeram gagang payung yang masih tertutup. Kakinya baru bisa menangkap bola di udara.","Konfeti bertahan di udara hanya satu panel setelah ledakan. Kipas langsung menyapunya."],
      act(s,id){
        if(s.pop)s.age++
        switch(id){
          case "ball":
            s.ball=true
            if(s.cat==="fly"){s.caught=true;return "Oyen menangkap bola dengan kaki!"}
            s.lost=true
            return "Bola keburu memantul ke kolong meja."
          case "pop":
            s.pop=true;s.age=0
            return "Konfeti melayang! Hanya sempat satu jepretan."
          case "snap":
            s.shot={cat:s.cat,ball:s.caught,confetti:s.age===1,open:s.open,away:s.away}
            return !s.cat?"Foto meja kosong. Artistik sekali.":s.cat!=="fly"?"Oyen masih di darat saat difoto.":"Kamera menangkap aksi Oyen!"
          case "fan":
            if(s.pop)s.age=3
        }
        return flight(s,id)
      },
      result(s){
        const photo=s.shot
        if(!photo.cat)return end("Foto gaib!","Kameranya berfungsi. Modelnya belum datang.")
        if(photo.cat!=="fly")return end("Pasfoto Oyen!","Bagus untuk KTP. Tapi Oyen harus mengudara saat dijepret.")
        if(!photo.ball)return end("Bola hilang!","Lempar bola ke kaki Oyen saat dia sudah terbang, lalu potret.")
        if(!photo.confetti)return end("Mana pestanya?","Konfeti tak tertangkap kamera. Jepret persis setelah ledakan konfeti.")
        return end("Masuk sampul!","Oyen, bola, dan hujan konfeti dalam satu foto. Warung mendadak terkenal!",true)
      }
    },
    {
      title:"Stempel Oyen",goal:"Beri cap pada surat. Meja dan kaki Oyen harus bersih!",
      order:["letter","ink","cat","wipe","stamp"],
      initial:{letter:false,ink:false,cat:false,wet:false,stamp:null,wipe:null,cheek:false},
      hints:[
        "Oyen hanya menginjak bantalan saat mendarat. Kalau tutupnya masih terpasang, telapaknya tetap kering.",
        "Cap menempel pada apa pun di bawah kaki. Tinta masih tersisa di telapak setelah mengecap. Lap hanya bisa dipakai sekali."
      ],
      act(s,id){
        switch(id){
          case "letter":
            s.letter=true
            return s.stamp==="meja"?"Surat menyusul. Mejanya sudah disahkan.":"Jali meratakan surat di atas meja."
          case "ink":
            s.ink=true
            return s.cat?"Tutup terbuka. Oyen sudah lewat.":"Bantalan biru terbuka tepat di jalur Oyen."
          case "cat":
            s.cat="sit"
            s.wet=s.ink
            return s.wet?"Oyen mendarat di tinta. Satu kaki jadi biru!":"Oyen menginjak tutupnya. Kaki tetap kering."
          case "stamp":
            if(!s.cat){
              s.stamp="jempol"
              return s.letter?"Oyen belum ada. Jempol Jali menumbuk surat!":"Oyen belum ada. Jempol Jali menghantam meja!"
            }
            if(!s.wet){
              s.stamp="kering"
              return s.wipe==="biru"?"Tintanya pindah ke lap. Tak ada bekas!":"Telapak kering tak meninggalkan cap."
            }
            s.stamp=s.letter?"surat":"meja"
            // Only an already-used cloth leaves no way to intercept the high-five.
            s.cheek=!!s.wipe&&s.letter
            return !s.letter?"Plok! Cap menempel langsung di kayu.":s.cheek?"Surat sah! Oyen minta tos dengan kaki bertinta.":"Cap biru muncul. Telapak Oyen masih basah."
          case "wipe":
            if(!s.cat){s.wipe="angin";return "Jali mengelap udara. Lapnya terlempar!"}
            if(!s.wet){s.wipe="putih";return "Kaki sudah bersih. Oyen malah geli."}
            s.wet=false
            s.wipe="biru"
            return s.stamp?"Lap menyerap sisa tinta dari telapak.":"Semua tinta terserap lap sebelum sempat dipakai."
        }
      },
      result(s){
        if(s.stamp==="jempol")return end("Jempol Jali!","Oyen telat. Jempol Jali naik pangkat jadi stempel dadakan.")
        if(s.stamp==="kering")return end("Cap gaib!",s.wipe==="biru"?"Suratnya polos. Yang resmi malah lap Jali!":"Jali cari cap pakai kaca pembesar. Ternyata kakinya kering.")
        if(s.stamp==="meja")return end("Meja resmi!","Pak RT minta suratnya dikirim. Jali harus angkut meja.")
        if(s.cheek)return end("Tembusan pipi!","Satu cap di surat. Satu lagi di pipi Jali. Tosnya terlalu cepat!")
        return end("Sah, Pak Oyen!","Surat bercap, kaki dan meja bersih. Pak Ketua minta upah ikan.",true)
      }
    }
  ]
  // These labels describe the physical objects. They also drive the comparison
  // panels, so changing the edit or reopening a saved result needs no UI log.
  const whereCat={grip:"di gagang",sit:"di meja",fly:"terbang",play:"main bola"}
  const position=s=>whereCat[s.cat]||"belum datang"
  const cover=s=>s.away?"terbang sendiri":s.cat==="fly"?"mengudara":s.open?"terbuka":"kuncup"
  const breeze=s=>s.fan?"sudah berembus":"belum menyala"
  function objects(index,s){
    switch(index){
      case 0:return {
        Nota:s.loose?"di hidung Jali":s.press?"ditindih":"lepas di meja",
        Oyen:position(s),Payung:cover(s),Kipas:breeze(s),Gelas:s.press?"di meja":"belum ada"
      }
      case 1:return {
        Gula:s.sweet?"larut":s.dust?"di kumis":s.sugar?"mengendap":"belum masuk",
        Es:s.melt?"mencair":s.bonk?"tersisa dua":s.ice?"utuh":"belum masuk",
        Kepala:s.bonk?"kena es":"bersih",
        Teh:s.pour?s.ice&&!s.melt?"dingin":"panas":"belum dituang",
        Sendok:s.stir?"sudah diaduk":"belum diaduk"
      }
      case 2:return {
        Ikan:s.eaten?"tinggal duri":s.cool?"dingin":s.fish?"panas":"belum ada",
        Oyen:position(s),Tutup:s.covered?"menutup ikan":s.lid?(s.eaten?"di belakang":s.fish?"di bawah ikan":"di piring"):"belum ada",
        Bola:s.lost?"hilang":s.ball?"di kaki Oyen":"di tangan",Kipas:breeze(s)
      }
      case 3:return {
        Lilin:s.blown?"padam":s.lit?"menyala":s.fell?"rebah":s.stick?"berdiri":"belum ada",
        Kue:s.bite?"dijilat":s.cake?"utuh":"belum ada",
        Oyen:s.sneeze?"bersin":position(s),
        Korek:s.light?"habis":"belum dipakai",Konfeti:s.pop?"meletus":"belum ditembak"
      }
      case 4:return {
        Foto:s.shot?(!s.shot.cat?"tanpa Oyen":s.shot.cat!=="fly"?"di darat":!s.shot.ball?"tanpa bola":!s.shot.confetti?"tanpa konfeti":"lengkap"):"belum dijepret",
        Oyen:position(s),Bola:s.lost?"hilang":s.caught?"di kaki Oyen":"di tangan",
        Konfeti:s.pop?(s.age>1?"jatuh":"di udara"):"dalam tabung",Payung:cover(s),Kipas:breeze(s)
      }
      case 5:return {
        Surat:s.stamp==="surat"?"bercap":s.letter?"polos":"belum ada",
        Meja:s.stamp==="meja"?"bercap":"bersih",
        Kaki:!s.cat?"belum tiba":s.wet?"bertinta":"bersih",
        Pipi:s.cheek?"bercap":"bersih",
        Cap:({surat:"di surat",meja:"di meja",kering:"tanpa bekas",jempol:"salah jempol"})[s.stamp]||"belum dicoba",
        Tinta:s.ink?"terbuka":"tertutup",
        Lap:({angin:"terlempar",putih:"sudah dipakai",biru:"kena tinta"})[s.wipe]||"siap"
      }
    }
  }
  function changes(index,item){
    const a=objects(index,item.before),b=objects(index,item.after)
    return Object.keys(a).filter(key=>a[key]!==b[key]).map(key=>({key,from:a[key],to:b[key]}))
  }
  // Locate the first action with a changed effect, even if an unrelated
  // pair of independent actions was shuffled before it.
  function compare(index,left,right){
    const films=[simulate(index,left),simulate(index,right)]
    const effects=films.map(f=>Object.fromEntries(f.steps.map(it=>[it.id,JSON.stringify(changes(index,it))])))
    const different=id=>effects[0][id]!==effects[1][id]
    const pivot=left.findIndex((id,i)=>different(id)||different(right[i]))
    const first=left.findIndex((id,i)=>id!==right[i])
    return {films,first,pivot:pivot<0?Math.max(0,first):pivot,independent:pivot<0}
  }

  // Times are fractions of the same film clock used for the poses. A late
  // frame can cross several cues. Pause never queues future sound sources.
  const stampTime={letter:1460,ink:1410,cat:1750,stamp:2210,wipe:1720}
  function timing(index,id,after){
    if(index===5){
      if(id==="stamp"){
        const miss=after.stamp==="jempol",dry=after.stamp==="kering"
        const sound=miss?"ouch":dry?"dry":"stamp"
        const cues=[[.31,"swing"],[.402,sound],[.714,miss?"sting":dry?"question":"lift"]]
        if(after.cheek)cues.push([.849,"smack"])
        return {ms:stampTime.stamp,reveal:.665,cues,word:miss?"Aduh!":dry?"Plip?":"CAPP!"}
      }
      const phases={
        letter:[.38,[[.14,"paper"],[.46,"desk"]]],
        ink:[.40,[[.25,"hinge"],[.47,"ink"]]],
        cat:[.53,[[.135,"cat"],[.508,after.wet?"squid":"desk"],[.706,"toes"]]],
        wipe:[.53,after.wipe==="angin"?[[.21,"swing"]]:[[.25,"wipe"],[.48,"wipe"],[.79,"toes"]]]
      }
      const [reveal,cues]=phases[id]
      return {ms:stampTime[id],reveal,cues,word:speech[id]}
    }
    const cueAt=({press:.53,open:.34,fish:.48,lid:.51,ball:.36,ice:.43,snap:.245,pop:.22,light:.34,cake:.51,stick:.48})[id]??.18
    return {ms:1630,reveal:id==="snap"?.26:.36,cues:[[cueAt,id]],word:speech[id]}
  }
  function simulate(index,order) {
    const ep=episodes[index]
    const state={...ep.initial}
    const steps=order.map((id,n)=>{
      const before=Object.freeze({...state})
      const line=ep.act(state,id)
      if(state.shot)Object.freeze(state.shot)
      const after=Object.freeze({...state})
      return {id,n,before,after,line,...timing(index,id,after)}
    })
    return {steps,state:steps.at(-1).after,...ep.result(state)}
  }
  // Breadth-first search keeps the last hint local to the player's arrangement.
  function hint(index,order){
    const q=[{list:order}],seen=new Set([order.join()])
    for(let row of q){
      if(simulate(index,row.list).win)return row.pair||[]
      for(let i=0;i<order.length;i++)for(let j=i+1;j<order.length;j++){
        const list=row.list.slice()
        ;[list[i],list[j]]=[list[j],list[i]]
        if(seen.has(list.join()))continue
        seen.add(list.join())
        q.push({list,pair:row.pair||[i,j]})
      }
    }
  }
  function restore(data){
    if(!data||typeof data!=="object")data={}
    const stories=episodes.map((ep,i)=>{
      const r=data.stories?.[i]||{}
      const valid=v=>Array.isArray(v)&&v.length===ep.order.length&&ep.order.every(id=>v.includes(id))
      const endings={},attempts=[]
      for(const order of Object.values(r.endings||{})){
        if(valid(order))endings[simulate(i,order).title]=order.slice()
      }
      for(const o of (Array.isArray(r.attempts)?r.attempts:[])){
        if(valid(o)&&o.join()!==attempts.at(-1)?.join())attempts.push(o.slice())
      }
      return {list:valid(r.list)?r.list.slice():ep.order.slice(),endings,attempts:attempts.slice(-2)}
    })
    const cleared=episodes.map((_,i)=>typeof data.cleared?.[i]==="boolean"?data.cleared[i]:Object.values(stories[i].endings).some(v=>simulate(i,v).win))
    const i=Number.isInteger(data.i)&&episodes[data.i]?data.i:0
    return {i,stories,cleared,muted:data.muted===true,swapped:typeof data.swapped==="boolean"?data.swapped:(Array.isArray(data.stories)&&data.stories.some(s=>s&&s.endings&&Object.keys(s.endings).length>0))}
  }
  function record(save,i,order,film){
    const r=save.stories[i]
    const fresh=!r.endings[film.title]
    r.endings[film.title]=order.slice()
    if(order.join()!==r.attempts.at(-1)?.join()){
      r.attempts.push(order.slice())
      if(r.attempts.length>2)r.attempts.shift()
    }
    if(film.win)save.cleared[i]=true
    return fresh
  }
  return {names,episodes,simulate,hint,objects,changes,compare,restore,record}
})()
if(typeof module!=="undefined")module.exports=Comic





