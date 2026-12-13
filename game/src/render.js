// Smooth 2.5D painterly renderer: layered gradients, isometric deck,
// dimensional cards, soft shadows and lantern reflections. No hard pixels.
import { ACTS, BOSSES, FOOTER } from "./data.js";
import { lethalCards } from "./engine.js";
const W = 1280, H = 800;
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill, stroke = "rgba(255,220,160,.55)") {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 18); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 18); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, s, x, y, size, color = "#fff7e6", align = "left", weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 4;
  ctx.fillStyle = color; ctx.fillText(s, x, y);
  ctx.shadowBlur = 0;
}
function sky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1b2a5e"); g.addColorStop(.42, "#3a4a8a");
  g.addColorStop(.68, "#b56576"); g.addColorStop(1, "#2a9d8f");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sun = ctx.createRadialGradient(1010, 150, 8, 1010, 150, 190);
  sun.addColorStop(0, "rgba(255,230,160,.95)");
  sun.addColorStop(.35, "rgba(255,183,120,.45)");
  sun.addColorStop(1, "rgba(255,183,120,0)");
  ctx.fillStyle = sun; ctx.fillRect(760, 0, 520, 380);
  ctx.fillStyle = "#ffe8b0";
  ctx.beginPath(); ctx.arc(1010, 150, 46, 0, 7); ctx.fill();
  // painterly mountain layers with soft mist
  const layers = [["#2d3a6e", 330, 90], ["#3f4f86", 390, 70], ["#54679b", 450, 52]];
  layers.forEach(([color, base, amp], li) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, base);
    for (let x = 0; x <= W; x += 80) {
      ctx.quadraticCurveTo(x + 40, base - amp - ((x * (li + 3)) % 67), x + 80, base - ((x * 7) % 31));
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    const mist = ctx.createLinearGradient(0, base - 30, 0, base + 70);
    mist.addColorStop(0, "rgba(255,240,220,0)");
    mist.addColorStop(.5, "rgba(255,240,220,.20)");
    mist.addColorStop(1, "rgba(255,240,220,0)");
    ctx.fillStyle = mist; ctx.fillRect(0, base - 30, W, 100);
  });
}
function riverDeck(ctx) {
  // isometric wooden ferry deck with plank perspective and water reflections
  const water = ctx.createLinearGradient(0, 500, 0, 800);
  water.addColorStop(0, "#1d7a8c"); water.addColorStop(1, "#0b3550");
  ctx.fillStyle = water; ctx.fillRect(0, 500, W, 300);
  ctx.strokeStyle = "rgba(190,240,255,.35)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const y = 525 + i * 11, x = (i * 173) % 1180;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 45, y - 6, x + 95, y); ctx.stroke();
  }
  // lantern reflections: soft vertical glows on water
  [240, 640, 1040].forEach((x) => {
    const g = ctx.createRadialGradient(x, 610, 4, x, 610, 120);
    g.addColorStop(0, "rgba(255,200,110,.55)"); g.addColorStop(1, "rgba(255,200,110,0)");
    ctx.save(); ctx.translate(x, 610); ctx.scale(1, .32); ctx.translate(-x, -610);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 610, 120, 0, 7); ctx.fill(); ctx.restore();
  });
  const deck = ctx.createLinearGradient(0, 470, 0, 660);
  deck.addColorStop(0, "#a9744f"); deck.addColorStop(1, "#6f4527");
  ctx.fillStyle = deck; ctx.beginPath();
  ctx.moveTo(90, 660); ctx.lineTo(300, 478); ctx.lineTo(1010, 478); ctx.lineTo(1210, 660);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,32,14,.5)"; ctx.lineWidth = 3;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    ctx.beginPath();
    ctx.moveTo(90 + 1120 * t, 660);
    ctx.lineTo(300 + 710 * t, 478); ctx.stroke();
  }
  for (let i = 1; i < 5; i++) {
    const y = 478 + i * 37, inset = 210 - i * 42;
    ctx.beginPath(); ctx.moveTo(inset, y); ctx.lineTo(W - inset, y); ctx.stroke();
  }
}
function lantern(ctx, x, y, s = 1) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, 62 * s);
  g.addColorStop(0, "rgba(255,220,150,.9)"); g.addColorStop(1, "rgba(255,180,90,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 62 * s, 0, 7); ctx.fill();
  const body = ctx.createLinearGradient(x - 18 * s, y, x + 18 * s, y);
  body.addColorStop(0, "#e76f51"); body.addColorStop(.5, "#ffd166"); body.addColorStop(1, "#e76f51");
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(x, y, 19 * s, 25 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(120,50,20,.55)"; ctx.lineWidth = 2;
  [-10, 0, 10].forEach((dx) => {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(dx) * s + 3, 25 * s, 0, 0, 7); ctx.stroke();
  });
}
function figure(ctx, x, y, robe, skin, hat, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(0, 118, 58, 14, 0, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(-46, 0, 46, 0);
  g.addColorStop(0, robe); g.addColorStop(.5, "#ffffff55"); g.addColorStop(.55, robe); g.addColorStop(1, robe);
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(-46, 118); ctx.quadraticCurveTo(-38, 18, -16, -28);
  ctx.lineTo(18, -28); ctx.quadraticCurveTo(40, 24, 48, 118);
  ctx.quadraticCurveTo(0, 132, -46, 118); ctx.fill();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -52, 27, 0, 7); ctx.fill();
  ctx.fillStyle = hat; ctx.beginPath();
  ctx.ellipse(0, -72, 52, 14, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -80, 30, 16, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "rgba(40,20,10,.8)"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(34, 6); ctx.quadraticCurveTo(74, 34, 86, 84); ctx.stroke();
  ctx.restore();
  lantern(ctx, x + 92 * scale, y + 82 * scale, scale);
}
function spirit(ctx, x, y, color, label) {
  const g = ctx.createRadialGradient(x - 14, y - 18, 6, x, y, 66);
  g.addColorStop(0, "#ffffff"); g.addColorStop(.45, color); g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x, y - 62);
  ctx.quadraticCurveTo(x + 52, y - 8, x + 34, y + 44);
  ctx.quadraticCurveTo(x + 14, y + 24, x, y + 58);
  ctx.quadraticCurveTo(x - 16, y + 24, x - 36, y + 44);
  ctx.quadraticCurveTo(x - 54, y - 10, x, y - 62); ctx.fill();
  ctx.fillStyle = "#17324f";
  ctx.beginPath(); ctx.arc(x - 14, y - 8, 5, 0, 7); ctx.arc(x + 14, y - 8, 5, 0, 7); ctx.fill();
  ctx.strokeStyle = "#17324f"; ctx.lineWidth = 3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x, y + 8, 10, .25, Math.PI - .25); ctx.stroke();
  text(ctx, label, x, y + 82, 17, "#fff7e6", "center");
}
function chrome(ctx, state, title) {
  // THE RULE banner: readable in two seconds, kept from v3
  panel(ctx, 28, 20, 1224, 74, "rgba(18,28,58,.88)");
  text(ctx, "THE RULE: light every lantern before the river takes the boat", 640, 45, 30, "#ffe8b0", "center", 900);
  text(ctx, title, 640, 76, 19, "#bfe8ff", "center", 700);
  panel(ctx, 28, 104, 1224, 44, "rgba(24,44,74,.82)");
  text(ctx, `♥ ${state.hp}/${state.maxHp}   ⚡ ${state.energy}/3   🛡 ${state.block}   ✦ Glow ${state.glow}   ◉ ${state.gold} gold   Deck ${state.deck} · Draw ${state.drawPile} · Discard ${state.discard}   Turn ${state.turn}`,
    640, 126, 22, "#ffffff", "center", 800);
  panel(ctx, 28, 748, 1224, 38, "rgba(12,22,44,.92)");
  text(ctx, FOOTER, 640, 767, 21, "#ffd166", "center", 900);
}
function dimensionalCard(ctx, card, x, y, lethal) {
  const w = 196, h = 134;
  // side + top faces give the card real dimension
  ctx.fillStyle = "rgba(0,0,0,.38)";
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 12, w / 2, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#8a5a33"; ctx.beginPath();
  ctx.moveTo(x + w, y + 10); ctx.lineTo(x + w + 12, y); ctx.lineTo(x + w + 12, y + h - 10); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c98d54"; ctx.beginPath();
  ctx.moveTo(x + 10, y); ctx.lineTo(x + 22, y - 10); ctx.lineTo(x + w + 12, y - 10); ctx.lineTo(x + w, y);
  ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#fff8ea"); g.addColorStop(.55, "#ffe9c9"); g.addColorStop(1, "#f7cf9b");
  panel(ctx, x, y, w, h, g, card.color);
  const art = ctx.createRadialGradient(x + w / 2, y + 58, 6, x + w / 2, y + 58, 74);
  art.addColorStop(0, "#ffffff"); art.addColorStop(.5, card.color); art.addColorStop(1, "#264653");
  rr(ctx, x + 14, y + 32, w - 28, 48, 14); ctx.fillStyle = art; ctx.fill();
  lantern(ctx, x + w / 2, y + 56, .6);
  ctx.fillStyle = "#17324f"; ctx.beginPath(); ctx.arc(x + 24, y + 22, 17, 0, 7); ctx.fill();
  text(ctx, String(card.cost), x + 24, y + 23, 22, "#ffd166", "center", 900);
  text(ctx, card.family, x + w / 2 + 12, y + 22, 19, "#17324f", "center", 900);
  text(ctx, card.text, x + w / 2, y + 96, 15, "#33475e", "center", 700);
  text(ctx, card.kind.toUpperCase(), x + w / 2, y + 118, 14, "#8a5a33", "center", 900);
  if (lethal) {
    panel(ctx, x + 48, y - 34, 100, 28, "#c1121f", "#ffd166");
    text(ctx, "LETHAL", x + 98, y - 19, 18, "#ffffff", "center", 900);
  }
}
function battle(ctx, state) {
  figure(ctx, 300, 392, "#2a9d8f", "#f2c49b", "#e9c46a", 1.08);
  text(ctx, "You · Ferryman", 300, 548, 20, "#ffffff", "center", 900);
  spirit(ctx, 500, 400, "#8ecae6", "Spirit +Glow");
  state.enemies.forEach((e) => {
    if (e.hp <= 0) return;
    figure(ctx, e.x, 392, e.kind === "buff" ? "#6d597a" : "#9d4edd", "#d8c7ff", "#355070", .92);
    panel(ctx, e.x - 88, 232, 176, 62, "rgba(20,16,48,.88)");
    text(ctx, e.name, e.x, 252, 19, "#ffffff", "center", 900);
    text(ctx, e.kind === "buff" ? "Intent: BUFF +2" : `Intent: ATTACK ${e.intent}`,
      e.x, 278, 17, e.kind === "buff" ? "#c3a6ff" : "#ff8fa3", "center", 900);
    panel(ctx, e.x - 80, 520, 160, 26, "rgba(0,0,0,.55)");
    const bw = 148 * e.hp / e.maxHp;
    rr(ctx, e.x - 74, 526, bw, 14, 7); ctx.fillStyle = "#ef476f"; ctx.fill();
    text(ctx, `${e.hp}/${e.maxHp}`, e.x, 533, 15, "#ffffff", "center", 900);
  });
  panel(ctx, 28, 556, 1224, 40, "rgba(255,209,102,.92)", "#ffffff");
  text(ctx, `PLAN  ${state.log}   →   END TURN: take ${Math.max(0, 11 - state.block)}`,
    640, 576, 21, "#17324f", "center", 900);
  const lethal = lethalCards(state);
  state.hand.forEach((card, i) => dimensionalCard(ctx, card, 52 + i * 238, 604, lethal[i]));
}
function mapScreen(ctx, state) {
  panel(ctx, 90, 170, 1100, 520, "rgba(16,30,58,.86)");
  text(ctx, "THE RIVER MAP — every room ends the run or feeds it", 640, 212, 30, "#ffe8b0", "center", 900);
  const rows = ["⚔ Battle", "✦ Event", "◉ Shop", "♨ Rest", "☠ Elite", "♛ BOSS"];
  rows.forEach((label, r) => {
    const y = 262 + r * 66;
    for (let c = 0; c < 5; c++) {
      const x = 330 + c * 175 + (r % 2) * 36;
      if (c < 4) {
        ctx.strokeStyle = "rgba(255,220,160,.5)"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x + 34, y); ctx.quadraticCurveTo(x + 100, y - 22, x + 175, y); ctx.stroke();
      }
      const g = ctx.createRadialGradient(x - 10, y - 12, 4, x, y, 40);
      g.addColorStop(0, "#ffffff"); g.addColorStop(.5, r === 5 ? "#ef476f" : "#ffd166"); g.addColorStop(1, "#264653");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r === 5 ? 36 : 30, 0, 7); ctx.fill();
      text(ctx, label.split(" ")[0], x, y + 1, 26, "#17324f", "center", 900);
    }
    text(ctx, label, 150, y, 20, "#ffffff", "left", 800);
  });
  text(ctx, `${ACTS.join("  ·  ")}  ·  3 bosses wait at the last ferry`, 640, 668, 19, "#bfe8ff", "center", 700);
}
function eventScreen(ctx, state) {
  panel(ctx, 70, 164, 1140, 536, "rgba(16,30,58,.88)");
  text(ctx, "EVENT · NINE LANTERNS, ONE IS LYING", 640, 204, 34, "#ffe8b0", "center", 900);
  text(ctx, "Eight lanterns burn true. Choose the dark one before the current decides for you.", 640, 240, 21, "#ffffff", "center", 700);
  for (let i = 0; i < 9; i++) {
    const x = 190 + i * 112;
    if (i === 5) {
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.beginPath(); ctx.ellipse(x, 330, 34, 44, 0, 0, 7); ctx.fill();
      text(ctx, "?", x, 330, 34, "#ffd166", "center", 900);
    } else lantern(ctx, x, 330, 1.35);
    text(ctx, String(i + 1), x, 392, 18, "#bfe8ff", "center", 800);
  }
  const choices = [
    ["Trust the dark lantern", "+54 Keepsake chance · +2 Glow", "#2a9d8f"],
    ["Pay 40 gold toll", "Safe crossing · heal 12", "#457b9d"],
    ["Fight the Toll Wraith", "Elite battle · LETHAL reward", "#9d4edd"],
  ];
  choices.forEach(([a, b, color], i) => {
    const x = 120 + i * 370;
    panel(ctx, x, 430, 340, 118, color);
    text(ctx, a, x + 170, 468, 23, "#ffffff", "center", 900);
    text(ctx, b, x + 170, 506, 18, "#fff7e6", "center", 700);
  });
  panel(ctx, 120, 572, 1040, 96, "rgba(255,209,102,.92)");
  text(ctx, "STAKES: wrong lantern = take 11 · right lantern = Spirit joins · toll = 40 of 187 gold", 640, 604, 22, "#17324f", "center", 900);
  text(ctx, "Reward preview: Keepsake · Elixir · 39 Spirits can join across 21 events", 640, 640, 19, "#33475e", "center", 700);
}
function shopScreen(ctx, state) {
  panel(ctx, 70, 164, 1140, 536, "rgba(16,30,58,.88)");
  text(ctx, "SHOP · THE FERRYMAN'S FLOATING MARKET", 640, 204, 34, "#ffe8b0", "center", 900);
  text(ctx, `Gold ${state.gold} · prices fall as Glow rises · remove a card for 75`, 640, 240, 21, "#ffffff", "center", 700);
  const goods = [
    ["Ember Oar Prime", "CARD · Deal 15", "120g", "#ff9a5c"],
    ["Spirit Bell IX", "CARD · Glow +3", "140g", "#c3a6ff"],
    ["Keepsake 12", "KEEPSAKE · +1 energy", "160g", "#ffd166"],
    ["Elixir 7", "ELIXIR · heal 20", "50g", "#9be7c4"],
    ["Remove a card", "SERVICE · thin deck", "75g", "#ffb3c7"],
    ["Mystery lantern", "??? · could be Spirit", "90g", "#8ecae6"],
  ];
  goods.forEach(([a, b, price, color], i) => {
    const x = 120 + (i % 3) * 370, y = 286 + Math.floor(i / 3) * 196;
    panel(ctx, x, y, 340, 168, "rgba(255,248,234,.96)", color);
    lantern(ctx, x + 62, y + 62, 1.05);
    text(ctx, a, x + 196, y + 48, 23, "#17324f", "center", 900);
    text(ctx, b, x + 196, y + 84, 17, "#33475e", "center", 700);
    panel(ctx, x + 196, y + 108, 104, 38, "#17324f");
    text(ctx, price, x + 248, y + 127, 21, "#ffd166", "center", 900);
  });
}
export function drawGame(ctx, state) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  sky(ctx); riverDeck(ctx);
  const titles = {
    battle: "Lantern River 3D · smooth isometric deckbuilder · click a card, Enter ends turn",
    map: "Lantern River 3D · map of rooms that ends a run · keys 1-4 switch screens",
    event: "Lantern River 3D · dense event choice with stakes and reward preview",
    shop: "Lantern River 3D · shop, keepsakes, elixirs and card removal",
  };
  chrome(ctx, state, titles[state.screen]);
  if (state.screen === "battle") battle(ctx, state);
  else if (state.screen === "map") mapScreen(ctx, state);
  else if (state.screen === "event") eventScreen(ctx, state);
  else shopScreen(ctx, state);
}
export const VIEW = { W, H };
