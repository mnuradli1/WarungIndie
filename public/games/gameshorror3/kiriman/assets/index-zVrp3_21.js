(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e={id:{kertasDaftar:[`Untuk yang jaga malam ini:`,``,`1. Kunci pintu depan`,`2. Matikan keran`,`3. Kunci pintu belakang`,`4. Putar jam dinding`,``,`Paling sepuluh menit.`,`Makasih ya.   - Rin`],kertasTua:[`Untuk yang jaga malam ini:`,``,`~1. Kunci pintu depan`,`~2. Matikan keran`,`~3. Kunci pintu belakang`,`~4. Putar jam dinding`,``,`Paling sepuluh menit.`,`Makasih ya.   - Rin`],catatan:[[`Rin,`,`rumah ini sudah ada`,`yang jaga ya? Di dapur`,`ada gelas yang masih`,`hangat. Bukan punyaku.`],[`Kerannya nyala lagi.`,`Aku yakin sudah`,`kumatikan.`,``,`Tadi aku dengar dia`,`mematikannya juga.`],[`JANGAN sorot mukanya.`,``,`Dia lebih takut`,`daripada kamu.`,`Kalau dia takut,`,`sentermu ikut mati.`],[`Tiga lampu.`,`Lebih dari itu`,`sekringnya turun.`,``,`Dia juga butuh terang.`],[`Kalau langkahnya`,`berhenti, dia sedang`,`mendengarkan kamu.`,``,`Sama seperti kamu`,`sekarang.`],[`Aku tanya Rin, siapa`,`yang jaga sebelum aku.`,``,`Dia bilang:`,`"Lho, kan kamu."`]],dindingBaca:[`Kertas yang sama, berlapis-lapis.`,`Daftar yang sama. Tulisan yang sama.`,``,`Semuanya sudah dicoret sampai nomor empat.`,``,`Kertas paling atas masih baru.`,`Di sudutnya ada noda dari jarimu.`],tugas:{masuk:`Masuk ke rumah`,daftar:`Ambil daftar tugas di meja ruang tamu`,kunci_dpn:`Kunci pintu depan`,keran:`Matikan keran kamar mandi`,kunci_blk:`Kunci pintu belakang, di dapur`,jam:`Putar jam dinding, di lorong`,lagi_dpn:`Kunci pintu depan (lagi)`,mcb:`Naikkan MCB, di gudang`,keran2:`Matikan keran (menyala lagi)`,laci:`Cari kunci kamar belakang, di laci dapur`,periksa:`Periksa kamar belakang`,jendela:`Tutup jendela kamar depan`,tatap:`Pergi dari sini`,telepon:`Angkat telepon, di lorong`,cari_kunci:`Cari kunci pintu depan`,buka_dpn:`Buka pintu depan`,pilih:`Keluar`},petunjuk:{masuk:`Dekati gagang pintu, lalu tekan E.`,daftar:`Meja rendah di depan sofa.`,kunci_dpn:`Tutup dulu pintunya, lalu kunci.`,keran:`Lewat lorong ke dapur, pintu di sebelah kanan.`,kunci_blk:`Di dapur, dinding paling ujung.`,jam:`Tergantung di dinding lorong. Tahan E untuk memutar.`,lagi_dpn:`Pintu tempat kamu masuk tadi.`,mcb:`Gudang: pintu kanan di lorong, dekat dapur.`,keran2:`Kamar mandi, lewat dapur.`,laci:`Laci di bawah meja kompor, sisi kanan.`,periksa:`Pintu di tengah lorong. Ada sesuatu di dindingnya.`,jendela:`Kamar depan, lewat ruang tamu.`,tatap:`Ia ada di suatu tempat di rumah ini.`,telepon:`Ikuti deringnya.`,cari_kunci:`Dia menyimpannya di tempat dia biasa bersembunyi: `,buka_dpn:`Tahan E di pintu depan. Berisik, dia akan datang.`,pilih:`Keluar. Atau tahan pintunya, dan tunggu dia.`},tempat:{lemari_depan:`lemari kamar depan`,meja_makan:`kolong meja makan`,ranjang_belakang:`kolong ranjang belakang`,peti:`belakang peti di gudang`,lemari_lorong:`lemari di lorong`},aksi:{buka:`Buka`,tutup:`Tutup`,kunci:`Kunci`,terkunci:`Coba buka`,buka_kunci:`Tahan: buka kunci`,buka_kunci1:`Buka kunci`,tahan_pintu:`Tahan pintunya, tunggu dia`,nyalakan:`Nyalakan lampu`,matikan:`Matikan lampu`,ambil_daftar:`Ambil daftar`,putar_keran:`Matikan keran`,putar_jam:`Tahan: putar jam`,angkat:`Angkat telepon`,naikkan_mcb:`Naikkan MCB`,buka_laci:`Buka laci`,baca:`Baca`,tutup_jendela:`Tutup jendela`,matikan_tv:`Matikan TV`,matikan_radio:`Matikan radio`,ambil_kunci:`Ambil kunci`,sembunyi:`Sembunyi`,keluar_sembunyi:`Keluar`},kata:{beban:`Lebih dari tiga lampu. Sekringnya turun.`,mcb_turun:`Tidak ada listrik. MCB-nya turun.`,padam_total:`Mati. Semuanya mati.`,perlu_kunci:`Terkunci. Kuncinya pasti ada di sekitar sini.`,kunci_hilang:`Terkunci. Kuncinya tidak ada di tempatnya.`,sudah_terkunci:`Sudah terkunci.`,depan_terbuka:`Pintu depan terbuka lagi. Tadi sudah dikunci.`,lelah:`Napasmu habis.`,ia_siapa:`“Siapa di situ?”`,ia_sorot:`“Jangan disorot!”`,ia_juga:`“Kamu... juga jaga di sini?”`,senter_mati:`Sentermu mati.`,tinggal:`Kamu tadi pergi. Dia tidak.`,sembunyi:`Diam. Jangan bergerak.`},rin:{rin1:[[`Halo, kamu udah sampai? Kuncinya udah aku bukain, ya.`,3.6],[`Daftar tugasnya ada di meja ruang tamu. Gampang kok, paling sepuluh menit.`,5],[`Makasih ya, udah mau gantiin. Yang kemarin... nggak sempat pamit.`,6]],rin2:[[`Eh, listriknya turun, ya? Itu biasa. Naikin aja di gudang.`,4.4],[`Jangan nyalain lampu lebih dari tiga.`,2.8],[`Oh iya. Kalau dengar orang jalan... biarin aja. Rumah tua memang begitu.`,6.5]],rin3:[[`Halo? Maaf banget ya, baru ngabarin. Kamu nggak jadi aja.`,4.4],[`Rumahnya udah ada yang jaga, dari tadi.`,3.2],[`Barusan dia nelepon aku. Nangis.`,3],[`Katanya... ada orang jalan-jalan di dalam rumah.`,5]],rin4:[[`Dia bilang, orangnya bawa senter. Dia bilang, orangnya ngikutin dia terus.`,5.6],[`Kamu... nggak lagi di sana, kan?`,4]],rin5:[[`Halo! Makasih ya, udah mau gantiin.`,2.8],[`Daftarnya ada di meja ruang tamu. Gampang kok, paling sepuluh menit!`,5.4]],rin6:[[`Halo? Kok nggak ada yang jawab.`,3.6],[`Kosong, ya. Akhirnya.`,4.4]]},bunyi:{langkah_ia:`langkah kaki`,pintu:`pintu bergerak`,keran_putar:`keran diputar`,saklar:`sakelar`,ketuk:`ketukan`,gagang:`gagang pintu`,kaget_ia:`napas tertahan`,isak:`isak`,telepon:`telepon berdering`,ia_daftar:`gumaman`,piring:`piring`,kursi:`kursi digeser`,jendela_banting:`jendela terbanting`,jam_dentang:`dentang jam`,njeglek:`listrik turun`,radio:`radio`,tv:`televisi`},ui:{penerima:`Penerima`,kamu:`kamu`,pengirim:`Pengirim`,penjaga:`penjaga ke-`,isi:`Isi`,isiN:`1 malam, {m} menit`,tanda:`Ciri`,ciri:`menoleh {a}×, sembunyi {b}×, kaget {c}×`,bawaan:`rekaman bawaan`,kiriman:`dikirim orang lain`,sendiri:`malammu sebelumnya`,mulai:`Ketuk pintu`,lanjut:`Lanjutkan`,setelan:`Setelan`,mode:`Mode`,biasa:`Malam biasa`,biasaK:`tiga kali tertangkap, selesai`,cerita:`Cerita`,ceritaK:`tertangkap tidak mengakhiri malam`,ingat:`Pakai headphone, di ruang gelap. Berisi teror, kegelapan, dan kilatan cahaya.`,lawan:`Lawan`,memuat:`Membuka paket`,jeda:`Jeda`,teruskan:`Teruskan`,ulangB:`Ulangi dari babak ini`,judul:`Ke halaman awal`,sensitif:`Kepekaan pandangan`,balikY:`Balik sumbu tegak`,suara:`Volume`,musik:`Musik`,terang:`Kecerahan`,teksL:`Teks dialog`,bunyiL:`Keterangan bunyi`,kilat:`Kilatan cahaya`,goyang:`Goyangan kepala`,mutu:`Mutu gambar`,mutuN:[`Ringan`,`Sedang`,`Tinggi`],bahasa:`Bahasa`,tutup:`Selesai`,muatUlang:`berlaku setelah muat ulang`,tutupKertas:`Letakkan`,kendali:`W A S D jalan   ·   Shift lari   ·   C jongkok   ·   F senter   ·   E pakai   ·   Esc jeda`,ajar:{jalan:`Jalan. Dorong penuh: lari`,lihat:`Geser di sini untuk melihat`,sPakai:`Pakai`,sSenter:`Senter`,sJongkok:`Jongkok`,sJeda:`Jeda`},grafis:`Grafis perangkat ini kehabisan memori. Tutup tab atau aplikasi lain, lalu coba lagi.`,cobaLagi:`Coba lagi`,miring:`Lebih enak kalau HP dimiringkan.`,kendaliS:`Kiri: jalan, dorong penuh untuk lari   ·   Kanan: melihat`,rusak:`Kiriman ini rusak di jalan. Kami menggantinya dengan rekaman bawaan.`,capAkhir:`Akhir cerita`,klik:`Klik untuk masuk`,putar:`Putar ponselmu ke posisi mendatar`,tekanE:`E`,webgl:`Browser ini tidak bisa menampilkan 3D (WebGL 2). Coba Chrome, Edge, Firefox, atau Safari terbaru.`},ruang:{tamu:`ruang tamu`,depan:`kamar depan`,tengah:`ruang tengah`,lorong:`lorong`,belakang:`kamar belakang`,gudang:`gudang`,dapur:`dapur`,mandi:`kamar mandi`,teras:`teras`},akhir:{terlewat:`Lewati`,malam:`Malam ini, dari matanya`,terusPeta:`Teruskan`,petaJ:`Dua orang, satu daftar`,peta:`Garis kuning: kamu. Garis putih: dia. Kalian mengerjakan tugas yang sama, di rumah yang sama, dan sama-sama takut pada yang lain.`,papasan:`Berpapasan {n}×. Jarak terdekat {d} m.`,pilihJ:`Malam ini sudah terekam.`,pilihT:`Setiap langkahmu, setiap kali kamu menoleh. Kalau kamu kirim, seseorang akan menerimanya, dan kamu yang akan berjalan di rumahnya.`,kirim:`Kirim ke orang lain`,hapus:`Hapus rekamannya`,kirimT:`Kamu bebas. Dia tidak.`,kirimS:`Tautan ini berisi malammu. Siapa pun yang membukanya akan mendengar langkahmu di dalam rumah.`,salin:`Salin tautan`,bagikan:`Bagikan`,tersalin:`Tersalin`,gagalSalin:`Pilih tautan di atas, lalu salin.`,lokal:`Game ini sedang dibuka dari komputermu sendiri. Agar tautannya bisa dibuka orang lain, game harus dipasang di internet dulu.`,pesanBagi:`Tolong gantiin aku jaga rumah malam ini ya. Gampang kok, paling sepuluh menit.`,hapusT:`Rantainya putus di kamu.`,hapusS:`Tidak ada yang akan mendengar langkahmu lagi. Rumah itu gelap, terkunci, dan untuk pertama kalinya, kosong.`,berduaT:`Kamu menahan pintunya.`,berduaS:`Dia berdiri lama di ambang pintu, seperti orang yang lupa caranya pulang. Lalu dia lewat di sampingmu, dan kalian berdua sama-sama tidak menoleh.`,tertinggalT:`Kamu tidak pernah keluar.`,tertinggalS:`Besok malam seseorang akan mengetuk pintu. Kamu akan mendengar langkahnya, dan kamu akan takut sekali.`,nama:{diteruskan:`Diteruskan`,diputus:`Diputus`,berdua:`Berdua`,tertinggal:`Tertinggal`},lagi:`Jaga satu malam lagi`,lawanDiri:`Jaga malam ini lagi, lawan rekamanmu sendiri`,kredit:`KIRIMAN. Suara dan musik dibuat dengan ElevenLabs. Rekaman bawaan dimainkan oleh bot, bukan orang.`,pikir:{lihat:[`Ada orang di sana.`,`Dia bawa senter.`,`Dia lagi. Dia mengikutiku.`],tatap:[`Dia melihatku. Dia berhenti, dan melihatku.`],sembunyi:[`Dia bersembunyi. Aku pura-pura tidak tahu.`,`Kenapa dia bersembunyi? Mau apa dia?`],sorot:[`Dia menyorot mukaku. Aku tidak bisa lihat apa-apa.`],kejar:[`Aku harus mengusirnya.`,`Pergi. Tolong, pergi.`],tertangkap:[`Aku memegang tangannya. Dingin sekali.`,`Dia menjerit. Aku juga.`]}},judulTab:[`kamu ke mana?`,`dia masih di sini`,`pintunya belum dikunci`,`jangan lama-lama`]},en:{kertasDaftar:[`For tonight's sitter:`,``,`1. Lock the front door`,`2. Turn off the tap`,`3. Lock the back door`,`4. Wind the wall clock`,``,`Ten minutes, tops.`,`Thank you!   - Rin`],kertasTua:[`For tonight's sitter:`,``,`~1. Lock the front door`,`~2. Turn off the tap`,`~3. Lock the back door`,`~4. Wind the wall clock`,``,`Ten minutes, tops.`,`Thank you!   - Rin`],catatan:[[`Rin,`,`is someone already`,`sitting this house?`,`There is a warm glass`,`in the kitchen. Not mine.`],[`The tap is on again.`,`I know I turned`,`it off.`,``,`I heard him turn`,`it off too.`],[`DO NOT light his face.`,``,`He is more scared`,`than you are.`,`When he is scared,`,`your torch dies too.`],[`Three lamps.`,`Any more and`,`the breaker trips.`,``,`He needs light too.`],[`When his footsteps`,`stop, he is listening`,`to you.`,``,`Just like you are`,`right now.`],[`I asked Rin who sat`,`here before me.`,``,`She said:`,`"Well, you did."`]],dindingBaca:[`The same paper, layer upon layer.`,`The same list. The same handwriting.`,``,`All of them crossed out down to number four.`,``,`The top sheet is new.`,`There is a smudge in the corner, from your thumb.`],tugas:{masuk:`Go inside`,daftar:`Take the list from the living room table`,kunci_dpn:`Lock the front door`,keran:`Turn off the bathroom tap`,kunci_blk:`Lock the back door, in the kitchen`,jam:`Wind the clock, in the hallway`,lagi_dpn:`Lock the front door (again)`,mcb:`Reset the breaker, in the storeroom`,keran2:`Turn off the tap (it is on again)`,laci:`Find the back room key, kitchen drawer`,periksa:`Check the back room`,jendela:`Close the front bedroom window`,tatap:`Get out of here`,telepon:`Answer the phone, in the hallway`,cari_kunci:`Find the front door key`,buka_dpn:`Unlock the front door`,pilih:`Leave`},petunjuk:{masuk:`Go up to the door handle and press E.`,daftar:`The low table in front of the sofa.`,kunci_dpn:`Close the door first, then lock it.`,keran:`Down the hallway to the kitchen, door on the right.`,kunci_blk:`In the kitchen, far wall.`,jam:`On the hallway wall. Hold E to wind it.`,lagi_dpn:`The door you came in through.`,mcb:`Storeroom: right-hand door in the hallway, near the kitchen.`,keran2:`Bathroom, through the kitchen.`,laci:`The drawer under the counter, right side.`,periksa:`The door halfway down the hallway. Something is on the wall.`,jendela:`Front bedroom, through the living room.`,tatap:`He is somewhere in this house.`,telepon:`Follow the ringing.`,cari_kunci:`He kept it where he used to hide: `,buka_dpn:`Hold E at the front door. It is loud. He will come.`,pilih:`Leave. Or hold the door, and wait for him.`},tempat:{lemari_depan:`the front bedroom wardrobe`,meja_makan:`under the dining table`,ranjang_belakang:`under the back room bed`,peti:`behind the crate in the storeroom`,lemari_lorong:`the hallway cupboard`},aksi:{buka:`Open`,tutup:`Close`,kunci:`Lock`,terkunci:`Try the handle`,buka_kunci:`Hold: unlock`,buka_kunci1:`Unlock`,tahan_pintu:`Hold the door, wait for him`,nyalakan:`Light on`,matikan:`Light off`,ambil_daftar:`Take the list`,putar_keran:`Turn off the tap`,putar_jam:`Hold: wind the clock`,angkat:`Answer`,naikkan_mcb:`Reset the breaker`,buka_laci:`Open the drawer`,baca:`Read`,tutup_jendela:`Close the window`,matikan_tv:`Turn off the TV`,matikan_radio:`Turn off the radio`,ambil_kunci:`Take the key`,sembunyi:`Hide`,keluar_sembunyi:`Come out`},kata:{beban:`More than three lamps. The breaker tripped.`,mcb_turun:`No power. The breaker is down.`,padam_total:`Dead. Everything is dead.`,perlu_kunci:`Locked. The key must be around here.`,kunci_hilang:`Locked. The key is not where it should be.`,sudah_terkunci:`Already locked.`,depan_terbuka:`The front door is open again. You locked it.`,lelah:`You are out of breath.`,ia_siapa:`“Who is there?”`,ia_sorot:`“Get that light off me!”`,ia_juga:`“You... sit this house too?”`,senter_mati:`Your torch is dead.`,tinggal:`You left. He did not.`,sembunyi:`Quiet. Do not move.`},rin:{rin1:[[`Hi, are you there yet? I left it unlocked for you.`,3.6],[`The list is on the living room table. It is easy, ten minutes tops.`,5],[`Thanks for filling in. The last one... never got to say goodbye.`,6]],rin2:[[`Oh, did the power go? That happens. Reset it in the storeroom.`,4.4],[`Do not turn on more than three lamps.`,2.8],[`Oh, and if you hear someone walking... let it be. Old houses do that.`,6.5]],rin3:[[`Hello? So sorry for the late notice. You do not need to come.`,4.4],[`Someone is already sitting the house. Since earlier.`,3.2],[`They just called me. Crying.`,3],[`They said... someone is walking around inside.`,5]],rin4:[[`They said the person has a torch. They said it keeps following them.`,5.6],[`You... are not there right now, are you?`,4]],rin5:[[`Hi! Thanks for filling in.`,2.8],[`The list is on the living room table. It is easy, ten minutes tops!`,5.4]],rin6:[[`Hello? Nobody is answering.`,3.6],[`Empty, then. Finally.`,4.4]]},bunyi:{langkah_ia:`footsteps`,pintu:`a door moves`,keran_putar:`tap turning`,saklar:`light switch`,ketuk:`knocking`,gagang:`door handle`,kaget_ia:`a held breath`,isak:`sobbing`,telepon:`phone ringing`,ia_daftar:`murmuring`,piring:`plates`,kursi:`chair scraping`,jendela_banting:`window slams`,jam_dentang:`clock striking`,njeglek:`power trips`,radio:`radio`,tv:`television`},ui:{penerima:`To`,kamu:`you`,pengirim:`From`,penjaga:`sitter no. `,isi:`Contents`,isiN:`1 night, {m} minutes`,tanda:`Marks`,ciri:`looked back {a}×, hid {b}×, startled {c}×`,bawaan:`built-in recording`,kiriman:`sent by someone`,sendiri:`your earlier night`,mulai:`Knock on the door`,lanjut:`Continue`,setelan:`Settings`,mode:`Mode`,biasa:`Ordinary night`,biasaK:`caught three times and it ends`,cerita:`Story`,ceritaK:`being caught does not end the night`,ingat:`Use headphones, in a dark room. Contains terror, darkness and flashing light.`,lawan:`Against`,memuat:`Opening the parcel`,jeda:`Paused`,teruskan:`Resume`,ulangB:`Restart this act`,judul:`Back to title`,sensitif:`Look sensitivity`,balikY:`Invert vertical look`,suara:`Volume`,musik:`Music`,terang:`Brightness`,teksL:`Subtitles`,bunyiL:`Sound captions`,kilat:`Flashing light`,goyang:`Head bob`,mutu:`Graphics`,mutuN:[`Light`,`Medium`,`High`],bahasa:`Language`,tutup:`Done`,muatUlang:`applies after reload`,tutupKertas:`Put it down`,kendali:`W A S D walk   ·   Shift run   ·   C crouch   ·   F torch   ·   E use   ·   Esc pause`,ajar:{jalan:`Walk. Push fully to run`,lihat:`Drag here to look`,sPakai:`Use`,sSenter:`Torch`,sJongkok:`Crouch`,sJeda:`Pause`},grafis:`This device ran out of graphics memory. Close other tabs or apps, then try again.`,cobaLagi:`Try again`,miring:`Better with the phone held sideways.`,kendaliS:`Left: walk, push fully to run   ·   Right: look`,rusak:`This delivery was damaged on the way. A built-in recording replaces it.`,capAkhir:`Endings`,klik:`Click to enter`,putar:`Turn your phone sideways`,tekanE:`E`,webgl:`This browser cannot show 3D (WebGL 2). Try a current Chrome, Edge, Firefox or Safari.`},ruang:{tamu:`living room`,depan:`front bedroom`,tengah:`dining room`,lorong:`hallway`,belakang:`back bedroom`,gudang:`storeroom`,dapur:`kitchen`,mandi:`bathroom`,teras:`porch`},akhir:{terlewat:`Skip`,malam:`Tonight, through his eyes`,terusPeta:`Continue`,petaJ:`Two people, one list`,peta:`Yellow line: you. White line: him. You did the same chores, in the same house, each afraid of the other.`,papasan:`Crossed paths {n}×. Closest: {d} m.`,pilihJ:`Tonight was recorded.`,pilihT:`Every step, every time you looked back. If you send it, someone will receive it, and you will be the one walking through their house.`,kirim:`Send it to someone`,hapus:`Erase the recording`,kirimT:`You are free. They are not.`,kirimS:`This link holds your night. Whoever opens it will hear your footsteps inside the house.`,salin:`Copy link`,bagikan:`Share`,tersalin:`Copied`,gagalSalin:`Select the link above and copy it.`,lokal:`The game is running from your own computer. For other people to open the link, the game has to be hosted online first.`,pesanBagi:`Could you cover for me tonight and watch the house? It is easy, ten minutes tops.`,hapusT:`The chain breaks with you.`,hapusS:`No one will hear your footsteps again. The house is dark, locked, and for the first time, empty.`,berduaT:`You held the door.`,berduaS:`He stood at the threshold for a long time, like someone who had forgotten how to go home. Then he walked past you, and neither of you looked back.`,tertinggalT:`You never left.`,tertinggalS:`Tomorrow night someone will knock. You will hear their footsteps, and you will be so afraid.`,nama:{diteruskan:`Passed on`,diputus:`Broken`,berdua:`Together`,tertinggal:`Left behind`},lagi:`Sit one more night`,lawanDiri:`Sit tonight again, against your own recording`,kredit:`KIRIMAN. Sound and music made with ElevenLabs. Built-in recordings were played by a bot, not a person.`,pikir:{lihat:[`Someone is over there.`,`They have a torch.`,`Them again. They are following me.`],tatap:[`They see me. They stopped, and they see me.`],sembunyi:[`They are hiding. I pretended not to notice.`,`Why are they hiding? What do they want?`],sorot:[`They put the light in my face. I cannot see anything.`],kejar:[`I have to chase them off.`,`Go away. Please, go away.`],tertangkap:[`I touched their hand. So cold.`,`They screamed. So did I.`]}},judulTab:[`where did you go?`,`he is still here`,`the door is not locked`,`do not be long`]}},t=(e,t)=>e.replace(/\{(\w+)\}/g,(e,n)=>t[n]),n=2.9,r=.14,i=2.1,a=[{id:`tamu`,x0:0,z0:9.5,x1:7,z1:14},{id:`depan`,x0:7,z0:9.5,x1:12,z1:14},{id:`tengah`,x0:0,z0:3.5,x1:5,z1:9.5},{id:`lorong`,x0:5,z0:3.5,x1:7,z1:9.5},{id:`belakang`,x0:7,z0:5.5,x1:12,z1:9.5},{id:`gudang`,x0:7,z0:3,x1:12,z1:5.5},{id:`dapur`,x0:0,z0:0,x1:7,z1:3.5},{id:`mandi`,x0:7,z0:0,x1:12,z1:3},{id:`teras`,x0:1.6,z0:14,x1:9.4,z1:17}],o=Object.fromEntries(a.map((e,t)=>[e.id,t])),s=[{s:`x`,p:0,a:0,b:12,buka:[[1.2,2.1,`pintu`,`blk`],[3.6,5,`jendela`,1.15,2.1],[9.2,9.8,`jendela`,1.95,2.4]]},{s:`x`,p:3,a:7,b:12,buka:[]},{s:`x`,p:3.5,a:0,b:7,buka:[[.8,1.8,`lubang`],[5.4,6.6,`lubang`]]},{s:`x`,p:5.5,a:7,b:12,buka:[]},{s:`x`,p:9.5,a:0,b:12,buka:[[1.6,2.8,`lubang`],[5.3,6.7,`lubang`],[9.6,10.5,`pintu`,`hub`]]},{s:`x`,p:14,a:0,b:12,buka:[[1.2,3,`jendela`,.9,2.1],[4.6,5.6,`pintu`,`dpn`],[8.6,10.4,`jendela`,.9,2.1]]},{s:`z`,p:0,a:0,b:14,buka:[[5.5,7.3,`jendela`,.9,2.1]]},{s:`z`,p:12,a:0,b:14,buka:[[7.9,9,`jendela`,1,2.1]]},{s:`z`,p:5,a:3.5,b:9.5,buka:[[5.6,6.8,`lubang`]]},{s:`z`,p:7,a:0,b:14,buka:[[1.4,2.25,`pintu`,`mnd`],[4,4.85,`pintu`,`gdg`],[7.4,8.3,`pintu`,`kbl`],[11.3,12.2,`pintu`,`kdp`]]}],c={dpn:{s:`x`,p:14,a:4.6,b:5.6,e:0,arah:1,ruang:[`tamu`,`teras`]},blk:{s:`x`,p:0,a:1.2,b:2.1,e:0,arah:-1,ruang:[`dapur`,null]},hub:{s:`x`,p:9.5,a:9.6,b:10.5,e:1,arah:1,ruang:[`belakang`,`depan`]},mnd:{s:`z`,p:7,a:1.4,b:2.25,e:1,arah:1,ruang:[`dapur`,`mandi`]},gdg:{s:`z`,p:7,a:4,b:4.85,e:0,arah:-1,ruang:[`lorong`,`gudang`]},kbl:{s:`z`,p:7,a:7.4,b:8.3,e:1,arah:1,ruang:[`lorong`,`belakang`]},kdp:{s:`z`,p:7,a:11.3,b:12.2,e:0,arah:-1,ruang:[`tamu`,`depan`]}},l=Object.keys(c),u=e=>{let t=c[e],n=(t.a+t.b)/2;return t.s===`x`?[n,t.p]:[t.p,n]},d={sofa:[.12,10.55,.98,12.85,.8],meja_tamu:[1.55,11.2,2.4,12.25,.45],kursi_t1:[3.05,10.75,3.7,11.4,.85],kursi_t2:[3.05,12.05,3.7,12.7,.85],bufet:[3.3,9.6,4.95,10.05,.95],rak_sepatu:[6.45,12.6,6.9,13.8,.6],lemari_depan:[7.1,12.55,7.72,13.8,2.05],ranjang_depan:[10.55,10.9,11.9,13.1,.55],rias:[7.35,9.6,8.6,10.05,.8],meja_tv:[2.55,3.62,3.95,4.1,.6],meja_makan:[1.25,6.35,2.95,7.6,.76],kursi_goyang:[4.1,8,4.75,8.75,.9],rak_buku:[3.55,9.08,4.9,9.42,1.9],lemari_lorong:[5.08,3.62,5.36,4.75,2.05],meja_telepon:[5.08,8.25,5.38,8.95,.75],ranjang_belakang:[10.45,5.62,11.9,7.65,.55],meja_belakang:[7.35,5.6,8.45,6.05,.75],rak_gudang:[8.3,3.1,11.9,3.55,1.95],peti:[10.7,4.55,11.85,5.4,1.1],kompor:[2.35,.1,6.9,.7,.88],kulkas:[.1,.12,.78,.8,1.6],meja_dapur:[2.9,1.95,4.2,2.65,.76],bak:[10.55,.1,11.9,1.45,.85],pagar_k:[1.45,14.1,1.65,17.1,.8],pagar_n:[9.35,14.1,9.55,17.1,.8],pagar_s:[1.45,16.95,9.55,17.15,.8],pot:[6,14.15,6.5,14.65,.7]},f=[{id:`lemari_depan`,kunci:[7.75,.93,13.2],ruang:`depan`,masuk:[8.15,13.2],mata:[7.77,1.45,13.2],yaw:-Math.PI/2,jenis:`lemari`},{id:`meja_makan`,kunci:[2.85,.785,6.95],ruang:`tengah`,masuk:[3.35,6.95],mata:[2.1,.5,6.95],yaw:-Math.PI/2,jenis:`kolong`},{id:`ranjang_belakang`,kunci:[10.6,.585,6.7],ruang:`belakang`,masuk:[10,6.7],mata:[11.1,.27,6.7],yaw:Math.PI/2,jenis:`kolong`},{id:`peti`,kunci:[10.95,1.125,4.9],ruang:`gudang`,masuk:[10.2,4.9],mata:[11.3,.8,4.1],yaw:Math.PI/2,jenis:`balik`},{id:`lemari_lorong`,kunci:[5.39,.93,4.2],ruang:`lorong`,masuk:[5.75,4.2],mata:[5.41,1.45,4.2],yaw:-Math.PI/2,jenis:`lemari`}],p=[{ruang:`tamu`,pos:[3.6,2.55,11.8],sak:[6.92,1.3,10.8]},{ruang:`depan`,pos:[9.5,2.55,11.8],sak:[7.08,1.3,11.1]},{ruang:`tengah`,pos:[2.4,2.45,6.4],sak:[4.92,1.3,7]},{ruang:`lorong`,pos:[6,2.6,6.6],sak:[6.92,1.3,8.6]},{ruang:`belakang`,pos:[9.4,2.55,7.4],sak:[7.08,1.3,8.55]},{ruang:`gudang`,pos:[9,2.5,4.4],sak:[7.08,1.3,5.1]},{ruang:`dapur`,pos:[3.6,2.55,1.9],sak:[5.15,1.3,3.42]},{ruang:`mandi`,pos:[9.2,2.5,1.5],sak:[6.92,1.3,1.15]}],m={daftar:[1.98,.47,11.55],keran:[11.25,1.12,.12],mcb:[8.6,1.6,5.42],laci:[5.9,.72,.72],dinding_daftar:[9,1.45,5.58],jendela:[9.5,1.5,13.9],tv:[3.25,.95,3.85],radio:[3.8,1.08,9.8],kulkas:[.45,.9,.45],jam:[6.93,1.75,6.4],telepon:[5.23,.86,8.6]},h=[[4.6,.97,9.85],[9.3,.95,2.93],[1.65,.78,6.7],[8.8,1.17,3.35],[3.2,.78,2.25],[8.3,.82,9.8]],g=function(){let e=[],t=r/2;for(let n of s){let r=n.a,i=(r,i)=>{i-r>.001&&e.push(n.s===`x`?[r-(r===n.a?t:0),n.p-t,i+(i===n.b?t:0),n.p+t]:[n.p-t,r-(r===n.a?t:0),n.p+t,i+(i===n.b?t:0)])};for(let[e,t,a]of n.buka)a!==`jendela`&&(i(r,e),r=t);i(r,n.b)}return e}(),_=Object.fromEntries(l.map(e=>{let t=c[e],n=r/2;return[e,t.s===`x`?[t.a,t.p-n,t.b,t.p+n]:[t.p-n,t.a,t.p+n,t.b]]})),v=Object.values(d),y=v.filter(e=>e[4]>1.5);function b(e,t){for(let n=0;n<a.length;n++){let r=a[n];if(e>=r.x0&&e<=r.x1&&t>=r.z0&&t<=r.z1)return n}return-1}var x=[{a:o.tamu,b:o.tengah,x:2.2,z:9.5},{a:o.tamu,b:o.lorong,x:6,z:9.5},{a:o.tengah,b:o.lorong,x:5,z:6.2},{a:o.tengah,b:o.dapur,x:1.3,z:3.5},{a:o.lorong,b:o.dapur,x:6,z:3.5},...Object.entries({dpn:[o.tamu,o.teras],hub:[o.belakang,o.depan],mnd:[o.dapur,o.mandi],gdg:[o.lorong,o.gudang],kbl:[o.lorong,o.belakang],kdp:[o.tamu,o.depan]}).map(([e,[t,n]])=>{let[r,i]=u(e);return{a:t,b:n,x:r,z:i,pintu:e}})],S=Math.PI*2,C=(e,t,n)=>e<t?t:e>n?n:e,w=(e,t)=>{let n=(t-e)%S;return n>Math.PI&&(n-=S),n<-Math.PI&&(n+=S),n},T=(e,t,n,r)=>Math.atan2(-(n-e),-(r-t)),E=(e,t,n,r)=>Math.hypot(e-n,t-r);function D(e){return()=>{e|=0,e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296}}var O=(e,t,n)=>{let r=C(e.x,n[0],n[2]),i=C(e.z,n[1],n[3]),a=e.x-r,o=e.z-i,s=a*a+o*o;if(s>=t*t)return;if(s>1e-9){let n=Math.sqrt(s),r=(t-n)/n;e.x+=a*r,e.z+=o*r;return}let c=e.x-n[0],l=n[2]-e.x,u=e.z-n[1],d=n[3]-e.z,f=Math.min(c,l,u,d);f===c?e.x=n[0]-t:f===l?e.x=n[2]+t:e.z=f===u?n[1]-t:n[3]+t};function k(e,t,n){for(let r=0;r<3;r++){for(let n of g)O(e,t,n);for(let n of v)O(e,t,n);if(n)for(let r of l)n[r].buka<.6&&O(e,t,_[r])}}function A(e,t,n,r,i){let a=0,o=1,s=n-e,c=r-t;for(let[n,r,l,u]of[[e,s,i[0],i[2]],[t,c,i[1],i[3]]]){if(Math.abs(r)<1e-9){if(n<l||n>u)return!1;continue}let e=(l-n)/r,t=(u-n)/r;if(e>t&&([e,t]=[t,e]),e>a&&(a=e),t<o&&(o=t),a>o)return!1}return!0}function j(e,t,n,r,i,a){for(let i of g)if(A(e,t,n,r,i))return!1;if(!a){for(let i of y)if(A(e,t,n,r,i))return!1}if(i){for(let a of l)if(i[a].buka<.35&&A(e,t,n,r,_[a]))return!1}return!0}var M=.2,N=(()=>{let e=new Uint8Array(5160),t=.24;for(let n=0;n<86;n++)for(let r=0;r<60;r++){let i=(r+.5)*M,a=(n+.5)*M,o=+(b(i,a)>=0);if(o)for(let e of[...g,...v]){let n=C(i,e[0],e[2]),r=C(a,e[1],e[3]);if((i-n)**2+(a-r)**2<t*t){o=0;break}}a<.3&&(o=0),e[n*60+r]=o}return e})(),P=(e,t)=>{let n=Math.floor(e/M),r=Math.floor(t/M);return n>=0&&r>=0&&n<60&&r<86&&!!N[r*60+n]};function ee(e,t,n=14){let r=Math.floor(e/M),i=Math.floor(t/M),a=-1,o=1e9;for(let s=0;s<=n;s++){for(let n=i-s;n<=i+s;n++)for(let c=r-s;c<=r+s;c++){if(Math.max(Math.abs(c-r),Math.abs(n-i))!==s||c<0||n<0||c>=60||n>=86||!N[n*60+c])continue;let l=((c+.5)*M-e)**2+((n+.5)*M-t)**2;l<o&&(o=l,a=n*60+c)}if(a>=0)return a}return-1}var te=new Float32Array(5160),ne=new Int32Array(5160),re=new Uint32Array(5160),ie=0,ae=class{constructor(){this.a=[]}push(e,t){let n=this.a;n.push([e,t]);let r=n.length-1;for(;r;){let e=r-1>>1;if(n[e][0]<=n[r][0])break;[n[e],n[r]]=[n[r],n[e]],r=e}}pop(){let e=this.a,t=e[0],n=e.pop();if(e.length){e[0]=n;let t=0;for(;;){let n=t,r=2*t+1,i=r+1;if(r<e.length&&e[r][0]<e[n][0]&&(n=r),i<e.length&&e[i][0]<e[n][0]&&(n=i),n===t)break;[e[n],e[t]]=[e[t],e[n]],t=n}}return t[1]}get n(){return this.a.length}},oe=(e,t,n,r)=>{let i=E(e,t,n,r),a=Math.ceil(i/.08);for(let i=0;i<=a;i++)if(!P(e+(n-e)*i/a,t+(r-t)*i/a))return!1;return!0};function F(e,t,n,r,i){let a=ee(e,t),o=ee(n,r);if(a<0||o<0)return null;let s=o%60,c=o/60|0,l=e=>{let t=Math.abs(e%60-s),n=Math.abs((e/60|0)-c);return Math.max(t,n)+.414*Math.min(t,n)},u=i?[...i].map(e=>_[e]):null;ie++;let d=new ae;te[a]=0,ne[a]=-1,re[a]=ie,d.push(l(a),a);let f=!1;for(;d.n;){let e=d.pop();if(e===o){f=!0;break}let t=e%60,n=e/60|0;for(let r=-1;r<2;r++)for(let i=-1;i<2;i++){if(!i&&!r)continue;let a=t+i,o=n+r;if(a<0||o<0||a>=60||o>=86)continue;let s=o*60+a;if(!N[s]||i&&r&&(!N[n*60+a]||!N[o*60+t]))continue;if(u){let e=(a+.5)*M,t=(o+.5)*M;if(u.some(n=>e>n[0]-.1&&e<n[2]+.1&&t>n[1]-.1&&t<n[3]+.1))continue}let c=te[e]+(i&&r?1.414:1);(re[s]!==ie||c<te[s]-1e-4)&&(te[s]=c,ne[s]=e,re[s]=ie,d.push(c+l(s),s))}}if(!f)return null;let p=[];for(let e=o;e>=0;e=ne[e])p.push([(e%60+.5)*M,((e/60|0)+.5)*M]);p.reverse();let m=[p[0]],h=0;for(;h<p.length-1;){let e=Math.min(p.length-1,h+40);for(;e>h+1&&!oe(...p[h],...p[e]);)e--;m.push(p[e]),h=e}return m}function se(e,t,n){let r=b(e,t),i=a.length,o=Array.from({length:i},()=>({d:99,px:e,pz:t,ex:e,ez:t,n:9,tutup:0})),s=Array(i).fill(!1);if(r<0)return o;for(o[r]={d:0,px:e,pz:t,ex:e,ez:t,n:0,tutup:0};;){let e=-1;for(let t=0;t<i;t++)!s[t]&&o[t].d<99&&(e<0||o[t].d<o[e].d)&&(e=t);if(e<0)break;s[e]=!0;let t=o[e];for(let r of x){let i=r.a===e?r.b:r.b===e?r.a:-1;if(i<0)continue;let a=r.pintu&&n&&n[r.pintu].buka<.3?1:0,s=t.d+E(t.ex,t.ez,r.x,r.z)+a*3+.3;s<o[i].d&&(o[i]={d:s,px:t.n?t.px:r.x,pz:t.n?t.pz:r.z,ex:r.x,ez:r.z,n:t.n+1,tutup:t.tutup+a})}}return o}var ce=[`pintu_buka`,`pintu_tutup`,`lampu_nyala`,`lampu_mati`,`keran`,`laci`,`mcb`,`jendela`,`kunci`,`sembunyi`,`keluar`,`kaget`,`tertangkap`,`tv`],le=class{constructor(){this.s=[],this.k=[],this.t=0,this.sisa=0}catat(e,t){for(this.t+=e,this.sisa+=e;this.sisa>=.1-1e-9;)this.sisa-=.1,this.s.push([t.x,t.z,t.yaw,+!!t.jongkok|(t.senter?2:0)|(t.lari?4:0)])}kejadian(e,t=0){let n=ce.indexOf(e);n>=0&&this.k.length<400&&this.k.push([this.s.length,n,t])}};function ue(e,t,n){let r=e.length,i=new Uint8Array(r);if(!r)return[];i[0]=i[r-1]=1;let a=new Float64Array(r);a[0]=e[0][2];for(let t=1;t<r;t++)a[t]=a[t-1]+w(a[t-1],e[t][2]);for(let t=1;t<r;t++)Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1])>.8&&(i[t]=i[t-1]=1);let o=(r,o)=>{let s=[[r,o]];for(;s.length;){let[r,o]=s.pop();if(o-r<2)continue;let c=0,l=-1;for(let i=r+1;i<o;i++){let s=(i-r)/(o-r),u=Math.hypot(e[i][0]-e[r][0]-(e[o][0]-e[r][0])*s,e[i][1]-e[r][1]-(e[o][1]-e[r][1])*s)/t,d=Math.abs(a[i]-a[r]-(a[o]-a[r])*s)/n,f=Math.max(u,d);f>c&&(c=f,l=i)}c>1&&(i[l]=1,s.push([r,l],[l,o]))}},s=0;for(let e=1;e<r;e++)i[e]&&(o(s,e),s=e);let c=[];for(let e=0;e<r;e++)i[e]&&c.push(e);return c}var de=(e,t)=>{for(;t>127;)e.push(t&127|128),t>>>=7;e.push(t)},fe=e=>e<0?-e*2-1:e*2,pe=e=>e&1?-(e+1)/2:e/2;function me(e){let t=65535;for(let n of e){t^=n<<8;for(let e=0;e<8;e++)t=t&32768?(t<<1^4129)&65535:t<<1&65535}return t}var he=20,ge=32/S;function _e(e,t,n,r,i){let a=ue(e,r,i),o=[1,n&255,n>>8&255];de(o,a.length);let s=[[],[],[],[],[]],c=0,l=0,u=0,d=0,f=0;for(let t of a){let n=Math.round(e[t][0]*he),r=Math.round(e[t][1]*he),i=Math.round((e[t][2]%S+S)%S*ge)&31,a=e[t][3]&7;de(s[0],t-c),de(s[1],fe(n-l)),de(s[2],fe(r-u)),s[3].push(i-d&31),s[4].push(a^f),c=t,l=n,u=r,d=i,f=a}for(let e of s)for(let t of e)o.push(t);de(o,t.length);let p=0;for(let[e,n,r]of t)de(o,Math.max(0,e-p)),o.push(n,r),p=Math.max(p,e);let m=new Uint8Array(o.length+2);m.set(o);let h=me(o);return m[o.length]=h&255,m[o.length+1]=h>>8,m}async function et(e,t,n){let r=new Blob([e]).stream().pipeThrough(t).getReader(),i=[],a=0;for(;;){let{done:e,value:t}=await r.read();if(e)break;if((a+=t.length)>n)throw r.cancel(),Error(`terlalu besar`);i.push(t)}let o=new Uint8Array(a),s=0;for(let e of i)o.set(e,s),s+=e.length;return o}var tt=e=>{let t=``;for(let n of e)t+=String.fromCharCode(n);return btoa(t).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)},nt=e=>Uint8Array.from(atob(e.replace(/-/g,`+`).replace(/_/g,`/`)),e=>e.charCodeAt(0));async function rt(e,t,n=1,r=1900){if(e.length>27e3){let n=e.length-27e3;e=e.slice(n),t=t.map(e=>[e[0]-n,...e.slice(1)]).filter(e=>e[0]>=0)}let i=``,a=typeof CompressionStream<`u`;for(let[o,s]of[[.12,.35],[.18,.5],[.25,.7],[.35,.9],[.5,1.2],[.7,1.6],[1,2.2]]){let c=_e(e,t,n,o,s),l=c,u=`0`;if(a){let e=await et(c,new CompressionStream(`deflate-raw`),1<<20);e.length<c.length&&(l=e,u=`1`)}if((i=u+tt(l)).length<=r)break}return i}async function it(e){if(typeof e!=`string`||e.length<40||e.length>8e3||!/^[01][A-Za-z0-9_-]+$/.test(e))throw Error(`bentuk kiriman salah`);let t=nt(e.slice(1));e[0]===`1`&&(t=await et(t,new DecompressionStream(`deflate-raw`),1<<17));let n=t.length-2;if(n<8||me(t.subarray(0,n))!==(t[n]|t[n+1]<<8))throw Error(`kiriman rusak`);let r=0,i=()=>{if(r>=n)throw Error(`kiriman terpotong`);return t[r++]},a=()=>{let e=0,t=0,n;do if(n=i(),e|=(n&127)<<t,(t+=7)>28)throw Error(`angka salah`);while(n&128);return e>>>0};if(i()!==1)throw Error(`versi kiriman tidak dikenal`);let o=i()|i()<<8,s=a();if(s<10||s>6e3)throw Error(`jumlah titik salah`);let c=[],l=[],u=[],d=[],f=[],p=0;for(let e=0;e<s;e++)p+=a(),c.push(p);if(p<300||p>27e3)throw Error(`durasi salah`);p=0;for(let e=0;e<s;e++)l.push((p+=pe(a()))/he);p=0;for(let e=0;e<s;e++)u.push((p+=pe(a()))/he);p=0;for(let e=0;e<s;e++)d.push((p=p+i()&31)/ge);p=0;for(let e=0;e<s;e++)f.push((p^=i())&7);let m=[],h=0;for(let e=0;e<s;e++){if(e&&c[e]<=c[e-1])throw Error(`waktu mundur`);if(b(l[e],u[e])<0){h++;let t=ee(l[e],u[e],5);if(t<0)throw Error(`posisi di luar rumah`);l[e]=(t%60+.5)*M,u[e]=((t/60|0)+.5)*M}m.push([c[e],l[e],u[e],d[e],f[e]])}if(h>s*.1)throw Error(`jalur tidak masuk akal`);let g=[],_=a();if(_>400)throw Error(`kejadian terlalu banyak`);let v=0;for(let e=0;e<_;e++){v+=a();let e=i(),t=i();if(e>=ce.length||t>31)throw Error(`kejadian salah`);g.push([v,ce[e],t])}return new I(m,g,Math.max(1,o))}var I=class{constructor(e,t,n){this.titik=e,this.kejadian=t,this.ke=n,this.akhir=e[e.length-1][0];let r=this.akhir+1;this.x=new Float32Array(r),this.z=new Float32Array(r),this.yaw=new Float32Array(r),this.f=new Uint8Array(r),this.lompat=new Uint8Array(r),this.ruang=new Int8Array(r);for(let t=0;t<e.length-1;t++){let[n,r,i,a,o]=e[t],[s,c,l,u]=e[t+1],d=s-n,f=w(a,u),p=Math.hypot(c-r,l-i)/(d/10)>5.5;for(let e=0;e<d;e++){let t=p?0:e/d,s=t*t*(3-2*t);this.x[n+e]=r+(c-r)*t,this.z[n+e]=i+(l-i)*t,this.yaw[n+e]=a+f*s,this.f[n+e]=o}p&&(this.lompat[s]=1)}let i=e[e.length-1];this.x[r-1]=i[1],this.z[r-1]=i[2],this.yaw[r-1]=i[3],this.f[r-1]=i[4],this.sem=new Int8Array(r).fill(-1);let a=-1,o=0,s=new Float32Array(f.length);for(let[e,n,i]of t)if(n===`sembunyi`&&i<f.length)a=i,o=e;else if(n===`keluar`&&a>=0){for(let t=o;t<Math.min(e,r);t++)this.sem[t]=a;s[a]+=e-o,a=-1}this.lamaSembunyi=s;let c=0;for(let e=1;e<s.length;e++)s[e]>s[c]&&(c=e);this.tempatSembunyi=s[c]>0?c:0;let l=0,u=0,d=0,p=0,m=this.yaw[0];for(let e=0;e<r;e++){if(this.ruang[e]=b(this.x[e],this.z[e]),e&&!this.lompat[e]){let t=Math.hypot(this.x[e]-this.x[e-1],this.z[e]-this.z[e-1]);p+=t,t<.02&&d++}this.f[e]&4&&u++,e%8==0&&(Math.abs(w(m,this.yaw[e]))>1.9&&l++,m=this.yaw[e])}this.sifat={menoleh:l,sembunyi:t.filter(e=>e[1]===`sembunyi`).length,lari:Math.round(u/10),diam:Math.round(d/10),jauh:Math.round(p),kaget:t.filter(e=>e[1]===`kaget`).length,menit:Math.round(r/10/60)}}sah(e){return e>=0&&e<=this.akhir&&!this.lompat[e]&&this.sem[e]<0&&this.ruang[e]>=0&&this.ruang[e]!==o.teras}},at=class{constructor(e,t){this.d=e,this.rek=t,this.x=3,this.z=2,this.yaw=0,this.mode=`gaib`,this.tampak=!1,this.senter=!0,this.jongkok=!1,this.laju=0,this.v=0,this.i=0,this.akhir=0,this.tMode=0,this.langkahSisa=0,this.jalur=null,this.curiga=0,this.diamPutar=0,this.gentar=0,this.ingat=null,this.jeda=6,this.noleh=0,this.riwayat=[],this.calon=[];let n=t;for(let e=0;e<n.akhir-80;e+=10){if(!n.sah(e))continue;let t=e,r=0;for(;t<n.akhir&&t-e<450&&n.sah(t+1);)Math.hypot(n.x[t+1]-n.x[t],n.z[t+1]-n.z[t])>.035&&r++,t++;t-e>=80&&r/(t-e)>.3&&this.calon.push([e,t,r/(t-e)])}}get ada(){return this.mode!==`gaib`}ganti(e){this.mode=e,this.tMode=0,e===`gaib`&&(this.tampak=!1,this.laju=0,this.v=0)}hilang(e=8){this.ganti(`gaib`),this.jalur=null,this.jeda=e,this.curiga=0}pilih(e,t=90){let n=null,r=0,i=this.calon;if(!i.length)return null;for(let a=0;a<t;a++){let t=i[Math.floor(this.d.rnd()*i.length)],a=e(t[0],t[1],t[2]);a>r&&(r=a,n=t)}return n}putar(e,t,n){t=Math.floor(t),this.i=e,this.akhir=t,this.tampak=n,this.diamPutar=0;let r=this.rek;this.x=r.x[e],this.z=r.z[e],this.yaw=r.yaw[e],this.ganti(`putar`),this.riwayat.push([e,t])}jalanKe(e,t,n,r=`gaib`){let i=this.d.pintuTerkunci(),a=F(this.x,this.z,e,t,i);return a?(this.jalur=a,this.jk=1,this.laju=n,this.lalu=r,!0):!1}langkahKaki(e,t){if(this.v+=(t-this.v)*Math.min(1,e*8),!(t<.15)&&(this.langkahSisa-=t*e,this.langkahSisa<=0)){let e=t>2;this.langkahSisa=e?.92:this.jongkok?.55:.7,this.d.bunyi(`langkah_ia`,this.x,this.z,e?1:this.jongkok?.3:.7,{ia:1})}}bukaSekitar(){for(let e of l){if(e===`blk`||e===`dpn`)continue;let t=this.d.pintu[e];if(t.target>.5||t.kunci)continue;let[n,r]=u(e);E(n,r,this.x,this.z)<.85&&this.d.aturPintu(e,1,`ia`)}}ikutiJalur(e,t){let n=this.jalur;if(!n||this.jk>=n.length)return!0;let r=t*e,i=this.x,a=this.z;for(;r>0&&this.jk<n.length;){let[e,t]=n[this.jk],i=e-this.x,a=t-this.z,o=Math.hypot(i,a);o<=r?(this.x=e,this.z=t,r-=o,this.jk++):(this.x+=i/o*r,this.z+=a/o*r,r=0)}let o=Math.hypot(this.x-i,this.z-a)/e;if(o>.1){let t=Math.atan2(-(this.x-i),-(this.z-a))+this.noleh;this.yaw+=w(this.yaw,t)*Math.min(1,e*7)}return this.bukaSekitar(),this.langkahKaki(e,o),this.jk>=n.length}hadap(e,t,n,r=5){this.yaw+=w(this.yaw,T(this.x,this.z,e,t))*Math.min(1,n*r)}langkah(e){let t=this.d,n=t.pemain,r=this.rek;this.tMode+=e,this.gentar=Math.max(0,this.gentar-e);let i=j(this.x,this.z,n.x,n.z,t.pintu,n.sembunyi<0),a=E(this.x,this.z,n.x,n.z);switch(this.los=i,this.dj=a,this.mode){case`gaib`:this.jeda-=e;break;case`putar`:{let n=Math.floor(this.i);this.i+=e*10;let i=Math.min(this.akhir,Math.floor(this.i)),a=Math.min(1,this.i-i);if(this.i>=this.akhir){this.selesaiPutar();break}let o=Math.min(i+1,this.akhir),s=r.x[i]+(r.x[o]-r.x[i])*a,c=r.z[i]+(r.z[o]-r.z[i])*a,d=Math.hypot(s-this.x,c-this.z)/e;this.x=s,this.z=c,this.yaw+=w(this.yaw,r.yaw[i])*Math.min(1,e*12),this.jongkok=!!(r.f[i]&1),this.bukaSekitar(),this.langkahKaki(e,Math.min(d,3.4));for(let[e,a,o]of r.kejadian)e>n&&e<=i&&t.kejadianIa(a,o);for(let e of l)if(t.pintu[e].kunci){let[n,r]=u(e);if(E(n,r,this.x,this.z)<.4){t.bunyi(`gagang`,n,r,.8),this.selesaiPutar();break}}break}case`jalan`:this.ikutiJalur(e,this.laju)&&(this.lalu===`gaib`?this.selesaiPutar():this.ganti(this.lalu));break;case`pergi`:{let r=this.ikutiJalur(e,this.laju);if(!i&&this.tMode>1.2&&a>3||r&&!i||this.tMode>14)this.hilang(this.jedaNanti||8);else if(r){let e=t.titikJauh(n.x,n.z);this.jalanKe(e[0],e[1],this.laju)||this.hilang(8)}break}case`tatap`:this.v*=.8,this.tMode>1.4&&this.hadap(n.x,n.z,e,1.5);break;case`mundur`:{let r=a||1,i={x:this.x+(this.x-n.x)/r*e*1.3,z:this.z+(this.z-n.z)/r*e*1.3};if(t.selesaikanIa(i),this.v=1,this.x=i.x,this.z=i.z,this.hadap(n.x,n.z,e,6),this.gentar=1,this.tMode>1.7){let e=t.titikJauh(n.x,n.z);this.jedaNanti=7,this.jalanKe(e[0],e[1],2.9)?this.ganti(`pergi`):this.hilang(8)}break}case`kejar`:{if(this.hitungJalur=(this.hitungJalur||0)-e,this.hitungJalur<=0&&this.ingat){this.hitungJalur=.3;let e=this.ingat;this.jalanKe(e[0],e[1],2.55,`kejar`)||this.mulaiCari()}let t=this.ikutiJalur(e,2.55);i&&n.sembunyi<0?(this.hadap(n.x,n.z,e,3),this.lepas=0):this.lepas=(this.lepas||0)+e,this.lepas>(t?1:3.2)&&this.mulaiCari();break}case`cari`:if(this.v*=.85,this.yaw+=Math.sin(this.tMode*1.7)*e*1.6,this.tMode>this.lamaCari){if(this.sisaCari-->0&&this.ingat){let[e,n]=t.titikDekat(this.ingat[0],this.ingat[1],3);if(this.jalanKe(e,n,1.35,`cari`)){this.ganti(`jalan`),this.lamaCari=1.6+t.rnd()*1.8;break}}let e=t.titikJauh(n.x,n.z);this.jedaNanti=5,this.jalanKe(e[0],e[1],1.5)?this.ganti(`pergi`):this.hilang(6)}break;case`tunggu`:a>3.1||!i?(this.hitungJalur=(this.hitungJalur||0)-e,this.hitungJalur<=0&&(this.hitungJalur=.5,this.jalanKe(4.9,11.6,1.2,`tunggu`)),this.ikutiJalur(e,1.15)):(this.v*=.85,this.hadap(n.x,n.z,e,3),this.sapa||(this.sapa=!0,t.bunyi(`ia_juga`,this.x,this.z,1,{y:1.6}),t.pancar(`teks`,{k:`ia_juga`})));break;case`ikut`:this.ikutiJalur(e,1.05)&&this.ganti(`lepas`);break;case`lepas`:this.v*=.9,this.pudar=Math.min(1,(this.pudar||0)+e/3.5)}}mulaiCari(){this.ganti(`cari`),this.jalur=null,this.lamaCari=1.4+this.d.rnd()*1.4,this.sisaCari=2,this.curiga=.3,this.d.rnd()<.6&&(this.d.bunyi(`ia_siapa`,this.x,this.z,.9,{y:1.6}),this.d.pancar(`teks`,{k:`ia_siapa`}))}selesaiPutar(){if(this.tampak&&this.los&&this.dj<12){let e=this.d.titikJauh(this.d.pemain.x,this.d.pemain.z);if(this.jedaNanti=7,this.jalanKe(e[0],e[1],1.35))return this.ganti(`pergi`)}this.hilang(this.d.babak>=3?3+this.d.rnd()*4:6+this.d.rnd()*7)}},ot=1.58,st=.92,L=.27,ct=[[`masuk`,0,`22.41`],[`daftar`,1,`22.46`],[`kunci_dpn`,1,`22.50`],[`keran`,1,`22.58`],[`kunci_blk`,1,`23.07`],[`jam`,1,`23.14`],[`lagi_dpn`,1,`23.21`],[`mcb`,2,`00.17`],[`keran2`,2,`00.31`],[`laci`,2,`00.46`],[`periksa`,2,`01.02`],[`jendela`,2,`01.33`],[`tatap`,3,`03.00`],[`telepon`,3,`03.04`],[`cari_kunci`,3,`03.08`],[`buka_dpn`,3,`03.44`],[`pilih`,4,`04.29`]],R=new Set([`lihat`,`tatap`,`sorot`,`kejar`,`tertangkap`,`sembunyi`,`tatap_mulai`]),z=Object.fromEntries(ct.map((e,t)=>[e[0],t])),lt=class{constructor({rekaman:e,mode:t=`biasa`,benih:n=1,mulai:r=0,bawaan:i=null}){this.rnd=D(n),this.mode=t,this.rek=e,this.pendengar=[],this.waktu=0,this.babak=0,this.tugas=0,this.tTugas=0,this.pemain={x:5.1,z:16.2,yaw:0,pitch:0,vx:0,vz:0,y:ot,jongkok:!1,lari:!1,senter:!1,punyaSenter:!1,sembunyi:-1,tenaga:1,lelah:!1,langkah:.3,senterMati:0,v:0},this.pintu=Object.fromEntries(l.map(e=>[e,{buka:0,target:0,kunci:e===`kbl`||e===`hub`}])),this.pintu.mnd.buka=this.pintu.mnd.target=1,this.lampu=p.map(e=>e.ruang===`tamu`||e.ruang===`lorong`),this.mcb=!0,this.padam=!1,this.tMcb=0,this.keran=!0,this.tv=!1,this.radio=!1,this.jendela=!1,this.teras=!0,this.hujan=!1,this.fajar=!1,this.lilin=!1,this.dering=!1,this.jamMati=!1,this.tDering=0,this.punya={daftar:!1,kunciKbl:!1,kunciDpn:!1},this.catatan=h.map(()=>!1),this.tertangkap=0,this.sorot=0,this.gelap=0,this.tekanan=0,this.tamat=null,this.tahan=0,this.sasaran=null,this.lihatIa=0,this.pernahLihat=!1,this.jadwal=[],this.lariKeluar=0,this.dikejar=0,this.kali={},this.momen=[],this.rekam=new le,this.jejak=[],this.tJejak=0,this.ia=new at(this,e),this.suaraJalur=se(this.pemain.x,this.pemain.z,this.pintu),this.tJalur=0,this.jendelaKunci=e.tempatSembunyi,i&&(this.rekam.s=i.s,this.rekam.k=i.k,this.rekam.t=i.s.length/10,this.catatan=i.catatan||this.catatan,this.tertangkap=i.tertangkap||0,this.sorot=i.sorot||0,this.waktu=i.waktu||0),r>=2&&this.lompatKe(r)}dengar(e){return this.pendengar.push(e),this}pancar(e,t={}){R.has(e)&&this.momen.push([this.jejak.length,e]);for(let n of this.pendengar)n(e,t)}bunyi(e,t,n,r=1,i={}){this.pancar(`bunyi`,{n:e,x:t,z:n,y:1,keras:r,...i})}nanti(e,t){this.jadwal.push([this.waktu+e,t])}ribut(e){let t=this.ia,n=this.pemain;if(this.babak!==3||!t.ada||this.tugas<z.cari_kunci)return;let r=this.suaraJalur[b(t.x,t.z)],i=r?r.n?r.d+E(r.ex,r.ez,t.x,t.z):E(n.x,n.z,t.x,t.z):99;i<e&&(t.ingat=[n.x,n.z],t.curiga=Math.min(1,t.curiga+.28*(1.3-i/e)),t.mode===`putar`&&t.curiga>.45&&(t.ganti(`jalan`),t.jalanKe(n.x,n.z,1.3,`cari`)||t.mulaiCari(),t.sisaCari=2,t.lamaCari=2))}pintuTerkunci(){let e=new Set;for(let t of l)this.pintu[t].kunci&&e.add(t);return e}selesaikanIa(e){k(e,.25,this.pintu)}titikJauh(e,t){let n=[3,2],r=-1;for(let i of[[3,1.4],[1.4,5],[3,13],[8.8,11],[9.2,2.1],[9,4.6],[5.9,7.5]]){let a=E(e,t,...i)+this.rnd()*2.5;a>r&&(r=a,n=i)}return n}titikDekat(e,t,n){for(let r=0;r<20;r++){let r=this.rnd()*6.283,i=1+this.rnd()*n,a=e+Math.cos(r)*i,s=t+Math.sin(r)*i;if(P(a,s)&&b(a,s)!==o.teras)return[a,s]}return[e,t]}aturPintu(e,t,n=`kamu`,r){let i=this.pintu[e];if(i.target===t)return;i.target=t,i.laju=r?9:n===`ia`?2.4:2.8;let[a,o]=u(e);this.bunyi(r?`pintu_banting`:t?this.rnd()<.5?`pintu_buka`:`pintu_buka2`:`pintu_tutup`,a,o,n===`ia`?.8:.7),n===`kamu`&&(this.rekam.kejadian(t?`pintu_buka`:`pintu_tutup`,l.indexOf(e)),this.ribut(5))}nyala(e){return this.lampu[e]&&this.mcb&&!this.padam}get beban(){return this.lampu.filter(Boolean).length}aturLampu(e,t,n=`kamu`){if(this.lampu[e]===t)return;this.lampu[e]=t;let r=p[e].sak;this.bunyi(`saklar`,r[0],r[2],.8),n===`kamu`&&this.rekam.kejadian(t?`lampu_nyala`:`lampu_mati`,e),t&&this.beban>3&&this.mcb&&!this.padam&&this.nanti(.7,()=>this.njeglek(`beban`))}njeglek(e){this.mcb&&(this.mcb=!1,this.teras=!1,this.lampu.fill(!1),this.tv=this.radio=!1,this.bunyi(`njeglek`,m.mcb[0],m.mcb[2],1.3,{y:1.6}),this.pancar(`padam`,{sebab:e}),e===`beban`&&this.pancar(`teks`,{k:`beban`}))}kejadianIa(e,t){let n=this.ia,r=b(n.x,n.z)===b(this.pemain.x,this.pemain.z),i=this.bunyi.bind(this);if(e===`lampu_nyala`&&p[t]&&this.beban<3&&!(this.babak===1&&r))this.aturLampu(t,!0,`ia`);else if(e===`lampu_mati`&&p[t]&&!(this.babak===1&&r))this.aturLampu(t,!1,`ia`);else if(e===`pintu_buka`&&l[t]&&!this.pintu[l[t]].kunci&&t>1)this.aturPintu(l[t],1,`ia`);else if(e===`pintu_tutup`&&l[t]&&t!==0){let[e,n]=u(l[t]);E(e,n,this.pemain.x,this.pemain.z)>.8&&this.aturPintu(l[t],0,`ia`)}else e===`keran`?i(`keran_putar`,m.keran[0],m.keran[2],.9):e===`laci`?i(`laci`,n.x,n.z,.9):e===`kunci`?i(`kunci`,n.x,n.z,.9):e===`kaget`?i(`kaget_ia`,n.x,n.z,.8,{y:1.6}):e===`mcb`&&i(`mcb_naik`,n.x,n.z,.8)}titikPintu(e){let t=c[e];if(this.pintu[e].buka<.5)return u(e);let n=t.e?t.b:t.a,r=(t.b-t.a)*.55;return t.s===`x`?[n,t.p+t.arah*r]:[t.p+t.arah*r,n]}interaksi(){let e=[],t=this.tugas,n=this.pemain,r=(t,n,r,i,a,o,s)=>e.push({id:t,x:n,y:r,z:i,k:a,f:o,tahan:s});for(let e of l){let i=this.pintu[e],[a,s]=this.titikPintu(e),c=(t,n,i)=>r(`pintu_`+e,a,1.15,s,t,n,i);if(e===`dpn`){if(t===z.masuk){i.target||c(`buka`,()=>this.aturPintu(e,1));continue}if(t===z.pilih){!this.ditahan&&this.ia.mode===`tunggu`&&c(`tahan_pintu`,()=>this.lepaskan(),3.2);continue}i.target?c(`tutup`,()=>this.aturPintu(e,0)):i.kunci?t===z.buka_dpn?c(`buka_kunci`,()=>this.bukaDepan(),6):c(`terkunci`,()=>this.gagangTerkunci(e)):c(`kunci`,()=>this.kunciLuar(e))}else e===`blk`?i.kunci?c(`terkunci`,()=>this.gagangTerkunci(e)):c(`kunci`,()=>this.kunciLuar(e)):i.kunci?e===`kbl`&&this.punya.kunciKbl?c(`buka_kunci1`,()=>{i.kunci=!1,this.bunyi(`kunci`,a,s),this.rekam.kejadian(`kunci`,5),this.nanti(.8,()=>this.aturPintu(e,1))}):e===`hub`&&b(n.x,n.z)===o.belakang&&t>z.periksa?c(`buka`,()=>{i.kunci=!1,this.aturPintu(e,1)}):c(`terkunci`,()=>this.gagangTerkunci(e)):c(i.target?`tutup`:`buka`,()=>this.aturPintu(e,+!i.target))}return p.forEach((e,t)=>r(`lampu`+t,...e.sak,this.lampu[t]&&this.mcb&&!this.padam?`matikan`:`nyalakan`,()=>{this.padam||!this.mcb?(this.bunyi(`saklar`,e.sak[0],e.sak[2],.8),this.pancar(`teks`,{k:this.padam?`padam_total`:`mcb_turun`})):this.aturLampu(t,!this.lampu[t])})),!this.punya.daftar&&t>=z.daftar&&r(`daftar`,...m.daftar,`ambil_daftar`,()=>{this.punya.daftar=!0,n.punyaSenter=!0,n.senter=!0,this.bunyi(`kertas`,n.x,n.z),this.bunyi(`senter`,n.x,n.z),this.pancar(`daftar`),this.maju(`daftar`)}),this.keran&&r(`keran`,...m.keran,`putar_keran`,()=>{this.keran=!1,this.bunyi(`keran_putar`,m.keran[0],m.keran[2]),this.rekam.kejadian(`keran`),(t===z.keran||t===z.keran2)&&this.maju(ct[t][0])}),!this.mcb&&!this.padam&&r(`mcb`,...m.mcb,`naikkan_mcb`,()=>{this.mcb=!0,this.lampu[ut.lorong]=this.lampu[ut.gudang]=!0,this.bunyi(`mcb_naik`,m.mcb[0],m.mcb[2],1.2),this.rekam.kejadian(`mcb`),this.pancar(`nyala`),t===z.mcb&&this.maju(`mcb`)}),t===z.jam&&r(`jam`,...m.jam,`putar_jam`,()=>{this.jamMati=!1,this.maju(`jam`)},4.6),this.dering&&r(`telepon`,...m.telepon,`angkat`,()=>{this.dering=!1,this.bunyi(`gagang`,m.telepon[0],m.telepon[2]),this.pancar(`pesan`,{k:`rin4`,telepon:1}),t===z.telepon&&this.nanti(10.5,()=>this.maju(`telepon`))}),t===z.laci&&r(`laci`,...m.laci,`buka_laci`,()=>{this.punya.kunciKbl=!0,this.bunyi(`laci`,m.laci[0],m.laci[2]),this.nanti(.7,()=>this.bunyi(`ambil_kunci`,n.x,n.z)),this.rekam.kejadian(`laci`),this.maju(`laci`)}),t===z.periksa&&r(`dinding_daftar`,...m.dinding_daftar,`baca`,()=>{this.pancar(`baca`,{id:`dinding`}),this.maju(`periksa`)}),this.jendela&&r(`jendela`,...m.jendela,`tutup_jendela`,()=>{this.jendela=!1,this.bunyi(`jendela_tutup`,m.jendela[0],m.jendela[2]),this.rekam.kejadian(`jendela`),t===z.jendela&&this.maju(`jendela`)}),this.tv&&r(`tv`,...m.tv,`matikan_tv`,()=>{this.tv=!1,this.bunyi(`saklar`,m.tv[0],m.tv[2]),this.rekam.kejadian(`tv`)}),this.radio&&r(`radio`,...m.radio,`matikan_radio`,()=>{this.radio=!1,this.bunyi(`saklar`,m.radio[0],m.radio[2])}),h.forEach((e,i)=>{!this.catatan[i]&&t>=z.daftar&&r(`catatan`+i,...e,`baca`,()=>{this.catatan[i]=!0,this.bunyi(`kertas`,n.x,n.z),this.pancar(`baca`,{id:i})})}),t===z.cari_kunci&&r(`kunci_dpn`,...f[this.jendelaKunci].kunci,`ambil_kunci`,()=>{this.punya.kunciDpn=!0,this.bunyi(`ambil_kunci`,n.x,n.z),this.maju(`cari_kunci`)}),t>z.daftar&&t<z.pilih&&f.forEach((e,n)=>{(t!==z.cari_kunci||n!==this.jendelaKunci)&&r(`sembunyi`+n,e.mata[0]*.6+e.masuk[0]*.4,e.jenis===`lemari`?1.2:.55,e.mata[2]*.6+e.masuk[1]*.4,`sembunyi`,()=>this.masukSembunyi(n))}),e}cariSasaran(){let e=this.pemain;if(e.sembunyi>=0)return{id:`keluar`,k:`keluar_sembunyi`,f:()=>this.keluarSembunyi()};let t=null,n=1e9,r=Math.cos(e.pitch),i=-Math.sin(e.yaw)*r,a=Math.sin(e.pitch),o=-Math.cos(e.yaw)*r;for(let r of this.interaksi()){let s=r.x-e.x,c=r.y-e.y,l=r.z-e.z,u=Math.hypot(s,l),d=Math.hypot(s,c,l);if(u>1.75||d>2.3)continue;let f=(s*i+c*a+l*o)/(d||1);if(f<(u<.7?.72:.86)-(this.bantu||0))continue;let p=(1-f)*6+d*.22;if(p>=n)continue;let m=Math.max(0,1-.28/(u||1));(r.id.startsWith(`pintu`)||j(e.x,e.z,e.x+s*m,e.z+l*m,this.pintu,!0))&&(t=r,n=p)}return t}gagangTerkunci(e){let[t,n]=u(e);this.bunyi(`pintu_terkunci`,t,n),this.pancar(`teks`,{k:e===`kbl`?`perlu_kunci`:e===`dpn`&&this.tugas>=z.cari_kunci?`kunci_hilang`:`sudah_terkunci`})}kunciLuar(e){this.pintu[e].kunci=!0;let[t,n]=u(e);this.bunyi(`kunci`,t,n),this.rekam.kejadian(`kunci`,l.indexOf(e)),e===`dpn`&&this.tugas===z.kunci_dpn?this.maju(`kunci_dpn`):e===`dpn`&&this.tugas===z.lagi_dpn?this.maju(`lagi_dpn`):e===`blk`&&this.tugas===z.kunci_blk&&this.maju(`kunci_blk`)}masukSembunyi(e){let t=this.pemain,n=f[e];t.sembunyi=e,t.vx=t.vz=0,t.senterLama=t.senter,t.senter=!1,this.bunyi(n.jenis===`lemari`?`lemari_buka`:`kain`,t.x,t.z,.7),n.jenis===`lemari`&&this.nanti(.9,()=>this.bunyi(`lemari_tutup`,t.x,t.z,.6)),this.rekam.kejadian(`sembunyi`,e),this.pancar(`sembunyi`,{i:e});let r=this.ia;this.ketahuan=this.babak===3&&r.mode===`kejar`&&r.los&&r.dj<5}keluarSembunyi(){let e=this.pemain,t=f[e.sembunyi];this.bunyi(t.jenis===`lemari`?`lemari_buka`:`kain`,e.x,e.z,.6),this.rekam.kejadian(`keluar`,e.sembunyi),e.sembunyi=-1,e.x=t.masuk[0],e.z=t.masuk[1],e.senter=!!e.senterLama,this.pancar(`keluar`)}klikSenter(){let e=this.pemain;if(!(!e.punyaSenter||e.sembunyi>=0)){if(e.senterMati>0)return this.bunyi(`senter`,e.x,e.z,.5);e.senter=!e.senter,this.bunyi(`senter`,e.x,e.z,.7)}}maju(e){if(ct[this.tugas][0]!==e)return;this.tugas++,this.tTugas=0,this.kali={},this.bunyi(`coret`,this.pemain.x,this.pemain.z,.5);let t=ct[this.tugas];if(!t)return;let n=t[1],r=n!==this.babak&&n<4;r&&(this.babak=n),this.pancar(`tugas`,{id:t[0],selesai:e}),r&&this.pancar(`babak`,{b:n}),this.masukTugas(t[0])}masukTugas(e){let t=this.ia;if((e===`kunci_dpn`&&this.pintu.dpn.kunci||e===`keran`&&!this.keran||e===`kunci_blk`&&this.pintu.blk.kunci)&&this.nanti(1.1,()=>this.maju(e)),e===`daftar`&&(t.jeda=9),e===`keran`&&this.nanti(4,()=>{this.babak===1&&(t.jeda=0)}),e===`kunci_blk`&&this.nanti(5,()=>{this.tugas===z.kunci_blk&&(this.tv=!0,this.bunyi(`saklar`,m.tv[0],m.tv[2]))}),e===`lagi_dpn`){let e=this.pintu.dpn;e.kunci=!1,this.bunyi(`kunci`,5.1,14,1.3),this.nanti(1.5,()=>{this.aturPintu(`dpn`,1,`ia`),this.pancar(`teks`,{k:`depan_terbuka`})}),this.nanti(6,()=>{this.tugas===z.lagi_dpn&&!this.tv&&(this.radio=!0)})}e===`mcb`&&(this.hujan=!0,this.njeglek(`alur`),t.hilang(20),this.bunyi(`guntur2`,6,20,1.2,{jauh:1}),this.nanti(3.5,()=>this.pancar(`pesan`,{k:`rin2`}))),e===`keran2`&&(this.nanti(2.2,()=>this.lintas()),this.nanti(9,()=>{this.tugas===z.keran2&&(this.keran=!0,this.bunyi(`keran_putar`,m.keran[0],m.keran[2],1.2))})),e===`laci`&&(t.jeda=Math.min(t.jeda,5),this.nanti(3,()=>this.bunyi(`piring`,3.4,2,1))),e===`periksa`&&this.nanti(2,()=>this.bunyi(`kursi`,9.2,7,1.1)),e===`jendela`&&(this.nanti(4,()=>this.pancar(`pesan`,{k:`rin3`})),this.nanti(1,()=>{this.jendela=!0,this.bunyi(`jendela_banting`,m.jendela[0],m.jendela[2],1.4)}),t.jeda=16),e===`tatap`&&(t.hilang(99),this.padam=!0,this.lampu.fill(!1),this.tv=this.radio=!1,this.lilin=!0,this.bunyi(`njeglek`,m.mcb[0],m.mcb[2],1.2),this.bunyi(`jam_dentang`,m.jam[0],m.jam[2],1.1),this.pancar(`padam`,{sebab:`total`})),e===`telepon`&&(t.hilang(14),this.nanti(3,()=>{this.dering=!0})),e===`cari_kunci`&&(this.pancar(`coretan`),t.hilang(5)),e===`buka_dpn`&&(t.jeda=Math.min(t.jeda,3))}lintas(){let e=this.ia;this.tugas!==z.keran2||e.ada||(e.x=3.4,e.z=1.4,e.tampak=!0,e.senter=!0,e.jalanKe(2.4,12.9,1.25)&&(e.ganti(`jalan`),e.lintasan=!0))}kilasan(){let e=this.ia,t=this.pemain;if(this.babak!==2||e.mode!==`gaib`||this.gelap>0||t.sembunyi>=0||(this.nKilas||0)>=2||this.waktu-(this.tKilas??-99)<45)return!1;let n=null,r=9;for(let[e,i]of[[6,4.2],[6,5],[6,8.8],[2.2,8.7],[1.6,13.2],[3,13.2],[5.8,10.6],[1.3,4.6],[3.3,1.3],[6.1,2],[8.8,11.2],[6.1,1.2]]){let a=E(e,i,t.x,t.z),o=Math.abs(w(t.yaw,T(t.x,t.z,e,i)));if(a<3.4||a>10.5||o>.5||!j(e,i,t.x,t.z,this.pintu))continue;let s=o*2+Math.abs(a-6)*.1;s<r&&(r=s,n=[e,i])}if(!n)return!1;this.nKilas=(this.nKilas||0)+1,this.tKilas=this.waktu;let i=e.jeda;return Object.assign(e,{x:n[0],z:n[1],yaw:T(n[0],n[1],t.x,t.z),tampak:!0,senter:!1,v:0}),e.ganti(`kilas`),this.pancar(`kilas`),this.nanti(.5,()=>{e.mode===`kilas`&&(e.senter=!0,e.hilang(Math.max(i,7)))}),!0}datang(){let e=this.ia,t=this.pemain;if(!(e.ada&&e.mode!==`putar`)&&!(this.kali.datang>2)){if(this.kali.datang=(this.kali.datang||0)+1,!e.ada){let n=[[1.4,5],[6,4.6],[3,1.4],[8.8,11.2],[3.3,5.2],[6,7.4]].filter(e=>!j(...e,t.x,t.z,this.pintu)&&E(...e,t.x,t.z)>4);if(!n.length)return;let r=n[Math.floor(this.rnd()*n.length)];e.x=r[0],e.z=r[1]}e.tampak=!0,e.senter=!0,e.ingat=[t.x,t.z],e.jalanKe(t.x,t.z-.6,1.45,`cari`)&&(e.ganti(`jalan`),e.sisaCari=2,e.lamaCari=1.5,this.bunyi(`ia_siapa`,e.x,e.z,.9,{y:1.6}),this.pancar(`teks`,{k:`ia_siapa`}))}}bukaDepan(){this.pintu.dpn.kunci=!1,this.fajar=!0,this.hujan=!1,this.bunyi(`kunci`,5.1,14,1.2),this.aturPintu(`dpn`,1),this.rekam.kejadian(`kunci`,0);let e=this.ia;if(!e.ada){let t=this.titikJauh(this.pemain.x,this.pemain.z);e.x=t[0],e.z=t[1]}e.tampak=!0,e.curiga=0,e.jalur=null,e.ganti(`tunggu`),this.maju(`buka_dpn`)}lepaskan(){this.ditahan=!0,this.pancar(`berdua`);let e=this.ia;e.jalur=F(e.x,e.z,5.1,15.4)||[[e.x,e.z]],e.jalur.push([5.1,16.6]),e.jk=1,e.ganti(`ikut`),e.senter=!1}tangkap(){let e=this.ia,t=this.pemain;this.gelap>0||this.tamat||(this.tertangkap++,this.rekam.kejadian(`tertangkap`),this.pancar(`tertangkap`,{n:this.tertangkap,x:e.x,z:e.z}),this.gelap=4.2,t.sembunyi>=0&&(t.sembunyi=-1),this.mode===`biasa`&&this.tertangkap>=3?(this.nanti(3.4,()=>this.selesai(`tertinggal`)),this.habis=!0):this.nanti(2.2,()=>{let n=[[2.9,13.2],[1.4,5.2],[3.3,1.35],[8.9,11.2]].filter(n=>E(...n,e.x,e.z)>4.5&&E(...n,t.x,t.z)>2),r=n.length?n[Math.floor(this.rnd()*n.length)]:[2.9,13.2];t.x=r[0],t.z=r[1],t.yaw=this.rnd()*6,t.pitch=0,t.senter=t.punyaSenter,t.senterMati=0,this.pancar(`pindah`,{yaw:t.yaw}),e.hilang(15),this.tekanan=0}))}selesai(e){this.tamat||(this.tamat=e,this.pancar(`tamat`,{akhir:e}))}tinggal(e){let t=this.ia,n=this.pemain;if(e<4e3||this.babak<2||this.tugas===z.tatap||this.tugas>=z.pilih||this.gelap>0||this.tamat||t.lintasan)return!1;for(let e=0;e<40;e++){let[e,r]=this.titikDekat(n.x,n.z,6.5);if(E(e,r,n.x,n.z)<4||j(e,r,n.x,n.z,this.pintu)||this.pintu.kbl.kunci&&b(e,r)===o.belakang)continue;t.x=e,t.z=r,t.tampak=!0,t.ingat=null;let i=this.titikJauh(n.x,n.z);if(t.jalanKe(i[0],i[1],1.1))return t.ganti(`jalan`),this.bunyi(`langkah_ia`,e,r,1,{ia:1}),!0}return!1}lompatKe(e){let t=this.pemain;this.punya.daftar=!0,t.punyaSenter=t.senter=!0,this.keran=!1,this.pintu.dpn.kunci=this.pintu.blk.kunci=!0,t.x=5.2,t.z=12.6,t.yaw=0,this.teras=!1,this.babak=e,this.tugas=e===2?z.mcb:z.tatap,this.lanjutan=!0,e===3&&(this.punya.kunciKbl=!0,this.pintu.kbl.kunci=!1,t.x=9.3,t.z=12.9,this.hujan=!0)}mulaiLanjutan(){this.lanjutan&&(this.lanjutan=!1,this.pancar(`tugas`,{id:ct[this.tugas][0]}),this.pancar(`babak`,{b:this.babak}),this.masukTugas(ct[this.tugas][0]))}sutradara(e){let t=this.ia,n=this.pemain,r=t.rek,i=this.tugas,a=t.ada&&t.tampak?C(1-t.dj/9,0,1)*(t.los?1:.55):0,s=t.mode===`kejar`?1:a;if(this.tekanan+=(s-this.tekanan)*Math.min(1,e*(s>this.tekanan?1.6:.25)),this.jenuh=C((this.jenuh||0)+(this.tekanan>.5?e/22:-e/30),0,1),this.babak===1&&t.mode===`putar`){let e=this.suaraJalur[b(t.x,t.z)],n=e&&e.n?e.d+E(e.ex,e.ez,t.x,t.z):t.dj;if((t.los||n<2.9)&&(t.hilang(10+this.rnd()*10),this.rnd()<.35&&!this.kali.bisik)){this.kali.bisik=1;let e=t.x,n=t.z;this.nanti(1.6,()=>{this.bunyi(`ia_siapa`,e,n,.55,{y:1.5})})}}if(i===z.tatap)return this.adeganTatap(e);if(t.mode!==`gaib`||t.jeda>0||this.gelap>0||i>=z.pilih||i<z.kunci_dpn||i===z.mcb||i===z.jam||i===z.lagi_dpn||i===z.telepon)return;let c=this.pintu.kbl.kunci,l=this.pintu.hub.kunci,u=b(n.x,n.z),d=this.titikTugas(),f=t.pilih((e,i,a)=>{let s=r.x[e],f=r.z[e],p=E(s,f,n.x,n.z);if(p<4.2||j(s,f,n.x,n.z,this.pintu)||r.ruang[e]===u)return-1;let m=99,h=99,g=0,_=r.ruang[e],v=Math.min(i,e+350);for(let t=e;t<v;t+=5){let i=r.ruang[t];if(c&&i===o.belakang||l&&(_===o.belakang&&i===o.depan||_===o.depan&&i===o.belakang))return t-e>90&&this.babak===1?1:-1;i!==_&&(g++,_=i);let a=E(r.x[t],r.z[t],n.x,n.z);if(a<m&&(m=a),d){let e=E(r.x[t],r.z[t],d[0],d[1]);e<h&&(h=e)}}let y=t.riwayat.some(t=>Math.abs(t[0]-e)<150)?.35:1;if(this.babak===1)return(1+a*2+g*.3+C((m-3)/4,0,1)*2+ +(p<11))*y;let b=this.jenuh>.55?7:2.4;return(1+a*2+Math.min(g,4)*.5+3*Math.exp(-((m-b)**2)/5)+(this.jenuh<.55?1.6*Math.exp(-h*h/6):0))*y});f?(t.putar(f[0],Math.min(f[1],f[0]+(this.babak===1?160+this.rnd()*120:260+this.rnd()*150)),this.babak>=2),this.babak===1&&(t.jumlah=(t.jumlah||0)+1,t.jumlah===2&&this.nanti(5,()=>{t.mode===`putar`&&this.bunyi(`ia_daftar`,t.x,t.z,.6,{y:1.5})}))):t.jeda=2}titikTugas(){let e=ct[this.tugas][0];return{keran:[10.9,1.7],keran2:[10.9,1.7],kunci_blk:[1.7,.6],laci:[5.9,1],periksa:[7.6,7.8],jendela:[9.5,13.4],cari_kunci:f[this.jendelaKunci].masuk,buka_dpn:[5.1,13.4],kunci_dpn:[5.1,13.4],lagi_dpn:[5.1,13.4]}[e]}adeganTatap(e){let t=this.ia,n=this.pemain,r=this.kali;if(r.siap)r.t+=e,r.t>2.6&&!r.toleh&&(r.toleh=1,this.pancar(`tatap`),this.rekam.kejadian(`kaget`)),(r.t>5.6||r.toleh&&t.dj<2.2)&&(this.bunyi(`ia_siapa`,t.x,t.z,1.1,{y:1.6}),this.pancar(`teks`,{k:`ia_siapa`}),n.senterMati=2.2,this.pancar(`kedip`),this.maju(`tatap`));else{if(this.tTugas<9)return;let i=(e,i)=>{t.x=e,t.z=i,t.tampak=!0,t.senter=!0,t.yaw=T(n.x,n.z,e,i),t.ganti(`tatap`),r.siap=1,r.t=0,this.pancar(`tatap_mulai`),this.bunyi(`langkah_ia`,e,i,.9,{ia:1})};if(n.sembunyi>=0){r.sem=(r.sem||0)+e,r.sem>14&&i(...f[n.sembunyi].masuk);return}if(this.tTugas>40){let e=null,t=99;for(let r=.5;r<12;r+=.4)for(let i=.5;i<13.8;i+=.4){let a=E(r,i,n.x,n.z);if(a<1.7||a>7||!P(r,i)||!j(r,i,n.x,n.z,this.pintu))continue;let o=Math.abs(a-3.6)+Math.abs(w(n.yaw,T(n.x,n.z,r,i)))*.8;o<t&&(t=o,e=[r,i])}if(e){i(...e);return}}let a=b(n.x,n.z);for(let[e,t]of[[6,5],[6,8.6],[2.2,8.7],[1.6,13.2],[3,13.2],[5.8,10.6],[1.3,4.6],[3.3,1.3],[6.1,2]]){let r=E(e,t,n.x,n.z);if(!(r<3.6||r>9.5||!j(e,t,n.x,n.z,this.pintu))&&!(Math.abs(w(n.yaw,T(n.x,n.z,e,t)))>.75&&this.tTugas<45)&&a!==o.gudang&&a!==o.mandi){i(e,t);return}}}}indra(e){let t=this.ia,n=this.pemain;if(this.babak!==3||this.tugas<z.cari_kunci||this.tugas>=z.pilih||!t.ada||[`mundur`,`pergi`,`tatap`].includes(t.mode))return;if(n.sembunyi>=0){let r=f[n.sembunyi];this.ketahuan&&E(t.x,t.z,...r.masuk)<1?(this.ketahuan=!1,this.tangkap()):t.mode===`kejar`&&!this.ketahuan&&t.mulaiCari(),t.curiga=Math.max(0,t.curiga-e*.2);return}let r=Math.abs(w(t.yaw,T(t.x,t.z,n.x,n.z))),i=(n.senterNyala?8.5:5.2)*(n.jongkok?.62:1);t.los&&t.dj<i&&(r<1.05||t.dj<1.3)?(t.curiga+=e*(t.dj<2.5?3:1.35*(1.25-t.dj/i)),t.ingat=[n.x,n.z]):t.curiga-=e*.12,t.curiga=C(t.curiga,0,1),t.curiga>=1&&t.mode!==`kejar`&&(t.ganti(`kejar`),t.lepas=0,t.hitungJalur=0,this.dikejar++,this.pancar(`kejar`),this.bunyi(this.rnd()<.5?`ia_pergi`:`ia_jangan`,t.x,t.z,1,{y:1.6})),t.mode===`kejar`&&t.los&&(t.ingat=[n.x,n.z])}langkah(e,t){if(this.tamat)return;this.waktu+=e,this.tTugas+=e;let n=this.pemain,r=this.ia;for(let e=0;e<this.jadwal.length;e++)this.jadwal[e][0]<=this.waktu&&(0,this.jadwal.splice(e--,1)[0][1])();this.gelap>0&&(this.gelap=this.habis?9:Math.max(0,this.gelap-e)),n.yaw=t.yaw,n.pitch=t.pitch,n.senterMati=Math.max(0,n.senterMati-e),n.senterNyala=n.senter&&n.senterMati<=0;let i=0,a=0,o=0;if(n.sembunyi<0&&this.gelap<=0){n.jongkok=!!t.jongkok;let e=Math.hypot(t.maju,t.samping),r=e>1?1/e:1;n.lari=!!t.lari&&!n.jongkok&&e>.4&&t.maju>-.2&&!n.lelah&&this.tugas>0,o=n.lari?3.05:n.jongkok?.95:1.75;let s=Math.sin(n.yaw),c=Math.cos(n.yaw),l=t.maju*r*o*(t.maju<0?.8:1),u=t.samping*r*o;i=-s*l+c*u,a=-c*l-s*u}else n.lari=!1;n.lari?(n.tenaga-=e/6.5,n.tenaga<=0&&(n.lelah=!0,n.tenaga=0,this.pancar(`lelah`))):(n.tenaga=Math.min(1,n.tenaga+e/9),n.lelah&&n.tenaga>.35&&(n.lelah=!1));let s=Math.min(1,e*11);n.vx+=(i-n.vx)*s,n.vz+=(a-n.vz)*s;let c=n.x,d=n.z;n.x+=n.vx*e,n.z+=n.vz*e,n.sembunyi<0&&k(n,L,this.pintu),this.tugas>z.masuk&&this.tugas<z.pilih&&n.z>13.7&&(n.z=13.7),n.z<.3&&(n.z=.3),n.v=Math.hypot(n.x-c,n.z-d)/e,n.y+=((n.jongkok?st:ot)-n.y)*Math.min(1,e*9),n.v>.3&&(n.langkah-=n.v*e,n.langkah<=0&&(n.langkah=n.lari?1:n.jongkok?.55:.74,this.bunyi(n.z>14?`langkah_teras`:`langkah_kamu`,n.x,n.z,n.lari?.9:n.jongkok?.18:.45,{kamu:1}),this.ribut(n.lari?8:n.jongkok?.9:3.4)));for(let t of l){let r=this.pintu[t];if(r.buka!==r.target){let i=(r.laju||2.6)*e;if(r.buka=r.buka<r.target?Math.min(r.target,r.buka+i):Math.max(r.target,r.buka-i),r.buka<.6&&r.target<r.buka){let[e,i]=u(t);E(e,i,n.x,n.z)<.42&&(r.target=1)}}}this.tugas===z.masuk&&n.z<13.3&&this.maju(`masuk`),this.sasaran=this.gelap>0?null:this.cariSasaran();let p=this.sasaran;if(p&&p.tahan){if(t.pakaiTahan){if(this.tahanId!==p.id&&(this.tahanId=p.id,this.tahan=this.simpanTahan?.[p.id]||0),this.tahan+=e,p.k===`putar_jam`){this.jamMati=!0;let e=Math.floor(this.tahan/.62);e!==this.klikKunci&&(this.klikKunci=e,this.bunyi(`kunci`,p.x,p.z,.45,{y:2}),e===3||e===4||e===5)&&this.bunyi(`langkah_ia`,2.4+e*.25,7.4,.9,{ia:1})}if(p.k===`buka_kunci`){let e=Math.floor(this.tahan/1.1);e!==this.klikKunci&&(this.klikKunci=e,this.bunyi(`pintu_terkunci`,p.x,p.z,.8),this.ribut(16),e===2&&this.datang())}this.tahan>=p.tahan?(this.tahan=0,this.simpanTahan={},p.f()):(this.simpanTahan||={})[p.id]=this.tahan}else this.tahanId===p.id&&(this.tahan=Math.max(0,this.tahan-e*.5),(this.simpanTahan||={})[p.id]=this.tahan)}else this.tahan=0,this.tahanId=null,p&&t.pakai&&p.f();(this.tJalur-=e)<=0&&(this.tJalur=.15,this.suaraJalur=se(n.x,n.z,this.pintu)),this.dering&&(this.tDering-=e)<=0&&(this.tDering=3.6,this.bunyi(`telepon`,m.telepon[0],m.telepon[2],1.2)),r.langkah(e),this.sutradara(e),this.indra(e),r.mode!==`jalan`&&(r.lintasan=!1);let h=Math.abs(w(n.yaw,T(n.x,n.z,r.x,r.z)));if(r.ada&&r.tampak&&r.los&&r.dj<9&&h<.6&&this.gelap<=0?(this.lihatIa+=e,this.lihatIa>.12&&!this.sedangLihat&&(this.sedangLihat=!0,this.rekam.kejadian(`kaget`),this.pancar(`lihat`,{pertama:!this.pernahLihat,d:r.dj}),this.pernahLihat=!0)):(this.lihatIa=0,r.ada&&r.los||(this.sedangLihat=!1)),this.babak===3&&this.tugas>=z.cari_kunci&&this.tugas<z.pilih&&n.senterNyala&&r.ada&&r.los&&r.dj<6.5&&h<.2&&Math.abs(n.pitch)<.5&&![`mundur`,`pergi`].includes(r.mode)?(this.tSorot=(this.tSorot||0)+e,this.tSorot>.35&&(this.tSorot=0,this.sorot++,r.jalur=null,r.curiga=0,r.ganti(`mundur`),n.senterMati=Math.min(18,7+this.sorot*2.5),this.pancar(`sorot`,{n:this.sorot}),this.bunyi(`kaget_ia`,r.x,r.z,1.1,{y:1.6}),this.nanti(.8,()=>this.bunyi(`ia_sorot`,r.x,r.z,1,{y:1.6})),this.pancar(`teks`,{k:`ia_sorot`}))):this.tSorot=0,r.ada&&r.tampak&&this.gelap<=0&&n.sembunyi<0&&this.babak>=2&&this.tugas<z.pilih&&this.tugas!==z.tatap&&![`mundur`,`pergi`].includes(r.mode)&&r.dj<(r.mode===`kejar`?.85:.62)&&r.los?(this.tKontak=(this.tKontak||0)+e)>(r.mode===`kejar`?.1:.3)&&(this.tKontak=0,this.tangkap()):this.tKontak=0,this.tugas===z.pilih&&(this.ditahan?r.mode===`lepas`&&r.pudar>=1&&!this.kali.akhir&&(this.kali.akhir=1,this.nanti(1.2,()=>this.selesai(`berdua`))):n.z>15.1&&(this.aturPintu(`dpn`,0,`ia`,!0),this.nanti(1.8,()=>this.selesai(`sendiri`)),this.ditahan=!0,r.hilang(99))),n.sembunyi>=0){let t=f[n.sembunyi];this.rekam.catat(e,{x:t.masuk[0],z:t.masuk[1],yaw:n.yaw,jongkok:t.jenis!==`lemari`,senter:!1,lari:!1})}else this.rekam.catat(e,{x:n.x,z:n.z,yaw:n.yaw,jongkok:n.jongkok,senter:n.senterNyala,lari:n.lari});if((this.tJejak-=e)<=0){this.tJejak+=.1;let e=0,t=0;for(let t=0;t<8;t++)this.nyala(t)&&(e|=1<<t);l.forEach((e,n)=>{this.pintu[e].buka>.5&&(t|=1<<n)}),this.jejak.push([n.x,n.z,n.yaw,n.y,+!!n.senterNyala,r.x,r.z,r.yaw,r.ada?r.tampak?2:1:0,e,t,this.tugas,n.sembunyi,+!!this.padam])}}},ut=Object.fromEntries(p.map((e,t)=>[e.ruang,t])),B=e=>document.querySelector(e),V=(e,t={},...n)=>{let r=document.createElement(e);for(let e in t)e===`klik`?r.addEventListener(`click`,t[e]):e===`kelas`?r.className=t[e]:e===`html`?r.innerHTML=t[e]:t[e]!==void 0&&t[e]!==!1&&r.setAttribute(e,t[e]===!0?``:t[e]);return r.append(...n.flat().filter(e=>e!=null&&e!==!1)),r},dt={sensitif:1,balikY:!1,suara:.9,musik:.8,terang:1.1,teks:!0,bunyi:!1,kilat:!0,goyang:!0,mutu:2,bahasa:null,mode:`biasa`},ft=(e,t)=>{try{let n=localStorage.getItem(`kiriman.`+e);return n==null?t:JSON.parse(n)}catch{return t}},pt=(e,t)=>{try{t==null?localStorage.removeItem(`kiriman.`+e):localStorage.setItem(`kiriman.`+e,JSON.stringify(t))}catch{}},mt=ft,ht=class{constructor(){this.jadwal=[],this.hp=this.sentuh=matchMedia(`(pointer: coarse)`).matches;let t=ft(`setelan`,{});this.setel={...dt,mutu:2,...t&&typeof t==`object`?t:{}},this.hp&&!this.setel.mutuPilih&&(this.setel.mutu=navigator.deviceMemory<=3||ft(`mutuHp`,1)===0?0:1),e[this.setel.bahasa]||(this.setel.bahasa=/^(id|ms|jv|su)/i.test(navigator.language)?`id`:`en`),this.panel=B(`#panel`),this.terap(),document.body.classList.toggle(`sentuhan`,this.sentuh),document.body.classList.toggle(`hp`,this.hp)}setSentuh(e){this.sentuh!==e&&(this.sentuh=e,document.body.classList.toggle(`sentuhan`,e),B(`#sentuh`).classList.toggle(`sembunyi`,!e||B(`#hud`).classList.contains(`sembunyi`)))}get L(){return e[this.setel.bahasa]}terap(){document.documentElement.lang=this.setel.bahasa;let e=this.L.ui.ajar;B(`#aJalan`).textContent=e.jalan,B(`#aLihat`).textContent=e.lihat;for(let t of[`sPakai`,`sSenter`,`sJongkok`,`sJeda`])B(`#`+t).setAttribute(`aria-label`,e[t]),B(`#`+t).dataset.nama=e[t]}pesan(e,t,n){this.tampil(V(`section`,{kelas:`tengah`},V(`div`,{kelas:`kotak`},V(`p`,{style:`margin-bottom:16px`},e),V(`button`,{kelas:`utama`,"data-awal":!0,klik:n},t))))}ajar(e){B(`#sentuh`).classList.toggle(`ajar`,e)}ubah(e,t){this.setel[e]=t,e===`mutu`&&(this.setel.mutuPilih=!0),pt(`setelan`,this.setel),this.terap(),this.saatUbah?.(e,t)}bersih(){this.panel.replaceChildren()}tampil(e,t=!0){this.panel.replaceChildren(e),t&&setTimeout(()=>e.querySelector(`[data-awal]`)?.focus({preventScroll:!0}),30)}memuat(e){this.m||(this.m=V(`div`,{id:`muat`},V(`span`,{},this.L.ui.memuat),V(`i`)),this.panel.replaceChildren(this.m)),this.m.style.setProperty(`--k`,Math.round(e*100)+`%`),this.m.lastChild.style.setProperty(`--k`,Math.round(e*100)+`%`)}kode(e){let t=V(`div`,{kelas:`kode`,"aria-hidden":`true`});for(let n=0;n<46;n++){let r=e.charCodeAt((n*37+9)%e.length);t.append(V(`i`,{style:`flex:${1+r%4}`}),V(`u`,{style:`width:${1+(r>>2)%4}px`}))}return t}judul(e){let n=this.L,r=n.ui,i=e.rek.sifat,a=t=>V(`button`,{"aria-pressed":String(this.setel.mode===t),klik:()=>{this.ubah(`mode`,t),this.judul(e)}},r[t],V(`small`,{},r[t+`K`]));this.tampil(V(`section`,{kelas:`resi`},V(`div`,{kelas:`kiri`},V(`h1`,{},`KIRIMAN`),this.kode(e.teks),V(`dl`,{},...[[r.penerima,V(`dd`,{kelas:`tangan`},r.kamu)],[r.pengirim,V(`dd`,{},r.penjaga+e.rek.ke+` `,V(`small`,{},r[e.sumber]))],[r.isi,V(`dd`,{},t(r.isiN,{m:Math.max(1,i.menit)}))],[r.tanda,V(`dd`,{},t(r.ciri,{a:i.menoleh,b:i.sembunyi,c:i.kaget}))]].map(([e,t])=>V(`div`,{},V(`dt`,{},e),t))),V(`div`,{kelas:`cap`,"aria-label":r.capAkhir},Object.entries(n.akhir.nama).map(([t,n])=>V(`span`,{kelas:e.cap.includes(t)?`dapat`:``},e.cap.includes(t)?n:`· · ·`)))),V(`div`,{kelas:`kanan`},V(`div`,{kelas:`aksi`},e.pesan&&V(`p`,{style:`color:#8a1d16;font-size:16px;line-height:1.25`},e.pesan),V(`div`,{kelas:`mode`,role:`group`,"aria-label":r.mode},a(`biasa`),a(`cerita`)),e.lanjut&&V(`button`,{kelas:`utama`,"data-awal":!0,klik:e.teruskan},`${r.lanjut}, ${e.lanjut}`),V(`button`,{kelas:e.lanjut?`kedua`:`utama`,"data-awal":!e.lanjut,klik:e.mulai},r.mulai)),V(`div`,{kelas:`baris`},V(`button`,{klik:()=>this.setelan(()=>this.judul(e))},r.setelan),V(`button`,{lang:this.setel.bahasa===`id`?`en`:`id`,klik:()=>{this.ubah(`bahasa`,this.setel.bahasa===`id`?`en`:`id`),this.judul(e)}},this.setel.bahasa===`id`?`English`:`Bahasa Indonesia`)),V(`p`,{kelas:`ingat miring`},r.miring),V(`p`,{kelas:`ingat`},r.ingat))))}setelan(e){let t=this.setel,n=this.L.ui,r=(e,r,i,a)=>V(`input`,{type:`range`,min:r,max:i,step:a,value:t[e],"aria-label":n[e]||e}),i=(e,t,n)=>[V(`label`,{},e,n&&V(`small`,{},n)),t],a=(e,t,n,a,o)=>{let s=r(e,t,n,a);return s.setAttribute(`aria-label`,o),s.addEventListener(`input`,()=>this.ubah(e,+s.value)),i(o,s)},o=(e,n)=>{let r=V(`input`,{type:`checkbox`,"aria-label":n});return r.checked=t[e],r.addEventListener(`change`,()=>this.ubah(e,r.checked)),i(n,r)},s=V(`select`,{"aria-label":n.mutu},n.mutuN.map((e,n)=>{let r=V(`option`,{value:n},e);return n===t.mutu&&(r.selected=!0),r}));s.addEventListener(`change`,()=>this.ubah(`mutu`,+s.value));let c=V(`select`,{"aria-label":n.bahasa},[[`id`,`Indonesia`],[`en`,`English`]].map(([e,n])=>{let r=V(`option`,{value:e},n);return e===t.bahasa&&(r.selected=!0),r}));c.addEventListener(`change`,()=>{this.ubah(`bahasa`,c.value),this.setelan(e)}),this.tampil(V(`section`,{kelas:`tengah`},V(`div`,{kelas:`kotak`},V(`h2`,{},n.setelan),V(`div`,{kelas:`setel`},...a(`sensitif`,.2,3,.05,n.sensitif),...o(`balikY`,n.balikY),...a(`suara`,0,1,.02,n.suara),...a(`musik`,0,1,.02,n.musik),...a(`terang`,.7,2.2,.05,n.terang),...o(`teks`,n.teksL),...o(`bunyi`,n.bunyiL),...o(`kilat`,n.kilat),...o(`goyang`,n.goyang),...i(n.mutu,s,n.muatUlang),...i(n.bahasa,c)),V(`button`,{kelas:`utama`,"data-awal":!0,klik:e},n.tutup))))}jeda(e){let t=this.L.ui;this.tampil(V(`section`,{kelas:`tengah`},V(`div`,{kelas:`kotak`},V(`h2`,{},t.jeda),V(`button`,{kelas:`utama`,"data-awal":!0,klik:e.lanjut},t.teruskan),V(`button`,{kelas:`kedua`,klik:()=>this.setelan(()=>this.jeda(e))},t.setelan),V(`button`,{kelas:`kedua`,klik:e.ulang},t.ulangB),V(`button`,{kelas:`kedua`,klik:e.judul},t.judul),V(`p`,{style:`margin-top:14px;font-size:16px;color:#a5a299`},this.sentuh?t.kendaliS:t.kendali))))}kertas(e,t){let n=this.L.ui,r=V(`section`,{kelas:`tengah`},V(`div`,{style:`width:100%;display:grid;justify-items:center`},V(`div`,{kelas:`lembar`},e.map(e=>V(`p`,{},e))),V(`div`,{kelas:`bawah`},V(`button`,{"data-awal":!0,klik:t},n.tutupKertas))));this.tampil(r)}hud(e){B(`#hud`).classList.toggle(`sembunyi`,!e),B(`#sentuh`).classList.toggle(`sembunyi`,!e||!this.sentuh),e||B(`#bunyi`).replaceChildren(),B(`#pojok`).textContent=``}tugas(e,t){let n=ct[e.tugas];if(!n)return;let r=this.L,i=B(`#tugas`);B(`#jam`).textContent=n[2];let a=V(`li`,{kelas:e.babak===3?`asing`:``},r.tugas[n[0]]);for(t?i.querySelectorAll(`li:not(.usai)`).forEach(e=>e.classList.add(`usai`)):i.replaceChildren(),i.append(a);i.children.length>4;)i.firstChild.remove();B(`#petunjuk`).textContent=``;let o=B(`#kertas`);o.classList.toggle(`tampak`,e.punya.daftar||e.tugas===0),o.classList.remove(`redup`),clearTimeout(this.tr),this.tr=setTimeout(()=>o.classList.add(`redup`),9e3),this.pt=!1}petunjuk(e,t){if(this.pt)return;this.pt=!0;let n=ct[e.tugas][0];B(`#petunjuk`).textContent=this.L.petunjuk[n]+(n===`cari_kunci`?this.L.tempat[t]+`.`:``),B(`#kertas`).classList.remove(`redup`)}sasaran(e,t){let n=B(`#hud`),r=e?e.id+e.k:``;r!==this.sid&&(this.sid=r,n.classList.toggle(`ada`,!!e),B(`#sPakai`).classList.toggle(`nyala`,!!e),e&&(B(`#aksi span`).textContent=this.L.aksi[e.k]||e.k));let i=B(`#cincin`);i.style.opacity=e?.tahan&&t>0?1:0,e?.tahan&&(B(`#busur`).style.strokeDashoffset=113.1*(1-Math.min(1,t/e.tahan)))}kata(e,t=3.2,n=``){if(!this.setel.teks&&n===`dialog`)return;let r=V(`p`,{kelas:n},e),i=B(`#teks`);for(i.append(r);i.children.length>2;)i.firstChild.remove();this.nanti(t,()=>r.remove())}nanti(e,t){this.jadwal.push([e,t])}detak(e){if(!this.jadwal.length)return;let t=[];this.jadwal=this.jadwal.filter(n=>(n[0]-=e)>0||(t.push(n[1]),!1));for(let e of t)e()}lupakan(){this.jadwal=[],B(`#teks`).replaceChildren(),B(`#bunyi`).replaceChildren(),B(`#waktu`).style.opacity=0,B(`#pojok`).textContent=``}rin(e){let t=0;for(let[n,r]of this.L.rin[e])this.nanti(t,()=>this.kata(n,r+.3,`dialog`)),t+=r;return t}waktu(e){let t=B(`#waktu`);t.textContent=e,t.style.opacity=.82,this.nanti(2.3,()=>t.style.opacity=0)}tirai(e,t=1.2){let n=B(`#tirai`);n.style.transitionDuration=t+`s`,n.style.opacity=e}bunyi(e,t,n){if(!this.setel.bunyi)return;let r=e.startsWith(`pintu`)?`pintu`:e,i=this.L.bunyi[r];if(!i)return;let a=performance.now();if(this.bt||={},a-(this.bt[r]||0)<2300)return;this.bt[r]=a;let o=V(`p`,{style:`left:${50+t*38}%;top:${n<0?72:40-n*8}%`},(t<-.35?`◂ `:``)+i+(t>.35?` ▸`:``));B(`#bunyi`).append(o),setTimeout(()=>o.remove(),2200)}},gt=`attached`,_t=1e3,en=1001,tn=1002,nn=1003,rn=1004,an=1005,on=1006,sn=1007,cn=1008,ln=1009,un=1010,dn=1011,fn=1012,pn=1013,mn=1014,hn=1015,gn=1016,_n=1017,er=1018,tr=1020,nr=35902,rr=35899,ir=1021,ar=1022,or=1023,sr=1026,cr=1027,lr=1028,ur=1029,dr=1030,fr=1031,pr=1033,mr=33776,hr=33777,gr=33778,_r=33779,ei=35840,ti=35841,ni=35842,ri=35843,ii=36196,ai=37492,oi=37496,si=37488,ci=37489,li=37490,ui=37491,di=37808,fi=37809,pi=37810,mi=37811,hi=37812,gi=37813,_i=37814,ea=37815,ta=37816,na=37817,ra=37818,ia=37819,aa=37820,oa=37821,sa=36492,ca=36494,la=36495,ua=36283,da=36284,fa=36285,pa=36286,ma=2300,ha=2301,ga=2302,_a=2303,eo=2400,to=2401,no=2402,ro=3200,io=`srgb`,ao=`srgb-linear`,oo=`linear`,so=`srgb`,co=7680,lo=35044,uo=2e3;function fo(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function po(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function mo(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function ho(){let e=mo(`canvas`);return e.style.display=`block`,e}var go={};function _o(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function es(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function H(...e){e=es(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function U(...e){e=es(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function ts(...e){let t=e.join(` `);t in go||(go[t]=!0,H(...e))}function ns(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var rs={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},is=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},as=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),os=Math.PI/180,ss=180/Math.PI;function cs(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(as[e&255]+as[e>>8&255]+as[e>>16&255]+as[e>>24&255]+`-`+as[t&255]+as[t>>8&255]+`-`+as[t>>16&15|64]+as[t>>24&255]+`-`+as[n&63|128]+as[n>>8&255]+`-`+as[n>>16&255]+as[n>>24&255]+as[r&255]+as[r>>8&255]+as[r>>16&255]+as[r>>24&255]).toLowerCase()}function W(e,t,n){return Math.max(t,Math.min(n,e))}function ls(e,t){return(e%t+t)%t}function us(e,t,n){return(1-n)*e+n*t}function ds(e){return 2**Math.floor(Math.log2(e))}function fs(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function ps(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=fs(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ms(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=fs(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var G=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(W(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},hs=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:H(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(W(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},K=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(_s.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(_s.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this.z=W(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this.z=W(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return gs.copy(this).projectOnVector(e),this.sub(gs)}reflect(e){return this.sub(gs.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(W(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},gs=new K,_s=new hs,q=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return ts(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(ec.makeScale(e,t)),this}rotate(e){return ts(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(ec.makeRotation(-e)),this}translate(e,t){return ts(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(ec.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ec=new q,tc=new q().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),nc=new q().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),J=function(){let e={enabled:!0,workingColorSpace:ao,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=rc(e.r),e.g=rc(e.g),e.b=rc(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=ic(e.r),e.g=ic(e.g),e.b=ic(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?oo:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[ao]:{primaries:t,whitePoint:r,transfer:oo,toXYZ:tc,fromXYZ:nc,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:io},outputColorSpaceConfig:{drawingBufferColorSpace:io}},[io]:{primaries:t,whitePoint:r,transfer:so,toXYZ:tc,fromXYZ:nc,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:io}}}),e}();function rc(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function ic(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ac,oc=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ac===void 0&&(ac=mo(`canvas`)),ac.width=e.width,ac.height=e.height;let t=ac.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ac}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=mo(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=rc(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(rc(t[e]/255)*255):t[e]=rc(t[e]);return{data:t,width:e.width,height:e.height}}return H(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},sc=0,cc=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:sc++}),this.uuid=cs(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(lc(r[t].image)):e.push(lc(r[t]))}else e=lc(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function lc(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?oc.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(H(`Texture: Unable to serialize Texture.`),{})}var uc=0,dc=new K,fc=class e extends is{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=en,i=en,a=on,o=cn,s=or,c=ln,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:uc++}),this.uuid=cs(),this.name=``,this.source=new cc(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new G(0,0),this.repeat=new G(1,1),this.center=new G(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new q,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(dc).x}get height(){return this.source.getSize(dc).y}get depth(){return this.source.getSize(dc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){H(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?H(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _t:e.x-=Math.floor(e.x);break;case en:e.x=e.x<0?0:1;break;case tn:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case _t:e.y-=Math.floor(e.y);break;case en:e.y=e.y<0?0:1;break;case tn:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};fc.DEFAULT_IMAGE=null,fc.DEFAULT_MAPPING=300,fc.DEFAULT_ANISOTROPY=1;var pc=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=W(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this.z=W(this.z,e.z,t.z),this.w=W(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this.z=W(this.z,e,t),this.w=W(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},mc=class extends is{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:on,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new pc(0,0,e,t),this.scissorTest=!1,this.viewport=new pc(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new fc({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:on,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new cc(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},hc=class extends mc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},gc=class extends fc{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=nn,this.minFilter=nn,this.wrapR=en,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},_c=class extends fc{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=nn,this.minFilter=nn,this.wrapR=en,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Y=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/el.setFromMatrixColumn(e,0).length(),i=1/el.setFromMatrixColumn(e,1).length(),a=1/el.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(nl,e,rl)}lookAt(e,t,n){let r=this.elements;return ol.subVectors(e,t),ol.lengthSq()===0&&(ol.z=1),ol.normalize(),il.crossVectors(n,ol),il.lengthSq()===0&&(Math.abs(n.z)===1?ol.x+=1e-4:ol.z+=1e-4,ol.normalize(),il.crossVectors(n,ol)),il.normalize(),al.crossVectors(ol,il),r[0]=il.x,r[4]=al.x,r[8]=ol.x,r[1]=il.y,r[5]=al.y,r[9]=ol.y,r[2]=il.z,r[6]=al.z,r[10]=ol.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],ee=r[11],te=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*ee,i[12]=a*w+o*O+s*M+c*te,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*ee,i[13]=l*w+u*O+d*M+f*te,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*ee,i[14]=p*w+m*O+h*M+g*te,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*ee,i[15]=_*w+v*O+y*M+b*te,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=el.set(r[0],r[1],r[2]).length(),o=el.set(r[4],r[5],r[6]).length(),s=el.set(r[8],r[9],r[10]).length();i<0&&(a=-a),tl.copy(this);let c=1/a,l=1/o,u=1/s;return tl.elements[0]*=c,tl.elements[1]*=c,tl.elements[2]*=c,tl.elements[4]*=l,tl.elements[5]*=l,tl.elements[6]*=l,tl.elements[8]*=u,tl.elements[9]*=u,tl.elements[10]*=u,t.setFromRotationMatrix(tl),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=uo,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=uo,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},el=new K,tl=new Y,nl=new K(0,0,0),rl=new K(1,1,1),il=new K,al=new K,ol=new K,sl=new Y,cl=new hs,ll=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(W(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-W(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(W(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-W(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(W(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-W(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:H(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return sl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return cl.setFromEuler(this),this.setFromQuaternion(cl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ll.DEFAULT_ORDER=`XYZ`;var ul=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},dl=0,fl=new K,pl=new hs,ml=new Y,hl=new K,gl=new K,_l=new K,eu=new hs,tu=new K(1,0,0),nu=new K(0,1,0),ru=new K(0,0,1),iu={type:`added`},au={type:`removed`},ou={type:`childadded`,child:null},su={type:`childremoved`,child:null},cu=!0,lu=!0,uu=class e extends is{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:dl++}),this.uuid=cs(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new K,n=new ll,r=new hs,i=new K(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Y},normalMatrix:{value:new q}}),this.matrix=new Y,this.matrixWorld=new Y,this.matrixAutoUpdate=cu,this.matrixWorldAutoUpdate=lu,this.matrixWorldNeedsUpdate=!1,this.layers=new ul,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pl.setFromAxisAngle(e,t),this.quaternion.multiply(pl),this}rotateOnWorldAxis(e,t){return pl.setFromAxisAngle(e,t),this.quaternion.premultiply(pl),this}rotateX(e){return this.rotateOnAxis(tu,e)}rotateY(e){return this.rotateOnAxis(nu,e)}rotateZ(e){return this.rotateOnAxis(ru,e)}translateOnAxis(e,t){return fl.copy(e).applyQuaternion(this.quaternion),this.position.add(fl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(tu,e)}translateY(e){return this.translateOnAxis(nu,e)}translateZ(e){return this.translateOnAxis(ru,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ml.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?hl.copy(e):hl.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),gl.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ml.lookAt(gl,hl,this.up):ml.lookAt(hl,gl,this.up),this.quaternion.setFromRotationMatrix(ml),r&&(ml.extractRotation(r.matrixWorld),pl.setFromRotationMatrix(ml),this.quaternion.premultiply(pl.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(U(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(iu),ou.child=e,this.dispatchEvent(ou),ou.child=null):U(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(au),su.child=e,this.dispatchEvent(su),su.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ml.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ml.multiply(e.parent.matrixWorld)),e.applyMatrix4(ml),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(iu),ou.child=e,this.dispatchEvent(ou),ou.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gl,e,_l),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gl,eu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ts(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),cu}static set DEFAULT_MATRIX_AUTO_UPDATE(e){ts(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),cu=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ts(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),lu}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){ts(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),lu=e}};uu.DEFAULT_UP=new K(0,1,0);var du=class extends uu{constructor(){super(),this.isGroup=!0,this.type=`Group`}},fu={type:`move`},pu=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new du,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new du,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new du,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(fu)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new du;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},mu={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},hu={h:0,s:0,l:0},gu={h:0,s:0,l:0};function _u(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var X=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=io){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,J.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=J.workingColorSpace){return this.r=e,this.g=t,this.b=n,J.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=J.workingColorSpace){if(e=ls(e,1),t=W(t,0,1),n=W(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=_u(i,r,e+1/3),this.g=_u(i,r,e),this.b=_u(i,r,e-1/3)}return J.colorSpaceToWorking(this,r),this}setStyle(e,t=io){function n(t){t!==void 0&&parseFloat(t)<1&&H(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:H(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);H(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=io){let n=mu[e.toLowerCase()];return n===void 0?H(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=rc(e.r),this.g=rc(e.g),this.b=rc(e.b),this}copyLinearToSRGB(e){return this.r=ic(e.r),this.g=ic(e.g),this.b=ic(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=io){return J.workingToColorSpace(ed.copy(this),e),Math.round(W(ed.r*255,0,255))*65536+Math.round(W(ed.g*255,0,255))*256+Math.round(W(ed.b*255,0,255))}getHexString(e=io){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=J.workingColorSpace){J.workingToColorSpace(ed.copy(this),t);let n=ed.r,r=ed.g,i=ed.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=J.workingColorSpace){return J.workingToColorSpace(ed.copy(this),t),e.r=ed.r,e.g=ed.g,e.b=ed.b,e}getStyle(e=io){J.workingToColorSpace(ed.copy(this),e);let t=ed.r,n=ed.g,r=ed.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(hu),this.setHSL(hu.h+e,hu.s+t,hu.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(hu),e.getHSL(gu),hu.s===0&&(hu.h=gu.h),gu.s===0&&(gu.h=hu.h);let n=us(hu.h,gu.h,t),r=us(hu.s,gu.s,t),i=us(hu.l,gu.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ed=new X;X.NAMES=mu;var td=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new X(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},nd=class extends uu{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ll,this.environmentIntensity=1,this.environmentRotation=new ll,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},rd=new K,id=new K,ad=new K,od=new K,sd=new K,cd=new K,ld=new K,ud=new K,dd=new K,fd=new K,pd=new pc,md=new pc,hd=new pc,gd=class e{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),rd.subVectors(e,t),r.cross(rd);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){rd.subVectors(r,t),id.subVectors(n,t),ad.subVectors(e,t);let a=rd.dot(rd),o=rd.dot(id),s=rd.dot(ad),c=id.dot(id),l=id.dot(ad),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,od)!==null&&od.x>=0&&od.y>=0&&od.x+od.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,od)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,od.x),s.addScaledVector(a,od.y),s.addScaledVector(o,od.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return pd.setScalar(0),md.setScalar(0),hd.setScalar(0),pd.fromBufferAttribute(e,t),md.fromBufferAttribute(e,n),hd.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(pd,i.x),a.addScaledVector(md,i.y),a.addScaledVector(hd,i.z),a}static isFrontFacing(e,t,n,r){return rd.subVectors(n,t),id.subVectors(e,t),rd.cross(id).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return rd.subVectors(this.c,this.b),id.subVectors(this.a,this.b),rd.cross(id).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;sd.subVectors(r,n),cd.subVectors(i,n),ud.subVectors(e,n);let s=sd.dot(ud),c=cd.dot(ud);if(s<=0&&c<=0)return t.copy(n);dd.subVectors(e,r);let l=sd.dot(dd),u=cd.dot(dd);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(sd,a);fd.subVectors(e,i);let f=sd.dot(fd),p=cd.dot(fd);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(cd,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ld.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ld,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(sd,a).addScaledVector(cd,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},_d=class{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(tf.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(tf.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=tf.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,tf):tf.fromBufferAttribute(r,t),tf.applyMatrix4(e.matrixWorld),this.expandByPoint(tf);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),nf.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),nf.copy(e.boundingBox)),nf.applyMatrix4(e.matrixWorld),this.union(nf)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,tf),tf.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(uf),df.subVectors(this.max,uf),rf.subVectors(e.a,uf),af.subVectors(e.b,uf),of.subVectors(e.c,uf),!hf(mf,rf,af,of,df)))return!1;sf.subVectors(af,rf),cf.subVectors(of,af),lf.subVectors(rf,of);let t=[0,-sf.z,sf.y,0,-cf.z,cf.y,0,-lf.z,lf.y,sf.z,0,-sf.x,cf.z,0,-cf.x,lf.z,0,-lf.x,-sf.y,sf.x,0,-cf.y,cf.x,0,-lf.y,lf.x,0];return hf(t,rf,af,of,df)?(ff.crossVectors(sf,cf),t=[ff.x,ff.y,ff.z],hf(t,rf,af,of,df)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,tf).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(tf).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(ef[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ef[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ef[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ef[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ef[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ef[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ef[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ef[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ef)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ef=[new K,new K,new K,new K,new K,new K,new K,new K],tf=new K,nf=new _d,rf=new K,af=new K,of=new K,sf=new K,cf=new K,lf=new K,uf=new K,df=new K,ff=new K,pf=new K,mf=[1,0,0,0,1,0,0,0,1];function hf(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){pf.fromArray(e,a);let o=i.x*Math.abs(pf.x)+i.y*Math.abs(pf.y)+i.z*Math.abs(pf.z),s=t.dot(pf),c=n.dot(pf),l=r.dot(pf);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var gf=new K,_f=new G,ep=0,tp=class extends is{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ep++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=lo,this.updateRanges=[],this.gpuType=hn,this.version=0,this._normalizationScale=e===void 0?void 0:fs(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)_f.fromBufferAttribute(this,t),_f.applyMatrix3(e),this.setXY(t,_f.x,_f.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)gf.fromBufferAttribute(this,t),gf.applyMatrix3(e),this.setXYZ(t,gf.x,gf.y,gf.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)gf.fromBufferAttribute(this,t),gf.applyMatrix4(e),this.setXYZ(t,gf.x,gf.y,gf.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gf.fromBufferAttribute(this,t),gf.applyNormalMatrix(e),this.setXYZ(t,gf.x,gf.y,gf.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gf.fromBufferAttribute(this,t),gf.transformDirection(e),this.setXYZ(t,gf.x,gf.y,gf.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ps(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ms(e,this.array):Math.round(e*t)}},np=class extends tp{constructor(e,t,n){super(new Uint16Array(e),t,n)}},rp=class extends tp{constructor(e,t,n){super(new Uint32Array(e),t,n)}},ip=class extends tp{constructor(e,t,n){super(new Float32Array(e),t,n)}},ap=new _d,op=new K,sp=new K,cp=class{constructor(e=new K,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?ap.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;op.subVectors(e,this.center);let t=op.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(op,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(sp.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(op.copy(e.center).add(sp)),this.expandByPoint(op.copy(e.center).sub(sp))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},lp=0,up=new Y,dp=new uu,fp=new K,pp=new _d,mp=new _d,hp=new K,gp=new K,_p=new K,em=class e extends is{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:lp++}),this.uuid=cs(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(fo(e)?rp:np)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new q().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return up.makeRotationFromQuaternion(e),this.applyMatrix4(up),this}rotateX(e){return up.makeRotationX(e),this.applyMatrix4(up),this}rotateY(e){return up.makeRotationY(e),this.applyMatrix4(up),this}rotateZ(e){return up.makeRotationZ(e),this.applyMatrix4(up),this}translate(e,t,n){return up.makeTranslation(e,t,n),this.applyMatrix4(up),this}scale(e,t,n){return up.makeScale(e,t,n),this.applyMatrix4(up),this}lookAt(e){return dp.lookAt(e),dp.updateMatrix(),this.applyMatrix4(dp.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(fp).negate(),this.translate(fp.x,fp.y,fp.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new ip(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&H(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _d);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)U(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];pp.setFromBufferAttribute(n),this.morphTargetsRelative?(gp.addVectors(this.boundingBox.min,pp.min),_p.addVectors(this.boundingBox.max,pp.max),this.boundingBox.expandByPoint(gp),this.boundingBox.expandByPoint(_p)):(this.boundingBox.expandByPoint(pp.min),this.boundingBox.expandByPoint(pp.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&U(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new cp);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)U(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new K,1/0);else if(e){let n=this.boundingSphere.center;if(pp.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];mp.setFromBufferAttribute(n),this.morphTargetsRelative?(gp.addVectors(pp.min,mp.min),_p.addVectors(pp.max,mp.max),pp.expandByPoint(gp),pp.expandByPoint(_p)):(pp.expandByPoint(mp.min),pp.expandByPoint(mp.max))}pp.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)hp.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(hp));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)hp.fromBufferAttribute(a,t),o&&(fp.fromBufferAttribute(e,t),hp.add(fp)),r=Math.max(r,n.distanceToSquared(hp))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&U(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){U(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new tp(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new K,s[e]=new K;let l=new K,u=new K,d=new K,f=new G,p=new G,m=new G,h=new K,g=new K;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new K,b=new K,x=new K,S=new K;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new tp(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new K,i=new K,a=new K,o=new K,s=new K,c=new K,l=new K,u=new K;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)hp.fromBufferAttribute(e,t),hp.normalize(),e.setXYZ(t,hp.x,hp.y,hp.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new tp(a,r,i)}if(this.index===null)return H(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},tm=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=lo,this.updateRanges=[],this.version=0,this.uuid=cs()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=nm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=nm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function nm(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=cs()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var rm=new K,im=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:fs(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)rm.fromBufferAttribute(this,t),rm.applyMatrix4(e),this.setXYZ(t,rm.x,rm.y,rm.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)rm.fromBufferAttribute(this,t),rm.applyNormalMatrix(e),this.setXYZ(t,rm.x,rm.y,rm.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)rm.fromBufferAttribute(this,t),rm.transformDirection(e),this.setXYZ(t,rm.x,rm.y,rm.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){_o(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new tp(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){_o(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?ps(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ms(e,this.data.array):Math.round(e*t)}},am=new K,om=new K,sm=new q,cm=class{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=am.subVectors(n,t).cross(om.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(am),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||sm.getNormalMatrix(e),r=this.coplanarPoint(am).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},lm=0,um=class extends is{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:lm++}),this.uuid=cs(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new X(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=co,this.stencilZFail=co,this.stencilZPass=co,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){H(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?H(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new X().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new cm().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new G().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new G().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},dm=class extends um{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new X(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},fm,pm=new K,mm=new K,hm=new K,gm=new G,_m=new G,eh=new Y,th=new K,nh=new K,rh=new K,ih=new G,ah=new G,oh=new G,sh=class extends uu{constructor(e=new dm){if(super(),this.isSprite=!0,this.type=`Sprite`,fm===void 0){fm=new em;let e=new tm(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);fm.setIndex([0,1,2,0,2,3]),fm.setAttribute(`position`,new im(e,3,0,!1)),fm.setAttribute(`uv`,new im(e,2,3,!1))}this.geometry=fm,this.material=e,this.center=new G(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&U(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),mm.setFromMatrixScale(this.matrixWorld),eh.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),hm.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&mm.multiplyScalar(-hm.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ch(th.set(-.5,-.5,0),hm,a,mm,r,i),ch(nh.set(.5,-.5,0),hm,a,mm,r,i),ch(rh.set(.5,.5,0),hm,a,mm,r,i),ih.set(0,0),ah.set(1,0),oh.set(1,1);let o=e.ray.intersectTriangle(th,nh,rh,!1,pm);if(o===null&&(ch(nh.set(-.5,.5,0),hm,a,mm,r,i),ah.set(0,1),(o=e.ray.intersectTriangle(th,rh,nh,!1,pm))===null))return;let s=e.ray.origin.distanceTo(pm);s<e.near||s>e.far||t.push({distance:s,point:pm.clone(),uv:gd.getInterpolation(pm,th,nh,rh,ih,ah,oh,new G),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function ch(e,t,n,r,i,a){gm.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?_m.copy(gm):(_m.x=a*gm.x-i*gm.y,_m.y=i*gm.x+a*gm.y),e.copy(t),e.x+=_m.x,e.y+=_m.y,e.applyMatrix4(eh)}var lh=new K,uh=new K,dh=new K,fh=new K,ph=class{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,lh)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=lh.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(lh.copy(this.origin).addScaledVector(this.direction,t),lh.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){uh.copy(e).add(t).multiplyScalar(.5),dh.copy(t).sub(e).normalize(),fh.copy(this.origin).sub(uh);let i=e.distanceTo(t)*.5,a=-this.direction.dot(dh),o=fh.dot(this.direction),s=-fh.dot(dh),c=fh.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(uh).addScaledVector(dh,d),f}intersectSphere(e,t){if(e.radius<0)return null;lh.subVectors(e.center,this.origin);let n=lh.dot(this.direction),r=lh.dot(lh)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,lh)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,ee=C/w,te=1/w,ne=T-P*D,re=E-ee*D,ie=O-P*A,ae=k-ee*A,oe=j-P*N,F=M-ee*N,se=oe*ae-F*ie,ce=ne*F-re*oe,le=ie*re-ae*ne;if(r){if(se<0||ce<0||le<0)return null}else if((se<0||ce<0||le<0)&&(se>0||ce>0||le>0))return null;let ue=se+ce+le;if(ue===0)return null;let de=te*(se*D+ce*A+le*N);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},mh=class extends um{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new X(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ll,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},hh=new Y,gh=new ph,_h=new cp,eg=new K,tg=new K,ng=new K,rg=new K,ig=new K,ag=new K,og=new K,sg=new G,cg=new G,lg=new G,ug=new pc,dg=new pc,fg=new K,pg=new K,Z=class extends uu{constructor(e=new em,t=new mh){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){dg.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(ug.fromBufferAttribute(a[e],t),o?dg.addScaledVector(ug,r):dg.addScaledVector(ug.sub(n),r))}n.add(dg)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),_h.copy(n.boundingSphere),_h.applyMatrix4(i),gh.copy(e.ray).recast(e.near),_h.containsPoint(gh.origin)===!1&&(gh.intersectSphere(_h,eg)===null||gh.origin.distanceToSquared(eg)>(e.far-e.near)**2)||(hh.copy(i).invert(),gh.copy(e.ray).applyMatrix4(hh),(n.boundingBox===null||gh.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,gh)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=hg(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=hg(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=hg(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=hg(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function mg(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;pg.copy(s),pg.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(pg);return c<n.near||c>n.far?null:{distance:c,point:pg.clone(),object:e}}function hg(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,tg),e.getVertexAttribute(`position`,c,ng),e.getVertexAttribute(`position`,l,rg);let u=mg(e,t,n,r,tg,ng,rg,fg);if(u){let t=new K;gd.getBarycoord(fg,tg,ng,rg,t),i&&(e.getVertexAttribute(`uv`,s,sg),e.getVertexAttribute(`uv`,c,cg),e.getVertexAttribute(`uv`,l,lg),u.uv=new G().addScaledVector(sg,t.x).addScaledVector(cg,t.y).addScaledVector(lg,t.z)),a&&(e.getVertexAttribute(`uv1`,s,sg),e.getVertexAttribute(`uv1`,c,cg),e.getVertexAttribute(`uv1`,l,lg),u.uv1=new G().addScaledVector(sg,t.x).addScaledVector(cg,t.y).addScaledVector(lg,t.z)),o&&(e.getVertexAttribute(`normal`,s,ig),e.getVertexAttribute(`normal`,c,ag),e.getVertexAttribute(`normal`,l,og),u.normal=new K().addScaledVector(ig,t.x).addScaledVector(ag,t.y).addScaledVector(og,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new K,materialIndex:0};gd.getNormal(tg,ng,rg,n.normal),u.face=n,u.barycoord=t}return u}var gg=new pc,_g=new pc,e_=new pc,t_=new pc,n_=new pc,r_=new K,i_=new cp,a_=new Y,o_=new ph,s_=class extends Z{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=gt,this.bindMatrix=new Y,this.bindMatrixInverse=new Y,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new _d),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,r_),this.boundingBox.expandByPoint(r_)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new cp),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,r_),this.boundingSphere.expandByPoint(r_)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),i_.copy(this.boundingSphere),i_.applyMatrix4(r),e.ray.intersectsSphere(i_)!==!1&&(a_.copy(r).invert(),o_.copy(e.ray).applyMatrix4(a_),this.boundingBox===null||o_.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,o_))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(n_.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,n_),n.x=n_.x,n.y=n_.y,n.z=n_.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new pc,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():H(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;_g.fromBufferAttribute(r.attributes.skinIndex,e),e_.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(gg.copy(t),t.set(0,0,0,0)):(gg.set(t.x,t.y,t.z,1),t.set(0,0,0)),gg.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=e_.getComponent(e);if(r!==0){let i=_g.getComponent(e);t_.copy(gg).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(t_,r)}}return t.isVector4&&(t.w=gg.w),t.applyMatrix4(this.bindMatrixInverse)}},c_=class extends uu{constructor(){super(),this.isBone=!0,this.type=`Bone`}},l_=class extends fc{constructor(e=null,t=1,n=1,r,i,a,o,s,c=nn,l=nn,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},u_=new Y,d_=new Y,f_=class e{constructor(e=[],t=[]){this.uuid=cs(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){H(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new Y)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new Y;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:d_;u_.multiplyMatrices(i,t[r]),u_.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new l_(t,e,e,or,hn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(H(`Skeleton: No bone found with UUID:`,r),i=new c_),this.bones.push(i),this.boneInverses.push(new Y().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},p_=class extends tp{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},m_=new Y,h_=new Y,g_=[],__=new _d,e1=new Y,t1=new Z,n1=new cp,r1=class extends Z{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new p_(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,e1)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new _d),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,m_),__.copy(e.boundingBox).applyMatrix4(m_),this.boundingBox.union(__)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new cp),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,m_),n1.copy(e.boundingSphere).applyMatrix4(m_),this.boundingSphere.union(n1)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(t1.geometry=this.geometry,t1.material=this.material,t1.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),n1.copy(this.boundingSphere),n1.applyMatrix4(n),e.ray.intersectsSphere(n1)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,m_),h_.multiplyMatrices(n,m_),t1.matrixWorld=h_,t1.raycast(e,g_);for(let e=0,n=g_.length;e<n;e++){let n=g_[e];n.instanceId=i,n.object=this,t.push(n)}g_.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new p_(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new l_(new Float32Array(r*this.count),r,this.count,lr,hn));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},i1=new cp,a1=new G(.5,.5),o1=new K,s1=class{constructor(e=new cm,t=new cm,n=new cm,r=new cm,i=new cm,a=new cm){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=uo,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),i1.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),i1.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(i1)}intersectsSprite(e){return i1.center.set(0,0,0),i1.radius=.7071067811865476+a1.distanceTo(e.center),i1.applyMatrix4(e.matrixWorld),this.intersectsSphere(i1)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(o1.x=r.normal.x>0?e.max.x:e.min.x,o1.y=r.normal.y>0?e.max.y:e.min.y,o1.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(o1)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},c1=new Y,l1=class e{constructor(){this.coordinateSystem=uo,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];c1.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new s1),n[e].setFromProjectionMatrix(c1,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new s1),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},u1=class extends um{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new X(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},d1=new Y,f1=new ph,p1=new cp,m1=new K,h1=class extends uu{constructor(e=new em,t=new u1){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),p1.copy(n.boundingSphere),p1.applyMatrix4(r),p1.radius+=i,e.ray.intersectsSphere(p1)===!1)return;d1.copy(r).invert(),f1.copy(e.ray).applyMatrix4(d1);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);m1.fromBufferAttribute(l,n),g1(m1,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)m1.fromBufferAttribute(l,a),g1(m1,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function g1(e,t,n,r,i,a,o){let s=f1.distanceSqToPoint(e);if(s<n){let n=new K;f1.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var _1=class extends fc{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},e0=class extends fc{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},t0=class extends fc{constructor(e,t,n=mn,r,i,a,o=nn,s=nn,c,l=sr,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new cc(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},n0=class extends t0{constructor(e,t=mn,n=301,r,i,a=nn,o=nn,s,c=sr){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},r0=class extends fc{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},i0=class e extends em{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new ip(c,3)),this.setAttribute(`normal`,new ip(l,3)),this.setAttribute(`uv`,new ip(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new K;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},a0=class e extends em{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new K,l=new G;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new ip(a,3)),this.setAttribute(`normal`,new ip(o,3)),this.setAttribute(`uv`,new ip(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},o0=class e extends em{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new K,_=new K,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new ip(u,3)),this.setAttribute(`normal`,new ip(d,3)),this.setAttribute(`uv`,new ip(f,2));function _(n){let i=p,a=new G,m=new K,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},s0=class e extends o0{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},c0=class e extends em{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new ip(p,3)),this.setAttribute(`normal`,new ip(m,3)),this.setAttribute(`uv`,new ip(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},l0=class e extends em{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new K,d=new K,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new ip(p,3)),this.setAttribute(`normal`,new ip(m,3)),this.setAttribute(`uv`,new ip(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function u0(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(f0(i))i.isRenderTargetTexture?(H(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(f0(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function d0(e){let t={};for(let n=0;n<e.length;n++){let r=u0(e[n]);for(let e in r)t[e]=r[e]}return t}function f0(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function p0(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function m0(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:J.workingColorSpace}var h0={clone:u0,merge:d0},g0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ev=class extends um{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=g0,this.fragmentShader=_0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=u0(e.uniforms),this.uniformsGroups=p0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new X().setHex(r.value);break;case`v2`:this.uniforms[n].value=new G().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new pc().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new q().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Y().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},tv=class extends ev{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},nv=class extends um{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new X(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new X(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ll,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},rv=class extends um{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ro,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},iv=class extends um{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function av(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function ov(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var sv=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},cv=class extends sv{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:eo,endingEnd:eo}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case to:i=e,o=2*t-n;break;case no:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case to:a=e,s=2*n-t;break;case no:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},lv=class extends sv{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},uv=class extends sv{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},dv=class extends sv{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=mv(n,t,g,y,r);i[p]=fv(x,o,_,b,m)}return i}};function fv(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function pv(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function mv(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=fv(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=pv(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var hv=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=av(t,this.TimeBufferType),this.values=av(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:av(e.times,Array),values:av(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),ov(e.settings)&&(n.settings={inTangents:av(e.settings.inTangents,Array),outTangents:av(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new uv(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new lv(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new cv(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new dv(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ma:t=this.InterpolantFactoryMethodDiscrete;break;case ha:t=this.InterpolantFactoryMethodLinear;break;case ga:t=this.InterpolantFactoryMethodSmooth;break;case _a:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return H(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ma;case this.InterpolantFactoryMethodLinear:return ha;case this.InterpolantFactoryMethodSmooth:return ga;case this.InterpolantFactoryMethodBezier:return _a}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;ov(this.settings)&&(gv(this.settings.inTangents,e),gv(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;ov(this.settings)&&(_v(this.settings.inTangents,e),_v(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(U(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(U(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){U(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){U(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&po(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){U(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ga,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,ov(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function gv(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function _v(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}hv.prototype.ValueTypeName=``,hv.prototype.TimeBufferType=Float32Array,hv.prototype.ValueBufferType=Float32Array,hv.prototype.DefaultInterpolation=ha;var ey=class extends hv{constructor(e,t,n){super(e,t,n)}};ey.prototype.ValueTypeName=`bool`,ey.prototype.ValueBufferType=Array,ey.prototype.DefaultInterpolation=ma,ey.prototype.InterpolantFactoryMethodLinear=void 0,ey.prototype.InterpolantFactoryMethodSmooth=void 0;var ty=class extends hv{constructor(e,t,n,r){super(e,t,n,r)}};ty.prototype.ValueTypeName=`color`;var ny=class extends hv{constructor(e,t,n,r){super(e,t,n,r)}};ny.prototype.ValueTypeName=`number`;var ry=class extends sv{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)hs.slerpFlat(i,0,a,c-o,a,c,s);return i}},iy=class extends hv{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new ry(this.times,this.values,this.getValueSize(),e)}};iy.prototype.ValueTypeName=`quaternion`,iy.prototype.InterpolantFactoryMethodSmooth=void 0;var ay=class extends hv{constructor(e,t,n){super(e,t,n)}};ay.prototype.ValueTypeName=`string`,ay.prototype.ValueBufferType=Array,ay.prototype.DefaultInterpolation=ma,ay.prototype.InterpolantFactoryMethodLinear=void 0,ay.prototype.InterpolantFactoryMethodSmooth=void 0;var oy=class extends hv{constructor(e,t,n,r){super(e,t,n,r)}};oy.prototype.ValueTypeName=`vector`;var sy=class extends uu{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new X(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},cy=class extends sy{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(uu.DEFAULT_UP),this.updateMatrix(),this.groundColor=new X(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},ly=new Y,uy=new K,dy=new K,fy=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new G(512,512),this.mapType=ln,this.map=null,this.mapPass=null,this.matrix=new Y,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new s1,this._frameExtents=new G(1,1),this._viewportCount=1,this._viewports=[new pc(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;uy.setFromMatrixPosition(e.matrixWorld),t.position.copy(uy),dy.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(dy),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){ly.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(ly,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(ly)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},py=new K,my=new hs,hy=new K,gy=class extends uu{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Y,this.projectionMatrix=new Y,this.projectionMatrixInverse=new Y,this.coordinateSystem=uo,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(py,my,hy),hy.x===1&&hy.y===1&&hy.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(py,my,hy.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(py,my,hy),hy.x===1&&hy.y===1&&hy.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(py,my,hy.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},_y=new K,e2=new G,t2=new G,n2=class extends gy{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ss*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(os*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ss*2*Math.atan(Math.tan(os*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){_y.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(_y.x,_y.y).multiplyScalar(-e/_y.z),_y.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(_y.x,_y.y).multiplyScalar(-e/_y.z)}getViewSize(e,t){return this.getViewBounds(e,e2,t2),t.subVectors(t2,e2)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(os*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},r2=class extends fy{constructor(){super(new n2(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=ss*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},i2=class extends sy{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(uu.DEFAULT_UP),this.updateMatrix(),this.target=new uu,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new r2}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},a2=class extends fy{constructor(){super(new n2(90,1,.5,500)),this.isPointLightShadow=!0}},o2=class extends sy{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new a2}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},s2=class extends gy{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},c2=-90,l2=1,u2=class extends uu{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new n2(c2,l2,e,t);r.layers=this.layers,this.add(r);let i=new n2(c2,l2,e,t);i.layers=this.layers,this.add(i);let a=new n2(c2,l2,e,t);a.layers=this.layers,this.add(a);let o=new n2(c2,l2,e,t);o.layers=this.layers,this.add(o);let s=new n2(c2,l2,e,t);s.layers=this.layers,this.add(s);let c=new n2(c2,l2,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},d2=class extends n2{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},f2=RegExp(`[\\[\\]\\.:\\/]`,`g`),p2=`[^\\[\\]\\.:\\/]`,m2=`((?:WC+[\\/:])*)`.replace(`WC`,p2),h2=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,p2),g2=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,p2),_2=RegExp(`^`+m2+`([^\\[\\]:\\/]+)?`+h2+g2+`$`),e4=[`material`,`materials`,`bones`,`map`],t4=[`__proto__`,`constructor`,`prototype`],n4=class{constructor(e,t,n){let r=n||r4.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},r4=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(f2,``)}static parseTrackName(e){let t=_2.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);e4.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){H(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(t4.includes(r)||t4.includes(n.objectIndex)||t4.includes(i)||t4.includes(a)){U(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){U(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){U(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){U(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){U(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){U(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){U(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){U(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){U(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){U(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){U(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){U(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};r4.Composite=n4,r4.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},r4.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},r4.prototype.GetterByBindingType=[r4.prototype._getValue_direct,r4.prototype._getValue_array,r4.prototype._getValue_arrayElement,r4.prototype._getValue_toArray],r4.prototype.SetterByBindingTypeAndVersioning=[[r4.prototype._setValue_direct,r4.prototype._setValue_direct_setNeedsUpdate,r4.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[r4.prototype._setValue_array,r4.prototype._setValue_array_setNeedsUpdate,r4.prototype._setValue_array_setMatrixWorldNeedsUpdate],[r4.prototype._setValue_arrayElement,r4.prototype._setValue_arrayElement_setNeedsUpdate,r4.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[r4.prototype._setValue_fromArray,r4.prototype._setValue_fromArray_setNeedsUpdate,r4.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function i4(e,t,n,r){let i=a4(r);switch(n){case ir:return e*t;case lr:case ur:return e*t/i.components*i.byteLength;case dr:case fr:return e*t*2/i.components*i.byteLength;case ar:return e*t*3/i.components*i.byteLength;case or:case pr:return e*t*4/i.components*i.byteLength;case mr:case hr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case gr:case _r:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ti:case ri:return Math.max(e,16)*Math.max(t,8)/4;case ei:case ni:return Math.max(e,8)*Math.max(t,8)/2;case ii:case ai:case si:case ci:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case oi:case li:case ui:case di:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case fi:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case pi:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case mi:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case hi:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case gi:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case _i:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ea:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ta:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case na:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case ra:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case ia:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case aa:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case oa:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case sa:case ca:case la:return Math.ceil(e/4)*Math.ceil(t/4)*16;case ua:case da:return Math.ceil(e/4)*Math.ceil(t/4)*8;case fa:case pa:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function a4(e){switch(e){case ln:case un:return{byteLength:1,components:1};case fn:case dn:case gn:return{byteLength:2,components:1};case _n:case er:return{byteLength:2,components:4};case mn:case pn:case hn:return{byteLength:4,components:1};case nr:case rr:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?H(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function o4(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function s4(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var Q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},c4=class extends hc{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new _1(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new i0(5,5,5),i=new ev({name:`CubemapFromEquirect`,uniforms:u0(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Z(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=on),new u2(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},l4=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new u2(1,10,null),this._boxMesh=new Z(new i0(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=p4(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=f4(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=p4(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=f4(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function u4(e,t,n){return new c4(e,{minFilter:cn,generateMipmaps:t,type:gn,colorSpace:ao,depthBuffer:n})}function d4(e,t,n){return new ev({name:e,uniforms:t,vertexShader:Q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function f4(e){return d4(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function p4(e){return d4(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var m4=256,h4=256,g4=512,_4=class{constructor(e){this._cubeMapGenerator=new l4(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(ds(6/i),16),m4),o=Math.min(2*a,h4),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=u4(a,!1,!1),n.texture.minFilter=on);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=e3());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(ds(n),h4),g4);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=u4(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function e3(){return d4(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var $={common:{diffuse:{value:new X(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new q}},envmap:{envMap:{value:null},envMapRotation:{value:new q},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new q},normalScale:{value:new G(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new X(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new X(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0},uvTransform:{value:new q}},sprite:{diffuse:{value:new X(0xffffff)},opacity:{value:1},center:{value:new G(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}}},t3={basic:{uniforms:d0([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:Q.meshbasic_vert,fragmentShader:Q.meshbasic_frag},lambert:{uniforms:d0([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new X(0)},envMapIntensity:{value:1}}]),vertexShader:Q.meshlambert_vert,fragmentShader:Q.meshlambert_frag},phong:{uniforms:d0([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new X(0)},specular:{value:new X(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Q.meshphong_vert,fragmentShader:Q.meshphong_frag},standard:{uniforms:d0([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new X(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag},toon:{uniforms:d0([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new X(0)}}]),vertexShader:Q.meshtoon_vert,fragmentShader:Q.meshtoon_frag},matcap:{uniforms:d0([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:Q.meshmatcap_vert,fragmentShader:Q.meshmatcap_frag},points:{uniforms:d0([$.points,$.fog]),vertexShader:Q.points_vert,fragmentShader:Q.points_frag},dashed:{uniforms:d0([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Q.linedashed_vert,fragmentShader:Q.linedashed_frag},depth:{uniforms:d0([$.common,$.displacementmap]),vertexShader:Q.depth_vert,fragmentShader:Q.depth_frag},normal:{uniforms:d0([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:Q.meshnormal_vert,fragmentShader:Q.meshnormal_frag},sprite:{uniforms:d0([$.sprite,$.fog]),vertexShader:Q.sprite_vert,fragmentShader:Q.sprite_frag},background:{uniforms:{uvTransform:{value:new q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Q.background_vert,fragmentShader:Q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new q}},vertexShader:Q.backgroundCube_vert,fragmentShader:Q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Q.cube_vert,fragmentShader:Q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Q.equirect_vert,fragmentShader:Q.equirect_frag},distance:{uniforms:d0([$.common,$.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Q.distance_vert,fragmentShader:Q.distance_frag},shadow:{uniforms:d0([$.lights,$.fog,{color:{value:new X(0)},opacity:{value:1}}]),vertexShader:Q.shadow_vert,fragmentShader:Q.shadow_frag}};t3.physical={uniforms:d0([t3.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new q},clearcoatNormalScale:{value:new G(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new q},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new q},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new q},sheen:{value:0},sheenColor:{value:new X(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new q},transmissionSamplerSize:{value:new G},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new q},attenuationDistance:{value:0},attenuationColor:{value:new X(0)},specularColor:{value:new X(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new q},anisotropyVector:{value:new G},anisotropyMap:{value:null},anisotropyMapTransform:{value:new q}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag};var n3={r:0,b:0,g:0},r3=new Y,i3=new q;i3.set(-1,0,0,0,1,0,0,0,1);function a3(e,t,n,r,i,a){let o=new X(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new _4(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t,r){t.getRGB(n3,m0(e)),n.buffers.color.setClear(n3.r,n3.g,n3.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=h(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new Z(new i0(1,1,1),new ev({name:`BackgroundCubeMaterial`,uniforms:u0(t3.backgroundCube.uniforms),vertexShader:t3.backgroundCube.vertexShader,fragmentShader:t3.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(r3.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(i3),l.material.toneMapped=J.getTransfer(i.colorSpace)!==so,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Z(new c0(2,2),new ev({name:`BackgroundMaterial`,uniforms:u0(t3.background.uniforms),vertexShader:t3.background.vertexShader,fragmentShader:t3.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=J.getTransfer(i.colorSpace)!==so,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function o3(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function s3(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function c3(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(H(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&H(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&H(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function l3(e){let t=this,n=null,r=0,i=!1,a=!1,o=new cm,s=new q,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var u3=256,d3=3,f3=20,p3=256,m3=16,h3=3,g3=new K,_3=new X,e6=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new l4(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=g3}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(_3));let h=new u2(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(u3,ds(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?u3:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=u4(e,!1,!1),n=Math.log2(e)-d3;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=u4(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=t6(),this._integrationMaterial=n6());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/m3);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-h3)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(p3*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=r6());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function t6(){return d4(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${p3}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function n6(){return d4(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:m3}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function r6(){return d4(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${f3}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function i6(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new c4(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new e6(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new e6(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function a6(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&ts(`WebGLRenderer: `+e+` extension not supported.`),t}}}function o6(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?rp:np)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function s6(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function c6(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:U(`WebGLInfo: Unknown draw mode:`,r)}}}}function l6(e,t,n){let r=new WeakMap,i=new pc;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new gc(h,p,m,u);g.type=hn,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new G(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function u6(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var d6={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function f6(e,t,n,r,i,a){let o=new hc(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new em;u.setAttribute(`position`,new ip([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new ip([0,2,0,0,2,0],2));let d=new tv({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Z(u,d),p=new s2(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new hc(t,n,{type:gn,depthBuffer:!1,stencilBuffer:!1}),c=new hc(t,n,{type:gn,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new t0(t,n),a===!0&&(l.format=cr,l.type=tr)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},J.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=d6[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var p6=new fc,m6=new t0(1,1),h6=new n0(1),g6=new gc,_6=new _c,eb=new _1,tb=[],nb=[],rb=new Float32Array(16),ib=new Float32Array(9),ab=new Float32Array(4);function ob(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=tb[i];if(a===void 0&&(a=new Float32Array(i),tb[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function sb(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function cb(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function lb(e,t){let n=nb[t];n===void 0&&(n=new Int32Array(t),nb[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ub(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function db(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sb(n,t))return;e.uniform2fv(this.addr,t),cb(n,t)}}function fb(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(sb(n,t))return;e.uniform3fv(this.addr,t),cb(n,t)}}function pb(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sb(n,t))return;e.uniform4fv(this.addr,t),cb(n,t)}}function mb(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sb(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),cb(n,t)}else{if(sb(n,r))return;ab.set(r),e.uniformMatrix2fv(this.addr,!1,ab),cb(n,r)}}function hb(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sb(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),cb(n,t)}else{if(sb(n,r))return;ib.set(r),e.uniformMatrix3fv(this.addr,!1,ib),cb(n,r)}}function gb(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sb(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),cb(n,t)}else{if(sb(n,r))return;rb.set(r),e.uniformMatrix4fv(this.addr,!1,rb),cb(n,r)}}function _b(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function e8(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sb(n,t))return;e.uniform2iv(this.addr,t),cb(n,t)}}function t8(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(sb(n,t))return;e.uniform3iv(this.addr,t),cb(n,t)}}function n8(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sb(n,t))return;e.uniform4iv(this.addr,t),cb(n,t)}}function r8(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function i8(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sb(n,t))return;e.uniform2uiv(this.addr,t),cb(n,t)}}function a8(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(sb(n,t))return;e.uniform3uiv(this.addr,t),cb(n,t)}}function o8(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sb(n,t))return;e.uniform4uiv(this.addr,t),cb(n,t)}}function s8(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function c8(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?s8(m6):p6,n.setTexture2D(t||a,i)}function l8(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||_6,i)}function u8(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?s8(h6):eb,n.setTextureCube(t||a,i)}function d8(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||g6,i)}function f8(e){switch(e){case 5126:return ub;case 35664:return db;case 35665:return fb;case 35666:return pb;case 35674:return mb;case 35675:return hb;case 35676:return gb;case 5124:case 35670:return _b;case 35667:case 35671:return e8;case 35668:case 35672:return t8;case 35669:case 35673:return n8;case 5125:return r8;case 36294:return i8;case 36295:return a8;case 36296:return o8;case 35678:case 36198:case 36298:case 36306:case 35682:return c8;case 35679:case 36299:case 36307:return l8;case 35680:case 36300:case 36308:case 36293:return u8;case 36289:case 36303:case 36311:case 36292:return d8}}function p8(e,t){e.uniform1fv(this.addr,t)}function m8(e,t){let n=ob(t,this.size,2);e.uniform2fv(this.addr,n)}function h8(e,t){let n=ob(t,this.size,3);e.uniform3fv(this.addr,n)}function g8(e,t){let n=ob(t,this.size,4);e.uniform4fv(this.addr,n)}function _8(e,t){let n=ob(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ex(e,t){let n=ob(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function tx(e,t){let n=ob(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function nx(e,t){e.uniform1iv(this.addr,t)}function rx(e,t){e.uniform2iv(this.addr,t)}function ix(e,t){e.uniform3iv(this.addr,t)}function ax(e,t){e.uniform4iv(this.addr,t)}function ox(e,t){e.uniform1uiv(this.addr,t)}function sx(e,t){e.uniform2uiv(this.addr,t)}function cx(e,t){e.uniform3uiv(this.addr,t)}function lx(e,t){e.uniform4uiv(this.addr,t)}function ux(e,t,n){let r=this.cache,i=t.length,a=lb(n,i),o;sb(r,a)||(e.uniform1iv(this.addr,a),cb(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?s8(m6):p6;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function dx(e,t,n){let r=this.cache,i=t.length,a=lb(n,i);sb(r,a)||(e.uniform1iv(this.addr,a),cb(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||_6,a[e])}function fx(e,t,n){let r=this.cache,i=t.length,a=lb(n,i),o;sb(r,a)||(e.uniform1iv(this.addr,a),cb(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?s8(h6):eb;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function px(e,t,n){let r=this.cache,i=t.length,a=lb(n,i);sb(r,a)||(e.uniform1iv(this.addr,a),cb(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||g6,a[e])}function mx(e){switch(e){case 5126:return p8;case 35664:return m8;case 35665:return h8;case 35666:return g8;case 35674:return _8;case 35675:return ex;case 35676:return tx;case 5124:case 35670:return nx;case 35667:case 35671:return rx;case 35668:case 35672:return ix;case 35669:case 35673:return ax;case 5125:return ox;case 36294:return sx;case 36295:return cx;case 36296:return lx;case 35678:case 36198:case 36298:case 36306:case 35682:return ux;case 35679:case 36299:case 36307:return dx;case 35680:case 36300:case 36308:case 36293:return fx;case 36289:case 36303:case 36311:case 36292:return px}}var hx=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=f8(t.type)}},gx=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=mx(t.type)}},_x=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},e5=/(\w+)(\])?(\[|\.)?/g;function t5(e,t){e.seq.push(t),e.map[t.id]=t}function n5(e,t,n){let r=e.name,i=r.length;for(e5.lastIndex=0;;){let a=e5.exec(r),o=e5.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){t5(n,l===void 0?new hx(s,e,t):new gx(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new _x(s),t5(n,e)),n=e}}}var r5=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);n5(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function i5(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var a5=37297,o5=0;function s5(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var c5=new q;function l5(e){J._getMatrix(c5,J.workingColorSpace,e);let t=`mat3( ${c5.elements.map(e=>e.toFixed(4))} )`;switch(J.getTransfer(e)){case oo:return[t,`LinearTransferOETF`];case so:return[t,`sRGBTransferOETF`];default:return H(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function u5(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+s5(e.getShaderSource(t),r)}return i}var d5={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},f5=new K;function p5(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function m5(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function h5(e){return e!==``}function g5(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function _5(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var e7=/^[ \t]*#include +<([\w\d./]+)>/gm;function t7(e){return e.replace(e7,n7)}function n7(e,t){let n=Q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return t7(n)}var r7=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function i7(e){return e.replace(r7,a7)}function a7(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function o7(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var s7={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},c7={302:`ENVMAP_MODE_REFRACTION`},l7={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function u7(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return s7[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:c7[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:l7[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(h5).join(`
`),p=p5(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(h5).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(h5).join(`
`)).length>0&&(g+=`
`)):(h=[o7(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(h5).join(`
`),g=[o7(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Q.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=d5[t];return n===void 0?(H(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Q.colorspace_pars_fragment,function(e,t){let n=l5(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(J.getLuminanceCoefficients(f5),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${f5.x.toFixed(4)}, ${f5.y.toFixed(4)}, ${f5.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(h5).join(`
`)),o=t7(o),o=g5(o,n),o=_5(o,n),s=t7(s),s=g5(s,n),s=_5(s,n),o=i7(o),s=i7(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=i5(i,i.VERTEX_SHADER,v),x=i5(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=u5(i,b,`vertex`),n=u5(i,x,`fragment`);U(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):H(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new r5(i,m),w=m5(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,a5)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=o5++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var d7=0,f7=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new p7(e),t.set(e,n)),n}},p7=class{constructor(e){this.id=d7++,this.code=e,this.usedTimes=0}};function m7(e,t,n,r,i,a){let o=new ul,s=new f7,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&H(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=t3[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,ee=!!i.map,te=!!i.matcap,ne=!!x,re=ne&&x.isPMREMTexture===!0,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,F=!!i.normalMap,se=!!i.displacementMap,ce=!!i.emissiveMap,le=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,et=i.transmission>0,tt=de&&!!i.anisotropyMap,nt=fe&&!!i.clearcoatMap,rt=fe&&!!i.clearcoatNormalMap,it=fe&&!!i.clearcoatRoughnessMap,I=pe&&!!i.diffuseRoughnessMap,at=ge&&!!i.iridescenceMap,ot=ge&&!!i.iridescenceThicknessMap,st=_e&&!!i.sheenColorMap,L=_e&&!!i.sheenRoughnessMap,ct=!!i.specularMap,R=!!i.specularColorMap,z=!!i.specularIntensityMap,lt=et&&!!i.transmissionMap,ut=et&&!!i.thicknessMap,B=!!i.gradientMap,V=!!i.alphaMap,dt=i.alphaTest>0,ft=!!i.alphaHash,pt=!!i.extensions,mt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(mt=e.toneMapping);let ht=re?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,gt={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:J.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ee,matcap:te,envMap:ne,envMapMode:ne&&x.mapping,envMapPMREM:re,envMapMaxLod:re?ht.length-1:null,envMapSize:re?ht[0].width:null,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:F,displacementMap:se,emissiveMap:ce,normalMapObjectSpace:F&&i.normalMapType===1,normalMapTangentSpace:F&&i.normalMapType===0,packedNormalMap:F&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:le,roughnessMap:ue,anisotropy:de,anisotropyMap:tt,clearcoat:fe,clearcoatMap:nt,clearcoatNormalMap:rt,clearcoatRoughnessMap:it,diffuseRoughness:pe,diffuseRoughnessMap:I,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:at,iridescenceThicknessMap:ot,sheen:_e,sheenColorMap:st,sheenRoughnessMap:L,specularMap:ct,specularColorMap:R,specularIntensityMap:z,transmission:et,transmissionMap:lt,thicknessMap:ut,gradientMap:B,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:V,alphaTest:dt,alphaHash:ft,combine:i.combine,mapUv:ee&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:ae&&p(i.lightMap.channel),bumpMapUv:oe&&p(i.bumpMap.channel),normalMapUv:F&&p(i.normalMap.channel),displacementMapUv:se&&p(i.displacementMap.channel),emissiveMapUv:ce&&p(i.emissiveMap.channel),metalnessMapUv:le&&p(i.metalnessMap.channel),roughnessMapUv:ue&&p(i.roughnessMap.channel),anisotropyMapUv:tt&&p(i.anisotropyMap.channel),clearcoatMapUv:nt&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:rt&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:it&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:I&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:at&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ot&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:st&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:L&&p(i.sheenRoughnessMap.channel),specularMapUv:ct&&p(i.specularMap.channel),specularColorMapUv:R&&p(i.specularColorMap.channel),specularIntensityMapUv:z&&p(i.specularIntensityMap.channel),transmissionMapUv:lt&&p(i.transmissionMap.channel),thicknessMapUv:ut&&p(i.thicknessMap.channel),alphaMapUv:V&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(F||de),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ee||V),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&F===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:mt,decodeVideoTexture:ee&&i.map.isVideoTexture===!0&&J.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&i.emissiveMap.isVideoTexture===!0&&J.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:pt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(pt&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return gt.vertexUv1s=c.has(1),gt.vertexUv2s=c.has(2),gt.vertexUv3s=c.has(3),c.clear(),gt},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=t3[t];n=h0.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new u7(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function h7(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function g7(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function _7(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function e9(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||g7),r.length>1&&r.sort(t||_7),i.length>1&&i.sort(t||_7)}}}function t9(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new e9,e.set(t,[i])):n>=r.length?(i=new e9,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function n9(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new K,color:new X};break;case`SpotLight`:n={position:new K,direction:new K,color:new X,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new X,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new X,groundColor:new X};break;case`RectAreaLight`:n={color:new X,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}function r9(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var i9=0;function a9(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function o9(e){let t=new n9,n=r9(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new K,a=new Y,o=new Y;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(a9);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=$.LTC_FLOAT_1,r.rectAreaLTC2=$.LTC_FLOAT_2):(r.rectAreaLTC1=$.LTC_HALF_1,r.rectAreaLTC2=$.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=i9++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function s9(e){let t=new o9(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function c9(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new s9(e),t.set(n,[a])):r>=i.length?(a=new s9(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var l9=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,u9=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,d9=[new K(1,0,0),new K(-1,0,0),new K(0,1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1)],f9=[new K(0,-1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1),new K(0,-1,0),new K(0,-1,0)],p9=new Y,m9=new K,h9=new K;function g9(e,t,n){let r=new s1,i=new G,a=new G,o=new pc,s=new rv,c=new iv,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new ev({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new G},radius:{value:4}},vertexShader:l9,fragmentShader:u9}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new em;m.setAttribute(`position`,new tp(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Z(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(H(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){H(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){H(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new hc(i.x,i.y,{format:dr,type:gn,minFilter:on,magFilter:on,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new t0(i.x,i.y,hn),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=sr,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=nn,d.map.depthTexture.magFilter=nn}else l.isPointLight?(d.map=new c4(i.x),d.map.depthTexture=new n0(i.x,mn)):(d.map=new hc(i.x,i.y),d.map.depthTexture=new t0(i.x,i.y,mn)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=sr,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=on,d.map.depthTexture.magFilter=on):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=nn,d.map.depthTexture.magFilter=nn);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),m9.setFromMatrixPosition(l.matrixWorld),e.position.copy(m9),h9.copy(e.position),h9.add(d9[t]),e.up.copy(f9[t]),e.lookAt(h9),e.updateMatrixWorld(),n.makeTranslation(-m9.x,-m9.y,-m9.z),p9.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(p9,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new hc(i.x,i.y,{format:dr,type:gn}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function _9(e,t){let n=new function(){let t=!1,n=new pc,r=null,i=new pc(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):F(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=rs[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):F(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new X(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},ee=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new pc().fromArray(ee),re=new pc().fromArray(te);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),oe(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),oe(e.CULL_FACE),le(0);function oe(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function F(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let se={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};se[103]=e.MIN,se[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(F(e.BLEND),p=!1);else if(p===!1&&(oe(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:U(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:U(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:U(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:U(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(se[n],se[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ue(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function de(t){t===0?F(e.CULL_FACE):(oe(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function fe(t,n,i){t?(oe(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):F(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:oe,disable:F,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?F(e.CULL_FACE):oe(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):F(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:fe,setScissorTest:function(t){t?oe(e.SCISSOR_TEST):F(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},scissor:function(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))},viewport:function(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new X(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function eS(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new G,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):mo(`canvas`)}function v(e,t,n){let r=1,i=tt(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),H(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&H(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];H(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||H(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?oo:J.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,H(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function ee(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function te(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)H(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)H(`WebGLRenderer: Texture marked for update but image is incomplete`);else{le(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ne(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ue(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let re={[_t]:e.REPEAT,[en]:e.CLAMP_TO_EDGE,[tn]:e.MIRRORED_REPEAT},ie={[nn]:e.NEAREST,[rn]:e.NEAREST_MIPMAP_NEAREST,[an]:e.NEAREST_MIPMAP_LINEAR,[on]:e.LINEAR,[sn]:e.LINEAR_MIPMAP_NEAREST,[cn]:e.LINEAR_MIPMAP_LINEAR},ae={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function oe(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&ts(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=nn,s=s!==1003&&s!==1006&&a.mipmaps.length>0?rn:nn),e.texParameteri(n,e.TEXTURE_WRAP_S,re[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,re[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,re[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ie[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ie[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ae[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function F(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=ee(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function se(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ce(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=se(n.start,r.width,4),c=se(t.start,r.width,4);n.start<=i+1&&a===c&&se(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function le(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=F(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=J.getPrimaries(J.workingColorSpace),r=o.colorSpace===``?null:J.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=et(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);oe(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===cr,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&ce(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=i4(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=i4(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=tt(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=tt(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ue(t,o,s){if(o.image.length!==6)return;let c=F(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=J.getPrimaries(J.workingColorSpace),r=o.colorSpace===``?null:J.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=et(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(oe(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===cr,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=tt(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function de(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),_e(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ge(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function fe(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;_e(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ge(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ge(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);_e(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ge(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ge(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function pe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ne(i.depthTexture,0):te(i.depthTexture,0);let u=c.__webglTexture,d=ge(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)_e(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)_e(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function me(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)pe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?pe(i.__webglFramebuffer[0],t,0):pe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),fe(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),fe(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let he=[];function ge(e){return Math.min(i.maxSamples,e.samples)}function _e(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function et(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(J.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&H(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):U(`WebGLTextures: Unsupported texture color space:`,n)),t}function tt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&H(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=te,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?le(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ne,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&de(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&me(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&_e(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=ge(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),fe(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),oe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)de(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else de(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),oe(c,a),de(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),oe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)de(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else de(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&me(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(_e(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(he.length=0,he.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&he.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,he))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=me,this.setupFrameBufferTexture=de,this.useMultisampledRTT=_e,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function tS(e,t){return{convert:function(n,r=``){let i,a=J.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var nS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,rS=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,iS=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new r0(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ev({vertexShader:nS,fragmentShader:rS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Z(new c0(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},aS=class extends is{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new iS,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new G,C=null,w=null,T=new n2;T.viewport=new pc;let E=new n2;E.viewport=new pc;let D=[T,E],O=new d2,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new pu,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new pu,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new pu,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ne.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&H(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&H(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?cr:sr,a=_.stencil?tr:mn);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new hc(d.textureWidth,d.textureHeight,{format:or,type:ln,depthTexture:new t0(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new hc(f.framebufferWidth,f.framebufferHeight,{format:or,type:ln,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ne.setContext(r),ne.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),ee(e,O,i)};function ee(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ss*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let te=null,ne=new o4;ne.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new n2,o.layers.enable(n),o.viewport=new pc,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new r0,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}te&&te(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){te=e},this.dispose=function(){}}},oS=new Y,sS=new q;sS.set(-1,0,0,0,1,0,0,0,1);function cS(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(oS.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(sS),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,m0(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function lS(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?H(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):H(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var uS=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),dS=null;function fS(){return dS===null&&(dS=new l_(uS,16,16,dr,gn),dS.name=`DFG_LUT`,dS.minFilter=on,dS.magFilter=on,dS.wrapS=en,dS.wrapT=en,dS.generateMipmaps=!1,dS.needsUpdate=!0),dS}var pS=class{constructor(e={}){let{canvas:t=ho(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=ln}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([pr,fr,ur]),g=new Set([ln,mn,fn,tr,_n,er]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=io;let j=0,M=0,N=null,P=-1,ee=null,te=new pc,ne=new pc,re=null,ie=new X(0),ae=0,oe=t.width,F=t.height,se=1,ce=null,le=null,ue=new pc(0,0,oe,F),de=new pc(0,0,oe,F),fe=!1,pe=new s1,me=new l1,he=!1,ge=!1,_e=new Y,et=new K,tt=new pc,nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},rt=!1;function it(){return N===null?se:1}let I=n;function at(e,n){return t.getContext(e,n)}let ot,st,L,ct,R,z,lt,ut,B,V,dt,ft,pt,mt,ht,gt,_t,en,tn,nn,rn,an,on;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,dn,!1),t.addEventListener(`webglcontextrestored`,pn,!1),t.addEventListener(`webglcontextcreationerror`,hn,!1),I===null){let t=`webgl2`;if((I=at(t,e))===null)throw at(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}sn()}catch(e){throw t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,pn,!1),t.removeEventListener(`webglcontextcreationerror`,hn,!1),U(`WebGLRenderer: `+e.message),e}function sn(){ot=new a6(I),ot.init(),rn=new tS(I,ot),st=new c3(I,ot,e,rn),L=new _9(I,ot),st.reversedDepthBuffer&&d&&L.buffers.depth.setReversed(!0),O=I.createFramebuffer(),k=I.createFramebuffer(),A=I.createFramebuffer(),ct=new c6(I),R=new h7,z=new eS(I,ot,L,R,st,rn,ct),lt=new i6(T),ut=new s4(I),an=new o3(I,ut),B=new o6(I,ut,ct,an),V=new u6(I,B,ut,an,ct),en=new l6(I,st,z),ht=new l3(R),dt=new m7(T,lt,ot,st,an,ht),ft=new cS(T,R),pt=new t9,mt=new c9(ot),_t=new a3(T,lt,L,V,p,s),gt=new g9(T,V,st),on=new lS(I,ct,st,L),tn=new s3(I,ot,ct),nn=new s6(I,ot,ct),ct.programs=dt.programs,T.capabilities=st,T.extensions=ot,T.properties=R,T.renderLists=pt,T.shadowMap=gt,T.state=L,T.info=ct}m!==1009&&(w=new f6(m,t.width,t.height,o,r,i));let un=new aS(T,I);this.xr=un,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=ot.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ot.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return se},this.setPixelRatio=function(e){e!==void 0&&e!==se&&(se=e,this.setSize(oe,F,!1))},this.getSize=function(e){return e.set(oe,F)},this.setSize=function(e,n,r=!0){un.isPresenting?H(`WebGLRenderer: Can't change size while VR device is presenting.`):(oe=e,F=n,t.width=Math.floor(e*se),t.height=Math.floor(n*se),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(oe*se,F*se).floor()},this.setDrawingBufferSize=function(e,n,r){oe=e,F=n,se=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)U(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){H(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(te)},this.getViewport=function(e){return e.copy(ue)},this.setViewport=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),L.viewport(te.copy(ue).multiplyScalar(it()).round())},this.getScissor=function(e){return e.copy(de)},this.setScissor=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),L.scissor(ne.copy(de).multiplyScalar(it()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){L.setScissorTest(fe=e)},this.setOpaqueSort=function(e){ce=e},this.setTransparentSort=function(e){le=e},this.getClearColor=function(e){return e.copy(_t.getClearColor())},this.setClearColor=function(){_t.setClearColor(...arguments)},this.getClearAlpha=function(){return _t.getClearAlpha()},this.setClearAlpha=function(){_t.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=_t.getClearColor(),r=_t.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,I.clearBufferuiv(I.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,I.clearBufferiv(I.COLOR,0,v))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,pn,!1),t.removeEventListener(`webglcontextcreationerror`,hn,!1),w!==null&&w.dispose(),_t.dispose(),pt.dispose(),mt.dispose(),z.dispose(),R.dispose(),lt.dispose(),V.dispose(),B.dispose(),an.dispose(),on.dispose(),dt.dispose(),un.dispose(),un.removeEventListener(`sessionstart`,ar),un.removeEventListener(`sessionend`,or),sr.stop()};function dn(e){e.preventDefault(),_o(`WebGLRenderer: Context Lost.`),E=!0}function pn(){_o(`WebGLRenderer: Context Restored.`),E=!1;let e=ct.autoReset,t=gt.enabled,n=gt.autoUpdate,r=gt.needsUpdate,i=gt.type;sn(),ct.autoReset=e,gt.enabled=t,gt.autoUpdate=n,gt.needsUpdate=r,gt.type=i}function hn(e){U(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function nr(e){let t=e.target;t.removeEventListener(`dispose`,nr),function(e){(function(e){let t=R.get(e).programs;t!==void 0&&(t.forEach(function(e){dt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&dt.releaseShaderCache(e)})(e),R.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=nt);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=ri(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=B.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;an.setup(i,r,s,n,c);let h,g=tn;if(c!==null&&(h=ut.get(c),(g=nn).setIndex(h)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*it()),g.setMode(I.LINES)):g.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*it()),i.isLineSegments?g.setMode(I.LINES):i.isLineLoop?g.setMode(I.LINE_LOOP):g.setMode(I.LINE_STRIP)}else i.isPoints?g.setMode(I.POINTS):i.isSprite&&g.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(ot.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?ut.get(c).bytesPerElement:1,o=R.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function rr(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),he===!0&&ht.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,_r(e,t,r),e.side=0,e.needsUpdate=!0,_r(e,t,r),e.side=2):_r(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=mt.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ge=this.localClippingEnabled,(he=ht.init(this.clippingPlanes,ge))===!0&&ht.setGlobalState(this.clippingPlanes,t),D!==null&&gt.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];rr(o,n,t,e),r.add(o)}else rr(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=R.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ot.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ir=null;function ar(){sr.stop()}function or(){sr.start()}let sr=new o4;sr.setAnimationLoop(function(e){ir&&ir(e)}),typeof self<`u`&&sr.setContext(self),this.setAnimationLoop=function(e){ir=e,un.setAnimationLoop(e),e===null?sr.stop():sr.start()},un.addEventListener(`sessionstart`,ar),un.addEventListener(`sessionend`,or),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){U(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=un.enabled===!0&&un.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),un.enabled===!0&&un.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(un.cameraAutoUpdate===!0&&un.updateCamera(t),t=un.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=mt.get(e,C.length),x.init(t),x.state.textureUnits=z.getTextureUnits(),C.push(x),_e.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?me.setFromArrayCamera(t):pe.setFromProjectionMatrix(_e,uo,t.reversedDepth),ge=this.localClippingEnabled,he=ht.init(this.clippingPlanes,ge),b=pt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,un.enabled===!0&&un.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&cr(e,t,-1/0,T.sortObjects)}cr(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ce,le),(rt=un.enabled===!1||un.isPresenting===!1||un.hasDepthSensing()===!1)&&_t.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),he===!0&&ht.beginShadows();let i=x.state.shadowsArray;if(gt.render(i,e,t),he===!0&&ht.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)dr(n,r,e,i[t]);rt&&_t.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];lr(b,e,n,n.viewport)}}else r.length>0&&dr(n,r,e,t),rt&&_t.render(e),lr(b,e,t)}N!==null&&M===0&&(z.updateMultisampleRenderTarget(N),z.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),an.resetDefaultState(),P=-1,ee=null,C.pop(),C.length>0?(x=C[C.length-1],z.setTextureUnits(x.state.textureUnits),he===!0&&ht.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function cr(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&tt.setFromMatrixPosition(e.matrixWorld).applyMatrix4(_e);let i=V.update(e),a=e.material;a.visible&&b.push(e,i,a,n,tt.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=V.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),tt.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),tt.copy(e.boundingSphere.center)),tt.applyMatrix4(e.matrixWorld).applyMatrix4(_e)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,tt.z,s,t)}}else a.visible&&b.push(e,i,a,n,tt.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)cr(i[e],t,n,r)}function lr(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),he===!0&&ht.setGlobalState(T.clippingPlanes,n),r&&L.viewport(te.copy(r)),i.length>0&&mr(i,t,n),a.length>0&&mr(a,t,n),o.length>0&&mr(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function dr(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=ot.has(`EXT_color_buffer_half_float`)||ot.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new hc(1,1,{generateMipmaps:!0,type:e?gn:ln,minFilter:cn,samples:Math.max(4,st.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:J.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||te;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ie),(ae=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),rt&&_t.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),he===!0&&ht.setGlobalState(T.clippingPlanes,r),mr(e,n,r),z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a),ot.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,hr(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ie,ae),d!==void 0&&(r.viewport=d),T.toneMapping=u}function mr(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&hr(o,t,n,s,l,c)}}function hr(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function gr(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function _r(e,t,n){t.isScene!==!0&&(t=nt);let r=R.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=dt.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=dt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=lt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,nr),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return ni(e,s),d}else s.uniforms=dt.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=dt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=ht.uniform),ni(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=gr(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function ei(e,t,n,r,i){let a=R.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=_r(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function ti(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=r5.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function ni(e,t){let n=R.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ri(e,t,n,r,i){t.isScene!==!0&&(t=nt),z.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:J.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=lt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=R.get(r),b=x.state.lights;if(he===!0&&(ge===!0||e!==ee)){let t=e===ee&&r.id===P;ht.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==ht.numPlanes||v.numIntersection!==ht.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===gr(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?ei(r,t,i,s,h):_r(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(L.useProgram(w.program)&&(k=O=E=!0),r.id!==P&&(P=r.id,O=!0),E||ee!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(I,`projectionMatrix`,e.projectionMatrix),A.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(I,et.setFromMatrixPosition(e.matrixWorld)),st.logarithmicDepthBuffer&&A.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),ee!==e&&(ee=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(I,`sunShadowMap`,b.state.sunShadowMap,z),b.state.directionalShadowMap.length>0&&A.setValue(I,`directionalShadowMap`,b.state.directionalShadowMap,z),b.state.spotShadowMap.length>0&&A.setValue(I,`spotShadowMap`,b.state.spotShadowMap,z),b.state.pointShadowMap.length>0&&A.setValue(I,`pointShadowMap`,b.state.pointShadowMap,z)),i.isSkinnedMesh){A.setOptional(I,i,`bindMatrix`),A.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(I,`boneTexture`,e.boneTexture,z))}i.isBatchedMesh&&(A.setOptional(I,i,`batchingTexture`),A.setValue(I,`batchingTexture`,i._matricesTexture,z),A.setOptional(I,i,`batchingIdTexture`),A.setValue(I,`batchingIdTexture`,i._indirectTexture,z),A.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(I,`batchingColorTexture`,i._colorsTexture,z));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&en.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=fS()),O){if(A.setValue(I,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&ii(j,k),a&&r.fog===!0&&ft.refreshFogUniforms(j,a),ft.refreshMaterialUniforms(j,r,se,F,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}r5.upload(I,ti(v),j,z)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(r5.upload(I,ti(v),j,z),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(I,`center`,i.center),A.setValue(I,`modelViewMatrix`,i.modelViewMatrix),A.setValue(I,`normalMatrix`,i.normalMatrix),A.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];on.update(n,w),on.bind(n,w)}}return w}function ii(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=R.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),R.get(e.texture).__webglTexture=t,R.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=R.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=R.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),te.copy(e.viewport),ne.copy(e.scissor),re=e.scissorTest,L.viewport(te),L.scissor(ne),L.setScissorTest(re),P=-1;return}if(o.__webglFramebuffer===void 0)z.setupRenderTarget(e);else if(o.__hasExternalTextures)z.rebindTextures(e,R.get(e.texture).__webglTexture,R.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&R.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);z.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=R.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&z.useMultisampledRTT(e)===!1?R.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,te.copy(e.viewport),ne.copy(e.scissor),re=e.scissorTest}else te.copy(ue).multiplyScalar(se).round(),ne.copy(de).multiplyScalar(se).round(),re=fe;if(n!==0&&(r=O),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(te),L.scissor(ne),L.setScissorTest(re),i){let r=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=R.get(e.textures[t]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}P=-1};function ai(e){let t=R.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=st.textureFormatReadable(e.format),t.__typeReadable=st.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=L.getBoundFramebuffer(I.READ_FRAMEBUFFER);L.bindFramebuffer(I.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=ai(o);if(u.__formatReadable===!1){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,rn.convert(c),rn.convert(l),a)}finally{L.bindFramebuffer(I.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=L.getBoundFramebuffer(I.READ_FRAMEBUFFER);L.bindFramebuffer(I.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let f=ai(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,p),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,rn.convert(u),rn.convert(d),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),L.bindFramebuffer(I.READ_FRAMEBUFFER,o);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await ns(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,p),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(p),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;z.setTexture2D(e,0),L.activeTexture(I.TEXTURE0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=rn.convert(t.format),_=rn.convert(t.type),v;t.isData3DTexture?(z.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(z.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(z.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=R.get(e),r=R.get(t),h=R.get(n.__renderTarget),g=R.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||R.has(e)){let n=R.get(e),r=R.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,k),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){R.get(e).__webglFramebuffer===void 0&&z.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?z.setTextureCube(e,0):e.isData3DTexture?z.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?z.setTexture2DArray(e,0):z.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,L.reset(),an.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return uo}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=J._getDrawingBufferColorSpace(e),t.unpackColorSpace=J._getUnpackColorSpace()}},mS=new K;function hS(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;mS.copy(t),mS[r]=0,mS.normalize();let l=.5*o/(o+s),u=1-mS.angleTo(e)/c;return Math.sign(mS[n])===1?u*l:s/(o+s)+l+l*(1-u)}var gS=class e extends i0{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new K,c=new K,l=new K(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new K,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=hS(m,c,`z`,`y`,i,n),f[a+1]=1-hS(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-hS(m,c,`z`,`y`,i,n),f[a+1]=1-hS(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-hS(m,c,`x`,`z`,i,e),f[a+1]=hS(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-hS(m,c,`x`,`z`,i,e),f[a+1]=1-hS(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-hS(m,c,`x`,`y`,i,e),f[a+1]=1-hS(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=hS(m,c,`x`,`y`,i,e),f[a+1]=1-hS(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}},_S=(e,t,n)=>{let r=D(n),i=new Float32Array(t*t);for(let e=0;e<i.length;e++)i[e]=r();return(n,r)=>{n=n/e*t,r=r/e*t;let a=Math.floor(n),o=Math.floor(r),s=n-a,c=r-o,l=s*s*(3-2*s),u=c*c*(3-2*c),d=(e,n)=>i[(n%t+t)%t*t+(e%t+t)%t];return(d(a,o)*(1-l)+d(a+1,o)*l)*(1-u)+(d(a,o+1)*(1-l)+d(a+1,o+1)*l)*u}},eC=(e,t,n,r)=>{let i=[];for(let a=0;a<n;a++)i.push(_S(e,t<<a,r+a*17));return(e,t)=>{let n=0,r=.5,a=0;for(let o of i)n+=o(e,t)*r,a+=r,r*=.5;return n/a}},tC=(e,t=0,n=1)=>e<t?t:e>n?n:e,nC=(e,t,n)=>(n=tC((n-e)/(t-e)))*n*(3-2*n),rC=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];function iC(e,t,n,r=4){let i=new Uint8Array(e*e*4),a=new Float32Array(e*e),o=new Uint8Array(e*e*4),s=new Uint8Array(e*e*4);for(let t=0;t<e;t++)for(let r=0;r<e;r++){let o=t*e+r,c=n(r,t);i[o*4]=tC(c[0])*255,i[o*4+1]=tC(c[1])*255,i[o*4+2]=tC(c[2])*255,i[o*4+3]=255,a[o]=c[3],s[o*4+1]=tC(c[4])*255,s[o*4+3]=255}for(let n=0;n<e;n++)for(let r=0;r<e;r++){let i=n*e+r,s=a[n*e+(r+1)%e]-a[n*e+(r-1+e)%e],c=a[(n+1)%e*e+r]-a[(n-1+e)%e*e+r],l=-s*t,u=-c*t,d=1/Math.hypot(l,u,1);o[i*4]=(l*d*.5+.5)*255,o[i*4+1]=(u*d*.5+.5)*255,o[i*4+2]=(d*.5+.5)*255,o[i*4+3]=255}let c=(t,n)=>{let i=new l_(t,e,e);return i.wrapS=i.wrapT=_t,i.magFilter=on,i.minFilter=cn,i.generateMipmaps=!0,i.anisotropy=r,n&&(i.colorSpace=io),i.needsUpdate=!0,i};return{map:c(i,!0),normalMap:c(o),roughnessMap:c(s)}}function aC(e=512){let t={},n=e/512;{let n=eC(e,8,4,11),r=_S(e,4,3),i=e/4;t.tegel=iC(e,5,(e,t)=>{let a=e%i/i-.5,o=t%i/i-.5,s=+(Math.min(.5-Math.abs(a),.5-Math.abs(o))<.012),c=Math.abs(a),l=Math.abs(o),u=Math.hypot(a,o),d=Math.hypot(.5-c,.5-l),f=[.61,.55,.43];Math.abs(c-l)<.035&&u>.1&&(f=[.33,.15,.12]),u<.1&&(f=[.33,.15,.12]),u<.055&&(f=[.66,.58,.42]),d<.23&&d>.17&&(f=[.23,.29,.27]),d<.1&&(f=[.33,.15,.12]),Math.max(c,l)>.455&&(f=[.23,.29,.27]);let p=n(e,t),m=r(Math.floor(e/i)*i+5,Math.floor(t/i)*i+5);f=f.map(e=>e*(.58+p*.5)*(.84+m*.28)),s&&(f=[.12,.11,.1]);let h=nC(.52,.75,n(t+90,e));return f=rC(f,[.17,.14,.11],h*.6),[...f,(s?0:.5)+m*.06+p*.08,s?.9:.32+p*.35+h*.3]})}{let r=eC(e,6,5,21),i=eC(e,40,2,22),a=e/3;t.semen=iC(e,3,(e,t)=>{let o=e%a,s=t%a,c=+(Math.min(o,s)<3*n),l=r(e,t),u=i(e,t),d=.3+l*.25+u*.08;return c?[.1,.09,.08,.1,.95]:[d,d*.9,d*.8,.5+u*.12+l*.1,.6+l*.35]})}{let r=eC(e,6,4,31),i=e/10,a=_S(e,10,8);t.keramik=iC(e,6,(e,t)=>{let o=e%i,s=t%i,c=+(Math.min(o,s)<3*n),l=Math.floor(e/i),u=Math.floor(t/i),d=r(e,t),f=a(l*i+3,u*i+3),p=nC(.55,.72,d),m=(l+u)%5==0?[.32,.45,.5]:[.62,.66,.62];return m=m.map(e=>e*(.7+f*.35)),m=rC(m,[.25,.22,.12],p*.75),c?[.16,.15,.12,.1,.95]:[...m,.5+f*.12,.18+p*.5]})}{let n=e*2,r=eC(n,5,5,41),i=eC(n,60,2,42),a=eC(n,12,4,43),o=.36;t.dinding=iC(n,2.4,(e,t)=>{let s=t/n,c=r(e,t),l=i(e,t),u=a(e,t),d,f,p=.5+l*.07+c*.05,m=nC(.685,.73,u+(s<.3?.06:0)*(1-s*3)+(l-.5)*.05);s<o?(d=[.17,.26,.22],f=.42):(d=[.66,.6,.46],f=.85),Math.abs(s-o)<.006&&(d=[.1,.12,.1]),d=d.map(e=>e*(.72+c*.5+l*.06));let h=m*(s<.55?1:.5);d=rC(d,s<o?[.27,.29,.24]:[.5,.45,.35],h*.75),p-=h*.12,f+=h*.4;let g=nC(.2,0,s)*nC(.35,.7,c)+nC(.86,1,s)*nC(.4,.72,c);d=rC(d,[.1,.1,.075],tC(g)*.72);let _=nC(.55,.8,r(+e,n*.3))*nC(.45,1,s)*.28;return d=rC(d,[.2,.16,.1],_),[...d,p,f]})}{let r=eC(e,5,5,51),i=e/2;t.plafon=iC(e,4,(e,t)=>{let a=e%i,o=t%i,s=+(Math.min(a,o,i-a,i-o)<7*n),c=r(e,t),l=nC(.56,.66,c),u=l*(1-nC(.66,.8,c)),d=[.52,.48,.39].map(e=>e*(.75+c*.4));return d=rC(d,[.22,.15,.08],u*.8+l*.3),s&&(d=d.map(e=>e*.55)),[...d,s?.8:.4,.9]})}{let r=_S(e,5,61),i=eC(e,4,4,62),a=_S(e,128,63);t.kayu=iC(e,3,(t,o)=>{let s=Math.floor(t/(e/4)),c=+(t%(e/4)<2*n),l=i(t,o*.25+s*77),u=.5+.5*Math.sin((t/e*13+l*15+s*3)*2.2),d=a(t,o*.06),f=.42+u*.085+d*.08+r(s*60,9)*.12+l*.08;return c?[.06,.04,.03,.1,.9]:[f,f*.66,f*.42,.5+u*.1+d*.1,.45+d*.3]})}{let r=eC(e,8,3,71),i=e/4;t.batik=iC(e,2,(e,t)=>{let a=e%i/i-.5,o=t%i/i-.5,s=Math.atan2(o,a),c=Math.hypot(a,o),l=Math.cos(s*4)*.12+.22,u=Math.hypot(Math.abs(a)-.5,Math.abs(o)-.5),d=r(e,t),f=(e>>1)+(t>>1)&1,p=[.2,.1,.07];return c<l&&c>l-.05&&(p=[.7,.56,.35]),c<.07&&(p=[.66,.4,.16]),u<.14&&u>.1&&(p=[.62,.47,.28]),u<.06&&(p=[.36,.17,.1]),((e+t)%(i/4)|0)<1.5*n&&(p=rC(p,[.55,.4,.24],.4)),p=p.map(e=>e*(.65+d*.5)*(f?1:.9)),[...p,.5+f*.12,.95]})}{let n=eC(e,6,4,81);t.kain=iC(e,2.5,(e,t)=>{let r=e>>1&1^t>>1&1,i=n(e,t),a=.55+i*.35+r*.08;return[a,a,a,.5+r*.2+i*.4,.97]})}{let n=eC(e,7,4,91);t.logam=iC(e,2,(e,t)=>{let r=n(e,t),i=nC(.58,.72,r),a=.62+r*.2;return[...rC([a,a,a],[.3,.15,.07],i),.5-i*.1,.35+i*.55]})}return t}var oC=(e,t,n,r=!0)=>{let i=document.createElement(`canvas`);i.width=e,i.height=t,n(i.getContext(`2d`),e,t);let a=new e0(i);return r&&(a.colorSpace=io),a.anisotropy=4,a},sC=oC,cC=()=>oC(256,256,(e,t)=>{e.fillStyle=`#000`,e.fillRect(0,0,t,t);let n=e.createRadialGradient(128,128,0,128,128,126);n.addColorStop(0,`#fff`),n.addColorStop(.16,`#f6f1e2`),n.addColorStop(.3,`#b8ae98`),n.addColorStop(.36,`#cfc5ad`),n.addColorStop(.42,`#8c8370`),n.addColorStop(.62,`#4d473c`),n.addColorStop(.84,`#1d1a16`),n.addColorStop(1,`#000`),e.fillStyle=n,e.fillRect(0,0,t,t),e.globalCompositeOperation=`multiply`;let r=D(4);for(let t=0;t<26;t++)e.fillStyle=`rgba(0,0,0,${.05+r()*.1})`,e.beginPath(),e.ellipse(128+(r()-.5)*170,128+(r()-.5)*170,6+r()*26,4+r()*14,r()*3,0,7),e.fill()},!1),lC=(e,t={})=>oC(t.w||256,t.h||340,(n,r,i)=>{let a=D(t.benih||7);n.fillStyle=t.warna||`#cdbf9d`,n.fillRect(0,0,r,i);for(let e=0;e<40;e++)n.fillStyle=`rgba(90,60,25,${a()*.08})`,n.beginPath(),n.arc(a()*r,a()*i,a()*r*.3,0,7),n.fill();n.strokeStyle=`rgba(60,80,120,.25)`;for(let e=i*.16;e<i;e+=i*.075)n.beginPath(),n.moveTo(0,e),n.lineTo(r,e),n.stroke();n.fillStyle=t.tinta||`#1c2238`,n.textBaseline=`alphabetic`,e.forEach((e,o)=>{let s=e[0]===`~`,c=s?e.slice(1):e,l=i*.15+o*i*.075;n.save(),n.translate(r*.08+a()*3,l),n.rotate((a()-.5)*.025),n.font=`${t.ukuran||Math.round(i*.056)}px "Bradley Hand","Segoe Print","Comic Sans MS",cursive`,n.fillText(c,0,0),s&&(n.strokeStyle=n.fillStyle,n.lineWidth=2,n.beginPath(),n.moveTo(-2,-i*.017),n.lineTo(n.measureText(c).width+3,-i*.021+a()*4),n.stroke()),n.restore()})}),uC=(e,t)=>oC(256,200,(n,r,i)=>{let a=D(e);n.fillStyle=`#6d6150`,n.fillRect(0,0,r,i);let o=n.createLinearGradient(0,0,0,i);o.addColorStop(0,`#8b7c62`),o.addColorStop(1,`#3a3227`),n.fillStyle=o,n.fillRect(0,0,r,i);for(let e=0;e<t;e++){let o=r*(e+1)/(t+1)+(a()-.5)*12,s=i*(.42+a()*.1),c=17+a()*5;n.filter=`blur(1.4px)`,n.fillStyle=[`#2c2a27`,`#4b3f31`,`#3a4038`][e%3],n.beginPath(),n.ellipse(o,s+c*4,c*1.8,c*3.2,0,0,7),n.fill(),n.fillStyle=`#a58c6b`,n.beginPath(),n.ellipse(o,s,c*.8,c,0,0,7),n.fill(),n.fillStyle=`#1b1713`,n.beginPath(),n.ellipse(o,s-c*.55,c*.85,c*.6,0,0,7),n.fill(),n.filter=`blur(5px)`,n.fillStyle=`#8f7a5e`,n.fillRect(o-c*.8,s-c*.3,c*1.6,c*.95),n.filter=`none`}for(let e=0;e<300;e++)n.fillStyle=`rgba(${a()<.5?`255,240,200`:`0,0,0`},${a()*.12})`,n.fillRect(a()*r,a()*i,1+a()*2,1+a()*2)}),dC={cahaya:{value:Array.from({length:9},()=>new X(0,0,0))},kilat:{value:0},fajar:{value:0},waktu:{value:0}},fC=a.map(e=>new pc(e.x0,e.z0,e.x1,e.z1));function pC(e){return e.onBeforeCompile=e=>{e.uniforms.uRuang={value:fC},e.uniforms.uCahaya=dC.cahaya,e.uniforms.uKilat=dC.kilat,e.uniforms.uFajar=dC.fajar,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vWP; varying vec3 vWN;`).replace(`#include <project_vertex>`,`#include <project_vertex>
      vec4 wpR = vec4(transformed, 1.); vec3 wnR = objectNormal;
      #ifdef USE_INSTANCING
        wpR = instanceMatrix * wpR; wnR = mat3(instanceMatrix) * wnR;
      #endif
      vWP = (modelMatrix * wpR).xyz; vWN = normalize(mat3(modelMatrix) * wnR);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
      varying vec3 vWP; varying vec3 vWN; uniform vec4 uRuang[9]; uniform vec3 uCahaya[9]; uniform float uKilat; uniform float uFajar;
      float tepi(float d, float n){ return mix(1., smoothstep(-.12, .75, d) * .62 + .38, 1. - smoothstep(.55, .95, abs(n))); }
      vec4 ruangan(vec3 p, vec3 n){ vec3 q = p + n * .06; for (int i = 0; i < 9; i++) { vec4 r = uRuang[i]; if (q.x >= r.x && q.x <= r.z && q.z >= r.y && q.z <= r.w) {
        float a = tepi(min(p.x - r.x, r.z - p.x), n.x) * tepi(min(p.z - r.y, r.w - p.z), n.z) * tepi(p.y, n.y) * (i == 8 ? 1. : tepi(${n.toFixed(1)} - p.y, n.y)); return vec4(uCahaya[i], a); } } return vec4(0., 0., 0., .75); }`).replace(`#include <aomap_fragment>`,`#include <aomap_fragment>
      { vec4 rg = ruangan(vWP, normalize(vWN)); float ao = rg.a; float atas = .62 + .38 * normalize(vWN).y; reflectedLight.indirectDiffuse += diffuseColor.rgb * (rg.rgb * atas + vec3(.42,.5,.72) * uKilat * .5 + vec3(.5,.56,.66) * uFajar * .09); reflectedLight.indirectDiffuse *= ao * ao; reflectedLight.directDiffuse *= mix(1., ao, .75); }`)},e.customProgramCacheKey=()=>`rumah`,e}var mC=class{constructor(){this.k=new Map}ambil(e){let t=this.k.get(e);return t||this.k.set(e,t={p:[],n:[],u:[],c:[],i:[]}),t}geo(e,t,n,r=0xffffff,i){let a=this.ambil(e),o=t.index?t.toNonIndexed():t,s=o.attributes.position,c=o.attributes.normal,l=new K,u=new K,d=new q().getNormalMatrix(n),f=new X(r),p=e.userData.skala||1,m=a.p.length/3;for(let e=0;e<s.count;e++){if(l.fromBufferAttribute(s,e).applyMatrix4(n),u.fromBufferAttribute(c,e).applyMatrix3(d).normalize(),a.p.push(l.x,l.y,l.z),a.n.push(u.x,u.y,u.z),a.c.push(f.r,f.g,f.b),i&&o.attributes.uv)a.u.push(o.attributes.uv.getX(e),o.attributes.uv.getY(e));else{let n=(s.count,t.userData.lokal?new K().fromBufferAttribute(s,e):l),r=Math.abs(u.x),i=Math.abs(u.y),o=Math.abs(u.z);i>=r&&i>=o?a.u.push(n.x/p,n.z/p):r>=o?a.u.push(n.z/p,n.y/p):a.u.push(n.x/p,n.y/p)}a.i.push(m+e)}}kotak(e,t,n,r,i,a,o,s,c={}){let l=[Math.abs(i-t),Math.abs(a-n),Math.abs(o-r)],u=c.r?new gS(...l,2,Math.min(c.r,...l.map(e=>e*.49))):new i0(...l),d=new Y;(c.ry||c.rx||c.rz)&&d.makeRotationFromEuler(new ll(c.rx||0,c.ry||0,c.rz||0)),d.setPosition((t+i)/2,(n+a)/2,(r+o)/2),this.geo(e,u,d,s)}tabung(e,t,n,r,i,a,o,s={}){let c=new o0(s.r2??i,i,a,s.seg||12),l=new Y;(s.rx||s.rz)&&l.makeRotationFromEuler(new ll(s.rx||0,0,s.rz||0)),l.setPosition(t,n+(s.tengah?0:a/2),r),this.geo(e,c,l,o)}bola(e,t,n,r,i,a,o=1){let s=new Y().makeScale(1,o,1);s.setPosition(t,n,r),this.geo(e,new l0(i,14,10),s,a)}hasil(e,t={}){let n=[];for(let[r,i]of this.k){let a=new em;a.setAttribute(`position`,new ip(i.p,3)),a.setAttribute(`normal`,new ip(i.n,3)),a.setAttribute(`uv`,new ip(i.u,2)),a.setAttribute(`color`,new ip(i.c,3));let o=new Z(a,r);o.castShadow=t.bayang!==!1&&!r.userData.tanpaBayang,o.receiveShadow=!0,e.add(o),n.push(o)}return n}},hC=class{constructor(e,{mutu:t=2,generasi:r=1,teks:i}){this.adegan=e;let a=this.tekstur=aC(t===0?256:512),o=this.grup=new du;e.add(o);let s=this.mat={},c=(e,t,n={},r=e)=>{let i=pC(new nv({...a[r]||{},vertexColors:!0,roughness:1,metalness:0,normalScale:new G(n.nk??1,n.nk??1),...n.p}));return i.userData.skala=t,s[e]=i};c(`tegel`,1.6),c(`semen`,1.5),c(`keramik`,1.1),c(`dinding`,n),c(`plafon`,2),c(`kayu`,1.1,{nk:.8}),c(`batik`,.55,{nk:.5}),c(`kain`,.6,{nk:.8}),c(`logam`,.8,{nk:.5,p:{metalness:.25}}),c(`polos`,1,{p:{roughness:.55}},`_`),c(`kilap`,1,{p:{roughness:.16}},`_`),s.gelap=new mh({color:0});let l=this.b=new mC;this.lantaiPlafon(l,s),this.dinding(l,s),this.perabot(l,s),l.hasil(o),this.pintuMesh={},this.buatPintu(s),this.buatLampu(s),this.jendela(s),this.benda(s,r,i),this.luar(s)}lantaiPlafon(e,t){for(let r of a){let i=r.id===`mandi`?t.keramik:r.id===`dapur`||r.id===`gudang`||r.id===`teras`?t.semen:t.tegel;e.kotak(i,r.x0,-.1,r.z0,r.x1,0,r.z1,r.id===`dapur`?0xd99a86:r.id===`teras`?0x9a9a9a:0xffffff),r.id!==`teras`&&e.kotak(t.plafon,r.x0,n,r.z0,r.x1,n+.06,r.z1)}e.kotak(t.kayu,1.2,2.75,13.9,9.8,2.85,17.6,6969928);for(let n of[1.55,9.45])for(let r of[16.95])e.kotak(t.kayu,n-.07,0,r-.07,n+.07,2.75,r+.07,8219218)}dinding(e,t){let a=r/2;for(let r of s){let o=(n,i,o,s)=>{if(i-n<.001)return;let c=t.dinding;r.s===`x`?e.kotak(c,n,o,r.p-a,i,s,r.p+a):e.kotak(c,r.p-a,o,n,r.p+a,s,i)},s=(n,i)=>{if(!(i-n<.05))for(let o of[-1,1]){let s=r.p+o*(a+.008);r.s===`x`?e.kotak(t.kayu,n,0,s-.008,i,.11,s+.008,4863268):e.kotak(t.kayu,s-.008,0,n,s+.008,.11,i,4863268)}},c=r.a-(r.s===`x`?a:-a),l=r.b+(r.s===`x`?a:-a);for(let[a,l,u,d,f]of r.buka)o(c,a,0,n),s(c,a),u===`jendela`?(o(a,l,0,d),o(a,l,f,n),s(a,l)):o(a,l,u===`pintu`?i:2.3,n),this.kusen(e,t,r,a,l,u===`jendela`?d:0,u===`jendela`?f:u===`pintu`?i:2.3,u),c=l;o(c,l,0,n),s(c,l)}}kusen(e,t,n,i,a,o,s,c){let l=.05,u=r/2+.025,d=(r,i,a,o)=>n.s===`x`?e.kotak(t.kayu,r,a,n.p-u,i,o,n.p+u,5980201):e.kotak(t.kayu,n.p-u,a,r,n.p+u,o,i,5980201);if(d(i-l,i+.01,o,s+l),d(a-.01,a+l,o,s+l),d(i-l,a+l,s-.01,s+l),c===`jendela`){d(i-l,a+l,o-l,o+.01);let r=a-i>1.2?2:1;for(let c=1;c<r;c++){let l=i+(a-i)*c/r;n.s===`x`?e.kotak(t.kayu,l-.025,o,n.p-.03,l+.025,s,n.p+.03,5980201):e.kotak(t.kayu,n.p-.03,o,l-.025,n.p+.03,s,l+.025,5980201)}if(s-o>.6)for(let r=i+.12;r<a;r+=.12)n.s===`x`?e.tabung(t.logam,r,o,n.p-.045,.007,s-o,5592405,{seg:5}):e.tabung(t.logam,n.p+(n.p<1?.045:-.045),o,r,.007,s-o,5592405,{seg:5})}}perabot(e,t){let n=t.kayu,r=(t,r,i,a,o,s,c=7031342,l)=>e.kotak(n,t,r,i,a,o,s,c,l),i=(e,t,n,i,a,o=.05,s=7031342)=>{for(let c of[e,n-o])for(let e of[t,i-o])r(c,0,e,c+o,a,e+o,s)},a=(e,t=8017204,n=.04)=>{r(e[0],e[4]-n,e[1],e[2],e[4],e[3],t),r(e[0]+.05,e[4]-.13,e[1]+.05,e[2]-.05,e[4]-n,e[3]-.05,t),i(e[0]+.02,e[1]+.02,e[2]-.02,e[3]-.02,e[4]-n,.055,t)},o=d.sofa;r(o[0],.08,o[1],o[2],.3,o[3],5979429),e.kotak(t.batik,o[0],.3,o[1],o[0]+.2,.82,o[3],0xffffff,{r:.07});for(let n=0;n<3;n++){let r=o[1]+.1+n*.7;e.kotak(t.batik,o[0]+.16,.3,r,o[2],.46,r+.69,0xffffff,{r:.06})}for(let e of[o[1],o[3]-.12])r(o[0],.3,e,o[2],.6,e+.12,5979429);a(d.meja_tamu,7030055),e.kotak(t.kain,1.7,.452,11.45,2.25,.458,12,0xb8ab8c),e.tabung(t.kilap,2.22,.46,12.08,.045,.09,0xcfd6d2),e.tabung(t.kilap,1.75,.46,12.12,.06,.02,0xc9c3b0);for(let n of[d.kursi_t1,d.kursi_t2]){i(n[0],n[1],n[2],n[3],.4,.05),r(n[0],.36,n[1],n[2],.41,n[3],7031342),e.kotak(t.batik,n[0]+.04,.41,n[1]+.04,n[2]-.1,.48,n[3]-.04,0xffffff,{r:.03}),r(n[2]-.06,.4,n[1],n[2],.95,n[1]+.05),r(n[2]-.06,.4,n[3]-.05,n[2],.95,n[3]);for(let e of[.55,.7,.85])r(n[2]-.05,e,n[1]+.05,n[2]-.02,e+.07,n[3]-.05,7031342)}o=d.bufet,r(o[0],.06,o[1],o[2],o[4],o[3],6111014),r(o[0]-.02,o[4],o[1],o[2]+.02,o[4]+.03,o[3]+.03,7031342);for(let n=0;n<3;n++){let i=o[0]+.05+n*.53;r(i,.14,o[3],i+.49,.86,o[3]+.015,7360559),e.bola(t.logam,i+.43,.52,o[3]+.025,.014,0xb39a5a)}e.kotak(t.polos,3.6,.98,9.68,4,1.2,9.86,3878696,{r:.02}),e.kotak(t.kain,3.63,1,9.86,3.83,1.18,9.865,0x9b8a5c),e.tabung(t.logam,3.92,1.13,9.862,.025,.01,0xc8b88a,{rx:Math.PI/2,tengah:1}),e.tabung(t.kilap,3.45,.98,9.85,.05,.02,8007458),e.tabung(t.kilap,3.45,1,9.85,.055,.22,8007458,{r2:.035});for(let n=0;n<7;n++){let r=n*.9;e.kotak(t.polos,3.44+Math.cos(r)*.05,1.2,9.84+Math.sin(r)*.05,3.46+Math.cos(r)*.05,1.46,9.86+Math.sin(r)*.05,4868652,{rz:Math.cos(r)*.35,rx:Math.sin(r)*.35}),e.bola(t.kain,3.45+Math.cos(r)*.12,1.46,9.85+Math.sin(r)*.12,.03,8206902)}o=d.rak_sepatu;for(let e of[.08,.33,.58])r(o[0],e,o[1],o[2],e+.025,o[3]);r(o[0],0,o[1],o[2],.6,o[1]+.03),r(o[0],0,o[3]-.03,o[2],.6,o[3]),[[12.75,.105,2829099],[13.05,.105,5909279],[13.4,.355,3293274],[12.8,.355,2236962]].forEach(([n,r,i])=>{for(let a of[0,.12])e.kotak(t.polos,6.5,r,n+a,6.78,r+.06,n+a+.09,i,{r:.025})}),o=d.lemari_depan,this.lemari(e,t,o,1,5913635),o=d.ranjang_depan,this.ranjang(e,t,o,1,9214618),o=d.rias,a(o,7030055),r(o[0]+.05,o[4]-.3,o[1]+.03,o[2]-.05,o[4]-.04,o[3],7360559),r(o[0]+.25,.82,9.59,o[2]-.25,1.75,9.63,5979429),e.kotak(t.kain,o[0]+.2,.95,9.63,o[2]-.2,1.8,9.65,9274994,{r:.01}),e.tabung(t.kilap,7.55,.8,9.85,.03,.12,0x9fb0a0),e.tabung(t.kilap,7.65,.8,9.8,.025,.08,0xb08a90),e.kotak(t.polos,8.4,0,10.2,8.8,.42,10.6,5060650,{r:.04}),o=d.meja_tv,r(o[0],0,o[1],o[2],o[4],o[3],5059617),e.kotak(t.polos,2.9,.6,3.62,3.6,1.2,3.98,2762274,{r:.04}),e.kotak(t.polos,3,.7,3.55,3.5,1.1,3.62,2038809),e.kotak(t.logam,3.52,.72,3.98,3.57,1.1,3.985,7827562);for(let n of[-1,1])e.kotak(t.logam,3.25+n*.16,1.2,3.8,3.255+n*.16,1.65,3.805,0x999999,{rz:-n*.6});o=d.meja_makan,a(o,7030055,.045),e.kotak(t.kain,o[0]-.03,o[4],o[1]-.03,o[2]+.03,o[4]+.006,o[3]+.03,7832431);for(let[n,r,i]of[[1.85,6.12,0],[2.4,6.1,.2],[1.9,7.85,3.3],[1.02,7,1.6]])this.kursi(e,t,n,r,i);e.tabung(t.kilap,2.1,.766,7,.16,.02,0xd5d0c0),e.bola(t.logam,2.1,.79,7,.15,0x9a9a90,.55),e.tabung(t.kilap,2.6,.766,6.6,.035,.11,0xb7c4c0),e.tabung(t.kilap,1.55,.766,7.3,.06,.3,0x9d2f2a,{r2:.05}),e.tabung(t.polos,1.55,1.066,7.3,.035,.05,0xd8d2c4),o=d.rak_buku,r(o[0],0,o[1]+.3,o[2],o[4],o[3],5059617),r(o[0],0,o[1],o[0]+.03,o[4],o[3],5979429),r(o[2]-.03,0,o[1],o[2],o[4],o[3],5979429);let s=D(9);for(let n=0;n<5;n++){let i=.05+n*.44;if(r(o[0],i,o[1],o[2],i+.025,o[3],5979429),n<4)for(let n=o[0]+.05;n<o[2]-.1;){let r=.025+s()*.035,a=.2+s()*.13;s()<.86&&e.kotak(t.polos,n,i+.025,o[1]+.06,n+r,i+.025+a,o[1]+.28,[4925986,2832949,7035445,3355455,8022613,5254970][Math.floor(s()*6)]),n+=r+.004}}this.lemari(e,t,d.lemari_lorong,1,5059617),a(d.meja_telepon,7030055),this.ranjang(e,t,d.ranjang_belakang,0,7300951),a(d.meja_belakang,5979429),this.kursi(e,t,9.2,7,2.2),e.kotak(t.kain,7.3,0,9.05,7.9,.5,9.4,6971470,{r:.12}),e.tabung(t.polos,7.6,.756,5.8,.02,.16,0xd9d0b0),e.tabung(t.kilap,7.6,.75,5.8,.06,.01,0x99958a),o=d.rak_gudang;for(let e of[.1,.7,1.3,1.9])r(o[0],e,o[1],o[2],e+.03,o[3],7035461);for(let e of[o[0],(o[0]+o[2])/2,o[2]-.05])for(let t of[o[1],o[3]-.05])r(e,0,t,e+.05,1.95,t+.05,6114360);for(let n=0;n<15;n++){let r=[.13,.73,1.33][n%3],i=o[0]+.12+(n/3|0)*.7,a=.16+s()*.2;s()<.6?e.kotak(t.kain,i,r,3.15,i+a+.14,r+a+.08,3.5,[9071429,0x9a815c,7166528][n%3],{ry:s()*.2}):e.tabung(t.logam,i+.15,r,3.32,.1,.22+s()*.12,[5925478,8016438,8946291][n%3])}o=d.peti,r(o[0],0,o[1],o[2],.55,o[3],5982773),r(o[0]+.08,.55,o[1]+.05,o[2]-.1,1.1,o[3]-.05,7034946);for(let e of[.12,.4,.66,.95])r(o[0]-.012,e,o[1]-.012,o[2]+.012,e+.06,o[3]+.012,8087628);e.kotak(t.polos,8.35,1.35,5.38,8.85,1.85,5.44,7304560,{r:.015}),e.kotak(t.polos,7.2,0,3.1,7.5,.3,3.4,3562090,{r:.04}),e.tabung(t.kayu,7.35,.7,3.2,.014,1.4,0xb29a6a,{rx:.12,tengah:1}),o=d.kompor,e.kotak(t.keramik,o[0],.8,o[1],o[2],.88,o[3]),e.kotak(t.semen,o[0],0,o[1],o[2],.8,o[1]+.1,0x999999);for(let n of[2.35,3.5,4.8,6,6.82])e.kotak(t.semen,n,0,o[1],n+.08,.8,o[3],0xaaaaaa);for(let[n,i]of[[4.88,5.98],[6.08,6.82]])r(n,.1,o[3]-.03,i,.56,o[3],7360559),r(n,.6,o[3]-.03,i,.78,o[3]+.005,8018487),e.bola(t.logam,(n+i)/2,.69,o[3]+.02,.016,0xb39a5a);e.kotak(t.logam,2.6,.88,.2,3.3,.98,.6,9408394,{r:.02});for(let n of[2.78,3.12])e.tabung(t.logam,n,.98,.4,.09,.03,2763306);e.tabung(t.logam,3.12,1,.4,.15,.14,9277324,{r2:.17}),e.kotak(t.logam,3.9,.84,.22,4.5,.885,.6,7830394),e.tabung(t.logam,4.2,.88,.2,.015,.3,0xaaaaaa),e.kotak(t.logam,4.19,1.17,.2,4.21,1.19,.42,0xaaaaaa);for(let n=0;n<5;n++)e.tabung(t.kilap,4.75,.88+n*.02,.4,.11,.014,0xcfcabb,{r2:.12});e.tabung(t.logam,6.3,.88,.35,.13,.2,0xb9b3a4),e.bola(t.logam,6.3,1.08,.35,.13,0xb9b3a4,.35),e.tabung(t.polos,2.6,0,.4,.15,.5,5077578),e.kotak(t.kayu,5.2,1.55,.08,6.8,2.15,.4,6111528);for(let n of[5.99])e.kotak(t.kayu,n,1.55,.4,n+.02,2.15,.41,2891026);for(let n=0;n<5;n++)e.tabung(t.logam,2.5+n*.22,1.55,.1,.006,.25,0x999999),e.bola(t.logam,2.5+n*.22,1.52,.11,.05,0x999999,.8);o=d.kulkas,e.kotak(t.polos,o[0],.04,o[1],o[2],o[4],o[3],0xa9ab98,{r:.04}),e.kotak(t.polos,o[2],1.08,o[1]+.01,o[2]+.012,1.09,o[3]-.01,2236962),e.kotak(t.logam,o[2]+.005,.7,o[3]-.1,o[2]+.035,1,o[3]-.07,0xbbbbbb),e.kotak(t.logam,o[2]+.005,1.15,o[3]-.1,o[2]+.035,1.35,o[3]-.07,0xbbbbbb),a(d.meja_dapur,9071173),e.kotak(t.kayu,3.4,.76,2.1,3.75,.785,2.35,0xb08a5a),e.kotak(t.logam,3.8,.765,2.2,4,.77,2.23,0xcccccc),e.kotak(t.polos,3.99,.762,2.2,4.1,.782,2.235,3811871),e.tabung(t.polos,.4,0,2.9,.2,.34,6982298),e.tabung(t.polos,.4,.34,2.9,.17,.4,0x9db8c4,{r2:.15}),o=d.bak;for(let[n,r,i,a]of[[o[0],o[1],o[0]+.1,o[3]],[o[0],o[3]-.1,o[2],o[3]],[o[2]-.06,o[1],o[2],o[3]],[o[0],o[1],o[2],o[1]+.04]])e.kotak(t.keramik,n,0,r,i,o[4],a);e.kotak(t.keramik,o[0],.3,o[1],o[2],.32,o[3]),e.kotak(t.polos,9.2,0,.3,9.75,.3,1,0xb9b8aa,{r:.12}),e.kotak(t.keramik,7.1,0,.12,7.12,1.5,.13),e.tabung(t.polos,10.3,0,1.8,.15,.28,3103354,{r2:.18}),e.tabung(t.logam,11.25,1.12,.16,.017,.2,0xb5b1a0,{rx:Math.PI/2,tengah:1}),e.tabung(t.logam,11.25,1,.27,.015,.13,0xb5b1a0),e.bola(t.polos,10.75,.88,1.38,.07,0xa23a3a,.6),e.kotak(t.kain,9.2,1.1,2.88,9.6,1.9,2.92,0x9c8f7a,{r:.02});for(let e of[d.pagar_k,d.pagar_n]){r(e[0],.74,e[1],e[2],.82,e[3],8219218);for(let t=e[1]+.1;t<e[3];t+=.2)r(e[0]+.08,0,t,e[0]+.12,.74,t+.04,8219218)}o=d.pagar_s;for(let[e,t]of[[o[0],4.4],[6,o[2]]]){r(e,.74,o[1],t,.82,o[3],8219218);for(let n=e+.1;n<t;n+=.2)r(n,0,o[1]+.08,n+.04,.74,o[1]+.12,8219218)}o=d.pot,e.tabung(t.semen,6.25,0,14.4,.17,.36,0xb0654a,{r2:.23});for(let n=0;n<16;n++){let r=n*2.4,i=.25+n%4*.09;e.kotak(t.polos,6.25+Math.cos(r)*i*.5-.02,.5+n%5*.1,14.4+Math.sin(r)*i*.5-.09,6.25+Math.cos(r)*i*.5+.02,.51+n%5*.1,14.4+Math.sin(r)*i*.5+.09,3360042,{ry:-r+1.57,rx:-.5})}e.kotak(t.kain,4.6,.002,14.25,5.6,.018,14.8,5851450);for(let n of[4.75,4.9])e.kotak(t.polos,n,.02,14.95,n+.09,.045,15.2,3824234,{r:.01})}kursi(e,t,n,r,i){let a=new Y().makeRotationY(i);a.setPosition(n,0,r);let o=(n,r,i,o,s,c,l=7031342)=>{let u=new i0(o-n,s-r,c-i),d=new Y().makeTranslation((n+o)/2,(r+s)/2,(i+c)/2).premultiply(a);e.geo(t.kayu,u,d,l)};for(let e of[-.19,.15])o(e,0,-.19,e+.04,.43,-.15),o(e,0,.15,e+.04,.95,.19);o(-.21,.43,-.21,.21,.46,.21,8017204),o(-.17,.82,.155,.17,.92,.18),o(-.17,.62,.155,.17,.68,.18)}lemari(e,t,n,r,i){let a=t.kayu,o=.03;e.kotak(a,n[0],0,n[1],n[0]+o,n[4],n[3],i),e.kotak(a,n[0],n[4]-o,n[1],n[2],n[4],n[3],i),e.kotak(a,n[0],.04,n[1],n[2],.07,n[3],i),e.kotak(a,n[0],0,n[1],n[2],n[4],n[1]+o,i),e.kotak(a,n[0],0,n[3]-o,n[2],n[4],n[3],i),e.kotak(a,n[0],n[4],n[1]-.02,n[2]+.03,n[4]+.05,n[3]+.02,i);let s=(n[1]+n[3])/2;for(let[t,r]of[[n[1]+.01,s-.028],[s+.028,n[3]-.01]]){e.kotak(a,n[2]-.025,.06,t,n[2],n[4]-.04,t+.07,i),e.kotak(a,n[2]-.025,.06,r-.07,n[2],n[4]-.04,r,i),e.kotak(a,n[2]-.025,.06,t,n[2],.95,r,7031342),e.kotak(a,n[2]-.025,n[4]-.16,t,n[2],n[4]-.04,r,i);for(let i=1;i<n[4]-.18;i+=.075)e.kotak(a,n[2]-.03,i,t+.06,n[2]-.008,i+.045,r-.06,7031342,{rz:-.5})}for(let r of[-1,1])e.bola(t.logam,n[2]+.012,1,s+r*.055,.014,0xb39a5a)}ranjang(e,t,n,r,i){let a=t.kayu;e.kotak(a,n[0],.3,n[1],n[2],.37,n[3],5979429);for(let t of[n[0],n[2]-.07])for(let r of[n[1],n[3]-.07])e.kotak(a,t,0,r,t+.07,.5,r+.07,5979429);e.kotak(a,n[2]-.06,.3,n[1],n[2],1.05,n[3],5979429),e.kotak(t.kain,n[0]+.02,.36,n[1]+.03,n[2]-.06,.54,n[3]-.03,r?0xb9b2a0:i,{r:.06}),r?(e.kotak(t.batik,n[0],.44,n[1]+.01,n[0]+.75,.57,n[3]-.01,0xc8c0b0,{r:.05}),e.kotak(t.kain,n[2]-.5,.53,n[1]+.35,n[2]-.1,.66,n[1]+1.05,0xcfc8b6,{r:.06}),e.kotak(t.kain,n[2]-.5,.53,n[1]+1.2,n[2]-.1,.66,n[1]+1.9,0xcfc8b6,{r:.06})):e.kotak(t.kain,n[2]-.52,.53,n[1]+.6,n[2]-.12,.62,n[1]+1.3,8024156,{r:.05})}buatPintu(e){for(let t of l){let n=c[t],r=n.b-n.a-.03,a=new mC,o=e.kayu,s=t===`dpn`?5914664:t===`mnd`?5925474:7031856,l=t===`dpn`||t===`blk`;a.kotak(o,0,.015,-.02,r,i-.02,.02,s);for(let[e,n]of[[.15,.75],[.9,1.9]])for(let i of[-1,1]){let c=t===`mnd`?1:2;for(let t=0;t<c;t++){let l=.1+t*(r-.15)/c,u=l+(r-.15)/c-.06;a.kotak(o,l,e,i*.02,u,n,i*.032,s),a.kotak(o,l+.04,e+.04,i*.032,u-.04,n-.04,i*.038,s)}}for(let t of[-1,1])a.bola(e.logam,r-.07,1.02,t*.075,.028,0xc0a35a),a.tabung(e.logam,r-.07,1.02,t*.045,.01,.05,0xc0a35a,{rx:Math.PI/2,tengah:1}),a.kotak(e.logam,r-.1,.92,t*.02,r-.04,1.1,t*.026,9271882);l&&a.kotak(e.logam,r-.16,1.35,-.04,r-.01,1.41,-.02,9079429);let u=new du;a.hasil(u);let d=n.e?n.b-.015:n.a+.015;u.position.set(n.s===`x`?d:n.p,0,n.s===`x`?n.p:d),u.userData.dasar=n.s===`x`?n.e?Math.PI:0:n.e?Math.PI/2:-Math.PI/2;let f=Math.cos(u.userData.dasar),p=-Math.sin(u.userData.dasar);-p*-1;let m=n.s===`x`?[0,n.arah]:[n.arah,0];u.userData.putar=(()=>{let e=u.userData.dasar+.3,t=Math.cos(e)-f,n=-Math.sin(e)-p;return t*m[0]+n*m[1]>0?1:-1})(),u.rotation.y=u.userData.dasar,this.grup.add(u),this.pintuMesh[t]=u}}buatLampu(e){this.bola=[...p,{ruang:`gudang`,pos:[4.1,2.62,15.1],sak:null}].map(t=>{let r=new mC;r.tabung(e.polos,t.pos[0],t.pos[1]+.1,t.pos[2],.006,n-t.pos[1]-.1,1841172,{seg:5}),r.tabung(e.polos,t.pos[0],t.pos[1]+.05,t.pos[2],.02,.06,2761760),t.ruang!==`gudang`&&t.ruang!==`mandi`&&r.tabung(e.logam,t.pos[0],t.pos[1]+.04,t.pos[2],.17,.09,6978156,{r2:.04,seg:18}),r.hasil(this.grup,{bayang:!1});let i=new mh({color:1380620}),a=new Z(new l0(.035,12,10),i);a.position.set(...t.pos),this.grup.add(a);let o=t.sak;if(!o)return a;let s=new mC;return Math.abs(o[0]-7)<.2||Math.abs(o[0]-5)<.2?(s.kotak(e.polos,o[0]-.008,o[1]-.06,o[2]-.04,o[0]+.008,o[1]+.06,o[2]+.04,0xbdb7a2),s.kotak(e.polos,o[0]-.014,o[1]-.02,o[2]-.015,o[0]+.014,o[1]+.02,o[2]+.015,0xd8d3c0)):(s.kotak(e.polos,o[0]-.04,o[1]-.06,o[2]-.008,o[0]+.04,o[1]+.06,o[2]+.008,0xbdb7a2),s.kotak(e.polos,o[0]-.015,o[1]-.02,o[2]-.014,o[0]+.015,o[1]+.02,o[2]+.014,0xd8d3c0)),s.hasil(this.grup,{bayang:!1}),a})}jendela(e){this.kaca=new mh({color:658966,side:2,transparent:!0,opacity:.5,depthWrite:!1}),this.kainT=pC(e.kain.clone()),this.kainT.emissive=new X(.62,.33,.13),this.kainT.emissiveIntensity=0;for(let t of s)for(let[n,r,i,a,o]of t.buka){if(i!==`jendela`)continue;let s=new Z(new c0(r-n,o-a),this.kaca);s.position.set(t.s===`x`?(n+r)/2:t.p,(a+o)/2,t.s===`x`?t.p:(n+r)/2),t.s===`z`&&(s.rotation.y=Math.PI/2);let c=t.p===14&&n>8;if(c&&(s.visible=!1,this.kacaDepan=s),this.grup.add(s),o-a<.6||t.p===0&&t.s===`x`)continue;let l=t.p<6?1:-1,u=r-n;for(let i of[0,1]){let s=c?u*.34:u*(.3+(i?.1:0)),d=new c0(s,o-a+.32,18,6),f=d.attributes.position;for(let e=0;e<f.count;e++)f.setZ(e,Math.sin(f.getX(e)/s*26+i)*.028*(1-(f.getY(e)>.6?.5:0)));d.computeVertexNormals(),d.setAttribute(`color`,new ip(new Float32Array(f.count*3).fill(0).map((e,t)=>[.42,.3,.24][t%3]),3));let p=new Z(d,t.p===14&&n<5?this.kainT:e.kain);p.material.side=2;let m=i?r-s/2+.06:n+s/2-.06;p.position.set(t.s===`x`?m:t.p+l*.13,(a+o)/2-.03,t.s===`x`?t.p+l*.13:m),t.s===`z`&&(p.rotation.y=Math.PI/2),p.castShadow=p.receiveShadow=!0,this.grup.add(p),c&&(this.gorden||=[]).push(p)}}new mC().kotak(e.kayu,0,0,-.015,.88,1.18,.015,5980201),this.daunJendela=[0,1].map(t=>{let n=new du,r=new mC,i=t?-1:1;for(let[t,n,a,o]of[[0,0,.89,.07],[0,1.12,.89,1.19],[0,0,.07,1.19],[.82,0,.89,1.19]])r.kotak(e.kayu,i*t,n,-.015,i*a,o,.015,5980201);r.hasil(n);let a=new Z(new c0(.76,1.06),this.kaca);return a.position.set(i*.445,.595,0),n.add(a),n.position.set(t?10.4:8.6,.905,14.06),this.grup.add(n),n})}benda(e,t,n){let r=this.jam=new du,i=new mC;i.kotak(e.kayu,-.17,-.32,0,.17,.24,.09,4861976,{r:.02}),i.kotak(e.polos,-.13,-.28,.088,.13,-.15,.094,1709072),i.hasil(r);let a=new Z(new a0(.125,28),pC(new nv({roughness:.6,map:sC(256,256,(e,t)=>{e.fillStyle=`#cfc5a8`,e.fillRect(0,0,t,t),e.fillStyle=`#231a10`,e.font=`bold 26px Georgia`,e.textAlign=`center`,e.textBaseline=`middle`;for(let t=1;t<13;t++){let n=t*Math.PI/6;e.fillText([``,`I`,`II`,`III`,`IV`,`V`,`VI`,`VII`,`VIII`,`IX`,`X`,`XI`,`XII`][t],128+Math.sin(n)*98,128-Math.cos(n)*98)}})})));a.position.set(0,.08,.097),r.add(a);let o=(e,t)=>{let n=new Z(new i0(t,e,.004).translate(0,e/2-.012,0),new nv({color:1182726}));return n.position.set(0,.08,.102),r.add(n),n};this.jarumJam=o(.062,.011),this.jarumMenit=o(.098,.007),this.bandul=new Z(new o0(.026,.026,.008,14).rotateX(Math.PI/2).translate(0,-.1,0),e.logam.clone()),this.bandul.material.vertexColors=!1,this.bandul.material.color.set(0xc0a35a),this.bandul.position.set(0,-.13,.1),r.add(this.bandul),r.position.set(6.92,1.7,6.4),r.rotation.y=-Math.PI/2,this.grup.add(r);let s=new mC;s.kotak(e.kilap,5.13,.75,8.46,5.33,.82,8.74,5905432,{r:.025}),s.tabung(e.polos,5.27,.82,8.6,.055,.012,0xc8bfa8,{rz:-.2}),s.kotak(e.kilap,5.12,.85,8.45,5.17,.885,8.75,5905432,{r:.017}),s.bola(e.kilap,5.145,.85,8.47,.034,5905432),s.bola(e.kilap,5.145,.85,8.73,.034,5905432),s.hasil(this.grup);let c=this.goyang=new du,l=new mC,u=5059617;for(let t of[-.28,.25]){for(let n=0;n<9;n++){let r=-.72+n*.18;l.kotak(e.kayu,t,.6-Math.cos(r)*.6,Math.sin(r)*.62-.06,t+.035,.635-Math.cos(r)*.6,Math.sin(r)*.62+.06,u,{rx:-r})}l.kotak(e.kayu,t,.05,-.22,t+.035,.62,-.185,u),l.kotak(e.kayu,t,.05,.2,t+.035,1.05,.235,u),l.kotak(e.kayu,t-.01,.6,-.28,t+.045,.625,.24,u)}l.kotak(e.kain,-.27,.38,-.24,.27,.42,.22,9075290);for(let t=0;t<6;t++)l.kotak(e.kayu,-.21+t*.08,.42,.205,-.19+t*.08,1,.225,u);l.kotak(e.kayu,-.28,1,.2,.285,1.08,.235,u),l.kotak(e.batik,-.24,.6,.19,.2,1.06,.2,0x9a8a7a),l.hasil(c),c.position.set(4.42,0,8.36),c.rotation.y=2.35,this.grup.add(c),this.semut=new l_(new Uint8Array(12288).fill(255),64,48),this.semut.magFilter=nn,this.layar=new Z(new c0(.52,.42),new mh({color:329224})),this.layar.position.set(3.2,.93,3.985),this.grup.add(this.layar),this.air=new Z(new c0(1.2,1.2),new nv({color:726034,roughness:.06,metalness:.3})),this.air.rotation.x=-Math.PI/2,this.air.position.set(11.24,.74,.76),this.grup.add(this.air),this.kucur=new Z(new o0(.009,.014,.27,7),new nv({color:0xaec4cc,roughness:.1,transparent:!0,opacity:.55})),this.kucur.position.set(11.25,.87,.27),this.grup.add(this.kucur),this.mcb=new Z(new i0(.05,.07,.04),new nv({color:1118481,roughness:.5})),this.mcb.position.set(8.6,1.62,5.37),this.grup.add(this.mcb);let d=(e,t,n,r,i,a,o,s)=>{let c=new Z(new c0(i,a),pC(new nv({map:e,roughness:.95,side:2})));return c.position.set(t,n,r),c.rotation.set(...o),c.receiveShadow=!0,this.grup.add(c),c};this.daftar=d(lC(n.kertasDaftar,{benih:3}),m.daftar[0],.464,m.daftar[2],.19,.25,[-Math.PI/2,0,.3]),this.lembarCatatan=h.map((e,t)=>{let r=t===1||t===3;return d(lC(n.catatan[t],{benih:20+t,warna:[`#c9bb98`,`#bfc2b4`,`#d0c4a8`][t%3]}),e[0],e[1]+.004,e[2],.14,.18,r&&t===1?[0,Math.PI,.06]:[-Math.PI/2,0,t*1.3])});let f=Math.min(46,t),p=D(77),g=lC(n.kertasTua,{benih:5}),_=new c0(.19,.25),v=pC(new nv({map:g,roughness:.95,side:2})),y=this.dindingDaftar=new r1(_,v,Math.max(f,1)),b=new Y,x=new ll,S=new hs,C=new X;for(let e=0;e<Math.max(f,1);e++){let t=e%9,n=e/9|0;x.set(0,0,(p()-.5)*.35),S.setFromEuler(x),b.compose(new K(8.72+(e?(t+1>>1)*(t%2?1:-1)*.2:0)+.28+(p()-.5)*.05,1.5+(n%2?1:-1)*(n+1>>1)*.27+(p()-.5)*.04,5.578+e*9e-4),S,new K(1,1,1)),y.setMatrixAt(e,b);let r=.6+p()*.4;y.setColorAt(e,C.setRGB(r,r*.97,r*.9))}y.receiveShadow=!0,this.grup.add(y),[[.09,1.65,11.7,Math.PI/2,4,.5],[2.2,1.7,9.59,0,0,0],[5.09,1.6,7.75,Math.PI/2,2,.34],[4,1.62,9.59,0,3,.42],[11.91,1.7,12,-Math.PI/2,1,.32]].forEach(([t,n,r,i,a,o],s)=>{if(!a)return;let c=new du,l=new mC;l.kotak(e.kayu,-o/2-.03,-o*.4-.03,0,o/2+.03,o*.4+.03,.022,3810838),l.hasil(c);let u=new Z(new c0(o,o*.8),pC(new nv({map:uC(30+s,a),roughness:.35})));u.position.z=.024,c.add(u),c.position.set(t,n,r),c.rotation.y=i,c.rotation.z=(s%2?1:-1)*.02,this.grup.add(c),(this.fotoMesh||=[]).push(c)}),d(sC(200,280,(e,t,n)=>{e.fillStyle=`#c8c0aa`,e.fillRect(0,0,t,n),e.fillStyle=`#5b2b22`,e.fillRect(0,0,t,70),e.fillStyle=`#e8dcc0`,e.font=`bold 34px Georgia`,e.textAlign=`center`,e.fillText(`1998`,t/2,46),e.font=`15px Georgia`;for(let t=0;t<30;t++)e.fillStyle=t%7==0?`#8a2a20`:`#2a241c`,e.fillText(t+1,22+t%7*26,108+(t/7|0)*34),t<22&&(e.strokeStyle=`#7a1c14`,e.beginPath(),e.moveTo(12+t%7*26,96+(t/7|0)*34),e.lineTo(32+t%7*26,112+(t/7|0)*34),e.stroke())}),2.95,1.6,3.42,.26,.36,[0,Math.PI,.02]);let w=this.kunci=new du,T=new mC;T.tabung(e.logam,0,0,0,.018,.006,0xd0b060,{rx:Math.PI/2,tengah:1}),T.kotak(e.logam,-.005,-.075,-.003,.005,-.015,.003,0xd0b060),T.kotak(e.logam,.003,-.072,-.003,.018,-.06,.003,0xd0b060),T.hasil(w),w.visible=!1,this.grup.add(w)}luar(e){let t=new Z(new c0(60,40),pC(new nv({color:1710612,roughness:1})));t.rotation.x=-Math.PI/2,t.position.set(5,-.12,30),t.receiveShadow=!0,this.grup.add(t),this.langit=new Z(new l0(48,24,14),new ev({side:1,depthWrite:!1,fog:!1,uniforms:{uF:dC.fajar,uK:dC.kilat},vertexShader:`varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying vec3 v; uniform float uF, uK; void main(){ float h = clamp(v.y, 0., 1.); vec3 m = mix(vec3(.010,.014,.024), vec3(.002,.003,.007), h); vec3 f = mix(vec3(.34,.25,.22), vec3(.09,.14,.22), smoothstep(0., .5, h)); gl_FragColor = vec4(mix(m, f, uF) + vec3(.3,.36,.5) * uK * (.4 + .6 * h), 1.); }`})),this.langit.position.set(5,0,14),this.grup.add(this.langit);let n=D(12),r=new r1(new s0(1,1,7),new mh({color:131844}),46),i=new Y;for(let e=0;e<46;e++){let t=(e/46-.5)*2.7,a=15+n()*9;i.makeScale(1.4+n()*2,5+n()*7,1.4+n()*2),i.setPosition(5+Math.sin(t)*a,2.2,15+Math.cos(t)*a),r.setMatrixAt(e,i)}this.grup.add(r)}selaras(e,t,n){let r=!1;for(let t of l){let n=e.pintu[t],i=this.pintuMesh[t],a=n.buka*n.buka*(3-2*n.buka),o=i.userData.dasar+i.userData.putar*a*1.62;Math.abs(i.rotation.y-o)>1e-4&&(i.rotation.y=o,r=!0)}if(this.air&&(this.kucur.visible=e.keran,this.kucur.scale.x=1+Math.sin(n*40)*.12),e.tv){if((this.tS=(this.tS||0)+t)>.04){this.tS=0;let e=this.semut.image.data;for(let t=0;t<e.length;t+=4){let n=Math.random()*255|0;e[t]=n*.85,e[t+1]=n*.92,e[t+2]=n}this.semut.needsUpdate=!0}this.layar.material.map||(this.layar.material.map=this.semut,this.layar.material.color.set(0xffffff),this.layar.material.needsUpdate=!0)}else this.layar.material.map&&(this.layar.material.map=null,this.layar.material.color.set(329224),this.layar.material.needsUpdate=!0);this.mcb.position.y=e.mcb&&!e.padam?1.64:1.585,this.daftar.visible=!e.punya.daftar,this.lembarCatatan.forEach((t,n)=>t.visible=!e.catatan[n]);let i=+!!e.jendela;this.jb=(this.jb??0)+(i-(this.jb??0))*Math.min(1,t*6);let a=this.jb*(1.5+Math.sin(n*2.1)*.25);this.daunJendela[0].rotation.y=-a,this.daunJendela[1].rotation.y=a,this.gorden&&this.gorden.forEach((e,t)=>{e.rotation.x=-this.jb*(.32+Math.sin(n*3+t*1.7)*.2)}),e.jamMati||(this.bandul.rotation.z=Math.sin(n*Math.PI)*.22);let o=this.ayun||0;return this.goyang.rotation.x=Math.sin(n*2.2)*.13*o,this.ayun=Math.max(0,o-t*.05),this.kunci.visible=e.punya.daftar&&e.babak===3&&!e.punya.kunciDpn&&this.kunciSiap,r}taruhKunci(e){let t=f[e];this.kunci.position.set(...t.kunci);let n=t.jenis!==`lemari`;this.kunci.rotation.x=n?-Math.PI/2:0,this.kunciSiap=!0}aturJam(e){let[t,n]=e.split(`.`).map(Number);this.jarumMenit.rotation.z=-n/60*Math.PI*2,this.jarumJam.rotation.z=-(t%12+n/60)/12*Math.PI*2}},gC=[[`panggul`,null,0,.93,0],[`perut`,`panggul`,0,1.08,.005],[`dada`,`perut`,0,1.28,.01],[`leher`,`dada`,0,1.47,.015],[`kepala`,`leher`,0,1.56,0],[`bahuK`,`dada`,-.175,1.4,.01],[`sikuK`,`bahuK`,-.235,1.14,.02],[`tanganK`,`sikuK`,-.255,.88,-.02],[`bahuN`,`dada`,.175,1.4,.01],[`sikuN`,`bahuN`,.235,1.14,.02],[`tanganN`,`sikuN`,.255,.88,-.02],[`pahaK`,`panggul`,-.095,.9,0],[`lututK`,`pahaK`,-.1,.49,-.01],[`kakiK`,`lututK`,-.105,.08,.02],[`pahaN`,`panggul`,.095,.9,0],[`lututN`,`pahaN`,.1,.49,-.01],[`kakiN`,`lututN`,.105,.08,.02]],_C=Object.fromEntries(gC.map((e,t)=>[e[0],t])),ew=Object.fromEntries(gC.map(e=>[e[0],e.slice(2)])),tw=e=>ew[e],nw=(e,t,n,r,i)=>{let a=n[0]-t[0],o=n[1]-t[1],s=n[2]-t[2],c=e[0]-t[0],l=e[1]-t[1],u=e[2]-t[2],d=Math.max(0,Math.min(1,(c*a+l*o+u*s)/(a*a+o*o+s*s)));return Math.hypot(c-a*d,l-o*d,u-s*d)-(r+(i-r)*d)},rw=(e,t,n)=>{let r=(e[0]-t[0])/n[0],i=(e[1]-t[1])/n[1],a=(e[2]-t[2])/n[2],o=Math.hypot(r,i,a),s=Math.hypot(r/n[0],i/n[1],a/n[2]);return s<1e-6?-Math.min(...n):o*(o-1)/s},iw=(e,t,n)=>{let r=Math.max(0,n-Math.abs(e-t))/n;return Math.min(e,t)-r*r*n*.25},aw=(e,t,n)=>-iw(-e,t,n),ow=e=>Math.sin(e[1]*46+Math.sin(e[0]*17)*1.6+e[2]*12)*.0038+Math.sin(e[1]*91+e[0]*30)*.0015;function sw(e){let t=e[1],n=t>1.3,r=t>.8&&t<1.6,i=9;if(r){i=rw(e,[0,1.25,.012],[.198,.27,.128]),i=iw(i,rw(e,[0,1.02,.008],[.178,.16,.13]),.1),i=iw(i,rw(e,[0,1.4,.012],[.2,.075,.09]),.08);for(let t of[`K`,`N`])i=iw(i,nw(e,tw(`bahu`+t),tw(`siku`+t),.068,.054),.055),i=iw(i,nw(e,tw(`siku`+t),[tw(`tangan`+t)[0],.91,-.016],.056,.046),.03);i+=ow(e),i=Math.max(i,.885-e[1]+Math.sin(e[0]*30)*.006)}else i=t>1?Math.hypot(e[0],t-1.4,e[2])-.1:.885-t+.05;let a=9;if(t<1.2){for(let t of[`K`,`N`])a=iw(a,nw(e,tw(`paha`+t),tw(`lutut`+t),.095,.068),.05),a=iw(a,nw(e,tw(`lutut`+t),[tw(`kaki`+t)[0],.1,.012],.068,.06),.04);a=iw(a,rw(e,[0,.93,0],[.158,.1,.115]),.06)+ow(e)*1.1,a=Math.max(a,.055-e[1])}let o=9;if(n){o=rw(e,[0,1.635,-.008],[.079,.112,.096]),o=iw(o,rw(e,[0,1.565,-.032],[.052,.05,.058]),.05),o=iw(o,nw(e,[0,1.42,.015],[0,1.57,.01],.056,.05),.04);for(let t of[-1,1])o=aw(o,rw(e,[t*.033,1.642,-.106],[.026,.024,.026]),.03);o=iw(o,rw(e,[0,1.615,-.096],[.012,.03,.008]),.035)}if(t<1.02)for(let t of[`K`,`N`]){let n=tw(`tangan`+t),r=t===`K`?-1:1;o=Math.min(o,iw(rw(e,[n[0],.845,-.024],[.026,.05,.04]),iw(nw(e,[n[0],.82,-.034],[n[0]-r*.004,.752,-.04],.0135,.01),iw(nw(e,[n[0],.82,-.012],[n[0],.757,-.012],.0135,.01),nw(e,[n[0]-r*.008,.85,-.052],[n[0]-r*.02,.798,-.072],.013,.01),.012),.012),.022)),o=Math.min(o,iw(rw(e,[r*.105,.04,-.045],[.041,.032,.105]),nw(e,[r*.105,.14,.015],[r*.105,.045,.02],.036,.036),.04))}let s=9;n&&(s=rw(e,[0,1.645,.022],[.118,.148,.132]),s=iw(s,rw(e,[0,1.47,.035],[.135,.07,.105]),.09),s=aw(s,rw(e,[0,1.635,-.07],[.083,.12,.125]),.02),s=aw(s,rw(e,[0,1.63,-.005],[.09,.125,.105]),.016),s+=ow(e)*.7);let c=Math.min(...[-1,1].map(t=>Math.max(Math.hypot(Math.max(0,Math.abs(e[0]-t*.105)-.03),Math.max(0,Math.abs(e[2]+.035)-.1))-.014,Math.abs(e[1]-.008)-.009))),l=1,u=i;return a<u&&(u=a,l=2),o<u&&(u=o,l=0),s<u&&(u=s,l=3),c<u&&(u=c,l=4),[u,l]}function cw(e){let t=e*.52,n=(n,r,i)=>{let a=[n];for(;a[a.length-1]<r;){let n=a[a.length-1];a.push(n+(i(n)?t:e))}return a},r=n(-.38,.38,e=>e>-.115&&e<.105),i=n(-.012,1.82,e=>e>1.49&&e<1.785),a=n(-.22,.22,e=>e>-.125&&e<-.02),o=r.length,s=i.length,c=a.length,l=new Float32Array(o*s*c).fill(1),u=(e,t,n)=>e+o*(t+s*n);for(let e=0;e<c;e+=4)for(let t=0;t<s;t+=4)for(let n=0;n<o;n+=4){let d=Math.min(o-1,n+3),f=Math.min(s-1,t+3),p=Math.min(c-1,e+3),m=[(r[n]+r[d])/2,(i[t]+i[f])/2,(a[e]+a[p])/2],h=Math.hypot(r[d]-r[n],i[f]-i[t],a[p]-a[e])/2,g=sw(m)[0],_=Math.abs(g)>h*1.6+.03;for(let o=e;o<=p;o++)for(let e=t;e<=f;e++)for(let t=n;t<=d;t++)l[u(t,e,o)]=_?g:sw([r[t],i[e],a[o]])[0]}let d=new Int32Array(o*s*c).fill(-1),f=[],p=[];for(let e=0;e<c-1;e++)for(let t=0;t<s-1;t++)for(let n=0;n<o-1;n++){let o=0,s=0,c=0,p=0,m=0,h=[];for(let r=0;r<8;r++){let i=l[u(n+(r&1),t+(r>>1&1),e+(r>>2))];h.push(i),i<0&&(o|=1<<r)}if(o!==0&&o!==255){for(let e=0;e<8;e++)for(let t of[1,2,4]){if(e&t)continue;let n=e|t;if(h[e]<0==h[n]<0)continue;let r=h[e]/(h[e]-h[n]);s+=(e&1)+(t===1?r:0),c+=(e>>1&1)+(t===2?r:0),p+=(e>>2)+(t===4?r:0),m++}d[u(n,t,e)]=f.length/3,f.push(r[n]+(r[n+1]-r[n])*s/m,i[t]+(i[t+1]-i[t])*c/m,a[e]+(a[e+1]-a[e])*p/m)}}let m=(e,t,n,r,i)=>{e<0||t<0||n<0||r<0||(i?p.push(e,n,t,e,r,n):p.push(e,t,n,e,n,r))};for(let e=1;e<c-1;e++)for(let t=1;t<s-1;t++)for(let n=1;n<o-1;n++){let r=l[u(n,t,e)]<0;r!==l[u(n+1,t,e)]<0&&m(d[u(n,t-1,e-1)],d[u(n,t,e-1)],d[u(n,t,e)],d[u(n,t-1,e)],!r),r!==l[u(n,t+1,e)]<0&&m(d[u(n-1,t,e-1)],d[u(n-1,t,e)],d[u(n,t,e)],d[u(n,t,e-1)],!r),r!==l[u(n,t,e+1)]<0&&m(d[u(n-1,t-1,e)],d[u(n,t-1,e)],d[u(n,t,e)],d[u(n-1,t,e)],!r)}return[f,p]}var lw={panggul:[`panggul`,`perut`],perut:[`perut`,`dada`],dada:[`dada`,`leher`],leher:[`leher`,`kepala`],kepala:[`kepala`,[0,1.78,0]],bahuK:[`bahuK`,`sikuK`],sikuK:[`sikuK`,`tanganK`],tanganK:[`tanganK`,[-.26,.76,-.03]],bahuN:[`bahuN`,`sikuN`],sikuN:[`sikuN`,`tanganN`],tanganN:[`tanganN`,[.26,.76,-.03]],pahaK:[`pahaK`,`lututK`],lututK:[`lututK`,`kakiK`],kakiK:[`kakiK`,[-.105,.02,-.12]],pahaN:[`pahaN`,`lututN`],lututN:[`lututN`,`kakiN`],kakiN:[`kakiN`,[.105,.02,-.12]]},uw=null;function dw(e){if(uw)return uw;let[t,n]=cw(e),r=t.length/3,i=new Float32Array(t.length),a=new Float32Array(t.length),o=new Float32Array(r*4),s=new Uint16Array(r*4),c=new Float32Array(r*2),l=.004,u={0:[.15,.118,.095],1:[.026,.032,.028],2:[.018,.017,.02],3:[.021,.026,.023],4:[.02,.016,.014]};for(let e=0;e<r;e++){let n=[t[e*3],t[e*3+1],t[e*3+2]],[,r]=sw(n),d=sw([n[0]+l,n[1],n[2]])[0]-sw([n[0]-l,n[1],n[2]])[0],f=sw([n[0],n[1]+l,n[2]])[0]-sw([n[0],n[1]-l,n[2]])[0],p=sw([n[0],n[1],n[2]+l])[0]-sw([n[0],n[1],n[2]-l])[0],m=Math.hypot(d,f,p)||1;i[e*3]=d/m,i[e*3+1]=f/m,i[e*3+2]=p/m;let h=u[r].slice();if(r===0&&n[1]>1.45){let e=e=>Math.hypot((n[0]-e*.033)/.034,(n[1]-1.641)/.034),t=Math.min(1,e(1),e(-1)),r=Math.max(0,Math.min(1,(-n[2]-.035)/.06)),i=Math.max(0,Math.min(1,(n[1]-1.545)/.05)),a=(.03+.97*t*t*t)*(.35+.65*r)*(.35+.65*i),o=Math.hypot(n[0]/.064,(n[1]-1.628)/.1),s=Math.max(0,Math.min(1,(1.02-o)/.3));h=h.map(e=>e*a*(.05+.95*s))}if(r===3){let e=Math.hypot(n[0]/.1,(n[1]-1.633)/.138,(n[2]+.03)/.12),t=Math.max(0,Math.min(1,(e-.84)/.2));h=h.map(e=>e*(.1+.9*t*t))}r===1&&Math.abs(n[0])<.006&&n[2]<0&&(h=[.06,.058,.05]),a.set(h,e*3),c[e*2]=r===0?0:(n[0]+n[2])*1.4,c[e*2+1]=r===0?0:n[1]*1.4;let g=Object.entries(lw).map(([e,[t,i]])=>{let a=tw(t),o=typeof i==`string`?tw(i):i,s=Math.max(.001,nw(n,a,o,0,0)),c=e.endsWith(`K`)&&e!==`K`,l=e.endsWith(`N`);return(r===0&&n[1]>1.5||r===3&&n[1]>1.54)&&(s=e===`kepala`?.001:9),(e.startsWith(`bahu`)||e.startsWith(`siku`)||e.startsWith(`tangan`))&&Math.abs(n[0])<.14&&(s+=.2),(c&&n[0]>.01||l&&n[0]<-.01)&&(s+=.5),[_C[e],1/s**5]}).sort((e,t)=>t[1]-e[1]).slice(0,4),_=g.reduce((e,t)=>e+t[1],0);g.forEach(([t,n],r)=>{s[e*4+r]=t,o[e*4+r]=n/_})}let d=new em;return d.setAttribute(`position`,new ip(t,3)),d.setAttribute(`normal`,new tp(i,3)),d.setAttribute(`color`,new tp(a,3)),d.setAttribute(`uv`,new tp(c,2)),d.setAttribute(`skinIndex`,new tp(s,4)),d.setAttribute(`skinWeight`,new tp(o,4)),d.setIndex(n),uw=d}var fw=class{constructor(e,t,n=2){let r=dw(n===0?.016:.0115);this.grup=new du,this.mat=pC(new nv({vertexColors:!0,roughness:.93,normalMap:t?.kain?.normalMap||null,normalScale:new G(.45,.45),transparent:!0,opacity:1}));let i=this.tulang={},a=gC.map(([e,t,n,r,a])=>{let o=new c_,s=t?tw(t):[0,0,0];return o.position.set(n-s[0],r-s[1],a-s[2]),i[e]=o,t&&i[t].add(o),o});this.jala=new s_(r,this.mat),this.jala.add(i.panggul),this.jala.updateMatrixWorld(!0),this.jala.bind(new f_(a)),this.jala.castShadow=this.jala.receiveShadow=!0,this.jala.frustumCulled=!1,this.grup.add(this.jala);let o=this.batang=new du,s=new Z(new o0(.017,.015,.15,10).rotateX(Math.PI/2),new nv({color:1710618,roughness:.4})),c=new Z(new o0(.018,.025,.04,12).rotateX(-Math.PI/2).translate(0,0,-.09),s.material);this.lensa=new Z(new a0(.021,14).rotateY(Math.PI).translate(0,0,-.111),new mh({color:0xfff0cc})),o.add(s,c,this.lensa),o.position.set(0,-.07,-.035),i.tanganN.add(o),this.fase=0,this.akum=0,this.p={x:0,z:0,yaw:0,kepala:0,tutup:0,jongkok:0,v:0,senter:1,sandar:0},e.add(this.grup),this.grup.visible=!1,this.ujung=new K,this.arah=new K}perbarui(e,t,n=12){let r=this.p;this.akum+=e;let i=Math.hypot(t.x-r.x,t.z-r.z)>1.2;if(i&&(Object.assign(r,{x:t.x,z:t.z,yaw:t.yaw}),this.akum=9),this.akum<1/n&&!i)return!1;let a=Math.min(this.akum,.2);this.akum=0,r.x=t.x,r.z=t.z,r.yaw+=w(r.yaw,t.yaw)*Math.min(1,a*14);let o=(e,t,n)=>r[e]+=(t-r[e])*Math.min(1,a*n);o(`v`,t.v||0,9),o(`jongkok`,+!!t.jongkok,6),o(`tutup`,+!!t.tutup,9),o(`senter`,+!!t.senter,9);let s=0;t.lihat&&(s=w(r.yaw,Math.atan2(-(t.lihat[0]-r.x),-(t.lihat[1]-r.z))),s=Math.max(-1.45,Math.min(1.45,s))),o(`kepala`,s,t.lajuKepala||3),this.fase+=r.v*a*(r.v>2?3.3:4.35);let c=this.fase,l=Math.min(1,r.v/1.5),u=Math.min(1,Math.max(0,r.v-1.9)),d=this.tulang,f=r.jongkok,p=Math.sin(c),m=Math.cos(c),h=performance.now()/1e3,g=Math.sin(h*1.6)*.012;this.grup.position.set(r.x,0,r.z),this.grup.rotation.y=r.yaw,d.panggul.position.y=.93-f*.3-Math.abs(p)*.018*l-.008,d.panggul.rotation.set(-f*.5-u*.12,p*.07*l,m*.03*l);for(let[e,t]of[[`K`,1],[`N`,-1]]){let n=p*t;d[`paha`+e].rotation.x=n*(.42+u*.28)*l+f*1.55,d[`lutut`+e].rotation.x=-(Math.max(0,m*t)*(.75+u*.7)*l+.05)-f*1.75,d[`kaki`+e].rotation.x=-n*.18*l+f*.7}d.perut.rotation.set(-.05-f*.1,-p*.05*l,0),d.dada.rotation.set(-.07+g-f*.12-u*.1,-p*.09*l+r.kepala*.16,0),d.leher.rotation.set(-.1+f*.35,r.kepala*.28,0),d.kepala.rotation.set(-.07+f*.3+r.tutup*-.35,r.kepala*.56,Math.sin(h*.7)*.03+Math.abs(r.kepala)*.1+(t.miring||0));let _=r.tutup,v=r.senter*(1-_);return d.bahuK.rotation.set(-p*.36*l*(1-_)+_*1.75,_*-.35,-.06-_*.12),d.sikuK.rotation.set(.22+l*.1+u*.8+_*1.65,0,_*.55),d.bahuN.rotation.set(p*.36*l*(1-v)*(1-_)+v*(.42+p*.05*l)+_*1.75,_*.35,.06+_*.12),d.sikuN.rotation.set(.22+v*.92+_*1.65,0,-_*.55),d.tanganN.rotation.set(-v*.02,0,0),this.batang.rotation.x=-(d.bahuN.rotation.x+d.sikuN.rotation.x)+.12+f*.8,this.batang.visible=r.senter>.3||_>.3,this.lensa.visible=r.senter>.5&&_<.5,this.mat.opacity=1-(t.pudar||0),this.grup.updateMatrixWorld(!0),this.batang.getWorldPosition(this.ujung),this.arah.set(0,0,-1).applyQuaternion(this.batang.getWorldQuaternion(new hs)),!0}},pw=class{constructor(e){this.r=e,this.t=new hc(4,4,{type:gn,samples:0,depthBuffer:!0}),this.u={t:{value:this.t.texture},px:{value:new G},w:{value:0},terang:{value:1},takut:{value:0},pita:{value:0},gelap:{value:1},kedip:{value:0},bintik:{value:1},merah:{value:0},celah:{value:0},tenang:{value:0}},this.m=new ev({uniforms:this.u,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float w, terang, takut, pita, gelap, kedip, bintik, merah, celah, tenang;
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main(){ vec2 u = v, c = v - .5; float r2 = dot(c, c); u = .5 + c * (1. + r2 * (.035 + takut * .07 + pita * .06) - takut * .02);
        float g = 0.; if (pita > 0.) { float b = floor(v.y * 240.); float sob = step(.992, h(vec2(b * .13, floor(w * 11.)))); float gel = exp(-pow((v.y - fract(w * .11)) * 16., 2.)); u.x += pita * ((h(vec2(b, floor(w * 24.))) - .5) * .0022 + sob * .008 + gel * .007 * sin(v.y * 90. + w * 20.)); g = (sob + gel * .5) * pita; }
        float ca = (.0012 + r2 * .005) * (1. + takut * 2.5 + pita * 2.) * (1. - tenang * .7); vec3 k = vec3(texture2D(t, u + c * ca).r, texture2D(t, u).g, texture2D(t, u - c * ca).b);
        vec3 s = vec3(0.); vec2 o = px * 2.6; s += texture2D(t, u + vec2(o.x, o.y)).rgb; s += texture2D(t, u + vec2(-o.x, o.y)).rgb; s += texture2D(t, u + vec2(o.x, -o.y)).rgb; s += texture2D(t, u - o).rgb; s += texture2D(t, u + vec2(o.x * 2.6, 0.)).rgb; s += texture2D(t, u - vec2(o.x * 2.6, 0.)).rgb; s *= .1667; k += max(s - .55, 0.) * .5;
        k *= 1.18 * terang; float l = dot(k, vec3(.3, .59, .11)); k = mix(k, vec3(l) * vec3(.74, .9, 1.06), smoothstep(.09, .0, l) * .55); k = aces(k * 1.25); k = pow(k, vec3(1. / 2.2)); k = pow(max(k, 0.), vec3(mix(1.09, 1., clamp(terang - 1., 0., 1.))));
        if (pita > 0.) { float y = dot(k, vec3(.3, .59, .11)); vec3 p2 = mix(vec3(y), k, .5) * vec3(1.0, 1.06, .93) + vec3(.012, .02, .024); p2 *= .93 + .07 * sin(v.y * 720.); p2 += g * .16 * h(v * 900. + w); k = mix(k, p2, pita); }
        float vg = 1. - smoothstep(.12, .62, r2 * (1.15 + takut * .8 + celah * 1.6)); k *= mix(.22, 1., vg); k = mix(k, k * vec3(1.05, .62, .56), merah);
        float n = h(v * vec2(1920., 1080.) * .5 + fract(w) * 311.) - .5; k += n * bintik * (.05 + pita * .06) * (1. - .55 * clamp(l * 3., 0., 1.));
        if (celah > 0.) { float cy = abs(fract(v.y * 9. + .1) - .5); k *= mix(1., smoothstep(.10, .22, cy), celah); }
        k *= gelap; float kl = abs(v.y - .5) * 2.; k *= 1. - smoothstep(1. - kedip * 1.25, 1.06 - kedip * 1.25 + .12, kl) * step(.001, kedip); gl_FragColor = vec4(k, 1.); }`}),this.kam=new s2(-1,1,1,-1,0,1);let t=new em;t.setAttribute(`position`,new ip([-1,-1,0,3,-1,0,-1,3,0],3)),t.setAttribute(`uv`,new ip([0,0,2,0,0,2],2));let n=new Z(t,this.m);n.frustumCulled=!1,this.ad=new nd,this.ad.add(n)}ukuran(e,t){this.t.setSize(e,t),this.u.px.value.set(1/e,1/t)}gambar(e,t,n){this.u.w.value=n%1e3,this.r.setRenderTarget(this.t),this.r.render(e,t),this.r.setRenderTarget(null),this.r.render(this.ad,this.kam)}},mw=[...p,{ruang:`teras`,pos:[4.1,2.62,15.1]}],hw=class{constructor(e,{mutu:t=2,generasi:n=1,teks:r,hp:i=!1}){let a=this.r=new pS({canvas:e,antialias:!1,powerPreference:`high-performance`});a.toneMapping=0,a.outputColorSpace=ao,a.shadowMap.enabled=!0,a.shadowMap.type=1,a.shadowMap.autoUpdate=!0,a.info.autoReset=!0,this.hp=i,this.mutu=t,this.skala=t===2?1:t===1?.8:.6,this.ad=new nd,this.ad.background=new X(66051),this.ad.fog=new td(131846,.035),this.kam=new n2(72,1,.04,70),this.kam.rotation.order=`YXZ`,this.ad.add(this.kam),this.rumah=new hC(this.ad,{mutu:t,generasi:n,teks:r}),this.langit=new cy(7308984,1709068,.05),this.ad.add(this.langit),this.lampu=Array.from({length:3},()=>{let e=new o2(0xffb469,0,9.5,1.7);return e.castShadow=t>0,e.shadow.mapSize.setScalar(t===2?512:256),e.shadow.bias=-.004,e.shadow.normalBias=.02,e.shadow.radius=2,e.shadow.camera.near=.12,e.shadow.autoUpdate=!1,e.userData={i:-1,k:0},this.ad.add(e),e});let o=(e,t,n)=>{let r=new i2(e,0,15,n,.5,1.25);return r.castShadow=!0,r.shadow.mapSize.setScalar(t),r.shadow.bias=-.0012,r.shadow.normalBias=.015,r.shadow.radius=2.5,r.shadow.camera.near=.12,r.map=this.pola,this.ad.add(r,r.target),r};this.pola=cC(),this.senter=o(0xfff0d2,t===2?1024:512,.52),this.senterIa=o(0xffdca0,t===2?512:256,.4),this.senterIa.map=null,this.sP=new K,this.sA=new K(0,0,-1),this.ia=new fw(this.ad,this.rumah.tekstur,t),this.kamu=new fw(this.ad,this.rumah.tekstur,t),this.berkas(),this.debu(),this.pasca=new pw(a),this.rj=2.8,this.t=0,this.ayunan=0,this.getar=0,this.kilat=0,this.pantul=mw.map(()=>0),this.tkt=0,this.kameraTambah={x:0,y:0,z:0,r:0},this.terang=1,this.ubahBayang=9,this.ukur()}berkas(){let e=new s0(1.35,4.6,28,1,!0).translate(0,-2.3,0).rotateX(Math.PI/2);this.kerucut=new Z(e,new ev({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{k:{value:0}},vertexShader:`varying float d; varying vec3 n, e; void main(){ d = -position.z / 4.6; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`,fragmentShader:`varying float d; varying vec3 n, e; uniform float k; void main(){ float f = pow(abs(dot(n, e)), 2.2); gl_FragColor = vec4(vec3(1., .84, .58) * k * f * pow(1. - d, 2.4), 1.); }`})),this.kerucut.frustumCulled=!1,this.kerucut.visible=!1,this.ad.add(this.kerucut),this.silau=new sh(new dm({blending:2,depthWrite:!1,transparent:!0,map:(()=>{let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`),n=t.createRadialGradient(64,64,0,64,64,64);return n.addColorStop(0,`rgba(255,240,210,1)`),n.addColorStop(.12,`rgba(255,220,160,.55)`),n.addColorStop(.4,`rgba(255,190,110,.12)`),n.addColorStop(1,`rgba(0,0,0,0)`),t.fillStyle=n,t.fillRect(0,0,128,128),new e0(e)})()})),this.silau.visible=!1,this.ad.add(this.silau)}debu(){let e=this.mutu?260:90,t=D(2),n=new Float32Array(e*3);for(let e=0;e<n.length;e++)n[e]=t()*5;let r=new em;r.setAttribute(`position`,new tp(n,3)),this.uD={t:{value:0},k:{value:new K},p:{value:new K},a:{value:new K},n:{value:0},u:{value:600}};let i=new h1(r,new ev({transparent:!0,depthWrite:!1,blending:2,uniforms:this.uD,vertexShader:`uniform float t, u; uniform vec3 k, p, a; uniform float n; varying float c; void main(){ vec3 q = position + vec3(sin(t * .11 + position.y * 3.), -t * .02 + sin(t * .2 + position.x * 4.) * .08, cos(t * .13 + position.x * 5.)) * .35; q = mod(q - k, 5.) - 2.5 + k; vec3 d = q - p; float l = length(d); c = n * smoothstep(.86, .97, dot(d / l, a)) / (1. + l * l * .7) * smoothstep(.12, .5, l); vec4 v = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(u * .0042 / -v.z, 1., 4.); }`,fragmentShader:`varying float c; void main(){ vec2 q = gl_PointCoord - .5; float a = smoothstep(.5, .1, length(q)); gl_FragColor = vec4(vec3(1., .93, .8) * c * a * .5, 1.); }`}));i.frustumCulled=!1,this.ad.add(i)}ukur(){let e=innerWidth,t=innerHeight,n=this.hp?Math.min(Math.min(devicePixelRatio||1,[1.6,1.6,2][this.mutu])*this.skala,Math.sqrt([55e4,1e6,16e5][this.mutu]/(e*t))):Math.min(devicePixelRatio||1,this.mutu===2?1.5:1)*this.skala;this.r.setPixelRatio(1);let r=Math.max(2,Math.round(e*n)),i=Math.max(2,Math.round(t*n));this.r.setSize(r,i,!1),this.pasca.ukuran(r,i),this.kam.aspect=e/t,this.kam.fov=e<t?82:72,this.kam.updateProjectionMatrix(),this.uD.u.value=i}sesuaikan(e){if(this.hp)return this.sesuaikanHp(e);this.rata=(this.rata||e)*.97+e*.03,(this.tkt+=e)<2500||(this.tkt=0,this.rata>24&&this.skala>.45?(this.skala*=.85,this.ukur()):this.rata<11&&this.skala<(this.mutu===2?1:.8)&&(this.skala=Math.min(1,this.skala*1.08),this.ukur()))}sesuaikanHp(e){if(e>120||this.tetap)return;let t=this.uk||={n:0,t:0,awal:this.skala,puncak:this.skala,turun:0,naik:0,sejak:0,lalu:0};if(t.n++,t.t+=e,t.t<1500)return;let n=t.t/t.n;if(t.sejak+=t.t,t.n=t.t=0,n>21){if(t.sia=t.lalu&&n>t.lalu*.94?(t.sia||0)+1:0,t.sia>=3){this.tetap=!0,this.skala=t.awal,this.ukur();return}t.lalu=n,this.skala>.42?(this.skala=Math.max(.42,this.skala*.86),t.sejak=0,t.turun++,this.ukur()):(this.selang=2,this.lambat?.())}else t.lalu=0,t.sia=0,n<18&&this.skala<t.puncak&&t.sejak>9e3&&t.naik<3&&(this.skala=Math.min(t.puncak,this.skala*1.1),t.naik++,t.sejak=0,this.ukur())}nyalakanKilat(e=1){this.kilatan=[[0,e],[.07,.1],[.13,e*.8],[.32,0]],this.tK=0}gambar(e,t,n={}){if(this.t+=t,this.selang){let e=this.nb=(this.nb||0)+1;for(let t of[this.senter,this.senterIa])t.shadow.autoUpdate=!1,t.shadow.needsUpdate=e%this.selang===0}let r=this.t,i=e.pemain,a=e.ia,s=this.rumah,c=this.pasca.u,l=n.setel||{};s.selaras(e,t,r)&&(this.ubahBayang=3);let u=n.mata;if(!u){let e=i.sembunyi>=0?f[i.sembunyi]:null,n=Math.min(i.v,3.2),a=l.goyang===!1?0:1;this.ayunan+=n*t*(i.lari?3.5:4.3);let o=e?0:Math.min(1,n/1.6)*a;this.kameraTambah;let s=e?{x:e.mata[0],y:e.mata[1],z:e.mata[2]}:{x:i.x,y:i.y,z:i.z},c=e||this.dariSembunyi?Math.min(1,t*5):1;e?this.dariSembunyi=.7:this.dariSembunyi&&=Math.max(0,this.dariSembunyi-t),this.pos||={...s};for(let e of[`x`,`y`,`z`])this.pos[e]+=(s[e]-this.pos[e])*c;this.getar=Math.max(0,this.getar-t*1.6);let d=this.getar*this.getar*.035*a;u={x:this.pos.x+Math.cos(i.yaw)*Math.sin(this.ayunan/2)*.018*o+(Math.random()-.5)*d,y:this.pos.y+Math.abs(Math.sin(this.ayunan/2))*-.034*o+Math.sin(r*1.3)*.004+(Math.random()-.5)*d,z:this.pos.z-Math.sin(i.yaw)*Math.sin(this.ayunan/2)*.018*o,yaw:i.yaw,pitch:i.pitch,roll:Math.sin(this.ayunan/2)*.005*o+(this.miring||0)}}let d=this.kam;if(d.position.set(u.x,u.y,u.z),d.rotation.set(u.pitch||0,u.yaw,u.roll||0),d.updateMatrixWorld(),this.kilatan){this.tK+=t;let e=this.kilatan.findIndex(e=>e[0]>this.tK);e<0?(this.kilatan=null,this.kilat=0):this.kilat=this.kilatan[e-1][1]*(l.kilat===!1?.15:1)}dC.kilat.value=this.kilat,dC.fajar.value+=(+!!e.fajar-dC.fajar.value)*Math.min(1,t*.25);let m=dC.fajar.value;s.kaca.color.setRGB(.012+m*.2+this.kilat*.5,.02+m*.24+this.kilat*.6,.036+m*.3+this.kilat*.8),this.langit.intensity=.095*this.terang+(n.ambien||0)+m*.5+this.kilat*.5;let h=p.map((e,t)=>t).filter(t=>e.nyala(t));e.teras&&h.length<3&&(e.tugas<2||e.pintu.dpn.buka>.02||n.mata)&&h.push(8);let g=this.lampu.find(e=>e.userData.i===8);g&&!h.includes(8)&&(g.userData.i=-1);for(let e of this.lampu)e.userData.i>=0&&!h.includes(e.userData.i)&&(e.userData.i=-1);for(let e of h)if(!this.lampu.some(t=>t.userData.i===e)){let t=this.lampu.find(e=>e.userData.i<0);t&&(t.userData.i=e,t.position.set(mw[e].pos[0],mw[e].pos[1]-.03,mw[e].pos[2]),this.ubahBayang=3)}let _=e.babak>=2&&a.ada&&a.tampak?Math.max(0,1-(a.dj||9)/7):0;for(let e of this.lampu){let n=e.userData.i>=0;e.userData.k+=(+!!n-e.userData.k)*Math.min(1,t*(n?7:18));let i=1-Math.max(0,Math.sin(r*31+e.position.x*9)*Math.sin(r*7.3+e.position.z))*(.05+_*.55);e.intensity=5.2*e.userData.k*i}mw.forEach((n,r)=>{let i=h.includes(r)||r===8&&e.teras;this.pantul[r]+=(+!!i-this.pantul[r])*Math.min(1,t*8),this.rumah.bola[r].material.color.setRGB(.008+this.pantul[r]*4.4,.007+this.pantul[r]*3.1,.006+this.pantul[r]*1.7)});let v=dC.cahaya.value;for(let e of v)e.setRGB(0,0,0);if(mw.forEach((t,n)=>{let r=o[t.ruang],i=this.pantul[n]*(n===8?.5:1);if(!(i<.01)){v[r].r+=.105*i,v[r].g+=.07*i,v[r].b+=.04*i;for(let t of x){let n=t.a===r?t.b:t.b===r?t.a:-1;if(n<0)continue;let a=t.pintu?e.pintu[t.pintu].buka:1;v[n].r+=.015*i*a,v[n].g+=.009*i*a,v[n].b+=.005*i*a}}}),e.tv){let e=.6+Math.random()*.5;v[o.tengah].r+=.02*e,v[o.tengah].g+=.028*e,v[o.tengah].b+=.045*e}this.rumah.kainT.emissiveIntensity=this.pantul[0]*.3;let y=a.ada&&a.tampak,b=this.senter,S=n.senterPemain;this.sP.set(.16,-.17,-.05).applyEuler(d.rotation).add(d.position);let C=new K(0,0,-1).applyEuler(d.rotation);this.sA.lerp(C,Math.min(1,t*13)).normalize();let w=Math.sin(this.ayunan/2)*.012;n.mata?S&&(b.position.copy(S.p),b.target.position.copy(S.p).addScaledVector(S.a,5)):(b.position.copy(this.sP),b.target.position.copy(this.sP).addScaledVector(this.sA,5),b.target.position.x+=Math.cos(i.yaw)*w*5,b.target.position.y+=Math.sin(this.ayunan)*.03),b.target.updateMatrixWorld();let T=n.mata?+!!S:+!!i.senterNyala,E=_>.25&&Math.sin(r*23)*Math.sin(r*5.1)>.55?.35:1,D=i.senterMati>0&&i.senterMati<.5&&Math.random()<.5?.5:0,O=2.8;if(!n.mata){let t=Math.cos(u.pitch),n=-Math.sin(u.yaw)*t,r=-Math.cos(u.yaw)*t;for(let t of[.45,.75,1.1,1.5,2,2.4])if(!j(u.x,u.z,u.x+n*t,u.z+r*t,e.pintu)){O=t;break}}this.rj+=(O-this.rj)*Math.min(1,t*7);let k=Math.min(y&&a.dj<3?.22+a.dj*.26:1,Math.min(1,(this.rj/2.6)**.95));b.intensity=n.iaGanti?0:n.mata?T*15:(T*E+D)*21*k,this.uD.t.value=r,this.uD.k.value.copy(d.position),this.uD.p.value.copy(b.position),this.uD.a.value.copy(n.mata&&S?S.a:this.sA),this.uD.n.value=b.intensity/21;let A=!!n.iaGanti||a.ada&&a.tampak;if(n.iaGanti)this.ia.perbarui(t,n.iaGanti,30);else if(A){let e=[`tatap`,`mundur`,`kejar`,`tunggu`].includes(a.mode)&&(a.mode!==`tatap`||a.tMode>2.2)?[i.x,i.z]:null;this.ia.perbarui(t,{x:a.x,z:a.z,yaw:a.yaw,v:a.v,jongkok:a.jongkok&&a.mode===`putar`,senter:a.senter,lihat:e,lajuKepala:a.mode===`tatap`?1.6:5,tutup:a.mode===`mundur`,pudar:a.pudar},a.mode===`kejar`?15:12)}this.ia.grup.visible=A;let M=this.senterIa,N=0;if(n.iaGanti?(M.position.set(u.x-Math.sin(u.yaw)*.06,1,u.z-Math.cos(u.yaw)*.06),M.target.position.set(this.ia.p.x,1.62,this.ia.p.z),N=5.5):n.senterMata?(M.position.set(u.x,u.y-.3,u.z).addScaledVector(new K(Math.cos(u.yaw),0,-Math.sin(u.yaw)),.16),M.target.position.copy(M.position).addScaledVector(C,5),N=13):A&&a.senter&&a.mode!==`mundur`&&(M.position.copy(this.ia.ujung).addScaledVector(this.ia.arah,.14),M.target.position.copy(M.position).addScaledVector(this.ia.arah,5),N=9),M.castShadow=!n.iaGanti,M.target.updateMatrixWorld(),M.intensity=N*(Math.sin(r*19)*Math.sin(r*4.1)>.8?.5:1),this.kerucut.visible=this.silau.visible=N>0&&!n.senterMata&&!n.iaGanti,this.kerucut.visible){this.kerucut.position.copy(M.position),this.kerucut.lookAt(M.position.clone().sub(this.ia.arah)),this.kerucut.material.uniforms.k.value=.05,this.silau.position.copy(M.position);let e=Math.max(0,d.position.clone().sub(M.position).normalize().dot(this.ia.arah)),t=d.position.distanceTo(M.position);this.silau.scale.setScalar((.07+e**5*.62)*Math.min(1,.35+t*.16)),this.silau.material.opacity=.2+e*e*.6}n.kamu?(this.kamu.perbarui(t,n.kamu,15),this.kamu.grup.visible=!0):this.kamu.grup.visible=!1,(A||n.kamu)&&(this.ubahBayang=Math.max(this.ubahBayang,1)),this.nB=(this.nB||0)+1;for(let e of this.lampu)e.castShadow&&e.userData.i>=0&&this.ubahBayang>0&&(this.ubahBayang>1||this.nB%3==0)&&(e.shadow.needsUpdate=!0);this.ubahBayang>0&&this.ubahBayang--;let P=n.mata?0:e.tekanan;c.takut.value+=(P-c.takut.value)*Math.min(1,t*3),c.pita.value+=((n.pita??+!!n.mata)-c.pita.value)*Math.min(1,t*20),c.terang.value=this.terang*(l.tambah||1);let ee=+(!n.mata&&i.sembunyi>=0&&f[i.sembunyi].jenis===`lemari`);c.celah.value+=(ee-c.celah.value)*Math.min(1,t*6),c.merah.value*=Math.exp(-t*1.5),c.tenang.value=+(l.kilat===!1),this.pasca.gambar(this.ad,d,r)}siapkan(e){this.r.compile(this.ad,this.kam)}},gw=[`malam`,`hujan`,`keran`,`tetes`,`kulkas`,`jam`,`tv`,`radio`,`napas_kamu`,`napas_ia`,`fajar`,`dengung`,`dengung_buru`,`pita`],_w=`guntur1.guntur2.langkah_kamu.langkah_ia.langkah_teras.pintu_buka.pintu_buka2.pintu_tutup.pintu_banting.pintu_terkunci.kunci.gagang.ketuk.ketuk_pelan.keran_putar.saklar.njeglek.mcb_naik.jam_dentang.terengah.kaget_ia.isak.gumam.lemari_buka.lemari_tutup.kain.laci.ambil_kunci.kertas.coret.senter.senter_mati.jendela_banting.jendela_tutup.piring.kursi.getar.ronda.ayam.hantam.hantam_besar.desis.putar_ulang.telepon.putar_jam.rin1.rin2.rin3.rin4.rin5.rin6.ia_siapa.ia_jangan.ia_sorot.ia_daftar.ia_juga.ia_pergi.musik_judul.musik_akhir`.split(`.`),eT={langkah_kamu:6,langkah_ia:6,langkah_teras:4},tT={langkah_kamu:.5,langkah_teras:.6,langkah_ia:1.25,pintu_banting:1.2,ia_daftar:1.3,ia_siapa:1.3,ia_jangan:1.5,ia_pergi:1.4,ia_sorot:1.4,ia_juga:1.4,kaget_ia:.9,coret:.3,telepon:.6,guntur1:1,guntur2:1.1,saklar:.8,jam_dentang:.9},nT=class e{constructor(){this.b={},this.siap=!1,this.vol=1,this.volMusik=1,this.aktif=[],this.loop={},this.redup=1,this.catat=null}async muat(e){let t=[...gw,..._w],n=0;this.mentah={};let r=async r=>{try{let e=globalThis.__AUDIO?.[r];if(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);this.mentah[r]=n.buffer}else{let e=await fetch(`audio/${r}.mp3`);if(!e.ok)throw 0;this.mentah[r]=await e.arrayBuffer()}}catch{this.gagal=(this.gagal||0)+1}e?.(++n/t.length)},i=[...t];await Promise.all(Array.from({length:8},async()=>{for(;i.length;)await r(i.shift())}))}async mulai(){if(this.c){this.c.state!==`running`&&await this.c.resume().catch(()=>{});return}let e=this.c=new(window.AudioContext||window.webkitAudioContext);try{navigator.audioSession&&(navigator.audioSession.type=`playback`)}catch{}e.resume().catch(()=>{});let t=(t,n)=>{let r=e.createGain();return r.gain.value=t,r.connect(n),r},n=e.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=5,n.attack.value=.004,n.release.value=.2;let r=e.createDynamicsCompressor();r.threshold.value=-5,r.knee.value=2,r.ratio.value=20,r.attack.value=.001,r.release.value=.09;let i=e.createGain();i.gain.value=.8,n.connect(r),r.connect(i),i.connect(e.destination),this.utama=t(this.vol,n),this.efek=t(1,this.utama),this.latar=t(.62,this.utama),this.musik=t(this.volMusik,this.utama),this.dekat=t(1,this.utama);let a=e.sampleRate*1.7|0,o=e.createBuffer(2,a,e.sampleRate);for(let e=0;e<2;e++){let t=o.getChannelData(e),n=0;for(let e=0;e<a;e++){let r=e/a,i=(Math.random()*2-1)*(1-r)**3.2*(e<900?e/900:1);n+=(i-n)*(.55-.4*r),t[e]=n}}let s=e.createConvolver();s.buffer=o,this.gema=t(.5,s),s.connect(this.efek),await Promise.all(Object.entries(this.mentah).map(async([t,n])=>{try{let r=await e.decodeAudioData(n.slice(0));gw.includes(t)&&(r=this.sambung(r)),this.b[t]=r}catch{this.gagal=(this.gagal||0)+1}})),this.mentah={},this.siap=!0}sambung(e){let t=this.c,n=Math.min(e.length>>2,t.sampleRate*.45|0),r=e.length-n,i=t.createBuffer(e.numberOfChannels,r,e.sampleRate);for(let t=0;t<e.numberOfChannels;t++){let a=e.getChannelData(t),o=i.getChannelData(t);o.set(a.subarray(0,r));for(let e=0;e<n;e++){let t=e/n;o[e]=a[e]*Math.sin(t*Math.PI/2)+a[r+e]*Math.cos(t*Math.PI/2)}}return i}bangun(){this.c&&this.siap&&!this.tidurlah&&this.c.state!==`running`&&this.c.resume().catch(()=>{})}setelVol(e,t){this.vol=e,this.volMusik=t,this.c&&(this.utama.gain.setTargetAtTime(e,this.c.currentTime,.05),this.musik.gain.setTargetAtTime(t,this.c.currentTime,.05))}pendengar(e,t,n,r,i=0){if(this.p={x:e,y:t,z:n,yaw:r},!this.c)return;let a=this.c.listener,o=[-Math.sin(r)*Math.cos(i),Math.sin(i),-Math.cos(r)*Math.cos(i)],s=this.c.currentTime;a.positionX?(a.positionX.setTargetAtTime(e,s,.02),a.positionY.setTargetAtTime(t,s,.02),a.positionZ.setTargetAtTime(n,s,.02),a.forwardX.setTargetAtTime(o[0],s,.02),a.forwardY.setTargetAtTime(o[1],s,.02),a.forwardZ.setTargetAtTime(o[2],s,.02),a.upX.value=0,a.upY.value=1,a.upZ.value=0):(a.setPosition(e,t,n),a.setOrientation(...o,0,1,0))}rambat(e,t,n){let r=this.p||{x:t,z:n},i=e?.suaraJalur?.[b(t,n)];if(!i||!i.n||i.d>90)return{x:t,z:n,d:i&&i.d>90?12:E(r.x,r.z,t,n),lp:i&&i.d>90?700:16e3,n:0};let a=i.d+E(i.ex,i.ez,t,n),o=Math.max(.6,Math.min(a,6)),s=E(r.x,r.z,i.px,i.pz)||1;return{x:r.x+(i.px-r.x)/s*o,z:r.z+(i.pz-r.z)/s*o,d:a,lp:Math.max(420,7800/(1+i.n*.55+i.tutup*3.4)),n:i.n,tutup:i.tutup}}simpul(e={}){let t=this.c,n=t.createGain(),r=t.createBiquadFilter();if(r.type=`lowpass`,r.frequency.value=e.lp||16e3,r.connect(n),e.ruang===!1)return n.connect(e.ke||this.dekat),{masuk:r,g:n,f:r};let i=t.createPanner();i.panningModel=this.ringan?`equalpower`:`HRTF`,i.distanceModel=`linear`,i.rolloffFactor=0,n.connect(i),i.connect(this.efek);let a=t.createGain();return a.gain.value=.3,n.connect(a),a.connect(this.gema),{masuk:r,g:n,f:r,p:i,w:a}}letak(e,t,n,r=0){let i=this.c.currentTime;e.p.positionX?(e.p.positionX.setTargetAtTime(t.x,i,r),e.p.positionY.setTargetAtTime(n,i,r),e.p.positionZ.setTargetAtTime(t.z,i,r)):e.p.setPosition(t.x,n,t.z)}static kuat(e){return 1/(1+e*.28+e*e*.028)}bunyi(t,n){if(!this.siap||!this.b[n.n])return;if(n.kamu){this.datar(n.n,n.keras*(tT[n.n]||.5),{laju:.94+Math.random()*.12});return}let r=n.jauh?{x:n.x,z:n.z,d:3,lp:5e3,n:1}:this.rambat(t,n.x,n.z),i=this.simpul({lp:r.lp}),a=this.c.createBufferSource();a.buffer=this.b[n.n],a.playbackRate.value=n.laju||(/^(rin|ia_)/.test(n.n)?1:.95+Math.random()*.1),a.connect(i.masuk),i.g.gain.value=n.keras*(tT[n.n]||.8)*e.kuat(r.d)*1.5,i.w.gain.value=.22+Math.min(.5,r.n*.16),this.letak(i,r,n.y??1);let o=eT[n.n];if(o){let e=Math.floor(Math.random()*o);e===this[`l`+n.n]&&(e=(e+1)%o),this[`l`+n.n]=e,a.start(0,e*.5+.001,.46)}else a.start();if(a.onended=()=>{i.g.disconnect(),i.w.disconnect(),i.p.disconnect()},this.catat){let e=this.p,t=Math.atan2(r.x-e.x,-(r.z-e.z))+e.yaw;this.catat(n.n,Math.sin(t),Math.cos(t),r.d,i.g.gain.value)}}datar(e,t=1,n={}){if(!this.siap||!this.b[e])return null;let r=this.c,i=r.createBufferSource(),a=r.createGain();i.buffer=this.b[e],i.playbackRate.value=n.laju||1;let o=i;if(n.telepon){let e=r.createBiquadFilter(),t=r.createBiquadFilter();e.type=`highpass`,e.frequency.value=420,t.type=`lowpass`,t.frequency.value=3100,i.connect(e),e.connect(t),o=t}a.gain.value=t,o.connect(a),a.connect(n.musik?this.musik:this.dekat);let s=eT[e];return s?i.start(0,Math.floor(Math.random()*s)*.5+.001,.46):i.start(),i.loop=!!n.ulang,{s:i,g:a,henti:(e=.4)=>{try{a.gain.setTargetAtTime(0,r.currentTime,e/3),i.stop(r.currentTime+e*1.5)}catch{}}}}jantung(e){let t=this.c;if(t)for(let[n,r]of[[0,1],[.17,.65]]){let i=t.createOscillator(),a=t.createGain(),o=t.currentTime+n;i.frequency.setValueAtTime(62,o),i.frequency.exponentialRampToValueAtTime(34,o+.13),a.gain.setValueAtTime(0,o),a.gain.linearRampToValueAtTime(e*r*.5,o+.012),a.gain.exponentialRampToValueAtTime(.001,o+.2),i.connect(a),a.connect(this.dekat),i.start(o),i.stop(o+.24)}}jaga(t,n,r={}){let i=this.loop[t];if(!i){if(n<.003||!this.b[t])return;let e=this.simpul(r.r?{}:{ruang:!1,ke:this.latar}),a=this.c.createBufferSource();a.buffer=this.b[t],a.loop=!0,a.connect(e.masuk),e.g.gain.value=0,a.start(0,Math.random()*a.buffer.duration),i=this.loop[t]={s:a,q:e,v:0}}let a=this.c.currentTime;if(r.r){let t=r.r;this.letak(i.q,t,r.y??1,.08),i.q.f.frequency.setTargetAtTime(t.lp,a,.1),n*=e.kuat(t.d)*1.4}else r.lp&&i.q.f.frequency.setTargetAtTime(r.lp,a,.2);i.q.g.gain.setTargetAtTime(n,a,r.t||.18),n<.003?(i.nol=(i.nol||0)+1)>240&&(i.s.stop(),i.q.g.disconnect(),delete this.loop[t]):i.nol=0}perbarui(e,t,n={}){if(!this.siap)return;let r=e.pemain,i=e.ia,a=e.tekanan,s=this.redup+=((n.sunyi?.06:1)-this.redup)*Math.min(1,t*1.6),c=t=>this.rambat(e,t[0],t[2]),l=b(r.x,r.z),u=l===o.teras||e.pintu.dpn.buka>.5&&l===o.tamu;this.jaga(`malam`,e.fajar?0:(e.hujan?.16:.42)*(u?1.5:.62)*s,{lp:u?15e3:2600,t:.5}),this.jaga(`hujan`,e.hujan?(e.jendela&&l===o.depan?1.3:.62)*s:0,{lp:e.jendela&&l===o.depan?13e3:2300,t:.6}),this.jaga(`fajar`,e.fajar?.55:0,{lp:u?15e3:4e3,t:1.2}),this.jaga(`keran`,e.keran?.95:0,{r:c(m.keran)}),this.jaga(`tetes`,e.keran?0:.5*s,{r:c(m.keran)}),this.jaga(`kulkas`,e.mcb&&!e.padam?.5*s:0,{r:c(m.kulkas),y:.6}),this.jaga(`jam`,e.jamMati||e.kali.siap?0:.75*s,{r:c(m.jam),y:1.7,t:.03}),this.jaga(`tv`,e.tv?.55:0,{r:c(m.tv),t:.02}),this.jaga(`radio`,e.radio?.7:0,{r:c(m.radio),t:.05});let d=Math.max(r.lelah?.8:(1-r.tenaga)*.7,r.sembunyi>=0?.34:0,a*.4);this.jaga(`napas_kamu`,d*.5),this.jaga(`napas_ia`,i.ada&&(i.tampak||e.babak===1)&&i.mode!==`lepas`?(e.babak===3?1.1:.5)*C(1.5-i.dj/6,0,1):0,{r:c([i.x,0,i.z]),y:1.55}),this.jaga(`dengung`,(e.babak>=2&&!e.fajar?.1+a*.5:0)*!n.sunyi,{t:.8}),this.jaga(`dengung_buru`,i.mode===`kejar`&&!e.gelap?.75:0,{t:.25}),this.jaga(`pita`,n.pita?.5:0),a>.3&&!n.pita&&!e.gelap&&(this.dj=(this.dj??0)-t,this.dj<=0&&(this.dj=1.05-a*.55,this.jantung(.35+a*.6)))}hentiLoop(){for(let e in this.loop){let t=this.loop[e];try{t.q.g.gain.setTargetAtTime(0,this.c.currentTime,.2),t.s.stop(this.c.currentTime+1)}catch{}}this.loop={}}tidur(e){this.tidurlah=e,this.c&&(e?this.c.suspend().catch(()=>{}):this.c.resume().catch(()=>{}))}};[...gw,..._w];var rT=class{constructor(e){this.g=e,this.t=new Set,this.yaw=0,this.pitch=0,this.jongkok=!1,this.pakai=!1,this.tahan=!1,this.tuas=[0,0],this.kunci=!1,this.seret=!1;let t=B(`#layar`),n=()=>e.keadaan===`main`;addEventListener(`keydown`,t=>{if(t.repeat)n()&&[`Space`,`KeyE`].includes(t.code)&&t.preventDefault();else{if(e.keadaan===`baca`&&[`KeyE`,`Escape`,`Space`].includes(t.code))return t.preventDefault(),e.tutupKertas();n()&&(/^(Key[WASDEFC]|Arrow|Shift)/.test(t.code)&&e.ui.setSentuh(!1),this.t.add(t.code),(t.code===`KeyE`||t.code===`Space`)&&(this.pakai=this.tahan=!0,t.preventDefault()),t.code===`KeyF`&&e.d.klikSenter(),t.code===`KeyC`&&(this.jongkok=!this.jongkok),(t.code===`Escape`||t.code===`KeyP`)&&e.jeda(),t.code===`Tab`&&t.preventDefault())}}),addEventListener(`keyup`,e=>{this.t.delete(e.code),(e.code===`KeyE`||e.code===`Space`)&&(this.tahan=!1)}),addEventListener(`blur`,()=>this.lepas()),addEventListener(`pointerdown`,t=>{this.tipe=t.pointerType,this.tipe===`touch`?(this.kunci&&(this.kunci=!1,document.exitPointerLock()),e.ui.setSentuh(!0),e.suara.bangun()):this.tipe===`mouse`&&e.ui.setSentuh(!1)},!0);for(let e of[`gesturestart`,`dblclick`])document.addEventListener(e,e=>e.preventDefault(),{passive:!1});t.addEventListener(`mousedown`,t=>{n()&&this.tipe!==`touch`&&(this.kunci?(t.button===0&&(this.pakai=this.tahan=!0),t.button===2&&e.d.klikSenter()):(this.minta(),this.seret=!0,this.geser=0,this.tSeret=performance.now(),t.button===2&&e.d.klikSenter()))}),addEventListener(`mouseup`,()=>{this.seret&&this.gagalKunci&&n()&&this.geser<6&&!this.tahan&&(this.pakai=!0),this.tahan=this.t.has(`KeyE`),this.seret=!1}),t.addEventListener(`contextmenu`,e=>e.preventDefault()),addEventListener(`mousemove`,e=>{n()&&(this.kunci||this.seret&&this.gagalKunci)&&(this.seret&&(this.geser+=Math.abs(e.movementX)+Math.abs(e.movementY)),Math.abs(e.movementX)>400||Math.abs(e.movementY)>400||this.lihat(e.movementX*.0022,e.movementY*.0022))}),document.addEventListener(`pointerlockchange`,()=>{let r=document.pointerLockElement===t;this.kunci&&!r&&n()&&e.jeda(),this.kunci=r,r&&(this.gagalKunci=!1,this.seret=!1)}),document.addEventListener(`pointerlockerror`,()=>{this.gagalKunci=!0}),this.sentuhan(t)}minta(){if(!(this.g.ui.sentuh||this.g.uji===`1`))try{(B(`#layar`).requestPointerLock?.())?.catch?.(()=>{this.gagalKunci=!0}),B(`#layar`).requestPointerLock||(this.gagalKunci=!0)}catch{this.gagalKunci=!0}}lepas(){this.t.clear(),this.tahan=this.pakai=!1,this.tuas=[0,0]}lihat(e,t){let n=this.g.ui.setel;this.yaw-=e*n.sensitif,this.pitch=C(this.pitch-t*n.sensitif*(n.balikY?-1:1),-1.45,1.45)}sentuhan(e){let t=null,n=null,r=B(`#tuas`),i=r.firstElementChild;e.addEventListener(`pointerdown`,i=>{i.pointerType===`touch`&&this.g.keadaan===`main`&&(e.setPointerCapture?.(i.pointerId),i.clientX<innerWidth*.45&&!t?(t={id:i.pointerId,x:i.clientX,y:i.clientY},r.style.cssText=`left:${i.clientX}px;top:${i.clientY}px;bottom:auto`,r.classList.add(`aktif`)):n||={id:i.pointerId,x:i.clientX,y:i.clientY})}),e.addEventListener(`pointermove`,e=>{if(t?.id===e.pointerId){let n=(e.clientX-t.x)/52,a=(e.clientY-t.y)/52,o=Math.hypot(n,a);o>1&&(n/=o,a/=o),this.tuas=[n,-a],this.penuh=o>1.25,r.classList.toggle(`lari`,this.penuh),i.style.transform=`translate(${n*40}px,${a*40}px)`}else n?.id===e.pointerId&&(this.lihat((e.clientX-n.x)*.0052,(e.clientY-n.y)*.0052),n.x=e.clientX,n.y=e.clientY)});let a=e=>{t?.id===e.pointerId&&(t=null,this.tuas=[0,0],this.penuh=!1,r.style.cssText=``,r.classList.remove(`aktif`,`lari`),i.style.transform=``),n?.id===e.pointerId&&(n=null)};e.addEventListener(`pointerup`,a),e.addEventListener(`pointercancel`,a);let o=B(`#sPakai`);o.addEventListener(`pointerdown`,e=>{e.preventDefault(),this.pakai=this.tahan=!0});for(let e of[`pointerup`,`pointercancel`,`pointerleave`])o.addEventListener(e,()=>this.tahan=!1);B(`#sSenter`).addEventListener(`pointerdown`,e=>{e.preventDefault(),this.g.d?.klikSenter()}),B(`#sJongkok`).addEventListener(`pointerdown`,e=>{e.preventDefault(),this.jongkok=!this.jongkok}),B(`#sentuh`).addEventListener(`contextmenu`,e=>e.preventDefault()),B(`#sJeda`).addEventListener(`click`,()=>this.g.jeda())}gamepad(e){let t=[...navigator.getGamepads?.()||[]].find(e=>e?.connected&&e.mapping===`standard`);if(this.gp=null,!t)return;let n=e=>Math.abs(e)<.16?0:(e-Math.sign(e)*.16)/.84,r=e=>!!t.buttons[e]?.pressed,i=this.gl||[],a=e=>r(e)&&!i[e];this.gp=[n(t.axes[0]),-n(t.axes[1]),r(10)||r(4),r(0)],(this.gp.some(e=>e)||n(t.axes[2])||n(t.axes[3]))&&this.g.ui.setSentuh(!1),this.lihat(n(t.axes[2])*e*2.6,n(t.axes[3])*e*2),a(0)&&(this.pakai=!0),(a(2)||a(3))&&this.g.d.klikSenter(),a(1)&&(this.jongkok=!this.jongkok);let o=a(9);this.gl=t.buttons.map(e=>e.pressed),o&&this.g.jeda()}gamepadMenu(){let e=[...navigator.getGamepads?.()||[]].find(e=>e?.connected&&e.mapping===`standard`);if(!e)return;let t=e.buttons.map(e=>e.pressed),n=this.gl||t,r=e=>t[e]&&!n[e],i=Math.abs(e.axes[1])>.6?Math.sign(e.axes[1]):0,a=r(13)||i>0&&this.gs!==1,o=r(12)||i<0&&this.gs!==-1,s=this.g;if(this.gs=i,this.gl=t,s.keadaan===`baca`){(r(0)||r(1)||r(9))&&s.tutupKertas();return}if(s.keadaan===`jeda`&&(r(9)||r(1))&&!document.querySelector(`.setel`))return s.lanjut();let c=[...document.querySelectorAll(`#panel button, #panel input, #panel select`)].filter(e=>e.offsetParent),l=c.indexOf(document.activeElement);if(!c.length)return;a&&c[(l+1)%c.length].focus(),o&&c[(l-1+c.length)%c.length].focus();let u=document.activeElement;r(0)&&c.includes(u)&&u.click();let d=+!!r(15)-!!r(14);d&&u?.type===`range`&&(d>0?u.stepUp(3):u.stepDown(3),u.dispatchEvent(new Event(`input`))),d&&u?.tagName===`SELECT`&&(u.selectedIndex=Math.max(0,Math.min(u.length-1,u.selectedIndex+d)),u.dispatchEvent(new Event(`change`)))}ambil(e){this.seret&&this.gagalKunci&&!this.tahan&&this.geser<6&&performance.now()-this.tSeret>200&&(this.tahan=this.pakai=!0),this.gamepad(e);let t=this.t,n=(e,n)=>t.has(e)||t.has(n)?1:0,r=this.gp||[0,0,0,0],i={maju:n(`KeyW`,`ArrowUp`)-n(`KeyS`,`ArrowDown`)+this.tuas[1]+r[1],samping:n(`KeyD`,`ArrowRight`)-n(`KeyA`,`ArrowLeft`)+this.tuas[0]+r[0],yaw:this.yaw,pitch:this.pitch,lari:t.has(`ShiftLeft`)||t.has(`ShiftRight`)||!!this.penuh||!!r[2],jongkok:this.jongkok,pakai:this.pakai,pakaiTahan:this.tahan||!!r[3]};return i.lari&&this.jongkok&&Math.hypot(i.maju,i.samping)>.5&&(this.jongkok=!1),this.pakai=!1,i}},iT=58;function aT(e){if(!e||e[8]!==2)return 0;let t=E(e[0],e[1],e[5],e[6]);if(t<.35||t>9)return 0;let n=Object.fromEntries(l.map((t,n)=>[t,{buka:e[10]>>n&1}]));return e[12]>=0?t<4.5?.45:0:+!!j(e[5],e[6],e[0],e[1],n)}function oT(e){let t=e.jejak,n={tertangkap:3,tatap:2.4,sorot:2.2,kejar:1.8,lihat:1,sembunyi:1.4},r=t.map(aT),i=[],a={},o=[];for(let a=0;a+iT<t.length;a+=4){let o=0,s=0,c=9,l=0;for(let e=a;e<a+iT;e++)o+=r[e],t[e][8]===2&&s++,t[e][12]>=0&&l++,r[e]&&(c=Math.min(c,E(t[e][0],t[e][1],t[e][5],t[e][6])));if(s<iT*.7||o<iT*.3||r.slice(a,a+34).every(e=>!e))continue;let u=l>iT*.5?`sembunyi`:`lihat`;for(let[t,r]of e.momen)n[r]&&t>a+8&&t<a+iT-6&&n[r]>n[u]&&(u=r);i.push([a,u,n[u]+o/iT*4+(c<5?.5:0)])}if(!i.length){let e=null,n=0;for(let i=0;i+iT<t.length;i+=4){let a=0;for(let e=i;e<i+iT;e++)a+=r[e]*3+ +(t[e][8]===2);a>n&&(n=a,e=i)}e!==null&&i.push([e,`lihat`,1])}i.sort((e,t)=>t[2]-e[2]);for(let e of i){if(o.length>=6)break;(a[e[1]]||0)>=2||o.some(t=>Math.abs(t[0]-e[0])<64)||(a[e[1]]=(a[e[1]]||0)+1,o.push(e))}return o.sort((e,t)=>e[0]-t[0])}var sT=class{constructor(e){this.g=e}async mulai(e,t){let n=this.g;n.ui.lupakan(),n.tlp?.henti(.4),n.suara.hentiLoop(),n.ui.hud(!1),n.ui.tirai(1,1.4),this.d=e,this.akhir=t,this.teks=await rt(e.rekam.s,e.rekam.k,e.rek.ke+1),pt(`diri`,this.teks),await new Promise(e=>setTimeout(e,n.cepat?200:2400)),this.cup=oT(e),this.cup.length?this.reveal():this.peta()}reveal(){let e=this.g,t=e.ui.L,n=this.d;this.n=0,this.t=0,this.pk={},e.keadaan=`reveal`,this.bayang={pintu:Object.fromEntries(l.map(e=>[e,{buka:0}])),lampu:0,nyala(e){return!!(this.lampu>>e&1)},pemain:{x:0,z:0,y:1.6,yaw:0,pitch:0,v:0,sembunyi:-1,tenaga:1,senterNyala:!1,senterMati:0},ia:{ada:!1},punya:n.punya,catatan:n.catatan,kali:{},babak:1,tekanan:0,keran:!1,mcb:!0},e.ui.tampil(V(`div`,{},V(`p`,{kelas:`putarJ`},t.akhir.malam),V(`button`,{kelas:`luar`,klik:()=>this.selesaiReveal()},t.akhir.terlewat)),!1),e.suara.datar(`putar_ulang`,.7),e.pentas.kamu.p.x=99,e.pentas.pasca.u.gelap.value=1,e.pentas.pasca.u.merah.value=0,e.tangkapan=null,this.ganti()}ganti(){let e=this.g,t=this.cup[this.n];if(!t)return this.selesaiReveal();this.t=0,e.ui.tirai(0,.05),e.suara.datar(`desis`,.3);let n=e.ui.L.akhir.pikir[t[1]],r=this.pk[t[1]]=(this.pk[t[1]]??-1)+1;e.ui.nanti(1.1,()=>e.ui.kata(n[r%n.length],4,`ia`));let i=this.d.jejak[t[0]][11];B(`#hud`).classList.remove(`sembunyi`),B(`#sentuh`).classList.add(`sembunyi`),e.ui.sasaran(null);let a=B(`#tugas`),o=e.ui.L.tugas;B(`#jam`).textContent=ct[i][2],a.replaceChildren(...[i-2,i-1,i].filter(e=>e>0).map(e=>V(`li`,{kelas:e<i?`usai`:``},o[ct[e][0]]))),B(`#petunjuk`).textContent=``,B(`#kertas`).classList.add(`tampak`),B(`#kertas`).classList.remove(`redup`),B(`#kertas`).style.opacity=.85,this.yaw=null}bingkai(e){let t=this.g,n=this.cup[this.n];if(!n)return;this.t+=e;let r=this.d.jejak,i=n[0]+this.t*10,a=Math.min(r.length-2,Math.floor(i)),o=Math.min(1,i-a),s=r[a],c=r[a+1];if(this.t*10>=iT){this.n++,t.ui.tirai(1,.04),t.ui.nanti(.18,()=>this.ganti()),this.t=-9;return}if(this.t<0)return;let u=s[12]>=0?f[s[12]]:null,d=e=>s[e]+(c[e]-s[e])*o,p=this.bayang,m=u?u.mata[0]:d(0),h=u?u.mata[2]:d(1),g=d(5),_=d(6);s[8];let v=E(s[5],s[6],c[5],c[6])>.8,y=v?s[5]:g,b=v?s[6]:_;l.forEach((t,n)=>{p.pintu[t].buka+=((s[10]>>n&1)-p.pintu[t].buka)*Math.min(1,e*6)}),p.lampu=s[9],p.padam=!!s[13],p.mcb=!s[13];let x=E(y,b,m,h),S=s[7]+w(s[7],c[7])*o,C=T(y,b,m,h),D=aT(s)?.86:x<5?.3:.1;S+=w(S,C)*D,this.yaw??=aT(s)?C+.35:S,this.yaw+=w(this.yaw,S)*Math.min(1,e*5.5);let O=Math.hypot(c[0]-s[0],c[1]-s[1])*10,k=v?0:Math.hypot(c[5]-s[5],c[6]-s[6])*10;this.lk=(this.lk||0)+k*e,this.lk>.72&&(this.lk=0,t.suara.datar(`langkah_ia`,.4)),this.fj=(this.fj||0)+k*e*4.3;let A={x:u?u.mata[0]:m,z:u?u.mata[2]:h,yaw:s[2]+w(s[2],c[2])*o,v:u?0:Math.min(O,3.2),jongkok:u?u.jenis!==`lemari`:s[3]<1.3,senter:!!s[4],lihat:null},j=t.pentas.kamu,M=s[4]&&!u?{p:j.ujung.clone().addScaledVector(j.arah,.14),a:j.arah}:null;p.pemain.x=y,p.pemain.z=b,u?.jenis===`lemari`&&(A.x-=40),t.pentas.gambar(p,e,{mata:{x:y,y:ot+Math.sin(this.fj/2)*.02*Math.min(1,k),z:b,yaw:this.yaw,pitch:-.03,roll:Math.sin(this.fj/2)*.012},kamu:A,senterPemain:M,senterMata:!0,ambien:.3,setel:{...t.ui.setel,tambah:1.35}}),t.suara.pendengar(y,ot,b,this.yaw),t.suara.jaga(`pita`,.5),t.suara.jaga(`napas_ia`,.5,{r:{x:y,z:b,d:.3,lp:9e3,n:0},y:1.5})}selesaiReveal(){let e=this.g;e.keadaan===`reveal`&&(e.keadaan=`akhir`,B(`#kertas`).style.opacity=``,e.ui.lupakan(),e.ui.hud(!1),e.suara.hentiLoop(),this.peta())}peta(){let e=this.g,n=e.ui.L.akhir,r=this.d.jejak,i=1240,a=V(`canvas`,{width:i,height:900,role:`img`,"aria-label":n.peta}),o=0,s=99,c=!1;for(let e of r){if(e[8]!==2){c=!1;continue}let t=E(e[0],e[1],e[5],e[6]);s=Math.min(s,t),t<2&&!c?(o++,c=!0):t>3&&(c=!1)}e.keadaan=`akhir`,e.musik?.henti(2),e.musik=e.suara.datar(`musik_akhir`,.7,{musik:!0}),e.ui.tampil(V(`section`,{kelas:`akhir`},V(`div`,{kelas:`isi`,style:`width:min(860px,100%)`},V(`h2`,{},n.petaJ),a,V(`p`,{style:`margin-bottom:8px`},n.peta),s<99&&V(`p`,{style:`color:#8d8a81`},t(n.papasan,{n:o,d:s.toLocaleString(document.documentElement.lang||`id`,{minimumFractionDigits:1,maximumFractionDigits:1})})),V(`div`,{kelas:`tombol`},V(`button`,{kelas:`utama`,"data-awal":!0,klik:()=>this.lanjut()},n.terusPeta))))),e.ui.tirai(0,1),this.lukis(a,r,i,900)}lukis(e,t,n,r){let i=e.getContext(`2d`),o=n/17.6,c=e=>(e+.3)*o,l=e=>r-(e+.4)*o*.98-14;i.fillStyle=`#070808`,i.fillRect(0,0,n,r),i.fillStyle=`#ffffff0b`;for(let e of Object.values(d))i.fillRect(c(e[1]),l(e[2]),(e[3]-e[1])*o,(e[2]-e[0])*o*.98);i.fillStyle=`#ffffff40`,i.font=`500 21px 'Barlow Condensed', sans-serif`,i.textAlign=`center`;for(let e of a)i.fillText(this.g.ui.L.ruang[e.id],c((e.z0+e.z1)/2),l(e.x1)+34);i.strokeStyle=`#8b897f`,i.lineWidth=4,i.lineCap=`square`;for(let e of s){let t=e.a,n=(t,n)=>{i.beginPath(),e.s===`x`?(i.moveTo(c(e.p),l(t)),i.lineTo(c(e.p),l(n))):(i.moveTo(c(t),l(e.p)),i.lineTo(c(n),l(e.p))),i.stroke()};for(let[r,i,a]of e.buka)a!==`jendela`&&(n(t,r),t=i);n(t,e.b)}let u=t.length,f=performance.now(),p=this.g.cepat?300:9e3,m=1,h=()=>{if(!e.isConnected)return;let n=Math.min(1,(performance.now()-f)/p),r=Math.max(1,Math.floor(u*n));for(;m<r;m++){let e=t[m-1],n=t[m];n[8]&&e[8]&&E(e[5],e[6],n[5],n[6])<.8&&(i.strokeStyle=n[8]===2?`#e8ecefb0`:`#e8ecef4a`,i.lineWidth=2,i.beginPath(),i.moveTo(c(e[6]),l(e[5])),i.lineTo(c(n[6]),l(n[5])),i.stroke()),E(e[0],e[1],n[0],n[1])<.8&&(i.strokeStyle=`#e2b65cc8`,i.lineWidth=2.6,i.beginPath(),i.moveTo(c(e[1]),l(e[0])),i.lineTo(c(n[1]),l(n[0])),i.stroke()),n[8]===2&&E(n[0],n[1],n[5],n[6])<1.2&&m%6==0&&(i.strokeStyle=`#c0392b`,i.lineWidth=2,i.beginPath(),i.arc(c((n[1]+n[6])/2),l((n[0]+n[5])/2),17,0,7),i.stroke())}n<1&&requestAnimationFrame(h)};h()}lanjut(){this.akhir===`berdua`?this.penutup(`berdua`):this.pilihan()}cap(e){let t=mt(`cap`,[]);Array.isArray(t)&&!t.includes(e)&&(t.push(e),pt(`cap`,t)),pt(`simpan`,null)}kaki(e=!0){let t=this.g,n=t.ui.L.akhir;return[V(`div`,{kelas:`tombol`},V(`button`,{kelas:`kedua`,klik:()=>t.keJudul()},n.lagi),e&&V(`button`,{kelas:`kedua`,klik:()=>t.keJudul(this.teks,`sendiri`)},n.lawanDiri)),V(`small`,{},n.kredit)]}pilihan(){let e=this.g,t=e.ui.L.akhir,n=this.akhir===`tertinggal`;n&&this.cap(`tertinggal`),e.ui.tampil(V(`section`,{kelas:`akhir`},V(`div`,{kelas:`isi`},V(`h2`,{},n?t.tertinggalT:t.pilihJ),n&&V(`p`,{},t.tertinggalS),V(`p`,{},t.pilihT),V(`div`,{kelas:`tombol`},V(`button`,{kelas:`utama`,"data-awal":!0,klik:()=>this.kirim()},t.kirim),V(`button`,{kelas:`kedua`,klik:()=>this.penutup(`diputus`)},t.hapus)),n&&this.kaki())))}url(){return location.href.split(`#`)[0].replace(/\?.*$/,``)+`#k=`+this.teks}kirim(){let e=this.g,t=e.ui.L.akhir,n=this.url(),r=location.protocol===`file:`||/^(localhost|127\.|\[::1\])/.test(location.hostname);this.akhir!==`tertinggal`&&this.cap(`diteruskan`),e.suara.datar(`getar`,.26),e.ui.nanti(1.3,()=>{e.tlp=e.suara.datar(`rin5`,.55,{telepon:!0}),e.ui.rin(`rin5`)});let i=V(`textarea`,{readonly:!0,"aria-label":t.salin},n),a=V(`button`,{kelas:`utama`,"data-awal":!0,klik:async()=>{try{await navigator.clipboard.writeText(n),a.textContent=t.tersalin}catch{i.focus(),i.select();let e=!1;try{e=document.execCommand(`copy`)}catch{}a.textContent=e?t.tersalin:t.gagalSalin}}},t.salin);i.addEventListener(`focus`,()=>i.select()),e.ui.tampil(V(`section`,{kelas:`akhir`},V(`div`,{kelas:`isi`},V(`h2`,{},t.kirimT),V(`p`,{},t.kirimS),i,V(`div`,{kelas:`tombol`},a,navigator.share&&V(`button`,{kelas:`kedua`,klik:()=>navigator.share({title:`KIRIMAN`,text:t.pesanBagi,url:n}).catch(()=>{})},t.bagikan)),r&&V(`p`,{style:`font-size:17px;color:#e2b65c`},t.lokal),this.kaki())))}penutup(e){let t=this.g,n=t.ui.L.akhir;this.cap(e),e===`diputus`&&(pt(`diri`,null),t.ui.nanti(1.5,()=>{t.tlp=t.suara.datar(`rin6`,.55,{telepon:!0}),t.ui.rin(`rin6`)})),t.ui.tampil(V(`section`,{kelas:`akhir`},V(`div`,{kelas:`isi`},V(`h2`,{},n[e===`diputus`?`hapusT`:`berduaT`]),V(`p`,{},n[e===`diputus`?`hapusS`:`berduaS`]),this.kaki(e===`berdua`))))}},cT=[`1vVNLi11FEK6qrn6f9-Pee-55JTPjjGYyI0McZ1CcSJAYgiEQjATcGFy50KxcBB8bQQTFTVyLG3-Ee5f-CH-IC-tmcEhC1lZzuk9XV331dVU1IvxEEJTNEp9wTewcOmr1VqzJUZ7SWltfUqZapZpcX41MqbHWqypTa5sHE11ObUlrJjaaeXkYdaEMO1RDbtI0d65kZq2M1d5zumBlLTMRoaunPfYpSSAXTU6YoSFrFKmmMJ7RG-1DIE1KJqTK5KomiZzYhVOayWbonSKnUAhpm4intoYadZ3fKKql1otu2TWGE9bRsjmmUhlShMgKFZHTsrTYUCroWqkYODYu-wsBQAO80lIIGRAwuFNRKfmoWO3SbcL0kRUrjaYKt8XyyF728fGSAZHAfXKLqioUVNbaiotJLtEeymWGW4D7-3cFeoNkMuOapsqgz1Fp3KADO3YPklcBxrul2tPbmCUB8scInSeJPVUkRqiCrDS8R5ud0CvEr3ErwvlE-ZMRFwta7d4YEsDLY_zsKTCcOTgXN1ULmssW0t8RwSRMZt2QsDnbYvDwDfAUHGWGBZrl6j9ozNs7CMeCU-zSRtn9IWz9gUfwT6QAcILEV7MCaPUPvpuQ2pBKH96J98f7eOmMwNy8EX7BgCU2UH8nUZcf2wgZF7_hR5lYO3dqnnJT3dG18v2vIsOybHlhso2yPNL6ujhRtuPc9-gOcVt5WPyKat6vFaxXV948JbD9p_mxQqyv5Z8rhEA731K2Zj0D7ZwOxalB6DFkTRMAy5SunCfjUYvnP9lZklHMJBFF93bZl96_Zr1V6cF2rwv6m9BCfJ2qTBhVZ7RFoHuwHYNqxjXoSY3VCvtkVNPCTvNqttO06KWHaq8BtZRJx7mfJZvDrAONYYRpAmlg5aCb57WbexhrlMZwaNtGGnS0I8_GbcLAeuibeTQaIaFBmY3rSLhaSr5ohLEV9AA10jBxcDDNSNrNExGnXiggj2rZQq_RKgry6NQAw7SkeQV2NaNONl1UMCzixJDWMoQmDzaRBh-mDiZQElCKOAgVeXIgb1SSNqtgZttBHeFCCP4nEYL0fEC-mPm_zbMnz2le4vSC0Etu8qwZX4DyCyddDvAAoXHwJzI8IYc_SzdWDu4ZWEXQnh8GPmHYinAQ4esIH2p4x2kp1AcRDi18EaGL8KNK4J6gOfjyrX8B`,`1zVVLjxxJEY7IiMysfNSjq6u6q-uR1b07Y8sz68X22jNer70sMvLuCqQV2EhIK4vHwsIBs5eVACEhARIghLRwgCPcOPELuHPjxo_hSvT4MWMk7mR3qVKZEV98X2RkFCr4JYEnUxTrSM7WhfV5ryObJXMZiTmzxpmQsyXrDLNdFORoQQvXxEiVKqqeHNN2NCYzxFvPTEWMNmsyFRzR8VKV0VEeMHDMlmrl2HCXcSRbZtpRvTYm15xF1ipzpbPeUKkLs6CVC5R7nSsidMfbg7ZmieQUa2cpKtLOe6XQtNvtvE27tdaz1jow55qMaoWUMVwYMuy81Uo5YvKGMWtmse-todxYy84YWjRkmQVtrciT0qSZ2e3mzzmZmijEGB3rinOyDQXMTC1e99adjM06GlJWNLR6Ybxd14eKiSW2arEhxcIxO95tZ4l61XvJKHF0RqhKPo3S7HculP9EeDrC4asIBysw5Nrduwq_ftesCgBTcfZed0kBkMNDgPyWm-39CcHYN0lWQavizzhWSbUL3QYAdwqwko3s9Yplm3bXXbzB-Gp5dcOgwB_UfNTcqY8YplMXst7jxlrhpJGNhyrVjwzuvmGvHB5rgPqmm1y-p_dtUgqyQkmg3fLhclGlvtvjPR9ofyQAZ9PqIHvEyqdRdsPQ0vEb160sN4t8y88dViJ7t-g2b1GVAcRtU7-dsajEvD3lVXF52Btd87VXoNT9KxpN-k73QPDDKQkfdHAeeRAsIbdXC2YBWLrS3jMG3oCieSW7wFEPsVbF-iuqKQaHqetjMp0S1b_RuCgf7mGviGh1onh4P4THwfsrOcsh7G4dfmFyS4mTmj0cQvFx9dUDwHfLD8JDhHi7iz_-G8YFNdj-A--tN_mbCJ2Y-hsntbzs124B3P2iudncvfRpZKhiptr8MgmilO2Tz7AUo9W1L3eJ1fXHt47fyu1lVPGo-gUe3TSA7amSOthruP_J2qrVjVgTxPYjqSi4bRpVvdA4jn_CraS-K2AgbT-itlxsJIzvgL954iuDOenvnobymf0rfQFq27Vf-vypARW3UIGJv0U9PNlwU5Q6O4uqneqUqh89YJNZIrOvR7ejq_tTzBH0U6xdLpkfltDK_NLv8YdKHw_bO8VQ0mcKmgqqCzxvn8SolP7W416Ev3Zt7Nms7qiTd5ScEsxdMTBQ7KT6yg50GsdxSAxpZDe41DEqGrhIKXQjajOOOk9MMME6d5LQlOT0Hfage2C0G5_yaQIeE0RGnfE8TRsLuuN8GtXkN1puhp8tDAIwe2fA9tNkKujNIDRS5pHnZOaNiaAlHQWNrOJaWa-TolT3SMrNMKeETrb2v6mbx5QJwKzdILUpXWgNaQ3DPJoZRokgvObZzMunDv2kVet1mKc0--XeA6ZpNg5Jo3bjKtUjJ0zzMO-pTTT2a92nNOcaRVU-r-ZULPJlXhe9gEvpQV3GuQ8gwdbKT5N0hDR3AjpCrp5xXJHBRHEeVmkt4h3QOBLM7M_v1vnd-T8a0kj3L7qw8vy52JH-N3e-4MPPYFC92OP_tj177IuYfA7y0lDqgtPLIPwCZv8_Z05nPPkl6zOUI7mfv0YE6Y5_R4Z_YYY_BfNXaRh5Br9CA7-T1U8DlAEyhz_x-JqG7we5p_xHDPCh559lUqr6ewFGhw8C_MDjjQAfB3jbYQzwxOMHAQ4sfBhgE-APKsDrAT6RZuLwL8rjKsDP9x-mDP7t_gM`,`1vVRJrxVFFD5TDT3dvn277-25-wIPkfB4wHtheM-JSSCCkpiowSiJexPdCe4xhMSNiYlx5UY37Nz4C9z5Q0z8E57mJsaH4tLqTqXqO6fO-c5QhQx_EARChiMnJmN2RJbIRGydcTajIhLmgi1SwY7FeCOpePEmoqQOxRphQ8J2mxJXOJmRo23vIgnEo6EqXAbSBuQtucCFbDOxhAm1Qg7JkEEWTDEgZpqxhEUgTHq0CHieOispp4vAZDYxjDj96szHbJNUKdJCosRJKDGKnywQGmUouSHiDWCYbR7oKRETo0KWmBh1dooyK-TUqIJCbFzgIz0fODLJFBNzVCXsTRWFqica9lbC531h2DvDRV3WK-8DPZ2y-o2JM6skl1hM3NR6dFLpkkbq3UJzR0H6G8KzgekSTYaxnwkByATRdVBdmn8pgMFD42i-hj67lu_V2NzwuyGKjZsYOMvN6PbVzuJ18dNBX13gM6ZEp2vu240HE6TH30RAej_8ChtNRtAHSxWZz1jrgrPvEV06pd2dzCZbn94nmHH28Re6WVNYO1lYyHAvPa8tcPWyn29J2NwgKK8EBuv9_IhLcyzmdqjeJTH5xaUC2XwWTnxmxWy-2tFsZOfyI5xjQ-HRrThWocn2g2MmbWkRzmbrl7a7opvDkYlunY5ptofg0uY7PBCTnijrvXyTLLCLqqDNkpIoSXFexJ4QSD-EpwiJ8XcWha9AQzT5XT67A1QUmp7HBvIA05uYlRAwoN-K1ZAFHE_zveQR3qzz6KKGLJcWO36GINntjAP0q_DWT3i9edljgjLH4z9S9IqqzW_EZ7XLTt10MSRQzH5ALV31M16wEz08ec2lH2QQiriHqNRM4kpZ74SPUc6E66PzA1O-8Qhfq_PglJvKRMc0crLraKocVAagCyXLs_jOExwEbnN3OX7gWRWhvMvrtyx0s1hjLNl9gkaaOxMQ5soRIEFcLqMrGA7DrqdFpXGneIbTJKO4OxBVnGvDmRpPj1fSNINBfQoHNYe7BPPd1YVtcUHmvTrYjODc8TbZLPf2Hej94NX6HTf-ijiHFC7BcCu8L7S4CqHWwXqYOpnC-FUC24B00DmMu7br-tU4ou959OOgWakttNR3fYWin2nKGkSqpoJ-HFqLItz3dbvShJC2DvRa4TYf6mFc6G0GWYiBEa303EdgxqHuOmUGgzpqxx7Zjz2Mi6ZiAWNhbC3odR-S3gBxP67aYWwhjiookTz0Ky2SPishwqgEyEI5NmMNFEELroOh7KRilMEGz4CxbAHjvumYW4ChqUbo0HbDSlkiYQe9Qv2k2NedNsQIhkuqlyMGGpPmG2ZVp17avh4NdYg599DH2EuBkuT69YUSgsiMzaDmMUbzrDWINdZ2hGoJYvUSjNCbdoDDg-B_HbKZ5K_1CxVFpgn-XVHgsOD5_eGt_AP6T9fPDXpRiqYwJtlhuf279T4FeBth6eFzgW2QA4_vgf1dn6HMwwPtnAi0I3_RF-GegUWkz1IEd73RVrJgnujmW3LwUQRVBF8reCIQieEbxc-qcQ8fPv0T`,`1xVTJjhxFEI0ll8rMqurq6tq6a-vu6RmPx0ICYcbYeLvY0mDLwkIgBBLLiUVCIAEnfgD4BJAQF4T4AcSJCxInDvwAV36BK9E9NgPIQtzIOmRVxIuXL5ZKVPATgdOGQmy00RRpo0w1LzCoONNTpTURs9Im015P2JtZZCYRE2uygebkybvIBRLchDzPFGttvCF15JppZJxTxME4DpnmUpfzKeuJspyQSTWqch6xUS6yzORSXWtfsGdKO2TyyWZYjsthWYspr2bKWR2TZlSmqE1qgo45ZUI7rIfVsBxWG9YrRcYYUVFoj0RB-2ApylkXTFahMcSSDllJVbJy5C0RWWF1xlLgQFZXlbeqIX6qEDUcsaJJPW-aOpFMSE9mNkoNo6jAjEX1haiUYqRsJj8jnK66XmlY5oa2H3m8Ae_zDlwyDWjWbykcX9NBPBgArcRQcJ-iMBFojZYhukrbyGK9aA6jHQewjgBM8SxBcueF02PK6XjDAr7kl_dytSA4h6q6QudmU7SOsuE2TW85tgDBwZ8rqvIPFUwv7a2et5BFhZj8QjHlWgfUZzilqjxeyBEf19uv2A_5geriQ9py8V7C55-crXDSq8N4OIgLZRLIKGFxpmvpv8puqq1u3K-_QHcqNz2uCnpA38Q-XYh3f4tJ6CCCJAlbGGoGZvhEQ8vJCULZMyCsG5BIPJmfcP_R1AFKF-qxvIAUHxY3xbV55-lCCqUfu-PeDLcSDcfX75rNOn4xvh1xi1yuLp3fqaOLR1cVyLxJUtn1nRx8z4X7JcbGts_0LCL62fkQyyhE6fXXN19hLHFmEt74EbmhswpNbrgnEJRfbG3baQA6ePXo7ua59ltcueQMmG1-w5R7WPvHT8P1rf6y3bd7IB0Fs6z8leNIVVnG81pPiVbvuslBZMPMquEYyd-Nj9Qurp1ctrtSkgeYPqgqXGy8ShUkayHnEXMCytLt-GQqp_SAwCzk8JpiHmFoygGSPGG9ADeHBZD8h4R1BWAdSPuToRp1tyAaClRjZ7qGZmBxjgQ9DEU_73s_9JqgS8sccdTIGoz8xYOJx9mE1Th0YwsMTQTtLI1bmPcmkGKcW7QQK2h70R8NGXVq90h8B2mh2rIZuS2AMJ42MC6slQQZygcw1VEjbRNYN44iaejJNJJ9z2JIsC94gLEj045dOeIoXpkkP7QtotxnXAFKDTXk6RDTOPZQpGMzCq1ys2SW5CYDjW0VxzHMALGvxxFQpHYpilmjP2sn_GUG_udFj3z9-5K01X_BncH_uandph4p4F_ojNwhD6MewroU4B5CEsF30o_vMcLPZT6vIaQRfI0GfpcLUTn1i2zXvNpT8IqGlwPsO_UNefUlRnIJ6g8CHAe4b-HtAPMAP1CA94U7gs9-_QM`,`1tVRLbxxFEK5Xd8-jZ3ZnZ3f2MTPb9tpebC-xnACOJV6RQiAgIBwSJCQUcQECEhwiokhcwiEHBIIDiEjAgSNckJDgN8AFCfEbOHAIN_gB1NoGAljc6Hl1V3d_VV_XV4MGfiaIjeUksoYkM2z19lyvcY-tzbmoyZvUMHWI7YCiMSW2n0tG1nVPZLHvJ5F2Z0Mmw2yZSVLizFlLUckFTR2nTCSuQGQ0fRK0hHE1Dz3SjVExcH39UI-d8WStiRL1Y4QlIiI-fAxadEYnhTKrUxqMsSblFJmRCVHIsdhBJJwYExG7Qrx1CeeJicl540i4YxXMcEKO0vGsljWSktwIpWByG7GLBo68WO5Sfln2qtjm0uub4WhoCsXoFjkbZFEMxHhzZNhEM8pYQ1JsT5giUop-gEoHTczUU7iyS6LTSRJTp_M9wkEbD9MhrCQ5CYDd73avRrjxnFu9puBw1M4BVYcDAtp5FUBkwDqyc5_nM8k2Ouq547LTIbbLXc6-j02Pci_m5HtoIILqilvlBzE9AJEdHAeElcukS94QCE-lCGksnA63FpRXiYU88RGgW43PugXO5ysjAkTfH5evGaBH5EkaDNNVg25L5l07u6JA9xJsZDGCGysvfhiqbREQBanBSqxec7aHFCbAA5TeMn5NZXedYF1wsFa-wocn0tu1R7wPOBcwUqDNblcVoEMs2hNQfIoMPTE1V97fRK9Z4HtwA7Dj4qxjBhhpOLaXT6JKURJ420CNxTkej5c-enOyBMXX-CumJ5m6897VW-ifIdAzA1Nu3chOf4kO5gLVswKJQuxffEdFJbC4jZ9hRhEw513fPJF0z69vbib7lF1LP8YhgdPK8LdQuDXlJTtJ1NMBEw52ZRugfTHbus-cQEimamz2HuXVs4ss15R4N6mob-PypCF7fj_tQGZgs8n7Sf4B7pXlWgQymhBpfVU8jgvzshtmC4SZaO6GF-5iLs5BteNPXZztuIWL11XqRXu9sy3LQx39hmbxE8ruF4hrP-Cq3bxJDygvVVVawvaR0MKlwWEGwnW2u69fJU0nZjn1qKvGNo4boqq9fzEcbqy-i5mqKeo_bc_IbYQcZA_Av3nKnyG1ku09RORf0iRMpIFJAhJiV4dGtagB1YA2RpkCIUQjwGpaI06DCi4uIwOhVZ1GRQgy4XqAoWkAJTXAMAZN5DQNkDG0YdqMl6WcYGhHNEEbQQhQtNyQzg5ClXtVSdvCtB6GhkOEMBkRktGUsIwBpm1dAxMzx6DEpxVKGIECKlloh6FFG9rQ9lV0GmlDgX3b4sBpYOrCRWEaxo5sYjCGSY367_BN3kijilfCHtiri4ECYplibDWqMFYtl-rOVB7LrIxgOu1DgDhT7_VUW9aKaki0aobQClITmlb51aE9kNHy1Qio3v2wRZ42YTm8sxH8T02Wlyy_ejP8Gc6xSw-fo7fIX-Z_LoB_zf0nphx1lyzpD2Q5bjcdfxD2Dl8HAHdslb8FegzmTCv1MYQighcEvsUIv0METeIvCOIsXEghj3Ethc0U7k7whoDqfZLCbgpvabE8H5kIzI_aW4vlciLnU_hIfzOfqGGUwueUQjeGxxP4ED18syzECL66_js`,`1xVS5jh1FFL1bbb13v_31UuM3M7bH9ht2YYRshGwJY6MREggkI2QbCSMLAgIk-AQCAhJEAhEfwG8QEEHKnxDA7Tc2i2QQGRV0Vd86dfd70MJvBEEoUB4CpdIYcs4XoUomCeVS7TvOxYhnL558JnlqHJMjEmaSkDqX5YVLk4zs2olN2ZFnocR4npI7LqRiNgp2ZHJTlkLEpqTW0axpVG-tOsQSIxOiXx7EKVlvJCRSeT2xzLgZNbBVHejKftMweXEZVSZjyn1GJnDSqkeIhtQlodwSofqALj_f1taK2IzYsUZJKTI7Z4xD9YrYJ6TKbaMiMba2XJSo8bP1GrBvvMbujMuEHNpKvUjGyK1kSEb_yJk1--CtaYItrFyZ6gM7X6xWi5DZaWDPtnKiJhDVNUI_bPas5jGTMSdi7YuemvJHhIeLtyUuJQOQS69fJkxvhQC-uDlfkym3syMOFhRri2QQyF0ZQomAhy-9Ykgfu5r98lJBLiUiwOPsRASAtBados8gzzCNp6bouNJvZpcezOKo3scptgbK3Z0BXOHx1WRTJJvjZk7h_Xu1o6JLGuIdINE0jpsmL3tNfe6fMxMG74CaZoCZnrGeMFmg06Aq79VicUG2uak_ZPGVTZo11P1kstjm065YKnCYaxceBrVAmqRqTZtqT8Xp85M6TPYXfE1visEzdASFBwx9kMKfH75AC7AfAbB_db9GoOxkuotRcv2ErTl1eUisOVPiLkLkFUCTdJYg01RTBp8bqFMMtxD4KY0kOSCQxUVVQzC59zMehVUogTTt8-z45vLk-nDBY8tQVYKzZ15GvrK9eO5lpuTgG7yw7J7WVr3ULAV7E95NjxDqO9qJCH6eDCfD7bemu7yEb_FcQHiwCAJMmwKpkkLA7vzFfCysqd_ZOp23FOhAmxXsvDprqx3A-eMlUXJ3uJHtqkJSvvAd1te8CU8EwoCjEO3Bk7Y4LcJqMUNwxoKrvDmCnXS-wdlFhuLGfcEw0XBnk5z23tvI6F67oAaWeEZTmlyuznZnrwoko1JcPZjdYtlMR7PFYH2S3BSCxZjb-pBHwwLtrlW218ae9qd9wMoXYC2M2mGzPEtZkXntpT2tc_KRXq1BOmgtA0_XHRqclnGYYNf22h3d2kW2phuZwrTgVsoGgrGBrl_HKBHRaQsHNdXFBKRtW6_j36sxhujaoQNGnTuGZYgrC9H2GUNL-Qz7Fc4iUNu3i2HZA2bSSe8UOpRaDINzHYyc4yIo7fA6rjGJ0im5NJFXxi2UamLvKcQ2wkDcD30XxZqoAiAHnY5JJ5F7g7BkVV-6YQ1kDLTCbb_QaRMUoxtMlJviMAOl4gWP4pkS3hAzveu7AGud_AipAY-9Bp8C9Ks-KmVzG4fWNBgnKqS2yyEln0_ySVFjzDR5-qpGWS0UtopRuaczs16UJ1tUvfMIHf9BQDtygP9pyVitcfE_ATQ5u8NjXRSRh6hHn4fwv6Hl0d3pvnsj8B_Wn9r_DU6PdY12z9T9kb7_Gt4j9DmdntsIjYcW7Nco8At6_BVB3kTIPXxq4TiFNOBnCd4ReDvIB4l8ksIbBvZ35-spPJvCYQpfoTdK6l9iCh87uJvCMoXvSbeA9xOcpTCySQraKnpW9gYPP_z0Ow`,`1tVO7jh1FEK1HVz9meu6de2fuY55tr73etdesFrOWWRwABrFGrBASASCECDEJDnCARAICgf-CjJwIg0SGSOADCJAQ_8AHUHe9QoATJ_RI0zPVVadOVZ1GB_cJgiFH0QsbjmtDEoS9kF9wRUaYq8FybSSzJdvzhlm2qHCVFYwmUkFPmOiCc6Y-mPO5DCnMXD-xNhcprSH0ikp9JhllwVkpkzWVsFPknN2UMvLoSDhkpagHixESCUSTAsXkhmK05CmbqScSod26OJ4bp8bvcGHqktVe31hGK7ZeN6vcCilhVjxi4gkK2WiIneknnE3liLiO6Axay0hoHLNZkOE8y-fTXxDOFs5yxCJvaIwTMkCTOxmsKg5gy48MwIV32S1QgMgdIZxPgvMTf0j18gRwb88JgDyLpDjxgMAb3wKUyn7WBA6-v2UB9namDuz8noECsTueIlR3pzfYldfqpwHYH1Bsl0tNtV2El18HCAntVYDsUGP9bkaMfEbV2DreJniD3cP__MwegpvNIBt9BgrDsoM2W1tAMKvTMo3Z0nbsuMurAJ5wE_1abP2aIMJ9gSpg_orGzQqEGWrE5CoYrfeFgHOcffwD7oSnNtYr84u_Ymtx-B3DTQRhRLv2L8WvKVOGBKtPNbj8CbWJgJe_QcQLx5tcQTYUyvgAn4ubUgw17_-M29Mn0ex6QCcakcfb2asTy9VUWn-F4tytGPASyXXdFs834aZmsIrsr6GZU3lWebX_CcV9guuzu3haanZ2kJLoMBHnz9hpnr7CsO0vEdh6v32Ab5akfi79gZ-hO3L2cKukAndPfFx-YKi8RXRPXVvgIXWJHar-DTjfjYNJk0GV4KEbE3QwosuUO4790GyGVCxhWLcwwKA9Hl2empRyQTcSVXVaYgZdt4C2AZWNaI8cpJZrWCvdDlgVjOvUY9aqyAhF3yk1DNKxNnDAchyQaWxgGNN6Izmz0MOh6zGYXp8kcxBIc8VKvU5VlgxVURXdMilAwUM_jtiuUPUUwPWd-qyNrFWbAZh0nDTVxg0Lch1oNV3qDTyy6FHT_7WMiubh_njOf3N7DI5k_gVM_01oTz__kbnR3nyoN9fDlzrx79Dj54SQe3hPb6WFNoc7ObxlYEdgkcM7XjzI9zqYbzEzLzp4O4cmhz8xhy8oh2MF9PDbj38B`,`1xVQ9j9xUFL1f78N-tufD9ozHHvvNbnaTzS4Km-xmE0iCQFFSRJFQFIGgASQK0kCLgIaOdEg0_AUaSiSa9BTAf6Ggo-DOzoasEKl59njs5_uOz7nv3Ise_iRIxFA2ngeiMBJviCmtM5mwCAqnnpNMmBOxMvaUu5FNgyGTWJlYJp-SqwtrU2JhCY6MJcOJuZKOjE91TlEotVkyco5ckvWlJSEvXVLbnGU-IjEFEYbd2OdM1ihSaVGIbVJm7Csvnqwnk5OMuWQh8obRT3eGVelYrKkyJvGWKPGJ1ygv5KwT4xy7hETYWKMcKCFy0wvDVpNYh5KhISlUi1EMRmWvpDhVcmir7VWMesaJ2eGMuRkpxaI-bmaeOW_mzaL2nCnpyuif1SzRelhUzPUsYskqwSl08E4cWU6OjNDIYeLDaJzyaPQrwma8GhxANQXF0KfqowwmpkbjgNhLcbu5KADhEcCFu7oi4oUaoSiuHVrvAchS1c6WAmbrcmIw0VBAECYat01mdx_dwtXqFPcykB52n0CKcUVgFvO7JeenDAzURvyajys7wAeHheJUO0RFtno3I5x8xcrn0pELG8ZDOl-UgJonWqyfVztvEHhEsL4aYBfXSLNpQzCZTJItoM2qsbXgaj6YCMj0xIb66harANtk2RX9noMXQ5rigXLAxWNz-szIZ2-IodSrGvU1RpegBXMBuVMDEDzQwJExYYE8odV4me35sS6xx0qEcXIq9KlqdcnbCEdrRLlGSkZv8ls5jNXHd2_Udx4v6lCGUkVIC5BuvpurdJHZcXb4HQrs3c-8WmbNhzjWd7Y0uLtxb9KVAay6b2JgtV1cE_oFv0aVTTj_SbOy-37QNUjtfcDN7k-zne39-5nswnZRxOuf3hsprfxSfvm6Cb1DssfT1lfvLUXOMk8wtARVWsA8JKri0luhu9EF3jmsmGbVodg2cwuGcSXlJybZrDrZP4TdbzE5CAqzemW7PjhylJ3SHx_vC4zOpX74C4u99f6Prm9yfrXkM6eGx1Z9E0vw2_qZKZY4fVMZVrqp-IeiFeAPyVbLhyc7sz2bVa8TYPkjvmOu3Hz4RKB4ov5ruY_zAhi61MalDNTnrQVmF_slmA7cIrad1lEAjjHU0ERMbR2rSD3aodbtmIE2qx5cJD8slxoVzcxBGx0hL5rFHGRWDT1IB3GQyNZBn8-g64qGnI-90pSlxLbtLdhY133VAY8H31Gp9cvQ99A4bV9gGJaxj5jzUpZqE5dC3i7ZxKBMelNpbKcSZlGMzQRbYmfUSy5iNwjUvX6l5zn0pYplm3baIxJU78TBOtOy6l0Mc4XeHFpIYpZD3qagrQ2KaS_syrzMpxS1yCE2mNCg3XjZdWLXPhBnYW3P07ph6sBIh6SMoVT5as4iwmB7zdc_g-B_GWreUyvxuSmQlwWvf2eR_JKY_14mZ_LoOco5wHOR9JJ7oH-lZ8NRNpez2_W5jpPnyC-GPT9DFwuAzxAyDzfBfizwpcdnWke5hw8sNAH21eAJfpHib2qJewmOAnweIE3xezRwECDxWrzmJBFtPN9gKtMAT7UoskR-oFRuO_gwrGF-J-1LGTzTV5eC9ngAD-HnvwE`,`1xVRLqxxFFD6PenVVd8_0Y6ane6a77iP33jzkJt68RKOQhBt8xIC6CBhEjUjAlYqIO0mIEAMSyDLgwh_gwpUuxbV_wV_g2oU7T98LJoogrqxhZupUncf3nXPqYAK_ECRKZ7lVxIlTlHATONF6iwMljlm5xJDWZHzu5WhaKFuxCqTrTFviPHCrvFIeKefa04xJWaXUhHzCdCJpDbEiY5x3KVu9XSeqCtTkbLQhmidGeaom7NmrhhkVKURiQrT12rDeb6xvBccp0wiAK8feOPGmkFXpccRTKVYs-BSJGaNjbSzJXgTSVjORWGxQylWuRnlKFRWlm1CVWGNRMRlkqkUvNaQUl0LKW6sdk-fRt3PihHNPqS6dEN-lLFFG_GRH-FxW8pT9vG3aiZoFpZUX3dHWZsWFROWTnxFkYV9lBdLC1yTU1KqmcJqBynr1zIXtVIHdufi2TU-RAlAeyqtObOLTiY1J9hWiP3CRTD_eo3KaljBpdBC3ogzkfN0Z3Dp7ESE9UtIxULRQg883YNOixXxxhQAm-yEDPy0hWmWk2AlY-HPZyRuVBX_8khvK-ooCvXMs6Nma3PS3USPkANPV3MxmrS0ibk_TjTXMii0RYE6qFBQMD5HS6WfQxBPRRntdA2xfIQkshch9_aJi3pkV4eSO8nN3lNwYZnk-Y9FT6XQbmklIItvzQio9ozb8yzjbqm7pQ3xuzx9uCEEUDI3cQZqgkKQw3NMwS67jeoXjsTkD9FKBRXubJud5TBuloRIWlC4I8gvph4p276L00oFHpYu3Xsneb_cbBJW_k79-Kn-IHisoob0lOcok5Le4k0hUCBMB5NaG-3QXycN-9jW-m2SQu_wRvnCUxvBE4fLyG0wIm-pkAvlaraaPE30uJakZUV3ewTMwAlA0g3qFCsyY7iKbBWx5jWAlpep1w-uu9KOAM2GaZDtns-8xey05DT5fuPqD9KYB3Hw1-xzp6B5sbbKhkqAK0_v4LM2w_nTPyWsaM5btV2ibsAmLFIobl8PzEi4_l_9IbheyAo7TIcLJe9nhpnmAvNhQl6qQZbbH3Tc_IZjfJDAdxiZDjmawEGNult3gBD8aSBm6ZUAC9lHaDHpIoQaNhLEyizisIqi47AxbeeYaYg-a5UH2S4hLPUTQfexXANpjHKxXbY-dTYEAO1jNSJw7IZstdMemg2XH6Sr2w7KNMaa8UgefdjxX_aKJSyAJoTmBVoYaDX0T4zxtuxh73ddLsKsYK4gYu66LIgwt9Z2SxCPwsIJ5B3qphQKGeS491sEcOMjfsOyhYSMtb4fVAEpoqmmUw6FnWLFJhpEPY6ypi4PkqW3F_KDd2rB0qz6rstK3tCqksRJtEZtBcIDtAB83CsH_vcbRIuTUYyj_jGmcV-pA8UnLv_4-cfkvAZ_4_sdFf4NHTyA4uFrKFLsmI9LBI2nXL-RRPECHv8lIKRz8Ku07T9S1AN-hV19igI8C7Aa4I6pnAzwX4CkNP6HTBvQPaOFGkGrC76J3b6yag6vn_wA`,`1zVVLjx1XEa7XOd3n0a_bffv27efMeMYTe2wnjhwzTsCR8iDBXiAioSCxAhGUrSMRBBIsWEXZsUFsYMuOBVs2_AD4DfwAfgBbqu9MQqxYrDnq7ntOnao6X1V9py56-AODYxa0YiOZzBhKmWzTZYYdk5CLZhNS5ryJLmlsEsRLylIYi7zjbktZLSla9lTYJlBIreNtpDxDa0ScoPBLGTtTeeSSUrqTN8a6RAg9Se0q44siM5F2KYmv2JimdbZNGi9WOGFylm1DJtlS3Loos1SVOE5Kn3jiVF0WnPoVjCdDaOeTo5divfOJzNxQEzga1og826RitzGMrI_oRydkvWTGcmp4m2ng4o3hTU6qYSuOTCRIpDbp_sZyNBU-GMRoNC6LuUGJxAlmXZJpOJyTxiU1VZJzUz6VB7FrE6q6rtuXpsx2XWJYVozu6ORoPr7FxsU1bSKpsII4EdFzE5TEdmHX6cpJIn9HAAIQYIAKAM1xlYCOLm5UKADpTCC20S1VA7u5bG-W6wyLX5m7H6q1Jdy5BQUOAzH_yQMfddW0EQve4t65M_VM-WNJV0MI1cRWbhJZlQqB7b-tX7d99D1zcOFvgwfVzU9zT4OegEN1Ye7zQOWvW4IMw_T2GYL4Mb5FPt657Aj3Pwo7uDJfhzHP0K4TStD28XZsvFVHULPN0R2zZWg6wTeyuzyW0EeA3vYwdhulaDyNlrh4s8pclmzDayZcO30AytfLzaaViR_dSM60qBdYrG7B-lf8ePJq-2OC4l1OvoRxnZNrAdbf4Ox6K930MIUzRjhtU58K7FV9eBea20frdtOI1WR9ZiAUiMe76ao6yfKF-SsgRAT7jxCK4rsIL58jnr-ZVW5vVkRkH5af4Q8EcPsyD9n98P0VpcD8ID65l37whKBUKCVx9S98mp1pFJS-H-8dijjdn1DkTmw_EegvCZ7EA34qXz-kFJZfnP_sjd3x1qFV8q4SPvnUvyozFD9fF0T9O3eUUNl5eNt9GKpKY_Y3m4cSv6zPzfZzLD9VdMV7-8qdZ7ey4fwjtxrbkyOpd1WOkG82jz9ovjluCNaI2J3DRdiFA1_pwEuszthiQ_baa_Q7wxfbXQKC3zo2GUrzuv8Nkgdqff5W6n3pNZ5wUT3Da5Nr1u5_qILTmbZS0rUIfKsJj_e0NrPk42k86FqvQrkqefnwcCP2wNNklj2mDsdh8AtmmySd5pknHhMHe9Y01qaEGuPSD4kZKMCox5hlRlv32idG0PpmPe_Zq_OeoIOARpJkGQZIRuA4acyT5iGtl5Z5SXBYEuBtiukOEwMb7kZtHVMaawptVFCjJbGJ9bTU5ALMkNW7PQzbkExG96nnYAbkZVDmG3IgCsbLKBPFmpt5bQc19X26TDKM2lRgmTKclNpjpzFPmtNxjdAaNjxvLNMyG-Z97AclMmYmGfseyCy0YFS34-o_nae9m2fyymLCTpy2lNpo2Rk6SRczLEuwMGBaizaafJE2q7ON76jPN9sZW1lgyQ_OphEWaA2wXggcYBTY7hZJlU-aSdW2ywhQwtcHvUD2fz7k8F4D_x_45b8zeX79nI58VVn46hfpeaUrFy_ycIXi6zCsan9xqfgFFvJVbwfzGwXAHxEhpPAPZf1fMcXfIth_akssUviL_us4C3_WHR-gcXI7wDMvjwJ8HOAdA7cCfI6pksf80uF3AvzU47-1z_4eA-wD_E2vWOnwT7q66_G1AE8DXOqZKfzu8X8A`,`1pVS7jhxFFL2venV190zPdO_0u3bs9WCbxWCzWmPL9tpgyVjIBEDixJlFQIAIzCMCIWQRIGIkIr6Br0A8voA_ICUionoH4-URIHE7qKpbdc8599atRg_fEDghS6lRhpi0FXLakVW1dsKs5ruaS7Yq78VzRguS_VQluUmM5Wd2vCbSZp1zPKGIBYnMajNTRmnWGWlysuR90iuWuVNclTGWjNpJSEWuXJRoNESkIoywELlci1gqySKTN6glIu0QWs1WLBeUP5ADuzI5r5q6UkuXCtNE5kiOPyLUe6PVGtmjJmOvxqzsFE-TJ7poKaI2PIm1dsqYmFlPsRUuiSIe6nyT6yhHU66y-Q8IW1sGXzBIbUuIPPBhiZkvMgM6f19D9-a3WOD89eQ2xaOuuQ7Q7xGdAyAge2jnc1gtEQ0CT1gxSaDx5XRDUL3DgeGomAG0yU1KIfLRHCRZ2JZmzbpRl5eVm3tlqnJX4IB4sRgpSfa5q967p061hzf6CPhCT7B8rniotmLL83arm7KqQDiVpJEwrWk3tzQpzBrD3bv-luxfANMp4BdXXotubXI7l3SnlSnW8KQUrheDM6f7ZCn0JYEp-I-CqFnlgwE3g88VLB36u1it8ZhWXwKKEHc6KlPqHv6IZ_xFhmS3igVs7YN0DrC6chQz3ix-w8coIITnvsf7jrBY-dluEmmjNc9GtOrihJkcLr6KZf8U9bQxe_Txa-EIafcLlLQn08G87m_YlwTSDIpbpxtXQE5rn55NP0Fbo4ILmhi5QXAsdez6lWxom8bpe8V2dvEuC5BJN1dFFufLPSgpj-4zHVB-SY4vXWXFfXcneFHhA4V8LLL_FbP180oZ6Be3b1powpU1R8TP4l27s3syYUAwjnZE-jcEdAs8QOeQAwrqEIId462JMWPfQIBIpyzEeRcGGAjqGpGaKi4C9Rz6EqDrjA1D7JUePQ9kYnOCgwHHtkEJA0OLfjSxpo2B2OJIIynBnSbEGfTAtbQUWo6thK5pw4hKseMRxnIk6IjD2Ie2jfmGphYYsgp4tszKkC4mLvZdlIcq3ko8iE76HAbWMAJnI2oX84uFIzYwDKEfwEAdcZAE0cIwDqEhaND3oKOWJPSY8IBeiIEb--S1bY3gf5nIFuE_w8iTQU4un863G_K3KPpXfH0CgrZL-dOjo-svHE8xSU5wiPwzhxB_FfcQChvLpx8JXLP4S3wipYVXNDQejJO3EjkQ-Dn2vfEwWOVAfYcerhn4Og7xzGPysHLwagKFh7c9_IQpXD5e15HBQvbR7w`,`1vVVLqyxXFV6v_apHd1dXdb2rdp9zz32ce3JvTnRwvIZcRCJxpIeEhCghKqKJiIIYMEERyUh0FBBBB4oiiNP8AP-Agv6B_AMnDgTBiavP63YGFxxZVV3V1Xut7_vWY6_GDP7MEEzIA3kyaWPZWlMZF8yWs6HMhZKVW7AjMoxCTkzKGycWKZjEWEf8IGvFLJdehMhZYqHcLbwNS29MmRrjiW9xIEO0NimJrAyr75K5IEr1uxGpi7UhRkLHh9t5G7fzwW0TaM2pBG-E5yAsBZM3bJaid3TDQdzGGLfTimQlLjFkVikvKyNWUv2NNBAJbGlhDAXLhlzpuFAaPY0jsQkTlcxMX1EXUp2WnPPGsSs44xW9JZ-qUuPspu2aRJSA9SZsuKKcrToLLTjdqbZHt-ZtbQ1KQM2QZzGi-SH0SwyY7EwkbFDJRPIghpa5XfdI4m5wLoyCxj4f3LEqdKP5Es23pkRUMFZ6qm52JtcAbGb90lK5kkCrvyIAODAxHwCOkowAslUPGM7wJ_hyS4Anr7LzybwWCCfL5tkCoTk2CPNn-7oVdQZUCFn3C4u30hzYGMCUQ4O66P1aAd1xykn28kih4QLZ4PK5YgmL9WeSQt3trB-nsARPjqTN3rHYnD2nKQAPsJYsoU1hmJ1wvmeI7r2G7jLY8Zmdf3uvBwhDepw3Qd38m9s-8UfrareWv5SyQHqJD0wOPOobpsGVk2o4PX24vSOAxefYXYJfE1mfZDuMouxyKH6FhlZiBqzn91FJrnRrGnwr1blpFC415dcLd1bYzyfvzIkJDuE9sIvVimBVE3neAJcPXuFroHdXdBM-okgLxAxCWXZuuCsZ_oUgY_0JrYyuJ30GkAZlJIvwUwMDvmrCya4QtD7SmsWTRwcf4fJ5zG4bRVzfrx5mukF3OS67R0E5WI2Tqj66n6kk6CaEZ5dWK5bSqs--fCqy_fTbp2IV6uCTeflPLB6w5uHNNbAfv3tYJTK-YZUtfO_5RnV0Hyj15OdEVnu1GR65BwjZvDqsqr_j4178TnTN8a3u7JFz--V--Es8PD47SA--_cKuIfmipzxJdtg-rojarPY2CcNuLXltNgdFGXInY_IiLo02nwqv7rXZqE80brK9ljGclN_hC3R_xVK_uPXJQsBxnek8mV6Km-Z281sMYfSyvrQ5OoTb3wrO11r9vBZ3F_wXPkR_LttKoY9fgD8RLGB3Vf3i7dfv_4jILvwl1OZ3GFyd-cUV35338ZnpP0i97eluU6CCGm3nd7XFUixhlmqxOjwn-ua9hYb4WPee7Y3rJ905UrZDFCwaGBwIlOj6OGSprsQ4bSKJhtqZHLo4zVNjqIaJoFtaaEJsZp6H2pLMMNZRpcbZhDHAQIqrvSWalakFC9KPo4cBqlEHjgOcBkw2aDxGTHGUq9PHCcg7HV4dgBkMZT0MzdD0NoKL1Y0djsMMleepiXFucuwmM2YOJzBgTKek48xRJz5QiXXo-9bsWpks9J2WVU3GmDP0UxxpVhW8GSHXzgYcNH5pDJZ5mQ_UO4bJwFK7kQZoZu0VGmMHLUwYWHVwA5zBPMS2547t3MNuTKtVjDrWLwrTddrGU6-B-QZgHiG21zjY6q_5ZUg12AARpg4TGObYze3l5PC6Cee202zCxFOcmOrExHDTzfuD7P9wyN4ddqL2-Z-uRS33F-0NxP_OefGQq-up3vQUDdqJ-3BXVnSD-oTn0lCuOORjSuV6-fr9mo1uRMm-2ZPbx487umu_hpB7-LXusl-gxz8QwtrDjy18KYUfBDlP4SNM5JbAG2BfCfJz_ff4QD9FIj9DA9_wxoP5fgpHKXyIDv6oS10Kf6Mgv1e3xyl8MYN_YJCDFE5T-GEiX00BM_jNbqh5-Mu__ws`],lT={daftar:`daftar`,keran:`keran`,kunci_blk:`pintu_blk`,jam:`jam`,telepon:`telepon`,mcb:`mcb`,keran2:`keran`,laci:`laci`,periksa:`dinding_daftar`,jendela:`jendela`,cari_kunci:`kunci_dpn`,kunci_dpn:`pintu_dpn`,lagi_dpn:`pintu_dpn`,buka_dpn:`pintu_dpn`},uT=class{constructor(e,t={}){this.d=e,this.s={benih:1,toleh:.12,diam:.25,sembunyi:.5,lari:.4,baca:.5,sorot:.5,akhir:`sendiri`,cepat:1,...t},this.rnd=D(this.s.benih*7919+3),this.yaw=e.pemain.yaw,this.pitch=0,this.t=0,this.jeda=1,this.jalan=null,this.tj=0,this.noleh=0,this.pakaiLalu=!1,this.diam=0,this.macet=0,this.sampingan=[],this.sudah=new Set,e.dengar((e,t)=>{e===`tugas`&&(this.jalan=null,this.jeda=.6+this.rnd()*2.2*this.s.diam*4,this.rencanaSamping()),e===`pindah`&&(this.jalan=null,this.yaw=t.yaw)})}rencanaSamping(){this.sampingan=[];let e=this.d.tugas;if(!(e<z.keran||e>z.jendela)){if(this.rnd()<this.s.baca){let e=h.map((e,t)=>t).filter(e=>!this.d.catatan[e]);e.length&&this.sampingan.push(`catatan`+e[Math.floor(this.rnd()*e.length)])}this.rnd()<this.s.baca&&this.sampingan.push([[2.8,8.6],[9.6,11.6],[3.4,1.4],[2.6,13.2],[6,7.5]][Math.floor(this.rnd()*5)])}}titik(e){return this.d.interaksi().find(t=>t.id===e)}jalurKabur(e){this.d.pemain;let t=null,n=-1e9;for(let[r,i]of[[3,1.4],[6,2],[1.4,5],[3.4,5.2],[3,8.6],[3,13],[1.4,13.3],[5.8,11],[8.8,11],[9.2,2.1],[9,4.6],[5.9,7.5],[5.8,5]]){let a=this.ke(r,i);if(!a||a.length<2)continue;let o=99,s=0;for(let t=1;t<a.length&&s<5;t++){let n=E(...a[t-1],...a[t]);for(let r=.3;r<n;r+=.3)o=Math.min(o,E(a[t-1][0]+(a[t][0]-a[t-1][0])*r/n,a[t-1][1]+(a[t][1]-a[t-1][1])*r/n,e.x,e.z));s+=n}let c=Math.min(o,e.dj)*3+E(r,i,e.x,e.z);c>n&&(n=c,t=a)}return t}ke(e,t){let n=this.d.pintuTerkunci();return this.d.punya.kunciKbl&&n.delete(`kbl`),F(this.d.pemain.x,this.d.pemain.z,e,t,n)}masukan(e){let t=this.d,n=t.pemain,r=t.ia,i=this.s,a={maju:0,samping:0,yaw:this.yaw,pitch:this.pitch,lari:!1,jongkok:!1,pakai:!1,pakaiTahan:!1};this.t+=e;let o=(t,n,r=3.2)=>{let i=w(this.yaw,t);return this.yaw+=C(i,-r*e,r*e),this.pitch+=C(n-this.pitch,-2.2*e,2.2*e),a.yaw=this.yaw,a.pitch=this.pitch,Math.abs(i)<.06&&Math.abs(n-this.pitch)<.06},s=()=>{this.pakaiLalu?this.pakaiLalu=!1:(a.pakai=!0,this.pakaiLalu=!0),a.pakaiTahan=!0},c=e=>o(T(n.x,n.z,e.x,e.z),Math.atan2(e.y-n.y,Math.hypot(e.x-n.x,e.z-n.z)),4),l=(e,t,n=1)=>{let r=Math.sin(this.yaw),i=Math.cos(this.yaw),o=Math.hypot(e,t)||1;e=e/o*n,t=t/o*n,a.maju=-r*e-i*t,a.samping=i*e-r*t};if(t.gelap>0)return this.jalan=null,a;let u=r.ada&&r.tampak&&t.babak>=2&&t.tugas<z.pilih&&t.tugas!==z.tatap;if(n.sembunyi>=0)return this.tSem=(this.tSem||0)+e,o(f[n.sembunyi].yaw+Math.sin(this.t)*.4,0),((!r.ada||r.mode===`pergi`||r.dj>6)&&this.tSem>3+i.diam*6||this.tSem>25)&&(this.tSem=0,this.jedaSem=14,s()),a;if(this.jedaSem=Math.max(0,(this.jedaSem||0)-e),this.cd=Math.max(0,(this.cd||0)-e),u&&r.los&&r.dj<5.5&&r.mode!==`pergi`){let e=t.babak===3&&t.tugas>=z.cari_kunci&&n.senterNyala;if(this.cd<=0&&(this.cd=6,this.pilihan=this.rnd()<i.sorot?`sorot`:`lari`),e&&this.pilihan===`sorot`&&r.dj<5)return o(T(n.x,n.z,r.x,r.z),0,5),r.dj<2&&l(n.x-r.x,n.z-r.z),a;(r.dj<3.6||r.mode===`kejar`)&&(!this.kabur||this.kaburT<=0)&&(this.kabur=this.jalurKabur(r),this.kj=1,this.kaburT=2.5)}if(this.kaburT=(this.kaburT||0)-e,this.kabur&&this.kaburT>0){if(this.jedaSem<=0&&this.rnd()<i.sembunyi*e*3){let e=f.findIndex(e=>E(n.x,n.z,...e.masuk)<3);e>=0&&(this.incar=e)}if(this.incar!=null){let e=this.titik(`sembunyi`+this.incar),i=f[this.incar];if(!e||r.los&&r.dj<2)this.incar=null;else return E(n.x,n.z,...i.masuk)<.6?c(e)&&t.sasaran?.id===e.id&&(s(),this.incar=null,this.kabur=null):(o(T(n.x,n.z,...i.masuk),0,5),l(i.masuk[0]-n.x,i.masuk[1]-n.z)),a.lari=!0,a}return this.telusuri(this.kabur,`kj`,a,o,l,s,c,e,!0),a}if(this.kabur=null,this.jeda>0)return this.jeda-=e,o(this.yaw+Math.sin(this.t*1.3)*.8*e*3,0,1.4),a;let d=ct[t.tugas][0],p=null,m,h,g=null;if(d===`masuk`){let e=this.titik(`pintu_dpn`);e?p=e:(m=5.1,h=12.7)}else if(d===`tatap`){let e=[[6,7.6],[3.4,12.9],[3,8.4]];if(this.sudutIni||=e[Math.floor(this.rnd()*3)],[m,h]=this.sudutIni,r.mode===`tatap`)return o(T(n.x,n.z,r.x,r.z),0,2.4),a;if(E(n.x,n.z,m,h)<.6)return o(this.t*.5,0,1),a}else if(d===`pilih`){if(i.akhir===`berdua`&&!t.ditahan){if(!(p=this.titik(`pintu_dpn`))){if(E(n.x,n.z,4.6,12.7)>.5)m=4.3,h=12.8;else return o(T(n.x,n.z,r.x,r.z),0,2),a}}else if(i.akhir===`berdua`)return o(T(n.x,n.z,r.x,r.z),0,2),a;else m=5.1,h=15.6}else if(this.sampingan.length&&(g=this.sampingan[0]),g&&typeof g!=`string`){if([m,h]=g,E(n.x,n.z,m,h)<.7)return this.sampingan.shift(),this.jeda=1+this.rnd()*3,this.jalan=null,a}else if(p=this.titik(g||lT[d]),g&&!p)return this.sampingan.shift(),this.jalan=null,a;if((d===`jendela`||d===`telepon`)&&!p&&!g)return this.jeda=.5,a;if(d===`periksa`&&t.pintu.kbl.kunci&&!g&&(p=this.titik(`pintu_kbl`)),d===`keran2`&&!p&&!g&&(m=6,h=2.2,E(n.x,n.z,m,h)<.6))return o(this.t*.7,0,1),a;if(p){m=p.x,h=p.z;let r=E(n.x,n.z,p.x,p.z),i=t.sasaran?.id===p.id;if(r<1.55){if(c(p)&&!i&&(this.dekat=(this.dekat||0)+e)>1.2&&(this.dekat=0,this.goyang=.5,this.arahG=this.rnd()*6.28),i)return s(),p.tahan||(this.jeda=.25+this.rnd()*.7,this.jalan=null,g&&this.sampingan.shift()),a;if((r>.75||this.goyang>0)&&(this.goyang=(this.goyang||0)-e,this.goyang>0?l(Math.cos(this.arahG),Math.sin(this.arahG)):l(p.x-n.x,p.z-n.z,.6)),r<1.2)return a}p.id===`pintu_dpn`&&t.tugas>0&&(h=13.5),p.id===`pintu_blk`&&(h=.5)}return(!this.jalan||(this.tj-=e)<=0)&&(this.jalan=this.ke(m,h),this.jk=1,this.tj=4,!this.jalan)?(this.jeda=1,this.gagal=(this.gagal||0)+1,a):(this.telusuri(this.jalan,`jk`,a,o,l,s,c,e,!1),this.noleh>0?(this.noleh-=e,o(this.arahToleh,0,4.5)):this.rnd()<i.toleh*e?(this.noleh=.7+this.rnd()*.7,this.arahToleh=this.yaw+Math.PI*(.8+this.rnd()*.4)):this.rnd()<i.diam*.16*e&&(this.jeda=.8+this.rnd()*3),a.lari=t.babak===3&&this.rnd()<1&&i.lari>.5&&n.tenaga>.3&&this.noleh<=0,a)}telusuri(e,t,n,r,i,a,o,s,c){let d=this.d,f=d.pemain;for(;this[t]<e.length&&E(f.x,f.z,...e[this[t]])<.22;)this[t]++;if(this[t]>=e.length){this.kabur=t===`kj`?null:this.kabur;return}let[p,m]=e[this[t]];for(let e of l){if(d.pintu[e].target>.5)continue;let[t,n]=u(e),r=E(f.x,f.z,t,n);if(r>1.15)continue;let s=_[e],c=!1;for(let e=0;e<=1;e+=.1){let t=f.x+(p-f.x)*e,n=f.z+(m-f.z)*e;t>s[0]-.15&&t<s[2]+.15&&n>s[1]-.15&&n<s[3]+.15&&(c=!0)}if(!c)continue;let l=this.titik(`pintu_`+e);if(!l)break;o(l)&&d.sasaran?.id===l.id?a():r<.5?i(f.x-t,f.z-n):r>.95&&i(t-f.x,n-f.z,.5);return}r(T(f.x,f.z,p,m),Math.sin(this.t*.6)*.12,c?6:3.4),i(p-f.x,m-f.z,this.s.cepat),n.lari=c,this.pakaiLalu=!1,f.v<.15?(this.macet+=s,this.macet>1.2&&(this.macet=0,this.tj=0,this.goyang=.4,this.arahG=this.rnd()*6.28,this[t]>1&&this[t]--)):this.macet=0}},dT=new URLSearchParams(location.search),fT=1/60,pT=new class{constructor(){this.ui=new ht,this.suara=new nT,this.akhir=new sT(this),this.keadaan=`muat`,this.uji=dT.get(`uji`),this.sisa=0,this.lalu=0,this.petirT=20}async mulai(){let e=this.ui;if(e.memuat(.03),!document.createElement(`canvas`).getContext(`webgl2`)){e.tampil(Object.assign(document.createElement(`section`),{className:`tengah`,textContent:e.L.ui.webgl}));return}let t=location.hash.match(/k=([\w-]+)/);if(this.pesan=null,t)try{this.rek=await it(t[1]),this.teks=t[1],this.sumber=`kiriman`}catch{this.pesan=e.L.ui.rusak}this.rek||await this.pilihBawaan(),dT.has(`mutu`)&&(e.setel.mutu=C(+dT.get(`mutu`)||0,0,2));let n=this.suara.muat(t=>e.memuat(.05+t*.75));await new Promise(e=>setTimeout(e,30)),this.bangunPentas(),await n,e.memuat(1),this.kendali=new rT(this),e.saatUbah=e=>{this.terapSetel()},this.terapSetel(),this.peristiwa(),this.keJudul(this.teks,this.sumber),requestAnimationFrame(e=>{this.lalu=e,this.putar(e)}),this.stabil(),this.uji&&(globalThis.__g=Object.assign(this,{Bot:uT,I:z,TUGAS:ct}))}grafisHilang(){if(this.hilang)return;this.hilang=!0,this.kendali.lepas(),this.suara.tidur(!0);let e=9;try{e=+sessionStorage.getItem(`kiriman.hilang`)||0,sessionStorage.setItem(`kiriman.hilang`,e+1)}catch{}let t=this.ui.setel.mutu;if(e<2){t>0&&(this.ui.hp?pt(`mutuHp`,0):this.ui.ubah(`mutu`,t-1),this.ui.hp&&this.ui.setel.mutuPilih&&this.ui.ubah(`mutu`,0)),setTimeout(()=>location.reload(),800);return}this.keadaan=`mati`,this.ui.hud(!1);let n=this.ui.L.ui;this.ui.tirai(0,.1),this.ui.pesan(n.grafis,n.cobaLagi,()=>{try{sessionStorage.removeItem(`kiriman.hilang`)}catch{}location.reload()})}async layarHp(){if(this.ui.hp&&!this.uji){try{document.fullscreenElement||await document.documentElement.requestFullscreen?.(),await screen.orientation?.lock?.(`landscape`)}catch{}this.jagaLayar()}}async jagaLayar(){if(this.ui.hp&&!this.uji)try{(!this.wl||this.wl.released)&&(this.wl=await navigator.wakeLock?.request(`screen`))}catch{}}getarHp(e){if(this.ui.hp&&this.ui.setel.goyang)try{navigator.vibrate?.(e)}catch{}}bangunPentas(){this.pentas=new hw(B(`#layar`),{mutu:this.ui.setel.mutu,generasi:this.rek.ke,teks:this.ui.L,hp:this.ui.hp}),this.pentas.lambat=()=>pt(`mutuHp`,0)}async pilihBawaan(e){let t,n=mt(`lalu`,-1);do t=Math.floor(Math.random()*cT.length);while(t===n&&cT.length>1);dT.has(`b`)&&(t=C(+dT.get(`b`)||0,0,11)),pt(`lalu`,t),this.teks=cT[t],this.rek=await it(this.teks),this.sumber=`bawaan`}terapSetel(){let e=this.ui.setel;this.suara.setelVol(e.suara,e.musik),this.pentas.terang=e.terang,this.suara.ringan=e.mutu===0,this.suara.catat=e.bunyi?(e,t,n,r,i)=>{i>.03&&this.ui.bunyi(e,t,n)}:null,this.d&&this.keadaan!==`judul`&&this.ui.tugas(this.d)}bersihkan(){this.ui.ajar(!1),this.ui.lupakan(),this.tlp?.henti(.2),this.tlp=null,this.tangkapan=null,this.suara.hentiLoop(),this.pentas.pasca.u.gelap.value=1}async keJudul(e,t){if(this.tautanBaru)return location.reload();let n=this.ui;if(this.bersihkan(),this.musik?.henti(1),this.musik=null,this.suara.siap&&(this.musik=this.suara.datar(`musik_judul`,.55,{musik:!0,ulang:!0})),e)try{this.rek=await it(e),this.teks=e,this.sumber=t}catch{await this.pilihBawaan()}else await this.pilihBawaan();document.pointerLockElement&&document.exitPointerLock(),n.hud(!1),B(`#teks`).replaceChildren(),this.d=new lt({rekaman:this.rek,benih:7}),this.d.pintu.mnd.buka=1,this.keadaan=`judul`,this.pentas.pos=null,this.tj=0;let r=mt(`simpan`,null),i=r&&[2,3].includes(r.b)&&typeof r.k==`string`;n.judul({rek:this.rek,teks:this.teks,sumber:this.sumber,pesan:this.pesan,cap:mt(`cap`,[]),lanjut:i?r.b===2?`00.17`:`03.00`:null,mulai:()=>this.main(),teruskan:()=>this.main(r)}),this.pesan=null,n.tirai(0,1.6)}bingkaiJudul(e){let t=this.d,n=t.ia,r=this.pentas.t;if(this.tj+=e,t.waktu+=e,n.mode===`gaib`&&(this.tj>3||this.uji)){this.tj=0;let e=n.pilih((e,t)=>{let r=0;for(let i=e;i<Math.min(t,e+300);i+=6)n.rek.ruang[i]===o.tamu&&r++;return r},60);e&&n.putar(e[0],Math.min(e[1],e[0]+420),!0)}if(n.mode===`putar`){n.los=!1,n.dj=9,n.langkah(e);for(let n in t.pintu){let r=t.pintu[n];r.buka+=(r.target-r.buka)*Math.min(1,e*3)}t.pintu.dpn.target=0}n.mode!==`putar`&&n.mode!==`gaib`&&n.hilang(4),t.lampu=t.lampu.map((e,t)=>t===0||t===3),this.pentas.gambar(t,e,{mata:{x:innerWidth>innerHeight?2.6:4,y:1.52+Math.sin(r*.5)*.006,z:17.9,yaw:(innerWidth>innerHeight?.13:0)+Math.sin(r*.17)*.012,pitch:innerWidth>innerHeight?0:-.18,roll:0},pita:0,ambien:.5,setel:this.ui.setel}),this.suara.pendengar(4.5,1.5,17.5,0),this.suara.siap&&this.suara.jaga(`malam`,.4)}async main(e){if(this.sibuk)return;this.sibuk=!0,this.keadaan=`siap`;let t=this.ui;t.tirai(1,.7),this.kendali.minta(),t.bersih();let n=this.suara.mulai().catch(()=>{});await this.layarHp(),await n,this.terapSetel(),this.musik?.henti(1.2),this.musik=null,this.bersihkan();let r=null,i=0;if(e)try{this.rek=await it(e.k),this.teks=e.k;let t=await it(e.diri),n=[];for(let e=0;e<=t.akhir;e++)n.push([t.x[e],t.z[e],t.yaw[e],t.f[e]]);r={s:n,k:t.kejadian.map(([e,t,n])=>[e,ce.indexOf(t),n]),catatan:e.catatan,tertangkap:e.tertangkap,sorot:e.sorot,waktu:e.waktu},i=e.b,this.sumber=e.sumber||this.sumber}catch{e=null}let a=this.d=new lt({rekaman:this.rek,mode:e?.mode||t.setel.mode,benih:e?.benih||Math.random()*1e9|0,mulai:i,bawaan:r});this.benih=a.benih,a.dengar((e,t)=>this.saat(e,t)),this.catatUji?.(a),this.kendali.lepas(),this.kendali.yaw=a.pemain.yaw,this.kendali.pitch=0,this.kendali.jongkok=!1;let o=this.pentas;o.pos=null,o.rumah.kunciSiap=!1,o.rumah.taruhKunci(a.jendelaKunci),o.rumah.aturJam(ct[a.tugas][2]),this.sunyi=!1,this.tangkapan=null,this.sudahLihat=!1,this.gelapLayar=0,this.pesanSibuk=0,await new Promise(e=>setTimeout(e,this.cepat?50:750)),this.keadaan=`main`,this.sibuk=!1,t.hud(!0),t.tugas(a),this.sisa=0,e?(t.tirai(0,2),a.mulaiLanjutan()):(this.cepat||this.suara.datar(`ketuk`,.7),t.nanti(3.6,()=>this.telepon(`rin1`)),setTimeout(()=>t.tirai(0,2),this.cepat?0:1300),t.sentuh?(t.ajar(!0),t.nanti(16,()=>t.ajar(!1))):(B(`#pojok`).textContent=t.L.ui.kendali,t.nanti(14,()=>B(`#pojok`).textContent=``)))}telepon(e,t){let n=this.suara;this.tlp?.henti(.2),t?(this.tlp=n.datar(e,.5,{telepon:!0}),this.ui.rin(e),this.pesanSibuk=14):(n.datar(`getar`,.26),this.ui.nanti(1.1,()=>{this.tlp=n.datar(e,.5,{telepon:!0}),this.ui.rin(e)}),this.pesanSibuk=17)}saat(e,t){let n=this.d,r=this.ui,i=this.suara,a=this.pentas,o=r.L;switch(e){case`bunyi`:i.bunyi(n,t),t.n===`langkah_ia`&&E(t.x,t.z,4.42,8.36)<1.1&&(a.rumah.ayun=1);break;case`teks`:t.k.startsWith(`ia_`)?r.setel.teks&&r.kata(o.kata[t.k],2.6,`ia`):r.kata(o.kata[t.k],3.4);break;case`pesan`:this.telepon(t.k,t.telepon);break;case`tugas`:r.tugas(n,t.selesai),a.rumah.aturJam(ct[n.tugas][2]);break;case`daftar`:break;case`babak`:r.waktu(ct[n.tugas][2]),t.b===2&&(this.petirT=9),t.b>=2&&!n.lanjutan&&this.simpan(t.b);break;case`padam`:a.getar=.5,i.datar(`senter_mati`,.18);break;case`nyala`:break;case`baca`:this.kertas(t.id===`dinding`?o.dindingBaca:o.catatan[t.id]);break;case`sembunyi`:r.kata(o.kata.sembunyi,2),this.kendali.yaw=f[t.i].yaw,this.kendali.pitch=0,this.kendali.jongkok=!1;break;case`keluar`:break;case`lelah`:i.datar(`terengah`,.5),r.kata(o.kata.lelah,2);break;case`lihat`:t.pertama?(i.datar(`hantam`,.75),a.getar=.7):t.d<3.4&&performance.now()-(this.tH||0)>2e4&&(this.tH=performance.now(),i.datar(`hantam`,.5),a.getar=.5);break;case`tatap_mulai`:this.sunyi=!0;break;case`tatap`:i.datar(`hantam_besar`,.85),a.getar=1,this.sunyi=!1;break;case`kilas`:this.getarHp(35),i.datar(`hantam`,.4),a.getar=.3;break;case`kedip`:i.datar(`senter_mati`,.5);break;case`kejar`:i.datar(`hantam`,.8),a.getar=.8;break;case`sorot`:a.getar=.7,i.datar(`senter_mati`,.5),this.pernahSorot||(this.pernahSorot=!0,r.nanti(1.5,()=>r.kata(o.kata.senter_mati,2.6)));break;case`tertangkap`:{let e=n.pemain,r=T(e.x,e.z,t.x,t.z);this.tangkapan={t:0,y0:e.yaw,y:r,n:t.n},i.datar(`hantam_besar`,1),i.bunyi(n,{n:`kaget_ia`,x:t.x,z:t.z,y:1.55,keras:1.6}),a.getar=1.4,this.getarHp([70,40,260]),a.pasca.u.merah.value=.8;break}case`pindah`:this.kendali.yaw=t.yaw,this.kendali.pitch=0,this.kendali.jongkok=!1,a.pos=null,i.bunyi(n,{n:`isak`,x:n.ia.x,z:n.ia.z,keras:.8,y:1.4});break;case`berdua`:i.datar(`pintu_buka2`,.4);break;case`tamat`:this.keadaan=`tunggu`,document.pointerLockElement&&document.exitPointerLock(),this.akhir.mulai(n,t.akhir)}}async simpan(e){let t=this.d;try{let n=await rt(t.rekam.s,t.rekam.k,t.rek.ke+1);pt(`simpan`,{b:e,k:this.teks,diri:n,sumber:this.sumber,catatan:t.catatan,tertangkap:t.tertangkap,sorot:t.sorot,waktu:t.waktu,mode:t.mode})}catch{}}kertas(e){this.keadaan=`baca`,this.kendali.lepas(),this.ui.kertas(e,()=>this.tutupKertas()),document.pointerLockElement&&document.exitPointerLock()}tutupKertas(){this.keadaan===`baca`&&(this.ui.bersih(),this.suara.datar(`kertas`,.3),this.kendali.lepas(),this.keadaan=`main`,this.kendali.minta())}jeda(){if(this.keadaan!==`main`)return;this.keadaan=`jeda`,this.kendali.lepas(),document.pointerLockElement&&document.exitPointerLock(),this.suara.tidur(!0),this.ui.hud(!1),B(`#waktu`).style.opacity=0;let e=mt(`simpan`,null);this.ui.jeda({lanjut:()=>this.lanjut(),ulang:()=>{this.suara.tidur(!1),this.keadaan=`x`,this.main(this.d.babak>=2&&e?e:void 0)},judul:()=>{this.suara.tidur(!1),this.keJudul(this.teks,this.sumber)}})}lanjut(){this.keadaan===`jeda`&&(this.ui.bersih(),this.ui.hud(!0),this.ui.sid=null,this.suara.tidur(!1),this.keadaan=`main`,this.kendali.minta(),this.layarHp())}peristiwa(){addEventListener(`resize`,()=>this.pentas.ukur()),addEventListener(`orientationchange`,()=>setTimeout(()=>this.pentas.ukur(),350));let e=document.title;document.addEventListener(`visibilitychange`,()=>{if(document.hidden){if(this.pergi=performance.now(),this.keadaan===`main`||this.keadaan===`jeda`){let e=this.ui.L.judulTab,t=0;document.title=e[0],this.iJ=setInterval(()=>document.title=e[++t%e.length],5e3)}this.suara.tidur(!0),this.dariMain=this.keadaan===`main`||this.keadaan===`jeda`,this.keadaan===`main`&&this.jeda()}else clearInterval(this.iJ),document.title=e,this.keadaan!==`jeda`&&this.suara.tidur(!1),this.dariMain&&this.d?.tinggal(performance.now()-this.pergi)&&(this.kata1=!0)}),addEventListener(`hashchange`,()=>{/k=/.test(location.hash)&&([`judul`,`akhir`].includes(this.keadaan)?location.reload():this.tautanBaru=!0)}),B(`#layar`).addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.grafisHilang()})}stabil(){setTimeout(()=>{if(!this.hilang)try{sessionStorage.removeItem(`kiriman.hilang`)}catch{}},6e4)}putar(e){if(requestAnimationFrame(e=>this.putar(e)),this.ui.hp&&e-this.lalu<10.5)return;let t=e-this.lalu;this.lalu=e;let n=Math.min(.1,Math.max(0,t/1e3));if(!document.hidden||this.uji){if(t>0&&t<200&&!this.uji&&this.pentas.sesuaikan(t),document.body.classList.toggle(`jeda`,this.keadaan===`jeda`),this.keadaan!==`jeda`&&this.ui.detak(n),this.keadaan!==`main`&&this.kendali.gamepadMenu(),this.keadaan===`judul`)return this.bingkaiJudul(n);if(this.keadaan===`reveal`)return this.akhir.bingkai(n);this.keadaan===`main`?this.bingkaiMain(n):(this.keadaan===`baca`||this.keadaan===`tunggu`)&&this.gambarMain(n)}}bingkaiMain(e){let t=this.d,n=this.kendali,r=this.ui,i=this.cepat||1;t.bantu=r.sentuh?.07:0,this.sisa+=e*i;let a=0;for(;this.sisa>=fT&&a++<6*i;){this.sisa-=fT;let e;if(this.bot)e=this.bot.masukan(fT),n.yaw=e.yaw,n.pitch=e.pitch;else if(e=n.ambil(fT),t.pemain.sembunyi>=0){let r=f[t.pemain.sembunyi],i=w(r.yaw,n.yaw);n.yaw=r.yaw+C(i,-.75,.75),n.pitch=C(n.pitch,-.4,.4),e.yaw=n.yaw,e.pitch=n.pitch}if(t.langkah(fT,e),this.keadaan!==`main`)break}if(a>=6*i&&(this.sisa=0),this.keadaan!==`main`)return this.gambarMain(e);if(this.kata1&&(this.kata1=!1,r.kata(r.L.kata.tinggal,3.5)),r.sasaran(t.sasaran,t.tahan),t.tTugas>(t.tugas<2?14:t.tugas===z.cari_kunci?34:38)&&r.petunjuk(t,f[t.jendelaKunci].id),this.pesanSibuk=Math.max(0,this.pesanSibuk-e),t.hujan&&t.babak>=2&&(this.petirT-=e)<0){let e=t.kilasan();if(!e&&t.babak===2&&(t.nKilas||0)<2&&(this.tundaPetir=(this.tundaPetir||0)+1)<9)this.petirT=1.5;else{this.tundaPetir=0,this.petirT=16+Math.random()*34;let n=e||Math.random()<.4?`guntur2`:`guntur1`;this.pentas.nyalakanKilat(e||n===`guntur2`?1:.6),r.nanti(n===`guntur2`?.35:1.5,()=>this.suara.bunyi(t,{n,x:5,z:24,keras:n===`guntur2`?.9:.7,jauh:1,y:6}))}}this.gambarMain(e);let o=t.pemain;this.suara.pendengar(o.x,o.y,o.z,o.yaw,o.pitch),this.suara.perbarui(t,e,{sunyi:this.sunyi})}gambarMain(e){let t=this.d,n={setel:this.ui.setel},r=this.tangkapan,i=this.pentas.pasca.u,a=1;if(r){r.t+=e;let i=t.pemain;if(r.t<1.25){let e=Math.min(1,r.t*5),t=r.y0+w(r.y0,r.y)*e*(2-e),o=-Math.sin(r.y),s=-Math.cos(r.y);this.kendali.yaw=t;let c=.62-Math.min(.16,r.t*.13);n.mata={x:i.x,y:1.57,z:i.z,yaw:t,pitch:.02,roll:Math.sin(r.t*30)*.03*(1-r.t)},n.pita=0,n.iaGanti={x:i.x+o*c,z:i.z+s*c,yaw:r.y+Math.PI,v:0,lihat:[i.x,i.z],senter:!0,lajuKepala:30,miring:Math.min(1,Math.max(0,r.t-.25)*2.2)*.42},a=r.t>.95?1-(r.t-.95)/.3:1}else r.t<2.7||t.habis?a=0:(a=Math.min(1,(r.t-2.7)/1.6))>=1&&(this.tangkapan=null)}i.gelap.value=a,t.pemain.senterMati,i.kedip.value=0,this.pentas.gambar(t,e,n)}};pT.mulai().catch(e=>{console.error(e);let t=pT.ui?.L.ui;t&&/webgl/i.test(e.message)?(pT.ui.tirai(0,.1),pT.ui.pesan(t.grafis,t.cobaLagi,()=>location.reload())):document.querySelector(`#panel`).textContent=`Gagal memuat: `+e.message});