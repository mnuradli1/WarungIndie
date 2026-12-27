# Catatan playtest Kalang

## Between the Lines / v19

[Play offline](portable/Kalang.html) / [Portrait encounter](../tests/kalang-qa/encounters/pass19/horns.jpg) / [Browser checks](../tests/kalang-signal.cjs) / [Desktop results](../tests/kalang-qa/encounters/pass19/desktop.txt)

All 23 checks passed on desktop and in the [phone layout](../tests/kalang-qa/encounters/pass19/phone19.txt). The [difficulty and save checks](../tests/kalang-qa/encounters/pass19/duty.txt), [encounters](../tests/kalang-qa/encounters/pass19/encounters.txt) and [offline reload](../tests/kalang-qa/encounters/pass19/redirect.txt) passed separately.

Twelve incremental passes in Chrome. Each pass extended and reran the preceding checks. The final test uses a controlled simulation clock and fixed encounters. The first dodge tests move the player laterally to isolate collision logic. The final dodge uses the movement input over 65 frames.

| Pass | Problem | Change and check |
| --- | --- | --- |
| 1 | Holding Shift while crouching stalled recovery | Only actual sprinting drains stamina. Measured recovery while crouched. |
| 2 | A dry trigger gave no response | Show seconds at the sight. Checked shot count and expiry. |
| 3 | Close shots always claimed +30 | Display actual gain and release exhaustion. Checked 94 and zero stamina. |
| 4 | Fast recharge started with a partly filled ring | Scale by the shorter cycle. Checked zero and half. |
| 5 | Players could not see the four metre reward window | Add two gold teeth. Checked computed visibility facing toward and away. |
| 6 | Recharge needed an audible cue | Separate dry and ready clicks. Checked pitch and duplicate suppression. |
| 7 | A well timed dodge earned nothing | Test lateral displacement, completed lunge, proximity and line of sight. Reward up to 12 stamina. Checked a dodge and a hit. |
| 8 | First encounter gave little time to learn | On Easy add 240 ms until mastery per species. Checked windup frame counts across difficulties. |
| 9 | Escapes left no narrative trace | Unlock three first-person notes. Checked hidden and unlocked entries. |
| 10 | No persistent reason to try other hunters | Track unique dodges, achievement and end totals. Checked checkpoint, achievement storage and Bestiary. |
| 11 | All misses had the same explanation | Distinguish aim and range. A rearward shot hit a second animal during testing. Retested sideways to isolate the miss. |
| 12 | The primary hunter behind the camera masked a valid secondary target | Locked and repelled the second predator. Verified ordinary strafing also earns a dodge. |

The offline file is 6,080,984 bytes, up 2,780 bytes from v18. No new media files. Phone layout checks use browser emulation. These tests cover encounters and progression, not a full human playthrough.

## The wrist ticket and Platform 03 / v18

[Play offline](portable/Kalang.html) · [Silent 17.6-second preview](../tests/kalang-qa/fable/Kalang-v18.mp4) · [Pocketed](../tests/kalang-qa/fable/390-folded.jpg) · [Wrist](../tests/kalang-qa/fable/390-read.jpg) · [Evacuation](../tests/kalang-qa/fable/alarm-turn.jpg) · [Platform](../tests/kalang-qa/fable/390-platform.jpg) · [Greeting](../tests/kalang-qa/fable/390-wave.jpg)

### Review and revisions

Claude Fable 5.2 reviewed six game captures and measured results after the first implementation. The review covered the wrist navigation, crowd, movement and rescue decision. It was a review of supplied evidence. No external model runs in the game.

* Fable spotted a choice that looked like a three-button quiz. Tapping a person now brings the player closer. They can repeat a gesture, look at another person or confirm. Ratri also teaches the gesture at the gate. The first narrow portrait test missed the rightmost face. The camera now fits all three heads with room to tap.
* The first implementation covered 3.95 m in the first walking second, then stopped in 7.9 cm. The daytime memory now uses a relaxed walk, shorter strides and a longer stop. The night escape speeds and tight braking stay intact for dodges. The UV light drops with the wrist check and realigns on the firing frame.
* The camera carrier crossed in front of Ratri during evacuation. The new escape lanes send the visitors to either side. The child reaches up, the parent checks back, a visitor loses balance and the balloon pulls against its string. Face animation includes gaze, eyebrows and eyelids. The gesture and accessible route options still work under reduced motion.

Fable 5.2 then checked five revised captures and the new movement measurements. It found the gesture clearer at 390 px and the family visible between the evacuation lanes. It flagged the small suggested face target and the greeting text lingering into the reply. The final pass enlarged the touch area to include the torso and removed the redundant caption during the gesture. The phone-layout test now compares [the nod](../tests/kalang-qa/fable/390-answer.jpg) with [the double](../tests/kalang-qa/fable/390-double.jpg) at the same instant. The reviewer assessed screenshots and reported figures. Physical phone performance and human recognition of the gestures remain unverified.

### Checks

[Movement and settings](../tests/kalang-qa/fable/weight.txt) · [Signal and route](../tests/kalang-qa/fable/motion.txt) · [Platform](../tests/kalang-qa/fable/platform.txt) · [Compass](../tests/kalang-qa/fable/watch.txt) · [Audio](../tests/kalang-qa/fable/audio.txt) · [Actors](../tests/kalang-qa/fable/actors.txt) · [Difficulty](../tests/kalang-qa/fable/duty.txt) · [Offline reload](../tests/kalang-qa/fable/redirect.txt) · [Encounters](../tests/kalang-qa/fable/encounters.txt)

| Simulation | First walking second | Travel after release |
| --- | ---: | ---: |
| 30 Hz | 2.428 m | 20.0 cm |
| 60 Hz | 2.428 m | 19.5 cm |
| 90 Hz | 2.428 m | 19.7 cm |

The character moved on the first simulation frame at every rate. These are game-world measurements. Display and touch latency remain unmeasured. The camera slider and assisted navigation saved correctly. The offline browser test checked the compass on keyboard and touch, the 90-second fallback, UV interruption and both rescue outcomes. Tested viewports were 1080×630, 390×844, 844×390 and 1024×768. Mobile checks used Chrome emulation. The 52 existing English clips decoded. The new breath noise and ground textures are synthesized in Web Audio.

[Live frame sample](../tests/kalang-qa/fable/frame.txt) · Chrome at 1280×720 on Intel UHD Graphics 770, following Ratri. Low averaged 59.1 FPS with a 17 ms 95th-percentile frame interval. Medium averaged 54.6 FPS with a 33 ms 95th-percentile interval. These numbers apply only to that scripted daytime scene. The scripted preview uses a fixed 24 Hz timeline and omits the HTML overlay. It is separate from the 6,078,204-byte game, a 16,898-byte increase over v17.

### Reproduce

Use a local Chrome executable in CHROME_PATH, Playwright for the browser tests and FFmpeg for the optional preview. Run from the Kalang game directory.

```powershell
node portable.cjs --compact
node ../tests/kalang-weight.cjs
node ../tests/kalang-watch.cjs fable
node ../tests/kalang-platform.cjs
node ../tests/kalang-motion.cjs fable-motion
node ../tests/kalang-actors.cjs fable-actors
node ../tests/kalang-audio.cjs
node ../tests/kalang-frame.cjs --escort
node ../tests/kalang-motion-reel.cjs --watch
```

## Walking with Ratri / v17

[Play offline](portable/Kalang.html) · [Motion preview](../tests/kalang-qa/motion/Kalang-motion.mp4) · [Ratri at the gate](../tests/kalang-qa/motion-actors/1080-sister.jpg) · [Touch greeting](../tests/kalang-qa/motion/390-signal.jpg) · [Alarm](../tests/kalang-qa/motion/still-290.jpg)

### Gameplay review

1. The original ticket interaction moved Ratri straight to the fence. The mission asked the player to meet her just as she disappeared. She now takes a continuous path past the intersection. Her pace responds to distance and she turns back when the player stops. The fence and alarm remain available to players who run ahead.
2. The first playable walk exposed a night warning during daylight. The warning now waits for night. A greeting gives the player a reason to look up from the objective marker. Ratri acknowledges the gesture twice. The log retains that memory and the real sister repeats the same gesture in the depot encounter.
3. Reviewing the capture exposed a floating cassette in front of Ratri, a marker over the raised hand and a knee intersecting a visitor's shirt during the evacuation. The daytime tape now rests on the ground. The turn marker clears for the greeting. The new waistbands leave room for the knee to lift. A separate centreline test checks that Ratri steps past a stationary player.

### Verification

- The offline route test runs at 1080×630 with keyboard input and at 390×844 and 1024×768 with simulated touch input. It takes the ticket, waits, approaches Ratri, waves, follows, saves and reloads, sprints ahead, checks the fence, rings the alarm and checks the depot gesture. It also tests reduced camera motion and all three witness poses. The alarm and depot shots were checked at 844×390 as well. Touch results come from browser emulation.
- The planted left ankle shifted less than 1 mm along the direction of travel between sampled frames on a straight stretch. This is a check on the middle of the stance, excluding turns and stops. The passing test measured 0.82 m of clearance between the two character centres.
- The audio test decoded all 52 existing English clips. It sampled the ticket line while playing, verified that the mouth envelope opened and returned to rest, then stopped playback. Four seconds each of walking, standing still, sprinting and standing still yielded 8, 0, 13 and 0 player footfalls. Ratri's footsteps have a separate spatial source.
- The actor, encounter, pursuit, story ticket, difficulty, audio and local offline iframe tests passed during this iteration. The release has 60 inline script blocks. The source has 59 scripts. The game file is 6,061,306 bytes, up 14,790 bytes from v16. The preview is a separate 13-second silent capture of the game canvas with a scripted camera and a fixed 24 Hz simulation. The game does not load it.

### Live frame sample

[Measured intervals](../tests/kalang-qa/motion/performance.txt) for following Ratri at 1280×720 on Chrome, Intel UHD Graphics 770 with ANGLE D3D11. Each preset ran for 6.3 seconds including 1.8 seconds of warmup. This sample covers the daytime approach only.

| Preset | Render buffer | Mean FPS | 95th percentile frame time |
| --- | --- | ---: | ---: |
| Low | 832×468 | 56.2 | 17 ms |
| Medium | 1162×653 | 45.5 | 33 ms |

### Reproduce the new checks

Run in the game directory with Playwright, a local browser at CHROME_PATH and FFmpeg for the optional preview.

```powershell
node portable.cjs --compact
node ../tests/kalang-motion.cjs
node ../tests/kalang-actors.cjs motion-actors
node ../tests/kalang-audio.cjs
node ../tests/kalang-frame.cjs --escort
node ../tests/kalang-motion-reel.cjs
```

## Monster encounters / v16

[Offline build](portable/Kalang.html) · [Horned One](../tests/kalang-qa/encounters/final/horns.jpg) · [Crawler on touch](../tests/kalang-qa/encounters/phone/crawler.jpg) · [Python](../tests/kalang-qa/encounters/final/python.jpg) · [Frog](../tests/kalang-qa/encounters/final/frog.jpg)

The compact build is 6,046,516 bytes, an increase of 13,444 bytes over the keeper's ticket build. The changes use procedural materials and local sound samples. The trail renderer batches up to 24 fading marks in one mesh and skips them on Potato.

### Evaluation passes

1. [Baseline](../tests/kalang-qa/encounters/baseline/results.json). On Normal, a hunter placed 1.5 m away damaged the stationary player after two 60 Hz ticks. Mother Mist dealt 60 damage while frozen by eye contact. A scripted step through the gates produced a maximum position jump of 4.6 m across the 15 pens sampled. All 15 lost their state when re-entered immediately.
2. [Street encounters](../tests/kalang-qa/encounters/street/results.json). The same close encounter took 650 ms before the first hit. Mother Mist stayed still without inflicting damage. The Crawler stopped to telegraph its sprint attack. The same test still showed a pen reset and a stale attack target after stun.
3. [Enclosures](../tests/kalang-qa/encounters/pen/results.json). The maximum gate transition jump was zero and all 15 retained their position and stun on immediate re-entry. A glass decoy drew the python toward it. Barricades, UV and tank stuns now clear the pending strike. Re-entry state here is transient within the running shift.
4. [Final desktop](../tests/kalang-qa/encounters/final/behaviour.json) and [touch replay](../tests/kalang-qa/encounters/phone/behaviour.json). At 15, 30, 60 and 120 simulation ticks per second, a sidestep avoided both committed street attacks. Re-establishing eye contact interrupted Mother Mist. Tests also checked the wolf and other species stayed inside their pens, the deer accelerated under direct observation, the spider stopped under observation and a tiger recovered after a miss. A separate regression reproduced a delayed Patient 017 replay inside the camera during pursuit. The replay now yields, then reappears after separation. The Long Visitor's UV response was checked on the firing frame.

### Verification

The hunter, seven secondary predators, 15 pen rigs, touch pursuit, difficulty, audio, memory, railway case, field trial and offline iframe suites passed during the review. The two encounter profiles, pursuit and offline iframe tests passed again after the final changes. All 58 source scripts and 59 inline release blocks parse. No external script or stylesheet is required.

The [frame sample](../tests/kalang-qa/encounters/final/performance.txt) measured 58.9 FPS Low, 58.7 Medium and 46.3 High in Chrome on Intel UHD 770 at 1280x720. This scripted scene holds the hunter in place while the camera moves in the rain. The earlier sample measured 58.9, 53.4 and 48.0 respectively. These numbers are scene-specific. They do not represent minimum frame rates during combat.

### Reproduce

Run from this directory with Playwright and Chrome available. The encounter test uses a controlled clock and sets up individual positions and situations. The phone profile uses an emulated 390x844 touchscreen. It does not measure physical phone performance or represent a continuous story run.

```sh
node ../tests/kalang-encounters.cjs final --offline
node ../tests/kalang-encounters.cjs phone --phone --offline
node ../tests/kalang-predators.cjs
node ../tests/kalang-actors.cjs encounters/actors
node ../tests/kalang-pursuit.cjs encounters/control
node ../tests/kalang-duty.cjs encounters/level --offline
node ../tests/kalang-frame.cjs
```

## Previous build / Keeper's ticket release

[Play the offline build](portable/Kalang.html) or inspect the [title screen](../tests/kalang-qa/keeper/1280-title.jpg), [difficulty selection](../tests/kalang-qa/keeper/390-difficulty.jpg), [night encounter](../tests/kalang-qa/keeper/1280-tripline.jpg), [touch controls](../tests/kalang-qa/keeper/390-tripline.jpg), [folding park plan](../tests/kalang-qa/keeper/390-map.jpg) and [railway case](../tests/kalang-qa/keeper/390-case-0-world.jpg).

The compact file is 6,033,072 bytes, up 101,057 bytes (1.7%) from the previous build. All 57 source scripts and 58 packed script blocks parse. The export includes Three.js, styles, recordings and all game code. Build from this folder with `node portable.cjs --compact` and esbuild available to Node. The game itself runs without Node.

### Regression checks

These use Playwright and Chrome. Set CHROME_PATH to a local Chrome executable. Test setup can advance the story clock or move directly to an encounter. Mobile and tablet results use touch emulation. These checks do not cover a continuous real-time playthrough, device heat or physical controllers.

- `node ../tests/kalang-duty.cjs keeper --offline` checks the title, difficulty selector, first mission, pointer and touch targets, CCTV, log, UV recharge time, damage, starting kit, pen attack, retry, browser reload and legacy saves. It covers 1280x720, 1024x768, 844x390, 390x844 and 320x568.
- `node ../tests/kalang-tickets.cjs keeper --offline` checks three railway sites, an incorrect ticket, a deferred decision, saved choices, four reunions and two epilogue variants. It also checks both Night 5 responses and both Night 6 choices, the journal, all eleven ending callbacks, an older save and isolation from Expedition.
- `node ../tests/kalang-pursuit.cjs keeper` and `node ../tests/kalang-gauntlet.cjs keeper --offline` cover active pursuit, UV trip lines, simultaneous listening and turning, the new wrist compass and rendered environments. `node ../tests/kalang-actors.cjs keeper-actors` covers the three hunters and all 15 pen creatures.
- The audio, memory, field trial, predator and local iframe redirect suites passed. The audio checks decoded 52 existing English voice clips and 22 local Web Audio samples. They detected eight walking and thirteen sprinting contacts, with none at rest. The redirect fixture migrated an older cache to v15, reopened the iframe and loaded the offline copy.

### Frame sample

`node ../tests/kalang-frame.cjs` measured a moving camera facing the Horned One in rain under Chrome on Intel UHD 770, ANGLE D3D11. The viewport was 1280x720. Each sample lasted about 4.5 seconds after warmup. These values describe that specific scene. See the [timings](../tests/kalang-qa/keeper/performance.txt).

| Preset | Internal resolution | Mean FPS | 95th percentile interval |
| --- | --- | ---: | ---: |
| Low | 832x468 | 60.0 | 17 ms |
| Medium | 1162x653 | 57.1 | 33 ms |
| High | 1280x720 | 53.3 | 33 ms |

## Previous release / Night pursuit and rendering

The compact build is 5,932,015 bytes. All 51 scripts parse. Web Audio decoded 22 local samples and the voice test decoded all 52 English clips. The tests below use Node with Playwright and CHROME_PATH set to Chrome.

- `node ../tests/kalang-pursuit.cjs console` exercises a charged line, collision with a moving hunter, quiet movement, simulated left trigger, controller feedback commands, sight reacquisition, both new badges, muted subtitles and the two-thumb listening gesture including cancellation. The 1280x720, 390x844, 844x390 and 1024x768 layouts use High, Low, Potato and Medium respectively. These are browser viewports. Device thermals and physical gamepad motors were not measured.
- `node ../tests/kalang-gauntlet.cjs console --offline` captures the menu, ticket, lane and watch in four layouts. Desktop also checks the pen, intersection and gate. See `../tests/kalang-qa/console`.
- `node ../tests/kalang-actors.cjs console-actors` checks three roaming hunter rigs, all 15 pens, blink animation, the depot rescue and the prologue. The memory, predator, field trial, audio and local iframe redirect tests also passed.
- `node ../tests/kalang-frame.cjs` measures browser animation intervals in the offline build, with a moving camera facing the Horned One in the rain. Chrome used Intel UHD 770 via ANGLE D3D11 at a 1280x720 viewport. One run averaged 48.8 FPS at Medium (1162x653), 47.8 at High (1280x720) and 58.9 at Low (832x468). The sample covers about 4.5 seconds per setting after warmup. These are scene-specific results, not a guaranteed minimum.

## Audio 360°

- Pengaturan diuji di Chrome dengan emulasi sentuh 390 × 844. Uji suara memulai geraman berputar. Kembali ke permainan saat tes berlangsung menghentikan demo dan memulihkan ambience. Jeda menghentikan sumber serta menangguhkan AudioContext.
- Pada sumber berjarak 2 m di kanan, RMS kanal kiri dan kanan sekitar 0,0068 dan 0,0123. Di kiri, sekitar 0,0116 dan 0,0066. Putaran 90° mengubah koordinat sumber dari kanan ke belakang. Uji ini memeriksa sinyal dan koordinat, bukan persepsi tiap pendengar.
- Sebelas sampel Web Audio berhasil didekode. Opsi stereo mengganti HRTF ke equalpower. Menonaktifkan Musik membisukan tema baru dan lama. Uji pada Chrome desktop mencakup 15 panel, tujuh akhir dan buka ulang offline.
- Belum ada uji dengar pada headphone atau speaker HP fisik.

## Taman interaktif dan tangan pemain

- Ekspedisi lewat input otomatis di Chrome desktop tanpa teleport mencapai akhir Kau keluar, dengan enam kandang, tiga luka, nol kematian dan nilai B. Uji terpisah dengan posisi terkontrol mengonfirmasi 15 puzzle, 15 foto, tujuh akhir dan muat ulang.
- Pada 390 × 844, tekan nama zona untuk memeriksa kompas misi. Uji tembak di gerbang Reptil mengurangi HP dari 100 ke 96 dan mengaktifkan isi ulang UV delapan detik. Pada ukuran 1024 × 768, membuka hidran mengisi stamina ke 100 dan mengembalikan UV. Kedua objek tetap terpakai setelah muat ulang.
- Periksa grafis melalui [POV HP](playtest/palm18.jpg), [kompas](playtest/dial18.jpg), [POV desktop](playtest/desk18.jpg), [habitat air](playtest/pond18.jpg) dan [hidran](playtest/spray18.jpg). Seluruh uji sentuh memakai emulasi Chrome.
- Pengujian satwa mencakup respons saat pemain sprint atau memakai UV, transformasi animasi, kunang-kunang malam dan penyembunyian model saat menu terbuka. Performa HP fisik belum diukur.

## Something Is Watching

- Ekspedisi di Chrome desktop dengan input otomatis dari gerbang masuk hingga keluar menghasilkan enam kandang, kartu, nol kematian, dua luka dan peringkat A. Bot sudah mengetahui solusi panel. Uji terpisah mencakup 15 puzzle, 15 foto, tujuh akhir dan muat ulang.
- Cerita mencakup sembilan bab dan 12 titik misi. Semua transisi diuji dengan penempatan pemain dan prasyarat yang diatur lewat skrip. Uji tambahan mencakup lima mode, pergantian slot, kegagalan Permadeath dan 32 model galeri.
- Uji terarah Sektor Timur mencakup sepuluh tugas pada 390 × 844 termasuk operasi dan teropong. Lintasan seluncuran diuji pada ukuran HP, tablet dan desktop. Uji makhluk mencakup delapan pertemuan, respons terhadap kebisingan dan gangguan antarpemburu.
- Emulasi Chrome sentuh 360 × 800 menghasilkan sudut pandang vertikal 94° di Normal dan 104° di Lebar. Minimal menyembunyikan senter. Tombol Luruskan mengembalikan kemiringan ke nol. Layar juga diputar ke 812 × 375. Pada 390 × 844 diuji tas, termal, CCTV, peta timur dan bahasa Inggris. Pada 1024 × 768 diuji multisentuh, jip, akuarium, Operator dan akhir ketujuh.
- Chrome pada localhost berhasil membuka ulang permainan melalui service worker saat konteks browser offline. Uji file portabel di tablet emulasi tidak mencatat permintaan eksternal.
- Belum ada pengukuran FPS, panas, konsumsi daya atau tes instalasi di perangkat Android dan iOS asli. Pengujian terarah tidak menunjukkan waktu tamat pemain baru.

## The Zoo Remembers

Pengujian otomatis di Chrome desktop melalui Playwright. Edisi portabel dibuka sebagai file lokal. Chrome mengizinkan SwiftShader. Angka FPS di perangkat fisik belum diukur.

| Skenario | Hasil |
| --- | --- |
| Ekspedisi di desktop | Rute enam habitat, kartu Karantina dan gerbang selatan selesai dengan input gerak dan interaksi tanpa teleport. Bot mengetahui solusi puzzle. |
| Chrome 1366 × 768, uji terarah | 15 puzzle, 15 foto, radio, Depo, Pompa, Saluran 18 dan tujuh pilihan akhir berhasil. Sesudah muat ulang, 15 habitat, 15 foto, kartu dan enam relai tetap tersimpan. |
| Emulasi HP 390 × 844 dan 844 × 390 | Stik dan bidikan bersamaan, jeda, pengaturan, tas, peta, penglihatan malam, akuarium, jip, Operator dan akhir ketujuh berhasil. |
| Emulasi tablet 1024 × 768 | Rangkaian sentuh yang sama berhasil. Semua 19 elemen audio utama siap, tanpa permintaan sumber daya eksternal. |

Uji terarah mengatur posisi dan sebagian prasyarat misi lewat skrip untuk memeriksa tiap cabang. Uji Operator menggunakan tombol Aksi dan UV di ketiga cincin. Uji ini belum mengukur kesulitan perjalanan antarcincin atau menyelesaikan tujuh putaran penuh. Pengujian sentuh memakai emulasi Chrome di PC. Performa GPU, suhu, audio dan pembukaan file di Android atau iOS fisik masih perlu diverifikasi.

---

## Arsip pengujian versi sebelumnya

### Jalur utama

Dua putaran Ekspedisi di Chrome memakai input keyboard otomatis untuk berjalan, berlari, membidik, menyalakan UV, dan berinteraksi. Tombol puzzle ditekan sesuai solusi. Pemain mengikuti rute Reptil → Rusa → Buaya → Harimau → Aviari → Gajah → Karantina → gerbang selatan. Tidak ada teleport atau pemberian progres pada dua putaran ini. Hasil keduanya **Kau keluar** dengan enam kandang dan nol kematian. Waktu permainan 1 menit 23 detik tidak memasukkan waktu di panel. Penguji otomatis membaca posisi ancaman dan mengetahui solusi puzzle, sehingga waktu tersebut tidak mewakili pengalaman pemain baru.

Uji terpisah memakai penempatan pemain dan kontrol kondisi adegan untuk memeriksa 15 puzzle, foto 15 mutan, enam pilihan akhir, pemulihan progres, serangan fatal, Coba Lagi dan indikator tekanan. Pengujian cabang ini tidak merupakan enam putaran penuh.

## Tampilan sentuh dan beban gambar

Chrome dengan viewport 390 × 844, skala perangkat 2, kanvas internal 436 × 945, GPU Intel UHD Graphics 770. Grafik default. Pengambilan sampel menggunakan requestAnimationFrame setelah pemanasan. Perbandingan mencakup adegan normal tanpa lapisan jumpscare.

| Sudut uji | Panggilan gambar sebelum → sesudah | Segitiga sebelum → sesudah | FPS sebelum → sesudah |
| --- | --- | --- | --- |
| Titik awal Ekspedisi | 106 → 95 | 68.610 → 54.732 | 60 → 60 |
| Reptil, x −5, z 46, sudut −0,75 rad | 104 → 98 | 64.550 → 59.722 | 60 → 60 |

Angka geometri berasal dari renderer.info.render untuk satu frame, tanpa menghitung semua biaya bayangan atau komposisi layar. Jendela sampel singkat, 26 interval awal dan 60 interval akhir. Penurunan jumlah segitiga tidak berarti kenaikan FPS yang sama. Belum diuji pada HP fisik, GPU seluler, suhu tinggi atau sesi panjang dengan baterai.

Uji sentuh mencakup gerak stik ke luar batas untuk berlari, geser dengan jari kedua, melepas kedua jari, membuka jeda sambil menahan stik, mengaktifkan Grafis hemat, dan lanjut bermain. Serangan UV dekat diuji terpisah. Waktu isi ulang turun ke enam detik. Kematian di kandang Reptil memunculkan wajah penyerang dan Coba Lagi mengembalikan pemain ke permainan.

## Perubahan yang paling terasa

- Busur di sekitar bidikan menunjukkan arah ancaman. Warna titik menunjukkan kesiapan dan jangkauan UV.
- Mutan bereaksi terhadap UV, bergerak mengitari terminal, dan beristirahat di lokasi isolasi. Rahang, langkah, sayap, kepala, dan ekor mengikuti kondisi serangan.
- Beberapa pintu keluar memicu penampakan yang bisa dilawan dengan UV atau dihindari.
- Indikator kamera dan tekanan air sudah memakai tata letak terpisah dari stik.
- Jarak pandang detail, jumlah kabut, resolusi internal, dan pembaruan antarmuka diatur untuk menekan beban per frame.


## Suara Ratri · 24 Desember 2026

- Chrome dengan Playwright, profil sentuh 390 × 844. Edisi portabel berhasil mendekode 22 klip. Uji pembuka, lewati adegan, putar ulang pita 03, kembali bermain, dan pengaturan suara Ratri.
- Profil sentuh 1024 × 768. Dengan waktu permainan dipercepat ke detik kesembilan, update memicu peringatan di area aman. Dialog selesai, bisa diputar ulang di Catatan dan berhenti saat Hening aktif.
- Desktop 1366 × 768. Uji otomatis dengan posisi dan status misi disiapkan meliputi 15 kandang, Operator, tujuh akhir dan muat ulang. PWA di localhost berhasil masuk permainan setelah koneksi dimatikan dan halaman dimuat ulang.
- Seluruh klip diperiksa dengan mendengarkan hasil kompresi. Sebagian rekaman dipotong menjadi penggalan dialog karena pelafalan. Pengujian ini tidak mencakup perangkat fisik, Safari iOS atau penilaian arah suara dengan headphone.


## Dialog empat karakter · v7

Chrome Playwright membuka seluruh 30 pita pada 390 × 844 dan 1024 × 768 dengan akses arsip disiapkan. Nama, teks arsip, lebar kartu dan pemilihan klip saat replay diperiksa. Seluruh 45 audio bisa didekode. Build ringkas 4.885.043 byte lolos uji pembuka, lewati adegan, dialog nonaktif, 15 kandang, tujuh akhir dan muat ulang offline. Skenario otomatis menggunakan status permainan yang disiapkan, tanpa perangkat seluler fisik.

## Panduan misi · v8

- Chrome Playwright 390 × 844 dan 1024 × 768. Cerita dipilih dari menu baru, tujuan awal tampil 4 m, panel membuka peta, simpanan setelah mengambil karcis memulihkan tujuan pagar rusa. Simulasi berjalan memakai update dan penanda belokan mencapai pagar rusa dan bel, lalu membuka Malam 1.
- Pemeriksaan rute antarlokasi dengan kondisi misi disiapkan. Posisi tepat di pintu lab tertutup tidak memberikan jalur keluar. Setelah membuka lab, jalur ke pita 29 dan dari sana ke sekering barat ditemukan. Jalur Sektor 0 diuji dengan akses terbuka. Penanda mengikuti geometri dan tidak menjamin jalur bebas monster.
- Chrome desktop Ekspedisi dengan status disiapkan, 15 kandang dan tujuh akhir. Pemeriksaan terpisah atas bantuan teka-teki mencakup 750 kasus. PWA berhasil masuk Cerita sesudah muat ulang offline. Belum diuji pada perangkat fisik atau dalam satu permainan Cerita penuh tanpa bantuan.

## Kalang v9 · Radio 03

Edisi portabel 5.053.081 byte. Pengujian otomatis memakai Chrome dengan Playwright dan WebGL perangkat lunak. Sebagian uji memakai posisi dan progres yang ditentukan langsung.

- 390 × 844 dan 900 × 540. Panggilan Sari, bingkai foto dua sosok, pilihan yang benar, dua penyintas, epilog dan sinyal palsu. Nol program shader gagal dalam pemeriksaan adegan.
- Cermin menuju utara, tas setelah kematian, pemutaran lintasan, tukar E dan F, serta pemeriksaan isi simpanan lokal sebelum dan setelah latihan bab. Kartu mode foto dan lintasan diperiksa secara visual setelah perbaikan CSS.
- Prolog mulai dan lanjut dari simpanan, menuju pagar rusa dan bel. Pengujian jalur sekering barat memerlukan lab yang sudah terbuka. Titik tengah pintu tertutup sengaja tidak bisa dilewati.
- Pengujian komponen meliputi tujuh pos kamera dengan status akhir dan hadiah, 15 model satwa, tiga perilaku pura-pura mati dan pembatalan oleh UV. Chrome desktop melewati 15 teka-teki, Operator, tujuh akhir dan muat ulang. PWA berhasil mulai offline.
- Belum ada uji perangkat fisik, Safari, gamepad fisik, pengukuran daya, atau satu permainan penuh semua cabang tanpa bantuan. Pantulan air dan siluet cermin disimulasikan. Bekas kerusakan permukaan bersifat visual.
