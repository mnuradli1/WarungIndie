# Jakarta Bleeds · 9.0.1

Jakarta, 02:17. Raka hears his sister on the radio. Sari is trapped in an ambulance with six patients. Someone on the same frequency knows exactly how she sounds.

## Play offline

Open either HTML file in a browser with WebGL and Web Audio. Both files are self-contained. The original filenames and save keys are unchanged. Keep using the same browser and file location for the best chance of retaining a checkpoint.

| Edition | Size | Audio |
| --- | ---: | --- |
| [Full](portable/Jakarta-Berdarah.html) | 10.41 MB | Full dialogue, combat callouts and extra environmental effects |
| [Lite](portable/Jakarta-Berdarah-Ringan.html) | 7.06 MB | All 136 story, exploration and character recordings, compressed for mobile |

Both editions include the same map, missions, rescues, alternate modes and endings. Lite drops 13 short combat callouts and 29 additional environment and interaction sounds. The core effects remain available. The English interface retains local names and the Jakarta time zone. Headphones help with positioning enemies. Settings include dialogue volume, aim assist, reduced motion and jump scares.

## What's new in 9.0.1

- Story Mode starts with slower walkers and gives you longer to dodge. Runners no longer sprint or flank. Break sight for a few seconds or put 15 meters between you and an ordinary pursuer. Loud noises, active defenses and bosses can still draw attention.
- Street encounters depend on moving to another block. The game no longer sends a stream of new enemies at a stationary player outside combat objectives. Quiet rooftops give you somewhere to rest.
- Choose **More Modes → Free Roam** immediately on a new profile. There are no timed street waves or roaming Hunter spawns. Buildings, noisy actions, rescues and side missions can still be dangerous. Horde, Extraction and Nightmare retain the faster pace.
- A stalled voice clip can no longer hold a cinematic indefinitely. The game continues with subtitles while the browser suspends audio. Tap a control to resume audio after an interruption.

## What's new in 9.0

- Watch the shoulders to read an attack. Walkers sweep across the body, runners reach forward and heavy infected wind up before striking. Moving jaws, uneven teeth, loose hair and torn work clothes give the infected more detail at close range.
- Bayu, Mira, Ratih, Dini, Iwan and Mrs Yati have individual faces, clothing and equipment. They blink, turn toward the player, and shift their weight as they move. Escorted civilians adjust their stride to their speed.
- Follow the scattered papers on Sudirman, look for broken vials in Cikini and check the departure boards at Gambir. The streets have new pavement damage, overhead wires and service equipment on building facades.
- The new characters and street details use code-generated geometry and shared textures. On the phone profile, dense groups reserve the most detailed animation rigs for the nearest threats.
- [Compare v8 and v9](docs/visual-review.html) across 12 views on desktop and mobile. The offline viewer also includes all six character portraits and four phases of each attack.

## Features introduced in 8.0

- Medium and High on WebGL 2 add flashlight shadows from nearby infected, depth-based shading, highlight bloom, edge smoothing, color grading and rain on the lens. Low renders directly and remains the default on touch devices. All profiles include a rebuilt ambulance, improved rifle finishes and local street light haze.
- Enemy footsteps follow leg animation. Three short reflections change with nearby walls. Impacts and falling brass use the existing recordings. Dialogue retains its own volume control.
- Tap reload again when the moving marker reaches gold. A successful input speeds up the remainder of the animation. A miss finishes at normal speed. The weapon now trails fast turns, drops during a sprint and settles after recoil.
- Dodge an incoming frontal swing in its final 145 ms. Hit the same attacker with a shot or a slash within 1.17 seconds for an 85% bonus to that hit. In the faster challenge modes, runners on Normal and Hard can flank around a closer infected in open streets.
- Standard browser gamepads support dual sticks, combat, menu navigation and optional vibration. Use the D-pad to navigate, Cross / A to select and Circle / B to go back. In combat use L2 to aim or parry, R2 to attack, L1 to dodge, R1 to slash, Cross / A to interact, Circle / B to jump, Square / X to reload and Triangle / Y to swap. Stick clicks sprint and sneak. D-pad up heals, right throws a lure, left switches the light and down opens the bag. Start pauses and Select opens the map. Click once in the game if your browser requires a gesture to unlock audio.

## Story features from 7.0

- Sari gets a quiet opening. Watch the ambulance and learn to answer a signal through a pipe at Bundaran HI.
- Gambir has two physical receivers. Investigate both, replay them, compare the knock patterns and trust a channel. The correct side varies by run. A wrong answer brings a Mimic. Break its interference by fighting, hiding or retreating.
- A nearby Mimic borrows familiar English dialogue from the existing cast. Its direction changes with the camera. Walls dampen the sound. Its jaw responds to the recording. A hit or a distraction can stop it from calling reinforcements.
- At the City Archives, loud gunfire briefly interrupts the copy. At Harmoni, disconnect the false line and get back to the mast under attack.
- Dini can identify copied signals. Iwan can open a side shutter and use a backup lure. Mrs. Yati supplies a one-use trauma kit. The log records how you handled Gambir.
- Procedural detail includes weathering, wet reflections, window lights, vehicle trim, the station and isolation bays. The [interactive comparison](docs/visual-review.html) is separate from the game.

## Your first night

Choose **Story Mode**. Follow the gold route to the transmitter at Bundaran HI. Hold the circle for 12 seconds. If the power fails, connect the two-stripe panel. The top-left objective changes as you move. Use the mission briefing to return to the story after a detour. Teal routes lead to optional objectives.

Three acts cover 11 missions. Listen for the two knocks, look for civilians and compare the radio log with what you find in the city. The people you help and your decisions at the studio can change the ending. Other modes include Horde, Extraction and Nightmare. Free Roam is available from the start.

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

The first command updates the main cue list. The second validates English keys against [the master script](voice/script.json). The packer builds both editions from the included bank and refreshes content hashes for the CSS and script URLs in index.html. Run it before publishing the source directory to a portal. Publish the updated index alongside the matching scripts, including cast.js, evidence.js, resolve.js and feedback.js. The portal must revalidate HTML and respect URL query parameters for cache invalidation to work. It caches compressed audio outside the game. No service account or network access is needed. The optional `voice/eleven.cjs` importer is only for rebuilding the full bank from the original private recording directory.

See the [original concept review](REVIEW.md) and [test notes](PLAYTEST.md). Earlier development records are preserved under `docs/history` and excluded from both game files.
