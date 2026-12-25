"use strict";

// The briefing and the map share the campaign's zero-based stage index.
// Only reveal branch-specific information after the choice at Radio 93 FM.
const storyStages = [
  {
    act: 1,
    chapter: "Sari’s Voice",
    title: "Broken Signal",
    destination: "Bundaran HI",
    why: "Your sister Sari is trapped in an ambulance with six patients. Her signal is fading.",
    action:
      "Follow the gold arrows. Hold the transmitter circle for 12 seconds. If power fails, go to the 2-stripe panel and select Connect.",
  },
  {
    act: 1,
    chapter: "Sari’s Voice",
    title: "A Dose for Dimas",
    destination: "Cikini ER",
    why: "The radio crackles back to life. Sari needs serum. The bite on Dimas’s hand is turning black.",
    action:
      "Enter Cikini ER. Walk up to the red-capped vials on the center table to collect the serum automatically.",
  },
  {
    act: 1,
    chapter: "Sari’s Voice",
    title: "Platform Two",
    destination: "Gambir Station",
    why: "Sari’s voice tells you to come to platform two alone. The second transmitter can trace the call.",
    action:
      "Compare receivers A and B outside Gambir Station. Listen for the family knock code, then choose which signal to trust.",
  },
  {
    act: 2,
    chapter: "What Mimics Us",
    title: "A Sharp Breath",
    destination: "Pasar Baru",
    why: "Something at Gambir copied the sound of Sari breathing. Now it’s drawing the horde toward the ambulance.",
    action:
      "Follow the marker to Pasar Baru and kill the Screamer. Fire a burst as it inhales to cut off the scream.",
  },
  {
    act: 2,
    chapter: "What Mimics Us",
    title: "Borrowed Voices",
    destination: "Depot 17, Kemayoran",
    why: "The first recording of a mimic is on a dead server. A fuse from Depot 17 could bring it back online.",
    action:
      "Enter Depot 17 in Kemayoran. Walk up to the box marked FUSE in the middle of the warehouse to take it.",
  },
  {
    act: 2,
    chapter: "What Mimics Us",
    title: "The First Recording",
    destination: "City Archives, Kota Tua",
    why: "A recording of the first patient may reveal where the voice hunting Sari came from.",
    action:
      "Enter the City Archives and find the green screen in the center. Stay within 5 m of the server for 10 seconds to copy the recording. Gunfire interrupts the transfer.",
  },
  {
    act: 2,
    chapter: "What Mimics Us",
    title: "Behind the Bus",
    destination: "Glodok",
    why: "The recording points to Monas, but the Butcher has cut off Sari’s ambulance in Glodok.",
    action:
      "Reach the marker in Glodok and kill the Butcher. Get out of the red circle before its fists hit the pavement.",
  },
  {
    act: 3,
    chapter: "Two Knocks",
    title: "A Stranger on the Line",
    destination: "Harmoni",
    why: "One last transmitter will let you guide Sari without giving away her position over the radio.",
    action:
      "Approach the transmitter. Cut the false channel at the striped panel, then take the live line back to the mast.",
  },
  {
    act: 3,
    chapter: "Two Knocks",
    title: "Raka’s Answer",
    destination: "93 FM Studio, Tanah Abang",
    why: "The pilot has one flight left. Through the static you hear two knocks, the code you and Sari used during the flood.",
    get action() {
      const dual = (state === "menu" ? checkpoint : g)?.field?.quests?.every((q) => q === 2);
      return dual
        ? "Choose a broadcast at the center console. Bayu, Mira and Ratih are standing by if you select Dual Broadcast."
        : "Choose a broadcast at the center console. To unlock Dual Broadcast, open Leads and finish the missions for Bayu, Mira and Ratih first.";
    },
  },
  {
    act: 3,
    chapter: "Two Knocks",
    title: "The Nest at Monas",
    destination: "Monas",
    get why() {
      const run = state === "menu" ? checkpoint : g;
      if (run?.field?.dual)
        return "Sari is bringing the patients to Monas. Bayu has the sample. The Broodmother is blocking the flight path.";
      return run?.convoy
        ? "Your three knocks have guided the ambulance to Monas. The pilot won’t land while the Broodmother is alive."
        : "The helicopter can’t take the serum to the lab until you clear the Broodmother from the flight path.";
    },
    action:
      "Reach the marker at Monas and kill the Broodmother. When the red lane appears, dodge sideways and aim for the head.",
  },
  {
    act: 3,
    chapter: "Two Knocks",
    title: "Last Flight",
    destination: "North of Monas",
    get why() {
      const run = state === "menu" ? checkpoint : g;
      if (run?.field?.dual)
        return "Ratih will draw the horde away so the patients and Mira’s sample can reach the helicopter.";
      return run?.convoy
        ? "Sari needs time to get all six patients to the helicopter."
        : "The pilot is hovering over the pickup zone, waiting to fly the serum to the lab.";
    },
    get action() {
      return (state === "menu" ? checkpoint : g)?.convoy
        ? "Enter the gold circle under the helicopter north of the monument. Hold for 15 seconds until the ambulance arrives."
        : "Go north of the monument. Walk under the helicopter to leave immediately.";
    },
  },
];

// One actionable instruction at a time. The HUD supplies the destination and distance.
function storyOrder() {
  const i = g.stage;
  const dest = points[i];
  const d = delta(dest.x, dest.z);
  if (g.climbing) return "Climb the ladder";
  if (g.hiding) return "Leave the locker";
  if (g.y >= 1.5 && d < 16) return "Get down to street level";
  if (g.relay) {
    const panel = relayClose();
    if (g.relay.split) {
      if (g.relay.lock > 0 || panel === 0) return "Find the 3-stripe panel";
      if (panel !== 1) return "Reach the 3-stripe panel";
      return mobile ? "Tap Disconnect · 3-stripe" : "G · Disconnect 3-stripe panel";
    }
    if (panel !== 0) return "Reach the 2-stripe panel";
    return mobile ? "Tap Connect · 2-stripe" : "G · Connect 2-stripe panel";
  }
  if (i === 2) return receiverOrder();
  if (i === 7) return g.restored ? "Return to the mast" : "Reach the Harmoni mast";
  if (i === 5 && g.zone && d < 5 && g.archiveJam > 0) return "Feedback · stop firing";
  if (dest.boss) {
    if (!g.boss)
      return ["", "", "", "Find the Broodmother", "Find the Screamer", "Find the Butcher"][dest.boss];
    if (g.boss.warning > 0) {
      if (dest.boss === 4) return "Shoot the Screamer now";
      if (dest.boss === 5) return "Leave the red circle";
      return "Dodge the red lane";
    }
    if (g.boss.charge > 0) return "Dodge sideways";
    return dest.task;
  }
  if (dest.exit && !g.convoy) return "Reach the helicopter";
  if (dest.room) {
    if (i === 8 && g.leaveStudio && d <= 3.15) return "Back off 4 m from console";
    if (Math.abs(g.x - dest.x) >= 12 || Math.abs(g.z - dest.z) >= 12)
      return i === 8 ? "Enter the 93 FM studio" : "Enter " + dest.room;
    if (i === 1) return "Reach the red vials";
    if (i === 4) return "Reach the fuse box";
    if (i === 8) return "Reach the center console";
  }
  const inside = d < (dest.room ? 5 : 8);
  if (!inside) {
    if (dest.room) return g.zone ? "Return to the server" : "Reach the central server";
    if (g.zone) return "Return to the circle";
    return dest.exit ? "Enter the circle under the heli" : "Enter the transmitter circle";
  }
  const seconds = Math.max(0, Math.ceil((dest.exit ? 15 : dest.hold) - g.progress));
  const action = dest.exit ? "Hold the pickup zone" : dest.room ? "Defend the server" : "Hold position";
  return action + " · " + seconds + " s";
}
