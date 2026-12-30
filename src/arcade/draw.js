import {
  ledges,
  loot,
  flags,
  finish,
  rope,
  wireY,
  obstacleX,
  rockRate,
  dangers,
  gates,
} from "./course.js";
import { surface, bridgeLifetime } from "./physics.js";

const ink = "#21162b",
  cream = "#fff4c9",
  gold = "#ffbe33";
const resource = [
  "    ccc    ",
  "  ccwwwacc ",
  " cwbbbbbba ",
  "cwbwwbbbaa ",
  "cwwbbbbbaa ",
  " cbbbbbba  ",
  "  cbbbaa   ",
  "   cbaa    ",
  "    ca     ",
];
const star = [
  "      c      ",
  "     cwc     ",
  "     cwc     ",
  "    cwwgc    ",
  "ccccwwgggcccc",
  " cwggggggggc ",
  "  cggggggac  ",
  "   cggggac   ",
  "  cggggggac  ",
  "  cgggaggac  ",
  "  cggcccagac ",
  " cgcc   ccac ",
  " cc       cc ",
];
const round = Math.round;
export function createArcadeArt({ g, rect, line, tree, tent, props, rand }) {
  const bits = [],
    floaters = [];
  const sparkle = (x, y, n, c) => {
    rect(x - n, y, n * 2 + 1, 1, c);
    rect(x, y - n, 1, n * 2 + 1, c);
    rect(x, y, 1, 1, cream);
  };
  function icon(rows, x, y, scale) {
    const colors = {
      c: ink,
      w: "#fffde5",
      g: gold,
      a: rows === star ? "#f37522" : "#197bbe",
      b: "#23ecf7",
    };
    const sx = round(x - rows[0].length * scale * 0.5),
      sy = round(y - rows.length * scale * 0.5);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] !== " ")
          rect(sx + i * scale, sy + j * scale, scale, scale, colors[row[i]]);
    });
  }
  function tag(text, x, y, size = 14, col = cream) {
    g.save();
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = size + "px Pixel, monospace";
    g.lineWidth = 3;
    g.strokeStyle = ink;
    g.lineJoin = "round";
    g.strokeText(text, round(x), round(y) + 1);
    g.fillStyle = col;
    g.fillText(text, round(x), round(y));
    g.restore();
  }
  function board(x, y, label) {
    const a = round(x),
      b = round(y);
    rect(a - 3, b - 45, 7, 47, ink);
    rect(a - 1, b - 43, 3, 43, "#af5535");
    rect(a - 34, b - 42, 63, 23, ink);
    for (let i = 0; i < 11; i++)
      rect(a + 29 + i, b - 42 + i, 1, 23 - 2 * i, ink);
    rect(a - 32, b - 40, 60, 19, "#a74826");
    rect(a - 32, b - 40, 60, 2, "#ffb34f");
    for (let i = 0; i < 10; i++)
      rect(a + 28 + i, b - 40 + i, 1, 19 - 2 * i, "#e17d35");
    rect(a - 32, b - 24, 59, 3, "#763036");
    tag(label, a - 2, b - 31, 13);
  }
  function pine(x, y, H, flip = false) {
    if (!tree.naturalWidth) return;
    const W = round((H * tree.width) / tree.height);
    g.save();
    g.translate(round(x), round(y + H * 0.03));
    if (flip) g.scale(-1, 1);
    g.drawImage(tree, -round(W * 0.33), -H, W, H);
    g.restore();
  }
  function renderRock(l, x, y, h, texture) {
    const w = l.w;
    if (l.x < 4100 && l.w > 145 && l.kind === "rock") {
      if (l.id === 0) {
        pine(x + 457, y, 210);
        pine(x + 498, y, 96);
      } else {
        pine(x + w - 20, y, round(86 + rand(l.id) * 91), true);
        pine(x + w - 53, y, 63);
      }
    }
    if (l.x > 4100 && l.x < 7600 && l.w > 230) pine(x + 26, y, 96);
    // A clipped profile gives each cliff its own fractured silhouette.
    g.save();
    g.beginPath();
    g.moveTo(x, y - 23);
    g.lineTo(x + w, y - 23);
    for (let i = 0; i < h + 100; i += 14)
      g.lineTo(x + w - round(rand(l.x + i) * Math.min(i * 0.17, 18)), y + i);
    for (let i = h + 100; i >= 0; i -= 14)
      g.lineTo(x + round(rand(l.x - i) * Math.min(i * 0.19, 18)), y + i);
    g.lineTo(x, y);
    g.closePath();
    g.clip();
    rect(x, y, w, h + 100, "#1e122c");
    if (texture) {
      const W = texture.width,
        H = texture.height;
      for (let u = -round(rand(l.id) * W); u < w; u += W)
        g.drawImage(texture, x + u, y - round(0.292 * H));
    }
    if (l.kind === "ice" || l.x >= 6200) {
      rect(x, y - 4, w, 9, "#518cb7");
      rect(x, y - 4, w, 6, "#bde9fa");
      rect(x, y - 4, w, 3, "#fffde6");
      for (let i = 0; i < w; i += 6) {
        const height = round(rand(l.id + i) * 13);
        rect(x + i, y, 6, height, "#93daed");
        rect(x + i, y - 1, 4, height - 2, "#d9ffff");
      }
    }
    if (l.kind === "ice") {
      rect(x, y - 5, w, 8, "#4feaff");
      for (let k = 3; k < w; k += 23)
        line(x + k - 1, y + 1, x + k + 6, y - 4, cream, 2);
    }
    if (l.x > 6300) {
      g.globalCompositeOperation = "source-atop";
      rect(x, y + 9, w, h, "#191c785e");
    }
    g.restore();
    for (const a of [x + 1, x + w - 4])
      rect(a, y - 4, 4, 7, l.kind === "ice" ? cream : gold);
  }
  function planks(l, x, y, shaky, time, crossbar) {
    if (l.kind === "lift") {
      for (const dx of [-100, l.w + 100]) {
        rect(x + dx - 3, crossbar - 4, 7, y - crossbar + 55, ink);
        rect(x + dx - 1, crossbar - 2, 3, y - crossbar + 52, "#63445b");
      }
      for (const dx of [9, l.w - 10]) {
        rect(x + dx - 1, crossbar, 3, y - crossbar, ink);
        rect(x + dx, crossbar, 1, y - crossbar, "#e59e54");
        rect(x + dx - 6, crossbar - 4, 13, 10, ink);
        rect(x + dx - 4, crossbar - 3, 9, 6, "#9da2c3");
      }
      rect(x - 100, crossbar, l.w + 200, 3, ink);
      rect(x - 100, crossbar, l.w + 200, 1, "#b3c5df");
    } else {
      for (const dx of [3, l.w - 5]) {
        rect(x + dx - 2, y - 21, 5, 38, ink);
        rect(x + dx, y - 19, 2, 34, "#e47f44");
      }
      for (let i = 0; i < l.w; i++) {
        const a = 12 * Math.sin((Math.PI * i) / l.w);
        rect(x + i, y - 18 + a, 1, 3, ink);
        rect(x + i, y - 18 + a, 1, 1, "#ffcb77");
        if (i % 16 === 3) rect(x + i, y - 16 + a, 2, 17 - a, ink);
      }
    }
    rect(x, y, l.w, 10, ink);
    for (let k = 0; k < l.w; k += 12) {
      const ww = Math.min(11, l.w - k),
        v = shaky ? round(Math.sin(time * 44 + k) * 2) : 0;
      rect(x + k, y + v, ww, 7, shaky ? "#ef4022" : "#a05135");
      rect(x + k, y + v, ww, 2, shaky ? "#ffb232" : "#ffcf72");
      rect(x + k + 3, y + v + 3, 2, 2, ink);
    }
    if (l.kind === "lift") {
      rect(x + 6, y + 8, l.w - 12, 5, "#344467");
      rect(x + 6, y + 8, l.w - 12, 2, "#80e4fc");
    }
  }
  function hazard(x, y, kind, t) {
    if (kind === "thorn") {
      for (let i = -1; i <= 1; i++) {
        const n = i === 0 ? 19 : 14;
        for (let k = 0; k < n; k++) {
          const a = round(k * 0.28);
          rect(x + i * 9 - a, y - n + k, 2 * a + 1, 1, ink);
          if (a > 0)
            rect(
              x + i * 9 - a + 1,
              y - n + k,
              2 * a - 1,
              1,
              k < 7 ? cream : "#ef4020",
            );
        }
      }
    } else {
      g.save();
      g.translate(x, y - 13);
      g.rotate(Math.sin(t * rockRate) * 3.3);
      for (let i = -13; i <= 13; i++) {
        const a = Math.min(13, 19 - Math.abs(i));
        rect(-a, i, 2 * a + 1, 1, ink);
        if (Math.abs(i) < 12)
          rect(2 - a, i, 2 * a - 3, 1, i < 3 ? "#735272" : "#463758");
      }
      rect(-6, -9, 9, 3, "#bd93a4");
      rect(-9, -6, 4, 6, "#bd93a4");
      rect(4, -2, 5, 7, "#463758");
      rect(1, 3, 4, 5, ink);
      g.restore();
    }
  }
  function gate(x, y) {
    rect(x - 22, y - 53, 44, 26, ink);
    rect(x - 20, y - 51, 40, 21, "#97442a");
    rect(x - 20, y - 51, 40, 3, "#ffc36b");
    for (const d of [-15, 12]) {
      rect(x + d, y - 52, 4, 24, "#543147");
      rect(x + d + 1, y - 47, 2, 2, cream);
    }
    for (const d of [-1, 1]) line(x, y - 34, x + d * 7, y - 41, gold, 3);
    rect(x - 1, y - 46, 3, 12, gold);
  }
  function effect(e) {
    const { x, y, type } = e,
      gem = type === "gem",
      rare = ["flag", "star", "win"].includes(type);
    const count = rare ? 23 : gem ? 8 : type === "hit" ? 17 : 5;
    for (let i = 0; i < count; i++) {
      bits.push({
        x,
        y,
        vx: (Math.random() - 0.5) * (rare ? 166 : 85),
        vy: Math.random() * (rare ? 147 : 73),
        life: rare ? 0.88 : 0.35,
        color: gem
          ? "#52faff"
          : rare
            ? gold
            : type === "hit"
              ? "#f64524"
              : cream,
      });
    }
    if (gem) floaters.push({ x, y, age: 0 });
  }
  function paint(s, view, texture, elapsed, reduced, hiker, fire, t) {
    const { w, h, left, base } = view,
      X = (x) => round(x - left),
      Y = (y) => round(base - y);
    const within = (x) => x >= left - 105 && x <= left + w + 105;
    if (s.camReset) {
      bits.length = 0;
      floaters.length = 0;
      s.camReset = false;
    }
    if (!reduced) s.events.forEach(effect);
    if (left < 75) pine(X(w < 450 ? 13 : -58), Y(0), w < 450 ? 154 : 263);
    for (const l of ledges) {
      if (l.x + l.w < left - 100 || l.x > left + w + 100) continue;
      let y = surface(l, s);
      if (y === null) {
        const fall = s.time - s.collapse[l.id] - bridgeLifetime;
        if (fall > 0.68) continue;
        y = l.y - 700 * fall ** 2;
      }
      const a = X(l.x),
        b = Y(y);
      if (l.kind === "bridge" || l.kind === "lift")
        planks(l, a, b, s.collapse[l.id] !== undefined, t, Y(l.y + 142));
      else renderRock(l, a, b, h, texture);
    }
    if (within(52)) board(X(52), Y(0), "START");
    for (const [i, f] of flags.entries()) {
      if (!i || !within(f.x)) continue;
      g.save();
      g.translate(X(f.x) + 1, Y(f.ground.y));
      props.flag(g, t, 1);
      g.restore();
      if (i <= s.checkpoint) sparkle(X(f.x) - 19, Y(f.ground.y + 64), 3, cream);
    }
    if (within(finish + 115) && tent.naturalWidth) {
      const tw = 114,
        th = round((tw * tent.height) / tent.width);
      g.drawImage(tent, X(finish + 76), Y(604) - th + 15, tw, th);
    }
    if (within(finish + 47)) fire(X(finish + 47), Y(604), t);
    if (left + w > rope.start - 50 && left < rope.end + 60) {
      const a = X(rope.start),
        b = X(rope.end),
        c = Y(wireY(rope.start)),
        d = Y(wireY(rope.end));
      for (const [x, y] of [
        [a, c],
        [b, d],
      ]) {
        rect(x - 4, y - 9, 9, 94, ink);
        rect(x - 2, y - 7, 5, 88, "#ae5733");
        rect(x - 10, y - 2, 21, 7, ink);
        rect(x - 9, y - 1, 19, 3, gold);
      }
      line(a, c, b, d, ink, 4);
      line(a, c - 1, b, d - 1, "#ecbb76", 1);
      tag("JUMP TO GRAB", a + 35, c - 25, 14);
      if (s.zip) {
        rect(X(s.x) - 6, Y(s.y) - 48, 13, 9, ink);
        rect(X(s.x) - 4, Y(s.y) - 47, 9, 5, gold);
      }
    }
    for (const ob of dangers)
      if (within(ob.x))
        hazard(X(obstacleX(ob, s.time)), Y(ob.y), ob.kind, s.time);
    for (const o of gates)
      if (within(o.x)) {
        const x = X(o.x),
          y = Y(o.y);
        for (const d of [-1, 1]) {
          rect(x + d * 17 - 2, y - 135, 5, 85, ink);
          rect(x + d * 17, y - 133, 2, 81, "#cd7651");
        }
        rect(x - 5, y - 144, 10, 145, "#37243c");
        rect(x - 3, y - 142, 3, 143, "#70404a");
        rect(x - 24, y - 138, 49, 8, ink);
        rect(x - 22, y - 136, 45, 4, "#d58b49");
        gate(x, y);
        tag("DUCK", x, y - 72);
      }
    for (const p of loot) {
      if (!within(p.x) || s.found.has(p.id)) continue;
      const x = X(p.x),
        y = Y(p.y) + round(Math.sin(t * 3 + p.id) * 2);
      if (p.star) {
        sparkle(x - 16, y + Math.sin(t * 4) * 9, 2, cream);
        sparkle(x + 15, y - Math.sin(t * 4) * 12, 3, gold);
      }
      icon(p.star ? star : resource, x, y, p.star ? 2 : 1);
      if (Math.sin(t * 3 + p.id) > 0.6) sparkle(x + 4, y - 6, 2, cream);
    }
    const ghost = s.ghost;
    if (
      ghost &&
      within(ghost.x) &&
      (Math.abs(ghost.x - s.x) > 18 || Math.abs(ghost.y - s.y) > 41)
    ) {
      g.save();
      const x = X(ghost.x),
        y = Y(ghost.y);
      g.globalAlpha = 0.42;
      hiker(x, y, t, ghost, true);
      g.globalAlpha = 0.9;
      tag("PB", x, y - 53, 12, "#82f4ff");
      g.restore();
    }
    if (s.hurt === 0 && s.status !== "out") {
      g.save();
      if (s.invincible > 0 && !reduced)
        g.globalAlpha = 0.7 + 0.3 * Math.sin(29 * t);
      const x = X(s.x),
        y = Y(s.y);
      if (s.status === "ready") {
        const d = y - 60 + round(Math.sin(t * 4) * 2);
        tag("YOU", x, d - 8, 15);
        for (let i = 0; i < 5; i++) rect(x - 4 + i, d + i, 9 - 2 * i, 1, cream);
      }
      hiker(x, y, t, s);
      g.restore();
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.x += b.vx * elapsed;
      b.y += b.vy * elapsed;
      b.vy -= 220 * elapsed;
      b.life -= elapsed;
      if (b.life <= 0) {
        bits.splice(i, 1);
        continue;
      }
      rect(X(b.x), Y(b.y), b.life > 0.2 ? 3 : 1, 2, b.color);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const b = floaters[i];
      b.age += elapsed;
      if (b.age > 0.46) floaters.splice(i, 1);
      else tag("+1", X(b.x), Y(b.y + 13 + b.age * 42), 13, "#a1ffff");
    }
    if (s.status === "won" && !reduced)
      props.fireworks(g, w, h, s.finishTime % 3.15);
  }
  return paint;
}
