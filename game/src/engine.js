// Deterministic run engine: energy, block, glow, intents and lethal math.
import { CARDS, HAND } from "./data.js";
export function newRun(seed = 7) {
  let s = seed;
  const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  return {
    rnd, screen: "battle", hp: 64, maxHp: 72, energy: 3, block: 11, glow: 2,
    gold: 187, deck: 24, drawPile: 17, discard: 2, turn: 4,
    hand: HAND.map((c) => ({ ...c })),
    enemies: [
      { name: "Toll Wraith", hp: 18, maxHp: 34, intent: 11, kind: "attack", x: 745 },
      { name: "Bell Eel", hp: 9, maxHp: 26, intent: 7, kind: "attack", x: 945 },
      { name: "Mud Saint", hp: 41, maxHp: 41, intent: 0, kind: "buff", x: 1145 },
    ],
    log: "Block 11 covers Toll Wraith 11 · LETHAL on Bell Eel",
    played: 0,
  };
}
export function playCard(state, index) {
  const card = state.hand[index];
  if (!card || card.cost > state.energy) return false;
  state.energy -= card.cost;
  state.block += card.block;
  state.glow += card.glow + (card.kind === "skill" ? 1 : 0);
  if (card.damage) {
    const target = state.enemies.find((e) => e.hp > 0 && e.hp <= card.damage)
      || state.enemies.find((e) => e.hp > 0);
    if (target) target.hp = Math.max(0, target.hp - card.damage);
  }
  state.hand.splice(index, 1);
  state.discard += 1;
  state.played += 1;
  state.log = `Played ${card.name} · Energy ${state.energy} · Glow ${state.glow}`;
  return true;
}
export function endTurn(state) {
  const incoming = state.enemies.reduce((a, e) => a + (e.hp > 0 ? e.intent : 0), 0);
  const taken = Math.max(0, incoming - state.block);
  state.hp = Math.max(0, state.hp - taken);
  state.turn += 1;
  state.energy = 3;
  state.block = 0;
  while (state.hand.length < 5) {
    state.hand.push({ ...CARDS[Math.floor(state.rnd() * CARDS.length)] });
  }
  state.log = `Enemy turn: ${incoming} incoming, took ${taken}. Turn ${state.turn}.`;
  return taken;
}
export function lethalCards(state) {
  return state.hand.map((c) => c.damage > 0
    && state.enemies.some((e) => e.hp > 0 && e.hp <= c.damage));
}
