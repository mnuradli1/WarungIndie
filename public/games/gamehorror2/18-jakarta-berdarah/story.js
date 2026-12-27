"use strict";

// The briefing and the map share the campaign's zero-based stage index.
// Only reveal branch-specific information after the choice at Radio 93 FM.
const storyStages = [
  {
    act: 1,
    chapter: "Sari’s Voice",
    title: "Broken Signal",
    destination: "Bundaran HI",
    why: "During the flood in Kampung Melayu, two knocks on the pipe meant “I’m here.” Now your sister Sari taps the radio. She’s trapped with six patients in an ambulance.",
    action:
      "Follow the map to the transmitter. Hold the circle for 12 seconds. When the power cuts out, select Connect at the two-stripe panel.",
  },
  {
    act: 1,
    chapter: "Sari’s Voice",
    title: "A Dose for Dimas",
    destination: "Cikini ER",
    why: "Dimas drops the radio. He can’t feel the hand Sari just bandaged. The black stain has reached his wrist. She wants every vial left in Cikini.",
    action:
      "Enter Cikini ER. Walk up to the red-capped vials on the center table to collect the serum automatically.",
  },
  {
    act: 1,
    chapter: "Sari’s Voice",
    title: "Platform Two",
    destination: "Gambir Station",
    why: "Seven doses for six patients. You call Sari to ask why. One Sari wants you on platform two. The other is counting breaths in the ambulance.",
    action:
      "Compare receivers A and B outside Gambir Station. Listen for the family knock code, then choose which signal to trust.",
  },
  {
    act: 2,
    chapter: "What Mimics Us",
    title: "A Sharp Breath",
    destination: "Pasar Baru",
    get why() {
      const f = (state === "menu" ? checkpoint : g)?.field;
      return f?.deceived
        ? "You followed the copy at Gambir. Now it knows how you answer. A mouth in Pasar Baru is calling the infected to Sari’s ambulance."
        : "The empty platform goes quiet. Across the tracks, a market shutter rattles with Sari’s breath. The infected turn toward her ambulance.";
    },
    action:
      "Follow the marker to Pasar Baru and kill the Screamer. Fire a burst as it inhales to cut off the scream.",
  },
  {
    act: 2,
    chapter: "What Mimics Us",
    title: "Borrowed Voices",
    destination: "Depot 17, Kemayoran",
    why: "The Screamer died with your question in its mouth. Who needs the seventh vial? The city taped the first copy. A fuse from Depot 17 will power the archive.",
    action:
      "Enter Depot 17 in Kemayoran. Walk up to the box marked FUSE in the middle of the warehouse to take it.",
  },
  {
    act: 2,
    chapter: "What Mimics Us",
    title: "The First Recording",
    destination: "City Archives, Kota Tua",
    why: "Sari needs the seventh dose herself. She’s been hiding a bite under her sleeve. Find out how the first patient learned to call people by name.",
    action:
      "Enter the City Archives and find the green screen in the center. Stay within 5 m of the server for 10 seconds to copy the recording. Gunfire interrupts the transfer.",
  },
  {
    act: 2,
    chapter: "What Mimics Us",
    title: "Behind the Bus",
    destination: "Glodok",
    why: "Every stolen voice leads back to a nest at Monas. Then you hear a bus scrape sideways across Glodok. The ambulance is pinned behind it.",
    action:
      "Reach the marker in Glodok and kill the Butcher. Get out of the red circle before its fists hit the pavement.",
  },
  {
    act: 3,
    chapter: "Two Knocks",
    title: "A Stranger on the Line",
    destination: "Harmoni",
    why: "The ambulance is moving. Sari switches off her mic. Her first distress call starts again, word for word. Cut the copy before it gives away her route.",
    action:
      "Approach the transmitter. Cut the false channel at the striped panel, then take the live line back to the mast.",
  },
  {
    act: 3,
    chapter: "Two Knocks",
    title: "Raka’s Answer",
    destination: "93 FM Studio, Tanah Abang",
    why: "One flight left. Seven doses could save everyone in the ambulance. The lab needs a living sample to make more. Two knocks come through the desk.",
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
        return "Bayu’s fridge is cold. Mira’s culture can reach the lab, and Sari can use all seven doses. The Broodmother stands between you and the landing site.";
      return run?.convoy
        ? "You knock three times. An engine turns over. Sari is coming to Monas, straight into the nest. The pilot won’t land until the Broodmother falls."
        : "The pilot reads back your coordinates. The ambulance channel stays open. Clear the Broodmother from Monas so the serum can reach the lab.";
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
        return "Ratih takes the other frequency to draw the horde away. Keep the north gate open for the ambulance and Mira’s sample.";
      return run?.convoy
        ? "Sari is steering with one good hand. Every turn takes her wide. Give the ambulance time to reach the helicopter."
        : "In the rotor noise you can still hear the seventh vial tapping against the others. The pilot is waiting to take you to the lab.";
    },
    get action() {
      return (state === "menu" ? checkpoint : g)?.convoy
        ? "Enter the gold circle under the helicopter north of the monument. Hold for 15 seconds until the ambulance arrives."
        : "Go north of the monument. Walk under the helicopter to leave immediately.";
    },
  },
];

// Short, unvoiced annotations in the completed-mission foldout. A continuation
// can show this log before the world exists, so only consult the supplied save.
function missionAfterword(index, run) {
  const f = run?.field || {};
  switch (index) {
    case 0:
      return f.answer
        ? "I dented the pipe on the third hit. For a second I was twelve again, standing on the kitchen table."
        : "I got the mast working. A woman on the next frequency was reading out house numbers in our old street.";
    case 1:
      return "Six names on the sheet. Seven red caps. I put the spare in my breast pocket.";
    case 2:
      return f.deceived
        ? "I trusted my own three knocks. By the time I found Sari’s line, every face on the platform had turned."
        : "Two taps got me through to Sari. The other receiver kept answering a question I hadn’t asked yet.";
    case 3:
      return "It had my voice right down to the whistle where I chipped my tooth. I used my tongue to check the gap.";
    case 4:
      return "I moved the seventh vial back with the others. Sari would hate getting special treatment.";
    case 5:
      return "The nurse on the tape used her daughter’s pet name once. Six hours later the whole ward was calling for that little girl.";
    case 6:
      return "The bus settled on its wheels. I heard one last coin spin on the floor until the engine caught.";
    case 7:
      return "I cut the wire. For the first time in an hour I could hear the rain hitting the tin roof above me.";
    case 8:
      return f.dual
        ? "Three people answered roll call. I drew a line from the fridge to the lab and another from the ambulance to me."
        : run?.convoy
          ? "Three dents in the mic stand. Dad’s wrench still fits my hand exactly the way it did that night."
          : "I sent the pilot our position. I took my hand off the wrench one finger at a time.";
    case 9:
      return "I watched the last mouth close. Then I felt two taps through the soles of my shoes.";
    default:
      return "";
  }
}

function jamsArchive(slot, muted) {
  if (g.stage !== 5 || !g.zone || g.y >= 1.5 || slot === 9 || muted) return false;
  const server = points[5];
  return delta(server.x, server.z) < 5;
}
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
  if (i === 5 && g.zone && d < 5 && g.archiveJam > 0) return "Cease fire · retry in " + (Math.ceil(g.archiveJam * 10) / 10).toFixed(1) + " s";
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
    if (dest.room) return g.zone ? "Return to the server · " + Math.ceil(dest.hold - g.progress) + " s left" : "Reach the central server";
    if (g.zone) return "Return to the circle";
    return dest.exit ? "Enter the circle under the heli" : "Enter the transmitter circle";
  }
  const seconds = Math.max(0, Math.ceil((dest.exit ? 15 : dest.hold) - g.progress));
  const action = dest.exit ? "Hold the pickup zone" : dest.room ? "Copying · stay quiet" : "Hold position";
  return action + " · " + seconds + " s";
}
