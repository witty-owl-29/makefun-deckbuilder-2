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
  // Setting reads at a glance: outdoors at dusk, a bamboo forest on the
  // far riverbank behind the ferry, moon above, lanterns far away.
  const farBank = ctx.createLinearGradient(0, 300, 0, 520);
  farBank.addColorStop(0, "#274b63"); farBank.addColorStop(1, "#173d3a");
  ctx.fillStyle = farBank; ctx.fillRect(0, 430, W, 90);
  for (let i = 0; i < 46; i++) {
    const bx = 12 + i * 28 + ((i * 37) % 13), bh = 120 + ((i * 53) % 90);
    const lean = ((i * 29) % 17) - 8;
    ctx.strokeStyle = i % 3 ? "rgba(46,110,86,.85)" : "rgba(32,84,74,.9)";
    ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(bx, 452);
    ctx.quadraticCurveTo(bx + lean, 452 - bh * .6, bx + lean * 1.7, 452 - bh); ctx.stroke();
    ctx.strokeStyle = "rgba(120,200,150,.5)"; ctx.lineWidth = 2;
    for (let sgm = 1; sgm < 5; sgm++) {
      const sy = 452 - bh * sgm / 5, sx = bx + lean * sgm / 3;
      ctx.beginPath(); ctx.moveTo(sx - 5, sy); ctx.lineTo(sx + 5, sy - 3); ctx.stroke();
    }
    ctx.fillStyle = i % 2 ? "rgba(52,130,96,.75)" : "rgba(38,104,88,.8)";
    for (let leaf = 0; leaf < 5; leaf++) {
      const lx = bx + lean * 1.7 + ((leaf * 23 + i * 7) % 41) - 20;
      const ly = 452 - bh + ((leaf * 31 + i * 11) % 46);
      ctx.beginPath(); ctx.ellipse(lx, ly, 26, 9, (leaf - 2) * .45, 0, 7); ctx.fill();
    }
  }
  // round-canopy trees between the bamboo clumps
  [120, 420, 760, 1120].forEach((tx, ti) => {
    ctx.strokeStyle = "rgba(52,36,28,.9)"; ctx.lineWidth = 13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(tx, 455);
    ctx.quadraticCurveTo(tx + 14, 390, tx - 6, 338); ctx.stroke();
    const canopy = ctx.createRadialGradient(tx - 24, 292, 10, tx, 318, 104);
    canopy.addColorStop(0, "rgba(86,160,112,.95)");
    canopy.addColorStop(.65, "rgba(42,104,80,.95)");
    canopy.addColorStop(1, "rgba(28,76,66,.95)");
    ctx.fillStyle = canopy;
    [[0, 300, 74], [-62, 330, 52], [62, 330, 54], [0, 348, 62]].forEach(([dx, cy, cr]) => {
      ctx.beginPath(); ctx.arc(tx + dx, cy + (ti % 2) * 8, cr, 0, 7); ctx.fill();
    });
  });
  // distant lanterns hanging along the far bank
  for (let i = 0; i < 9; i++) {
    const lx = 90 + i * 138, ly = 414 + ((i * 41) % 26);
    const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
    halo.addColorStop(0, "rgba(255,214,140,.85)");
    halo.addColorStop(1, "rgba(255,190,100,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(lx, ly, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffca7a";
    ctx.beginPath(); ctx.roundRect(lx - 7, ly - 10, 14, 20, 5); ctx.fill();
    ctx.fillStyle = "#5b3a22"; ctx.fillRect(lx - 8, ly - 14, 16, 5);
    ctx.fillRect(lx - 8, ly + 9, 16, 5);
  }
  // low mist drifting over the waterline
  const mist = ctx.createLinearGradient(0, 420, 0, 520);
  mist.addColorStop(0, "rgba(255,240,220,0)");
  mist.addColorStop(.55, "rgba(255,240,220,.17)");
  mist.addColorStop(1, "rgba(255,240,220,0)");
  ctx.fillStyle = mist; ctx.fillRect(0, 420, W, 100);
  // reeds at the near bank edges frame the ferry
  [26, 58, 1196, 1230].forEach((rx, ri) => {
    for (let b = 0; b < 6; b++) {
      const bend = ((b * 17 + ri * 9) % 29) - 14;
      ctx.strokeStyle = b % 2 ? "rgba(64,150,104,.9)" : "rgba(44,116,88,.9)";
      ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(rx + b * 7, 560);
      ctx.quadraticCurveTo(rx + b * 7 + bend, 486, rx + b * 7 + bend * 1.8, 428 - b * 9);
      ctx.stroke();
    }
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
  // a real lantern: hanging ring and cord, wooden top cap, glass body
  // with a living flame inside, ribbed frame, bottom cap and tassel
  ctx.strokeStyle = "rgba(46,28,16,.9)"; ctx.lineWidth = 3 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y - 58 * s); ctx.lineTo(x, y - 38 * s); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 42 * s, 6 * s, 0, 7); ctx.stroke();
  const capTop = ctx.createLinearGradient(x - 24 * s, y, x + 24 * s, y);
  capTop.addColorStop(0, "#4a2c17"); capTop.addColorStop(.5, "#8a5a33");
  capTop.addColorStop(1, "#4a2c17");
  ctx.fillStyle = capTop; ctx.beginPath();
  ctx.moveTo(x - 25 * s, y - 22 * s); ctx.lineTo(x - 13 * s, y - 38 * s);
  ctx.lineTo(x + 13 * s, y - 38 * s); ctx.lineTo(x + 25 * s, y - 22 * s);
  ctx.closePath(); ctx.fill();
  const glass = ctx.createLinearGradient(x - 21 * s, y, x + 21 * s, y);
  glass.addColorStop(0, "#f4a261"); glass.addColorStop(.32, "#ffd98a");
  glass.addColorStop(.55, "#fff3c4"); glass.addColorStop(1, "#e76f51");
  ctx.fillStyle = glass; ctx.beginPath();
  ctx.moveTo(x - 21 * s, y - 22 * s); ctx.lineTo(x + 21 * s, y - 22 * s);
  ctx.lineTo(x + 17 * s, y + 24 * s); ctx.lineTo(x - 17 * s, y + 24 * s);
  ctx.closePath(); ctx.fill();
  // flame: white core inside an orange teardrop
  const flame = ctx.createRadialGradient(x, y + 4 * s, 2, x, y + 2 * s, 20 * s);
  flame.addColorStop(0, "#ffffff"); flame.addColorStop(.4, "#ffe29a");
  flame.addColorStop(1, "rgba(255,140,40,0)");
  ctx.fillStyle = flame; ctx.beginPath();
  ctx.moveTo(x, y - 16 * s);
  ctx.quadraticCurveTo(x + 11 * s, y + 2 * s, x + 7 * s, y + 13 * s);
  ctx.quadraticCurveTo(x, y + 19 * s, x - 7 * s, y + 13 * s);
  ctx.quadraticCurveTo(x - 11 * s, y + 2 * s, x, y - 16 * s); ctx.fill();
  ctx.strokeStyle = "rgba(74,44,23,.85)"; ctx.lineWidth = 3 * s;
  [-21, -7, 7, 21].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 22 * s);
    ctx.lineTo(x + dx * .8 * s, y + 24 * s); ctx.stroke();
  });
  ctx.fillStyle = capTop; ctx.beginPath();
  ctx.moveTo(x - 20 * s, y + 24 * s); ctx.lineTo(x + 20 * s, y + 24 * s);
  ctx.lineTo(x + 13 * s, y + 36 * s); ctx.lineTo(x - 13 * s, y + 36 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c1121f"; ctx.lineWidth = 3.5 * s;
  ctx.beginPath(); ctx.moveTo(x, y + 36 * s); ctx.lineTo(x, y + 52 * s); ctx.stroke();
  ctx.fillStyle = "#e63946"; ctx.beginPath();
  ctx.ellipse(x, y + 56 * s, 5 * s, 8 * s, 0, 0, 7); ctx.fill();
}
function robeBody(ctx, robe, trim, hemWave = 0) {
  const g = ctx.createLinearGradient(-52, 0, 52, 0);
  g.addColorStop(0, robe); g.addColorStop(.42, "#ffffff66");
  g.addColorStop(.58, robe); g.addColorStop(1, robe);
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(-30, -34);
  ctx.quadraticCurveTo(-52, 30, -54, 116);
  for (let i = 0; i < 4; i++) {
    ctx.quadraticCurveTo(-40 + i * 27, 116 + hemWave, -27 + i * 27, 116);
  }
  ctx.quadraticCurveTo(52, 30, 30, -34);
  ctx.quadraticCurveTo(0, -48, -30, -34); ctx.fill();
  // layered collar, sash and belt make the clothing read as clothing
  ctx.fillStyle = trim; ctx.beginPath();
  ctx.moveTo(-24, -40); ctx.lineTo(0, -6); ctx.lineTo(24, -40);
  ctx.lineTo(14, -46); ctx.lineTo(0, -20); ctx.lineTo(-14, -46);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-40, 34, 80, 13);
  ctx.fillStyle = "rgba(255,209,102,.95)";
  ctx.beginPath(); ctx.roundRect(-11, 32, 22, 17, 5); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = 4; ctx.lineCap = "round";
  [-26, 0, 26].forEach((fx) => {
    ctx.beginPath(); ctx.moveTo(fx, 52);
    ctx.quadraticCurveTo(fx + 5, 86, fx, 112); ctx.stroke();
  });
}
function face(ctx, skin, mood) {
  const g = ctx.createRadialGradient(-9, -66, 6, 0, -56, 36);
  g.addColorStop(0, "#ffffff88"); g.addColorStop(.35, skin); g.addColorStop(1, skin);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -56, 29, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(244,140,120,.55)";
  ctx.beginPath(); ctx.arc(-17, -44, 7, 0, 7); ctx.arc(17, -44, 7, 0, 7); ctx.fill();
  ctx.strokeStyle = "#2b2118"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  if (mood === "calm") {
    ctx.beginPath(); ctx.arc(-11, -58, 6, .25, Math.PI - .25); ctx.stroke();
    ctx.beginPath(); ctx.arc(11, -58, 6, .25, Math.PI - .25); ctx.stroke();
  } else {
    ctx.fillStyle = mood === "glow" ? "#ffe29a" : "#2b2118";
    ctx.beginPath(); ctx.arc(-11, -58, 4.6, 0, 7); ctx.arc(11, -58, 4.6, 0, 7); ctx.fill();
    if (mood === "stern") {
      ctx.beginPath(); ctx.moveTo(-18, -70); ctx.lineTo(-5, -65); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -70); ctx.lineTo(5, -65); ctx.stroke();
    }
  }
  ctx.beginPath();
  if (mood === "smile") ctx.arc(0, -44, 9, .3, Math.PI - .3);
  else if (mood === "stern") { ctx.moveTo(-7, -38); ctx.lineTo(7, -38); }
  else ctx.arc(0, -42, 6, .4, Math.PI - .4);
  ctx.stroke();
}
function arm(ctx, sx, sy, ex, ey, sleeve, skin) {
  ctx.strokeStyle = sleeve; ctx.lineWidth = 19; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo((sx + ex) / 2, (sy + ey) / 2 + 12, ex, ey); ctx.stroke();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(ex, ey, 10, 0, 7); ctx.fill();
}
function ferryman(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(0, 122, 64, 15, 0, 0, 7); ctx.fill();
  robeBody(ctx, "#1f8a7a", "#14524a");
  // long oar held across the body, blade dipping toward the water
  ctx.strokeStyle = "#7a4a26"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-62, 112); ctx.lineTo(30, -2); ctx.stroke();
  ctx.fillStyle = "#a9744f"; ctx.beginPath();
  ctx.ellipse(-70, 120, 13, 24, .65, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,220,170,.8)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-58, 106); ctx.lineTo(26, -4); ctx.stroke();
  arm(ctx, -30, -18, -44, 44, "#1f8a7a", "#f2c49b");
  arm(ctx, 30, -18, 66, 30, "#1f8a7a", "#f2c49b");
  face(ctx, "#f2c49b", "smile");
  // grey beard under the chin
  ctx.fillStyle = "rgba(238,238,230,.95)"; ctx.beginPath();
  ctx.moveTo(-17, -38); ctx.quadraticCurveTo(0, 2, 17, -38);
  ctx.quadraticCurveTo(0, -26, -17, -38); ctx.fill();
  // wide straw hat with a woven band
  const straw = ctx.createLinearGradient(-62, 0, 62, 0);
  straw.addColorStop(0, "#d9a94f"); straw.addColorStop(.5, "#f4d58a");
  straw.addColorStop(1, "#d9a94f");
  ctx.fillStyle = straw; ctx.beginPath();
  ctx.ellipse(0, -80, 64, 16, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -84, 34, 21, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "#b5651d"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, -82, 35, 12, 0, .15, Math.PI - .15); ctx.stroke();
  ctx.restore();
  // lantern pole in the raised hand
  ctx.strokeStyle = "#5b3a22"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 66 * s, y + 30 * s);
  ctx.quadraticCurveTo(x + 96 * s, y - 6 * s, x + 104 * s, y + 26 * s); ctx.stroke();
  lantern(ctx, x + 104 * s, y + 88 * s, .92 * s);
}
function wraith(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(0, 122, 58, 14, 0, 0, 7); ctx.fill();
  robeBody(ctx, "#7b2dbe", "#3c096c", 15);
  // tattered sleeves ending in pale claws
  arm(ctx, -30, -16, -72, 38, "#7b2dbe", "#e6d7ff");
  arm(ctx, 30, -16, 70, 30, "#7b2dbe", "#e6d7ff");
  ctx.strokeStyle = "#e6d7ff"; ctx.lineWidth = 4; ctx.lineCap = "round";
  [-72, 70].forEach((hx) => {
    [-9, 0, 9].forEach((dx) => {
      ctx.beginPath(); ctx.moveTo(hx, hx < 0 ? 44 : 36);
      ctx.lineTo(hx + dx, (hx < 0 ? 44 : 36) + 17); ctx.stroke();
    });
  });
  // chain of toll coins across the chest
  for (let i = 0; i < 7; i++) {
    const cx = -36 + i * 12, cy = 8 + Math.sin(i / 6 * Math.PI) * 15;
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 7); ctx.fill();
    ctx.fillStyle = "#8a5a33"; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
  }
  face(ctx, "#e6d7ff", "glow");
  // deep hood framing the pale face
  ctx.strokeStyle = "#3c096c"; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(0, -56, 37, Math.PI * .95, Math.PI * 2.05); ctx.stroke();
  ctx.fillStyle = "#3c096c"; ctx.beginPath();
  ctx.moveTo(-42, -62); ctx.quadraticCurveTo(0, -128, 42, -62);
  ctx.quadraticCurveTo(20, -88, 0, -88);
  ctx.quadraticCurveTo(-20, -88, -42, -62); ctx.fill();
  ctx.restore();
  lantern(ctx, x + 96 * s, y + 86 * s, .85 * s);
}
function bellEel(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(0, 122, 66, 15, 0, 0, 7); ctx.fill();
  // coiled serpent body rising in an S to a clear eel head
  const body = ctx.createLinearGradient(-50, 0, 50, 0);
  body.addColorStop(0, "#5e548e"); body.addColorStop(.5, "#9f86c0");
  body.addColorStop(1, "#5e548e");
  ctx.strokeStyle = body; ctx.lineWidth = 46; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-34, 112);
  ctx.quadraticCurveTo(48, 96, 30, 40);
  ctx.quadraticCurveTo(14, -12, -8, -44); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-26, 104);
  ctx.quadraticCurveTo(38, 90, 22, 42); ctx.stroke();
  // belly rings and a fin along the back
  ctx.strokeStyle = "rgba(40,24,70,.5)"; ctx.lineWidth = 5;
  [86, 62, 38, 14].forEach((ry, i) => {
    ctx.beginPath(); ctx.arc(18 - i * 7, ry, 24, .5, 2.4); ctx.stroke();
  });
  ctx.fillStyle = "rgba(127,212,255,.8)";
  [[38, 66], [34, 30], [20, -4]].forEach(([fx, fy]) => {
    ctx.beginPath(); ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(fx + 34, fy - 16, fx + 30, fy + 18);
    ctx.quadraticCurveTo(fx + 12, fy + 10, fx, fy); ctx.fill();
  });
  // head: snout, eyes, small teeth, whiskers
  const head = ctx.createRadialGradient(-22, -72, 8, -12, -58, 44);
  head.addColorStop(0, "#cdb4ea"); head.addColorStop(1, "#7b6aa8");
  ctx.fillStyle = head; ctx.beginPath();
  ctx.ellipse(-12, -58, 40, 30, -.25, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(-30, -72, 10, 0, 7); ctx.arc(2, -76, 10, 0, 7); ctx.fill();
  ctx.fillStyle = "#1d1430";
  ctx.beginPath(); ctx.arc(-32, -71, 5, 0, 7); ctx.arc(0, -75, 5, 0, 7); ctx.fill();
  ctx.strokeStyle = "#2b2118"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(-34, -46, 17, .15, Math.PI * .72); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  [-44, -32, -20].forEach((tx) => {
    ctx.beginPath(); ctx.moveTo(tx, -38); ctx.lineTo(tx + 5, -38);
    ctx.lineTo(tx + 2, -28); ctx.closePath(); ctx.fill();
  });
  ctx.strokeStyle = "rgba(230,215,255,.9)"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-48, -52);
  ctx.quadraticCurveTo(-78, -44, -86, -24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-46, -40);
  ctx.quadraticCurveTo(-72, -28, -76, -8); ctx.stroke();
  // the namesake bell on a collar
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(-4, -24, 27, .35, Math.PI - .35); ctx.stroke();
  const bell = ctx.createLinearGradient(-22, 0, 14, 0);
  bell.addColorStop(0, "#d9a94f"); bell.addColorStop(.5, "#ffe29a");
  bell.addColorStop(1, "#d9a94f");
  ctx.fillStyle = bell; ctx.beginPath();
  ctx.moveTo(-20, 14); ctx.quadraticCurveTo(-18, -12, -4, -14);
  ctx.quadraticCurveTo(10, -12, 12, 14);
  ctx.quadraticCurveTo(-4, 20, -20, 14); ctx.fill();
  ctx.fillStyle = "#8a5a33"; ctx.beginPath(); ctx.arc(-4, 18, 5, 0, 7); ctx.fill();
  ctx.restore();
  lantern(ctx, x + 98 * s, y + 88 * s, .85 * s);
}
function mudSaint(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(0, 122, 58, 14, 0, 0, 7); ctx.fill();
  // tall staff with a hanging bell, planted in the deck
  ctx.strokeStyle = "#6f4527"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(58, 120); ctx.lineTo(50, -96); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.beginPath();
  ctx.moveTo(34, -66); ctx.quadraticCurveTo(36, -92, 50, -94);
  ctx.quadraticCurveTo(64, -92, 66, -66);
  ctx.quadraticCurveTo(50, -58, 34, -66); ctx.fill();
  ctx.fillStyle = "#8a5a33"; ctx.beginPath(); ctx.arc(50, -60, 5, 0, 7); ctx.fill();
  robeBody(ctx, "#8d8577", "#5c5546");
  // mud splashes climbing the hem
  ctx.fillStyle = "rgba(92,64,40,.85)";
  [[-34, 104, 15], [-8, 114, 18], [22, 106, 14], [38, 116, 11], [4, 96, 9]]
    .forEach(([mx, my, mr]) => {
      ctx.beginPath(); ctx.ellipse(mx, my, mr, mr * .55, 0, 0, 7); ctx.fill();
    });
  arm(ctx, -30, -16, -52, 40, "#8d8577", "#e8c39a");
  arm(ctx, 30, -16, 54, 6, "#8d8577", "#e8c39a");
  // prayer beads looped in the free hand
  ctx.fillStyle = "#5b3a22";
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(-52 + Math.cos(a) * 15, 58 + Math.sin(a) * 19, 4.6, 0, 7); ctx.fill();
  }
  face(ctx, "#e8c39a", "calm");
  // bald head with side hair, then a soft halo ring
  ctx.strokeStyle = "rgba(240,240,232,.95)"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, -58, 31, Math.PI * .72, Math.PI * 1.08); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -58, 31, Math.PI * 1.92, Math.PI * 2.28); ctx.stroke();
  const halo = ctx.createRadialGradient(0, -104, 6, 0, -104, 58);
  halo.addColorStop(0, "rgba(255,226,154,.0)");
  halo.addColorStop(.72, "rgba(255,226,154,.85)");
  halo.addColorStop(1, "rgba(255,226,154,0)");
  ctx.fillStyle = halo; ctx.beginPath();
  ctx.ellipse(0, -104, 46, 15, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#ffe29a"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, -104, 38, 11, 0, 0, 7); ctx.stroke();
  ctx.restore();
}
function character(ctx, name, x, y, s) {
  if (name === "Ferryman") ferryman(ctx, x, y, s);
  else if (name === "Toll Wraith") wraith(ctx, x, y, s);
  else if (name === "Bell Eel") bellEel(ctx, x, y, s);
  else mudSaint(ctx, x, y, s);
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
  // inner flame core, rosy cheeks and tiny waving arms
  const core = ctx.createRadialGradient(x, y + 6, 3, x, y + 2, 34);
  core.addColorStop(0, "rgba(255,255,255,.95)");
  core.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y + 2, 34, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(244,140,180,.65)";
  ctx.beginPath(); ctx.arc(x - 24, y + 6, 8, 0, 7); ctx.arc(x + 24, y + 6, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 38, y + 14);
  ctx.quadraticCurveTo(x - 58, y + 2, x - 60, y - 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 38, y + 14);
  ctx.quadraticCurveTo(x + 58, y + 6, x + 62, y - 12); ctx.stroke();
  ctx.fillStyle = "#17324f";
  ctx.beginPath(); ctx.arc(x - 14, y - 8, 5.5, 0, 7); ctx.arc(x + 14, y - 8, 5.5, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(x - 16, y - 10, 2, 0, 7); ctx.arc(x + 12, y - 10, 2, 0, 7); ctx.fill();
  ctx.strokeStyle = "#17324f"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x, y + 6, 11, .25, Math.PI - .25); ctx.stroke();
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
function cardArt(ctx, family, cx, cy) {
  // figurative art per family: the picture matches the card name
  ctx.save(); ctx.translate(cx, cy); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (family === "Ember Oar") {
    ctx.strokeStyle = "#7a4a26"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-52, 18); ctx.lineTo(38, -16); ctx.stroke();
    ctx.fillStyle = "#a9744f"; ctx.beginPath();
    ctx.ellipse(48, -19, 10, 19, 1.1, 0, 7); ctx.fill();
    const fire = ctx.createRadialGradient(-56, 8, 3, -56, 4, 30);
    fire.addColorStop(0, "#ffffff"); fire.addColorStop(.4, "#ffb703");
    fire.addColorStop(1, "rgba(230,57,70,0)");
    ctx.fillStyle = fire; ctx.beginPath();
    ctx.moveTo(-56, -24); ctx.quadraticCurveTo(-38, 2, -46, 16);
    ctx.quadraticCurveTo(-56, 24, -66, 16);
    ctx.quadraticCurveTo(-74, 2, -56, -24); ctx.fill();
  } else if (family === "River Stone") {
    [[-34, 12, 30, 17, "#7d8597"], [6, 16, 36, 19, "#9aa5b1"], [-12, -6, 27, 16, "#c3ccd6"]]
      .forEach(([sx, sy, rx, ry, col]) => {
        const stone = ctx.createRadialGradient(sx - 8, sy - 8, 4, sx, sy, rx);
        stone.addColorStop(0, "#ffffff"); stone.addColorStop(.4, col);
        stone.addColorStop(1, "#5c6770");
        ctx.fillStyle = stone; ctx.beginPath();
        ctx.ellipse(sx, sy, rx, ry, 0, 0, 7); ctx.fill();
      });
    ctx.strokeStyle = "rgba(190,240,255,.9)"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(0, 20, 62, 9, 0, .2, Math.PI - .2); ctx.stroke();
  } else if (family === "Ferry Knot") {
    ctx.strokeStyle = "#c98d54"; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(-22, 0, 21, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(22, 0, 21, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-64, -16); ctx.lineTo(-40, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(64, 16); ctx.lineTo(40, 6); ctx.stroke();
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
  } else if (family === "Lantern Oil") {
    // oil bottle pouring toward a small lit lantern
    ctx.fillStyle = "#8a5a33"; ctx.beginPath();
    ctx.roundRect(-58, -8, 34, 34, 9); ctx.fill();
    ctx.fillStyle = "#ffb703"; ctx.beginPath();
    ctx.roundRect(-53, 2, 24, 19, 6); ctx.fill();
    ctx.fillStyle = "#5b3a22"; ctx.fillRect(-50, -20, 18, 13);
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-24, -12);
    ctx.quadraticCurveTo(2, -20, 16, -4); ctx.stroke();
    ctx.restore(); lantern(ctx, cx + 42, cy + 2, .62); ctx.save();
    ctx.translate(cx, cy);
  } else if (family === "Star Ferry") {
    ctx.fillStyle = "#ffe29a"; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26;
      const px = -38 + Math.cos(a) * r, py = -12 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6f4527"; ctx.beginPath();
    ctx.moveTo(-18, 8); ctx.lineTo(66, 8); ctx.lineTo(50, 24); ctx.lineTo(-4, 24);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#5b3a22"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(24, 8); ctx.lineTo(24, -22); ctx.stroke();
    ctx.fillStyle = "#fff3c4"; ctx.beginPath();
    ctx.moveTo(24, -22); ctx.lineTo(24, 4); ctx.lineTo(50, 4); ctx.closePath(); ctx.fill();
  } else if (family === "Moon Tide") {
    ctx.fillStyle = "#ffe8b0"; ctx.beginPath(); ctx.arc(-36, -10, 20, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(38,70,83,.0)"; ctx.beginPath(); ctx.arc(-26, -16, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = "#bfe8ff"; ctx.lineWidth = 6;
    [2, 16].forEach((wy) => {
      ctx.beginPath(); ctx.moveTo(-58, wy);
      ctx.quadraticCurveTo(-30, wy - 13, 0, wy);
      ctx.quadraticCurveTo(30, wy + 13, 62, wy); ctx.stroke();
    });
  } else if (family === "Paper Crane") {
    ctx.fillStyle = "#ffffff"; ctx.beginPath();
    ctx.moveTo(-52, 14); ctx.lineTo(-6, -20); ctx.lineTo(4, 8);
    ctx.lineTo(52, -16); ctx.lineTo(18, 16); ctx.lineTo(-16, 20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.beginPath();
    ctx.moveTo(52, -16); ctx.lineTo(66, -10); ctx.lineTo(50, -6); ctx.closePath(); ctx.fill();
  } else if (family === "Spirit Bell") {
    const bell = ctx.createLinearGradient(-30, 0, 30, 0);
    bell.addColorStop(0, "#d9a94f"); bell.addColorStop(.5, "#ffe29a");
    bell.addColorStop(1, "#d9a94f");
    ctx.fillStyle = bell; ctx.beginPath();
    ctx.moveTo(-30, 16); ctx.quadraticCurveTo(-28, -22, 0, -24);
    ctx.quadraticCurveTo(28, -22, 30, 16);
    ctx.quadraticCurveTo(0, 24, -30, 16); ctx.fill();
    ctx.fillStyle = "#8a5a33"; ctx.beginPath(); ctx.arc(0, 22, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 4;
    [-48, 48].forEach((ax) => {
      ctx.beginPath(); ctx.arc(ax, -2, 13, ax < 0 ? 2.4 : -1.2, ax < 0 ? 4.2 : .6); ctx.stroke();
    });
  } else if (family === "Dawn Net") {
    ctx.strokeStyle = "rgba(255,243,196,.95)"; ctx.lineWidth = 3.5;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(i * 17 - 14, -20); ctx.lineTo(i * 17 + 14, 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * 17 + 14, -20); ctx.lineTo(i * 17 - 14, 20); ctx.stroke();
    }
    ctx.fillStyle = "#ffb703"; ctx.beginPath(); ctx.arc(0, -14, 13, 0, 7); ctx.fill();
  } else if (family === "Reed Spear") {
    ctx.strokeStyle = "#7a4a26"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-52, 20); ctx.lineTo(40, -14); ctx.stroke();
    ctx.fillStyle = "#e9ecef"; ctx.beginPath();
    ctx.moveTo(40, -14); ctx.lineTo(66, -24); ctx.lineTo(50, -4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#40916c"; ctx.lineWidth = 6;
    [-40, -22].forEach((rx) => {
      ctx.beginPath(); ctx.moveTo(rx, 22);
      ctx.quadraticCurveTo(rx + 6, 0, rx + 14, -20); ctx.stroke();
    });
  } else {
    // Mist Veil / Echo Wake: layered mist over ripple rings
    ctx.strokeStyle = "rgba(190,240,255,.9)"; ctx.lineWidth = 4;
    [26, 44, 62].forEach((r) => {
      ctx.beginPath(); ctx.ellipse(0, 14, r, r * .24, 0, .25, Math.PI - .25); ctx.stroke();
    });
    ctx.fillStyle = "rgba(255,255,255,.75)";
    [[-30, -12, 34, 12], [18, -18, 40, 14], [0, -2, 46, 12]].forEach(([mx, my, rx, ry]) => {
      ctx.beginPath(); ctx.ellipse(mx, my, rx, ry, 0, 0, 7); ctx.fill();
    });
  }
  ctx.restore();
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
  ctx.save(); rr(ctx, x + 14, y + 32, w - 28, 48, 14); ctx.clip();
  cardArt(ctx, card.family, x + w / 2, y + 56);
  ctx.restore();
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
  character(ctx, "Ferryman", 300, 392, 1.08);
  text(ctx, "You · Ferryman", 300, 548, 20, "#ffffff", "center", 900);
  spirit(ctx, 500, 400, "#8ecae6", "Spirit +Glow");
  state.enemies.forEach((e) => {
    if (e.hp <= 0) return;
    character(ctx, e.name, e.x, 392, .92);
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
    text(ctx, String(i + 1), x + 40, 398, 18, "#bfe8ff", "center", 800);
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
