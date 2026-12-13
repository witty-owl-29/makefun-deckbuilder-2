// Input and screen routing: mouse plays cards, keys switch run screens.
import { newRun, playCard, endTurn } from "./engine.js";
import { drawGame, VIEW } from "./render.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const state = newRun(7);
const shots = { 1: "battle", 2: "event", 3: "map", 4: "shop" };
if (shots[params.get("shot")]) state.screen = shots[params.get("shot")];
function frame() { drawGame(ctx, state); }
canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * VIEW.W / rect.width;
  const y = (event.clientY - rect.top) * VIEW.H / rect.height;
  if (state.screen === "battle" && y > 604 && y < 738) {
    const index = Math.floor((x - 52) / 238);
    if (index >= 0 && index < state.hand.length) playCard(state, index);
  }
  frame();
});
addEventListener("keydown", (event) => {
  const screens = ["battle", "event", "map", "shop"];
  if (event.key >= "1" && event.key <= "4") state.screen = screens[Number(event.key) - 1];
  if (event.key === "Enter" && state.screen === "battle") endTurn(state);
  frame();
});
window.__lanternRiver = { state, playCard, endTurn, frame };
frame();
