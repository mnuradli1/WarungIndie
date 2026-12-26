# Jakarta Bleeds · 11.2.0 test notes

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
