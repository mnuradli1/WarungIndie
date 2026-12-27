# Jakarta Bleeds · 11.4.0 test notes

## Night Shift review

Each pass added a failing check for a specific player action, changed the game and reran the accumulated checks. Run `node tests/loops.cjs` from this folder. These checks exercise production functions in isolation. The separate browser tests use Chromium, WebGL and temporary browser storage.

| Pass | What got in the way | Change and retest |
| --- | --- | --- |
| 1 · Movement | Jump taps disappeared just before landing. | A 120 ms buffer fires once on a soft landing. Repeated taps cost 11 stamina once. Expired input and hard falls produce no rebound. |
| 2 · Objective | A shot anywhere after entering the Archives could jam the copy. | A loud shot at 1 m interrupts. A shot at 12 m, a rooftop shot, a suppressed shot and a silent weapon do not. The HUD shows retry time and remaining work. |
| 3 · Feedback | Missed reloads looked identical. | Early, late and successful taps get distinct labels. Repeat attempts cannot change the result. A follow-up test keeps even a late result readable for 450 ms from the tap. |
| 4 · Difficulty | A roar and scream could spawn two packs together. | Story waves share a queue. Easy adds up to two walkers on a roar, Hard up to four reinforcements. A full nearby group absorbs new spawns. Nightmare retains its burst. |
| 5 · Agency | Players had to guess which shop held a new slip. | Pin a printer, walk away without losing it, collect a new trade and route to the next. The last receipt clears the pin. |
| 6 · Progression | The charge reward stopped mattering with a full battery. | Different trades unlock 7 s Lure and 18 s Echo cooldown at two and five slips. Tested nonconsecutive bits and older saves with no slips. |
| 7 · Art and sound | The dispatcher had no identifiable cue. | Eight printed boxes punch out with discoveries. A synthesized electromechanical bell gives two distinct impacts. Checked finite samples, peak amplitude and punch positions. |
| 8 · Narrative | The driver's copy ended without a response. | One reply extends Echo to at least 6.5 s. The other makes noise fade 25% faster. Both persisted across reload and challenge play. |
| 9 · HUD and fairness | The 8 m ring disagreed with the 4 m sample and 6 m pickup checks. A dodge wiped the hold. | Corrected the ring, added a meter and recovery prompts. Verified pause, decay, reentry and restoration of the 8 m story ring. |
| 10 · Replay | Extraction always followed one route. | Six daily manifests rotate on Jakarta time. Tested midnight rollover, route records by difficulty, a single Echo shortcut, victory and retry. |

### Browser follow-up

- `tests/shift.cjs` uses staged positions and browser clicks or taps. In both offline editions the printer route visited trades 1, 0, 7, 2, 4, 6, 5, 3. All 18 sample destinations across six routes were reachable in the navigation field. A staged Mimic reversal shortened pickup to seven seconds. Retry preserved the route and returning to Story preserved the reply.
- The first ticket capture showed the global header overlapping the title. After isolating it, the action was still below the fold at 812 × 375. A two-column layout now fits the controls beside the ticket. See [landscape](docs/ticket-wide-11.4.jpg) and [portrait](docs/ticket-11.4.jpg).
- `tests/escape.cjs` checked story stages, rescues, fuel, shops and challenge states across five desktop, tablet and phone layouts. `tests/district.cjs` checked all eight printers and both tin choices. `tests/reverse.cjs` checked Lite's touch Echo, interruptions and recorded voice. `tests/polish.cjs` passed 20 checks per edition.
- `tests/street.cjs` passed against the local WarungIndie distribution iframe. The intro progressed through Monas with suspended audio, touch Skip worked with a missing audio callback and Free Roam stayed quiet for 60 simulated seconds.
- Offline HTML weighs 10,562,327 bytes for Full and 7,213,212 bytes for Lite. Both grew by 11,715 bytes. There are no new recordings or textures. These are simulated encounters and viewport checks. They do not measure sustained frame rate on physical phones or represent ten full campaign playthroughs.

## 11.3.0 test notes

## Echo and character review

The review used Chrome offline, fixed encounters and captured WebGL frames. The controls test used keyboard input for Full and a real browser touch event on the Lite layout. These checks cover individual game systems. They do not measure recognition rates in human players or sustained frame rates on physical Android hardware.

| Pass | Observation | Action |
| --- | --- | --- |
| 1 · 11.2 baseline | At the sampled warning frame, all three striking wrists reached 1.59–1.79 m in normalized model space. The three contacts held their radios forward. | Separate the warning silhouettes, stage three different radio poses and keep the existing hit timing. |
| 2 · first playable pass | The runner dipped and the heavy rose, but a walker's hand vanished behind the torso at the test angle. Ratih reached short of the headset. A touch-triggered call drew the walker toward the Mimic. | Open the walker's arm, reduce shoulder twist and solve the listening hands relative to the moving head. |
| 3 · correction | The walker's peak wrist displacement between samples fell from 216 to 159 mm. The first contact solver made Ratih's hand move up to 73 mm in one 60 Hz sample and twisted the sleeves. | Align the forearm bend with the elbow, ease the transition and lengthen Ratih's gesture. Added a tutorial, journal entry, timeout and muted subtitle cleanup. |
| 4 · regression | Ratih's peak hand displacement fell to 36 mm. Mira's handset and Ratih's palm reached their ear targets to the nearest millimetre. | Measure 481 poses per NPC, test normal calls, interceptions, cancellations, combat and headset contact on the packaged builds. |

See the [previous poses](docs/cast-11.2.jpg), [updated contacts](docs/cast-11.3.jpg), [attack motion](docs/attacks-11.3.jpg) and [Echo on a narrow screen](docs/echo-11.3.jpg).

**Radio test.** The player starts 9.1 m from the Mimic with a walker in between. Echo must play a panned reply from the actor, draw the walker closer over 60 fixed 25 ms updates and expire without spawning another enemy. Tests also cover blocking geometry, committed story traffic, interference at Gambir, cooldown, a late interception with audio muted, gunfire, hiding, recorder priority and journal feedback.

The release builds both diverted the staged walker by 1.32 m toward the source in 1.5 seconds. All 16 reverse-call checks and the existing encounter checks passed on Full and Lite. The station test covered the flood code, picking the wrong channel, retreat, retry, a clean choice, spatial speech and survivor assistance at widths of 1100, 390 and 812 pixels.

**Rendering probe.** The 640×360 touch layout stages twelve infected, low quality, rain and a reduced render scale of 0.7. Chrome uses software WebGL. Removing only the additive road streaks saved one draw and showed no reliable timing advantage. The staged street kept those streaks. Under sustained mobile load the rain line count in this scene fell from 651 to 411 and splash instances from 20 to 13. The updated crowd prioritizes an immediate threat for fine detail. With weather and the full staged crowd enabled the sample reported 52,380 triangles and 105 calls. The probe includes variants without precipitation and with lower-detail actors. Absolute timings depend on the host.

```sh
node tests/echoes.cjs
node tests/reverse.cjs tests/full portable/Jakarta-Berdarah.html
node tests/reverse.cjs tests/lite portable/Jakarta-Berdarah-Ringan.html
node tests/rain-cost.cjs portable/Jakarta-Berdarah-Ringan.html
```

## Movement and gameplay review for 11.2.0

**What made the movement feel stiff?** The fastest rescue pace drove the same short stride as a walk, reaching about seven steps a second. The infected could swing an arm forward with the leg on the same side. Camera movement and footstep sounds followed different clocks. During rescues the player also had little indication of how long they could leave a frightened civilian in danger.

The new step solver accounts for hip rotation and lateral movement. At full pursuit speed Dini now takes about 4.2 steps per second. At walking speed she shortens her stride. Raka's movement uses one distance counter for camera, footsteps and weapons, and blends back to rest after stopping. The rescue warning shows time left until the emergency choice. Stay near a frightened civilian on the side away from the threat and sneak to draw them away. Clear close threats and defend the tent as before.

### Controlled measurements

Offline Chrome rendered 121 poses per character with one straight stride each on flat ground. Values are the maximum minus minimum world-space ankle position along the direction of travel during the central part of the first stance, rounded to the nearest millimetre.

| Movement | 11.1 Full | 11.2 Full | 11.2 Lite |
| --- | ---: | ---: | ---: |
| Walker | 7 mm | 0 mm | 0 mm |
| Runner | 7 mm | 0 mm | 0 mm |
| Dini at 3.78 m/s | 23 mm | 0 mm | 0 mm |

The test does not measure turning, stairs, the entire stance or device frame rates. The rig tests checked 45 meshes per edition, plus 140 samples during crouch transitions. The attack test sampled 73 poses each for three classes. Both offline builds passed the encounter checks, rescue direction and distance checks, player step timing and settling. Maps, shops, story branches and rescue completion were checked in five viewport sizes. Touch emulation was used for mobile.

- [Watch the staged movement clip](docs/walk-v11.2.mp4) from the Full build. It uses a controlled camera and 144 offline WebGL frames at 24 fps, without audio. It is separate from both playable files.
- Compare [walking before](docs/walk-11.1.jpg) with [walking after](docs/walk-11.2.jpg).
- Compare [the original cast](docs/cast-11.1.jpg) with [the updated cast](docs/cast-11.2.jpg).

**Remaining review items.** At very close range, hair clumps and some clothing edges still look angular. Check rapid turns near shop doorways, escalation from a quiet escort into combat and sustained performance on a physical midrange phone before claiming console-level parity.

## Encounter review for 11.1.0

Five passes through the same street encounter in offline Chrome. The tests stage actors at fixed positions, advance the game simulation in 25 ms steps and capture the WebGL scene. The Normal story profile was used. The last run also passed on Full and Lite.

| Pass | Findings |
| --- | --- |
| 1 · baseline | A walker facing away travelled 0.90 m in 750 ms. The Blind One turned 1.00 m sideways toward silent movement. The swipe followed a 63° sidestep and dealt 13 damage. Three attackers wound up together. |
| 2 · perception | Both unintended movements fell to zero. The Blind One still advanced 2.62 m toward the sound. A retreating player was hit and a pursuer stopped short of opening a closed shutter. |
| 3 · contact | A sidestep avoided the hit and one of three attackers wound up. The shutter opened. Backing up 52 cm during the windup still resulted in a hit. |
| 4 · footwork | Capping the last step fixed the retreat. A direct hit still dealt 13 damage. A knee hit and a strong hit to a heavy interrupted their attacks. |
| 5 · interactions | Confirmed body contact, sliding along a shoulder, passing with a dodge, Spitter warning and interruption, fixed acid aim, Stalker movement when unwatched, parrying and reacquisition after a miss. |

Compare the [original encounter](docs/encounters-before.jpg) and [updated encounter](docs/encounters-after.jpg). The top row shows the same sidestep. The bottom row shows a heavy taking a knee hit. The [motion sheet](docs/attack-motion.jpg) shows the walker, runner and heavy at four points in an attack.

## Results

Chrome ran the game offline from local files. The regression tests use controlled game states, including checkpoints and story branches.

| Test | Result |
| --- | --- |
| Character rigs | 45 meshes per edition across 11 infected types at three detail levels and six NPCs at two levels. Checked geometry, skin weights, joint indices and ankle height. |
| Attack motion | Sampled 73 poses per attack for the walker, runner and heavy infected. Compared four phases of each on screen. |
| Story difficulty | Normal on desktop source, Easy on touch Lite, Hard on touch Full. Verified starting medkits, a nominal 10 damage hit, a runner's warning, weapon switching, 11 unique profiles and checkpoint difficulty after changing the new game setting. |
| World stories | Visited a dispatch point in each of eight shop types, tested recharge, duplicate prevention, complete log, both Camp 04 choices and saved results in offline Chrome. Used controlled positions. |
| Sound design | All ten procedural buffers contained finite nonzero signals. Checked voice cap, cleanup and mute. The walking test covers the wet footstep audio path. |
| Radio and briefing | Offline Chrome at 1280×760, 390×844, 844×390, 320×568, 768×1024 and 667×375. Checked all three frequencies, radio stop, navigation setting, map flip, notes for 11 checkpoint stages and saved menu button bounds. |
| Touch camera | 393×738 source, 844×390 Lite and 768×1024 Full. Checked rapid taps, walking while firing, cancelled touches, simultaneous look and Fire drags, handoff, extra fingers, release and keyboard quick turn. |
| Interrupted intro and exploration | Touch iframe at 393×738. Suspended audio at Monas, missing ended event, Skip, resumed audio, 60 simulated seconds at spawn, attack recovery, retreat and Free Roam on a new profile passed. |
| Rendering and combat | 20 checks each on the desktop source and touch Lite, including a simulated standard controller, disconnect, shadow and render target changes, timing windows, stride sound and ammo conservation |
| Full desktop audio | 56 checks passed, 178 bank clips decoded, 10 cached |
| Lite touch audio | 42 checks passed, 136 bank clips decoded, 5 cached |
| Source touch audio | 56 checks passed, 178 bank clips decoded, 5 cached |
| World and campaign | Passed at 1366×768, 390×844, 844×390, 1024×768 and 768×1024 |
| Signal and survivor interactions | Passed on Full at 1100×660 and Lite at 390×844 and 812×375, including muted receiver puzzles |
| English recording import | 149 spoken lines across 13 voices. Two Dimas messages intentionally remain text. |

The audio tests cover radio replay, a false transmission using the original buffer, pausing and resuming speech, conversation handoffs, mute, decoded duration, cache limits, district cues, casualty variants, ending clips, positional effects and jump scare controls. Decoding counts refer to the dialogue and supplemental effects bank. The shared base sounds are separate.

The world tests check 140 buildings, 30 roofs and 11 bridges. Scenarios include doors and glass, fuel explosions, civilian escorts, field supplies, relay panels, checkpoints, controls and the hidden ending. The tests exercise selected states. They do not establish campaign difficulty, physical device frame rate or battery consumption. There was no complete manual start-to-finish run of this build.

## Visual review for 11.0.0

The [viewer](docs/visual-review-v11.html) includes six views at two sizes plus five interface images. All twelve pairs and five images decoded offline. The broader gauntlet rendered twelve scenes at each size. The opening street used 120 calls and 49,044 triangles at 1100×660 and 104 calls and 37,306 triangles at 812×375. Both added one draw call relative to 10.0.0. The comparison isolates the opening view by removing enemies.

On the story profiles, a nominal 10 damage hit took 6.8, 10 and 13.1 health respectively. The ordinary runner telegraph lasted 647, 490 and 421 ms. The touch test of the local WarungIndie frame uses the portal copy, including its bridge. One initial attempt timed out waiting for the first voice. The complete iframe test passed on retry. Three additional fresh profiles each played the first voice and reached the visible HUD after Skip. The initial timeout was not reproduced.

## Visual review for 10.0.0

See the [title](docs/title-v10.jpg), [radio](docs/radio-v10.jpg), [mission map](docs/briefing-v10.jpg) and [journal](docs/notes-v10.jpg). These screenshots and the fixed camera captures are separate from both portable editions.

Twelve fixed views rendered at each of two sizes in offline Chrome. The [opening street](docs/street-v10.jpg) took 119 draw calls and 44,822 triangles at 1100×660, and 103 calls and 34,642 triangles at 812×375. The [close attack](docs/attack-v10.jpg) took 84 calls and 36,152 triangles at 812×375. Counts describe single frames in the test scenes.

## Earlier visual review for 9.0.0

The [comparison viewer](docs/visual-review.html) opens offline. Drag the divider to compare v8 with v9. All 24 pairs decoded in an offline Chrome session. The portrait sheet, attack poses and comparison frames are excluded from both portable builds.

The review used fixed cameras and Chrome software rendering. The opening frame clears the enemies to isolate the street. The group and crowd tests include enemies. Each cell reports draw calls and triangles submitted for a single frame.

| View | v8 | v9 |
| --- | ---: | ---: |
| Street, 812×375 | 100 / 31,702 | 101 / 32,686 |
| Group, 812×375 | 82 / 41,589 | 84 / 43,604 |
| Street, 1100×660 | 116 / 41,406 | 117 / 42,558 |
| Group, 1100×660 | 87 / 63,762 | 89 / 71,328 |
| 18 infected, 390×844 | 105 / 68,901 | 106 / 68,790 |

The close group costs more geometry, particularly on desktop. The phone crowd test limits high-detail rigs to the three closest threats. Counts exclude per-pixel shader work and CPU animation time.

A motion pass exposed a sudden wrist movement during the heavy attack. Retiming the shoulder and swing reduced the largest step between sampled poses from 0.337 to 0.171 in local model units. This measures continuity along a sampled animation curve, independent of screen refresh rate.

The signal tests cover the three-tap response, both receiver assignments, replay, a wrong answer, retreat and retry, a clean choice, checkpoint data, interrupting a Mimic, Dini at the correct receiver, Iwan’s shutter and lure, the trauma kit, archive interruptions and the return to the Harmoni mast.

## Reproduce

With Chrome installed and `playwright-core` available to Node.js, build both files as described in [README](README.md) and run the tests from this folder.

```sh
node tests/walk.cjs tests/full portable/Jakarta-Berdarah.html
node tests/walk.cjs tests/lite portable/Jakarta-Berdarah-Ringan.html
node tests/encounters.cjs tests/frames
node tests/encounters.cjs tests/full portable/Jakarta-Berdarah.html
node tests/encounters.cjs tests/lite portable/Jakarta-Berdarah-Ringan.html
node tests/instrument.cjs
node tests/district.cjs
node tests/receiver.cjs
node tests/camera.cjs
node tests/street.cjs
node tests/polish.cjs
node tests/escape.cjs
node tests/suara.cjs
node tests/echoes.cjs
node tests/gauntlet.cjs tests/frames
node tests/rigs.cjs tests/frames
node tests/motion.cjs tests/frames
```

The street test also accepts the game entry URL or the path to a portal copy of index.html. It creates a same-origin iframe in a fresh Chrome profile. Only the test wrapper is substituted when using a live URL. The game and assets load from the given host.

To rebuild the v11 viewer, run `node tests/instrument.cjs tests/frames`, `node tests/receiver.cjs tests/frames` and `node tests/district.cjs tests/frames` alongside the gauntlet. Use a matching v10 gauntlet baseline and run `node tests/compare.cjs tests/baseline tests/frames --v11`.

To rebuild the earlier comparison, supply a separate baseline directory with matching camera captures and motion sheet from the earlier build. Run `node tests/compare.cjs tests/baseline tests/frames` to replace the viewer.

The suites open isolated browser contexts with offline networking. The escape suite also runs the fuel, shops, story and survival scenarios. The audio suite verifies both portable builds and the source page. The older [test records](docs/history/PLAYTEST.md) describe previous versions.
