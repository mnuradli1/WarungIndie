# Jakarta Bleeds · 9.0.1 test notes

## Results

Chrome ran the game offline from local files. The regression tests use controlled game states, including checkpoints and story branches.

| Test | Result |
| --- | --- |
| Character rigs | 45 meshes per edition across 11 infected types at three detail levels and six NPCs at two levels. Checked geometry, skin weights, joint indices and ankle height. |
| Attack motion | Sampled 73 poses per attack for the walker, runner and heavy infected. Compared four phases of each on screen. |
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

## Visual review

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

To rebuild the comparison, supply a separate baseline directory with matching camera captures and motion sheet from the earlier build. Run `node tests/compare.cjs tests/baseline tests/frames` to replace the viewer.

The suites open isolated browser contexts with offline networking. The escape suite also runs the fuel, shops, story and survival scenarios. The audio suite verifies both portable builds and the source page. The older [test records](docs/history/PLAYTEST.md) describe previous versions.
