"use strict";
// The difficulty belongs to the saved shift. A different slot cannot change it.
const duties17 = {
  easy: {
    name: "Easy",
    hunter: 0.79,
    pen: 0.82,
    damage: 0.6,
    sprint: 11,
    uv: 10,
    bandages: 4,
    flares: 4,
    cell: 0.75,
    grace: 14,
    charge: 5,
    detail:
      "Slower hunters. A pen attack can wound you once before it kills you.",
  },
  normal: {
    name: "Normal",
    hunter: 1,
    pen: 1,
    damage: 1,
    sprint: 15,
    uv: 14,
    bandages: 2,
    flares: 3,
    cell: 1,
    grace: 9,
    charge: 6,
    detail: "Standard patrols. One touch from an enclosure mutant is fatal.",
  },
  hard: {
    name: "Hard",
    hunter: 1.14,
    pen: 1.1,
    damage: 1.22,
    sprint: 18,
    uv: 17,
    bandages: 1,
    flares: 2,
    cell: 1.33,
    grace: 6,
    charge: 7,
    detail:
      "Faster pursuits, fewer supplies and a heavier drain on your light.",
  },
  nightmare: {
    name: "Nightmare",
    hunter: 1.18,
    pen: 1.14,
    damage: 1.42,
    sprint: 20,
    uv: 14,
    bandages: 1,
    flares: 3,
    cell: 1.6,
    grace: 9,
    charge: 6,
  },
};
let duty17 = duties17.normal;
function shiftLevel17(kind, name) {
  if (kind === "nightmare") return kind;
  if (["speedrun", "daily"].includes(kind)) return "normal";
  return name === "easy" || name === "hard" ? name : "normal";
}
function rules17(name, retry, data) {
  const kind =
    data || retry
      ? run.route?.mode || (run.nightmare ? "nightmare" : fieldMode)
      : fieldMode;
  run.difficulty = shiftLevel17(kind, retry || data ? run.difficulty : name);
  duty17 = duties17[run.difficulty];
}
function selectDuty17(kind, back = home) {
  const story = kind === "campaign";
  let chosen = shiftLevel17(kind, config.nextDifficulty);
  const action = control17("KeyE");
  const intro = story
    ? "<p>The zoo burned down the night your sister disappeared. Tonight the radio in the empty ticket booth crackles to life. Ratri wants to know why you left her in the queue.</p>" +
      '<div class="first17"><b>FIRST STOP</b> Walk 4 m to the ticket bell. Press <strong>' +
      action +
      "</strong> to take the last ticket.</div>"
    : "<p>" +
      ({
        vigil: "Finish all five field stations before you leave.",
        permadeath: "If you die, this slot is erased.",
        classic: "Restore power at six outdoor relays.",
        technician: "Solve the six electrical circuits.",
        random:
          "Find a way around the barricades and secure the marked enclosures.",
        endless: "Survive as many waves as you can.",
        plus: "Return with what you remember.",
      }[kind] ||
        "Secure six enclosures. Claim the keycard in Quarantine and reach the south gate.") +
      "</p>";
  sheet(
    (story ? "STORY" : modeName(kind).toUpperCase()) +
      "  /  SLOT 0" +
      (currentSlot + 1),
    story ? "The Last Visitor" : modeName(kind),
    intro +
      '<section id="difficulty17" aria-label="Difficulty"><h3>DIFFICULTY</h3><div>' +
      ["easy", "normal", "hard"]
        .map(
          (level, i) =>
            '<button data-level="' +
            level +
            '"><i>' +
            ["I", "II", "III"][i] +
            "</i>" +
            duties17[level].name +
            "</button>",
        )
        .join("") +
      '</div><p id="dutyNote" aria-live="polite"></p><span id="dutyKit"></span></section>',
    [
      [story ? "START STORY" : "START SHIFT", () => newShift(kind, chosen)],
      ["BACK", back],
    ],
    back,
  );
  const buttons = $("difficulty17").querySelectorAll("button");
  function select(level) {
    chosen = level;
    const rule = duties17[level];
    for (const b of buttons)
      b.setAttribute("aria-pressed", String(level === b.dataset.level));
    $("dutyNote").textContent = rule.detail;
    $("dutyKit").textContent =
      rule.bandages +
      " BANDAGE" +
      (rule.bandages === 1 ? "" : "S") +
      "   /   " +
      rule.flares +
      " FLARES   /   UV " +
      rule.uv +
      "s";
  }
  for (const b of buttons)
    b.onclick = () => {
      select(b.dataset.level);
      ambience.paper("select");
    };
  select(chosen);
  if(pad17.using)$("difficulty17").querySelector('[aria-pressed="true"]').focus();
}
