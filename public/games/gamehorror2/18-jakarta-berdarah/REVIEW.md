# Jakarta Bleeds · 6.3 concept review

The following is the assessment before the 7.0 changes. See the [current build notes](README.md) and the [visual comparison](docs/visual-review.html).

**The strongest idea is that a familiar voice can get you killed.** Raka can hear his sister, but a creature can repeat her words. The player has a reason to listen closely and a reason to doubt what they hear. The first few minutes rarely ask them to act on that doubt.

This assessment draws on the English opening, campaign scripts, encounter logic and controlled browser tests. It includes story spoilers. The proposed changes below are design recommendations for a future build.

## Where the game earns attention

- **The seventh vial.** Six patients and seven doses turn an inventory detail into a question about Sari. The answer changes how the player understands the mission. More objectives could carry a clue like this.
- **The radio.** A false transmission reuses the actual recording with a delayed echo and altered pitch. A player who remembers the first call can recognize the trap. Two knocks and a reply of three tie that trick to the siblings' childhood during a flood.
- **Street combat.** A lure, a fuel drum and a car alarm can clear a street or block the way out. The Screamer can be interrupted mid-breath. These encounters reward reading the scene before shooting.
- **The witnesses.** The fourth voice at a tent holding three people is a strong payoff. The recording, rescued civilians and dual broadcast give the hidden ending a connection to the player's actions.

## Where tension slips away

| Observation | Player experience | Change to test |
| --- | --- | --- |
| Sari's first call competes with enemies, a control reminder, the compass route and an objective. | On a phone the player can miss the most important line while learning to aim. | Give Sari a few seconds alone. Hold the control reminder until the first quiet moment. |
| Bundaran HI, Gambir and Harmoni ask for holds of 12, 16 and 20 seconds. The archive adds a 10-second copy. | The player learns to expect another countdown. Panels add variation, but the briefing can give away the answer. | Keep the first hold. At Gambir, trace two competing signals by moving between platforms. |
| The route usually identifies the correct destination even when a caller lies. | Following the marker wins over listening. | Mark a safe search area and two plausible sources. Let the player verify the caller. Offer an explicit route on request. |
| Completing three leads unlocks Dual Broadcast at the studio. Civilian rescues help unlock the hidden ending. Much of that payoff arrives late. | A detour can feel like another item on a list. | Let one early rescue open a shutter, warn of a false call or guide Raka to a rooftop before the next mission. |
| The cover shows a single unsettling face. The first street presents several exposed targets and bright fuel labels. | The opening reads as an arcade firefight before the player has time to fear the infected. | Stage the first silhouette behind the ambulance glass. Let the player see it move once in the reflection before the attack. |

## First experiment

At Bundaran HI, let Sari knock twice while the player connects a panel. Teach the three-knock reply through a successful exchange. At Gambir, play two calls in her voice. One gets the rhythm wrong. Keep the station marked, allow a replay and provide equivalent visual pulses with captions.

The correct choice opens a quiet path past the platform. The wrong one wakes a small group and leaves a viable escape through a locker or service exit. The cost is immediate and recoverable. Save the biggest horde for the moment after the player thinks they are safe.

Test with fresh players on headphones, phone speakers and muted audio. Ask them who they were looking for, which call they trusted and what gave it away. Check whether they can recover from the wrong choice without reopening the briefing. If most players only remember following the arrows, revise the clue before expanding the map.
