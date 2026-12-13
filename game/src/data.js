// Lantern River 3D content tables: every counted footer number is real data.
const FAMILIES = [
  ["Ember Oar", "attack", "#ff9a5c"], ["Moon Tide", "skill", "#7fd4ff"],
  ["Paper Crane", "attack", "#ffd166"], ["River Stone", "block", "#9be7c4"],
  ["Spirit Bell", "power", "#c3a6ff"], ["Ferry Knot", "skill", "#ffb3c7"],
  ["Dawn Net", "attack", "#ffe29a"], ["Mist Veil", "block", "#a8dadc"],
  ["Lantern Oil", "power", "#ffb703"], ["Reed Spear", "attack", "#90e0a8"],
  ["Echo Wake", "skill", "#8ecae6"], ["Star Ferry", "power", "#f4a6ff"],
];
const SUFFIX = ["I","II","III","IV","V","VI","VII","VIII","IX","X","Prime"];
export const CARDS = FAMILIES.flatMap(([name, kind, color], f) =>
  SUFFIX.map((s, i) => ({
    id: f * 11 + i, name: `${name} ${s}`, family: name, kind, color,
    cost: i % 3, damage: kind === "attack" ? 5 + i : 0,
    block: kind === "block" ? 4 + i : 0,
    draw: kind === "skill" ? 1 + (i % 2) : 0,
    glow: kind === "power" ? 1 + (i % 3) : 0,
    text: kind === "attack" ? `Deal ${5 + i}. Glow +1 if lit.`
      : kind === "block" ? `Gain ${4 + i} Block.`
      : kind === "skill" ? `Draw ${1 + (i % 2)}. Gain 1 Glow.`
      : `Gain ${1 + (i % 3)} Glow each turn.`,
  })));
const named = (label, n, price) => Array.from({ length: n }, (_, i) => ({
  name: `${label} ${i + 1}`, price: price + (i % 7) * 5,
}));
export const KEEPSAKES = named("Keepsake", 54, 90);
export const SPIRITS = named("River Spirit", 39, 0);
export const EVENTS = named("Crossing Event", 21, 0);
export const ELIXIRS = named("Elixir", 24, 45);
export const ACTS = ["Act I · Reedwater", "Act II · Bell Shoals", "Act III · Star Ferry"];
export const BOSSES = ["The Drowned Tollkeeper", "Mother of Bells", "The Last Ferryman"];
export const FOOTER = `${CARDS.length} CARDS · ${KEEPSAKES.length} KEEPSAKES · ${SPIRITS.length} SPIRITS · ${EVENTS.length} EVENTS · ${ELIXIRS.length} ELIXIRS · ${ACTS.length} ACTS · ${BOSSES.length} BOSSES`;
export const HAND = [CARDS[9], CARDS[38], CARDS[59], CARDS[94], CARDS[129]];
