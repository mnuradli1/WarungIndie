# Jakarta Bleeds · 7.0.0

Jakarta, 02:17. Raka hears his sister on the radio. Sari is trapped in an ambulance with six patients. Someone on the same frequency knows exactly how she sounds.

## Play offline

Open either HTML file in a browser with WebGL and Web Audio. Both files are self-contained. The original filenames and save keys are unchanged. Keep using the same browser and file location for the best chance of retaining a checkpoint.

| Edition | Size | Audio |
| --- | ---: | --- |
| [Full](portable/Jakarta-Berdarah.html) | 10.33 MB | Full dialogue, combat callouts and extra environmental effects |
| [Lite](portable/Jakarta-Berdarah-Ringan.html) | 6.98 MB | All 136 story, exploration and character recordings, compressed for mobile |

Both editions include the same map, missions, rescues, alternate modes and endings. Lite drops 13 short combat callouts and 29 additional environment and interaction sounds. The core effects remain available. The English interface retains local names and the Jakarta time zone. Headphones help with positioning enemies. Settings include dialogue volume, aim assist, reduced motion and jump scares.

## What changed in 7.0

- Sari gets a quiet opening. Watch the ambulance and learn to answer a signal through a pipe at Bundaran HI.
- Gambir has two physical receivers. Investigate both, replay them, compare the knock patterns and trust a channel. The correct side varies by run. A wrong answer brings a Mimic. Break its interference by fighting, hiding or retreating.
- A nearby Mimic borrows familiar English dialogue from the existing cast. Its direction changes with the camera. Walls dampen the sound. Its jaw responds to the recording. A hit or a distraction can stop it from calling reinforcements.
- At the City Archives, loud gunfire briefly interrupts the copy. At Harmoni, disconnect the false line and get back to the mast under attack.
- Dini can identify copied signals. Iwan can open a side shutter and use a backup lure. Mrs. Yati supplies a one-use trauma kit. The log records how you handled Gambir.
- Procedural detail includes weathering, wet reflections, window lights, vehicle trim, the station and isolation bays. The [interactive comparison](docs/visual-review.html) is separate from the game.

## Your first night

Choose **Story Mode**. Follow the gold route to the transmitter at Bundaran HI. Hold the circle for 12 seconds. If the power fails, connect the two-stripe panel. The top-left objective changes as you move. Use the mission briefing to return to the story after a detour. Teal routes lead to optional objectives.

Three acts cover 11 missions. Listen for the two knocks, look for civilians and compare the radio log with what you find in the city. The people you help and your decisions at the studio can change the ending. Other modes include Horde, Extraction and Nightmare. Finishing the story unlocks Free Roam.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move, sprint, look | WASD, Shift, mouse | Left stick, push fully to sprint, swipe right half to look |
| Attack, aim or parry | Left click or E, right click | Attack, shield for melee |
| Weapons, reload | B, Q or wheel, R | Weapon name, circular arrow |
| Slash, lure | F, T | Knife, Lure |
| Jump or climb, dodge | C, Space | Up arrow, double arrow |
| Door, loot, hide, escort | G | Context button |
| Heal, bag | H, I | Plus, Bag |
| Briefing, leads, log | L, N, J | Objective, Leads, pause menu |
| Map, pause | M, Esc | Map, pause |

The pistol has unlimited reserve ammo. A knife costs no stamina. Try a frontal parry as the orange ring appears. Shoot a red drum from cover after tossing a lure. The blast can set nearby vehicles on fire. Keep an escape route open.

## Sound and build

The English voice bank contains 149 ElevenLabs v4 performances across 13 voices. Dimas's two messages appear as text. Radio transmissions queue behind active speech, and the log lets you replay important calls. The dialogue cache holds up to five decoded clips on touch devices or ten on desktop. Enemy sounds use the existing recordings with distance, direction, cover and attack timing applied at runtime.

Open [index.html](index.html) to run the full source build. The city, rigs, animation and effects run in JavaScript. Artwork, texture sheets, sound clips, Three.js and fonts are local. See [art notes](ART.md) and the licenses under `vendor`.

Rebuild with Node.js and FFmpeg on PATH. From this directory run the following commands.

```sh
node voice/build.cjs
node voice/script.cjs
node pack.cjs
```

The first command updates the main cue list. The second validates English keys against [the master script](voice/script.json). The packer builds both editions from the included bank. It caches compressed audio outside the game. No service account or network access is needed. The optional `voice/eleven.cjs` importer is only for rebuilding the full bank from the original private recording directory.

See the [original concept review](REVIEW.md) and [test notes](PLAYTEST.md). Earlier development records are preserved under `docs/history` and excluded from both game files.
