# Jakarta Bleeds · 8.0.0 test notes

## Results

Chrome ran the game offline from local files. The opening was checked with ordinary movement input and aim assist off. The regression tests use controlled game states, including checkpoints and story branches.

| Test | Result |
| --- | --- |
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

The [comparison viewer](docs/visual-review.html) opens offline. Switch between six locations and two viewport sizes. Drag the divider across each frame. Neither the screenshots nor the viewer are included in the portable builds.

The baseline and revised opening use a fixed camera with the enemy list cleared to isolate the lighting. On the 812×375 phone profile the opening changed from 99 draw calls and 29,522 triangles to 100 calls and 31,702 triangles. The 1100×660 desktop profile changed from 113 calls and 39,198 triangles to 116 calls and 41,406 triangles. A heavier test with 18 infected at 390×844 submitted 105 calls and 68,901 triangles. These figures exclude the cost of shader work per pixel.

The signal tests cover the three-tap response, both receiver assignments, replay, a wrong answer, retreat and retry, a clean choice, checkpoint data, interrupting a Mimic, Dini at the correct receiver, Iwan’s shutter and lure, the trauma kit, archive interruptions and the return to the Harmoni mast.

## Reproduce

With Chrome installed and `playwright-core` available to Node.js, build both files as described in [README](README.md) and run the tests from this folder.

```sh
node tests/polish.cjs
node tests/escape.cjs
node tests/suara.cjs
node tests/echoes.cjs
node tests/gauntlet.cjs tests/frames
```

The suites open isolated browser contexts with offline networking. The escape suite also runs the fuel, shops, story and survival scenarios. The audio suite verifies both portable builds and the source page. The older [test records](docs/history/PLAYTEST.md) describe previous versions.
