# Jakarta Bleeds 11.2 gameplay review

Claude Fable 5 reviewed two briefs with the [stride study](docs/walk-11.2.jpg), [cast](docs/cast-11.2.jpg), [previous attack strip](docs/attack-motion.jpg) and [mobile HUD](docs/mobile-v11.jpg). The second brief clarified movement speeds and existing animation layers. Fable saw still frames and descriptions. It did not run the build or watch the movement video. This is a synthesis with developer checks against the game. All targets below are proposed experiments.

## Recommended experiments

1. **Read the next attack from posture.** The three attacks finish differently, but the raised arm can look similar early on. Try a horizontal shoulder coil for walkers, a low two-handed crouch for runners and a rising stretch for heavies. Leave hit timing and range unchanged. Test on phone-sized clips at actual encounter distances in rain. Can players identify at least 80% of attacks before contact?
2. **Turn a borrowed voice against the infected.** The current Mimic can already repeat familiar dialogue, draw reinforcements and be interrupted. Prototype a radio challenge that makes a nearby Mimic reply from its location, drawing local infected there. Reuse existing lure behavior. Keep the two-knock puzzle intact and avoid giving away its answer. Avoid adding the Spitter's attack to the Mimic. Measure voluntary use and whether this makes an escape trivial.
3. **Give each radio operator a distinct resting gesture.** The first three cast portraits show very similar grips. Let one check the display, another hold the receiver close to the ear, and the third lower it while listening to Raka. Check hands, straps and radios at close range during turns. Test whether players can match names to silhouettes without color cues.
4. **Profile a crowded rainy street on Android.** Compare frame times with rain and reflection layers toggled separately and then with reduced character detail. Investigate GPU overdraw and CPU posing independently. The current renderer already culls offscreen actors and batches contact patches within seven scaled metres. The bottleneck remains unmeasured.

## Advice held back

The 1.16 m/s value belongs to the walker. A civilian's 5.65 m/s is the catch-up ceiling, with speed tapering as the gap closes. Capping it at 4.4 m/s would let a player walking at 4.75 m/s steadily pull ahead. Log actual spacing and stop frequency before changing it. Arm counter-swing, torso rotation, head tracking and blinking already exist. Their readability in motion is the useful question.

No gameplay changes were made during this review.
