// All props share the same hand-drawn grid and palette as the walker.
// Coordinates are in local sprite pixels except for the sky effects.
import { smooth, clamp } from "./route.js";

const ink = "#21162b",
  steel = "#445279",
  gold = "#ffb63c",
  cream = "#fff2bd",
  wood = "#9c4930",
  red = "#e73928";
export function createProps({ rect, line }) {
  function glow(g, x, y, r, color) {
    const light = g.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color + "a0");
    light.addColorStop(1, color + "00");
    rect(x - r, y - r, 2 * r, 2 * r, light);
  }
  function star(x, y, c, n = 2) {
    rect(x - n, y, n * 2 + 1, 1, c);
    rect(x, y - n, 1, n * 2 + 1, c);
    rect(x, y, 1, 1, cream);
  }
  function plank(x, y, w, h, c) {
    rect(x - 1, y - 1, w + 2, h + 2, ink);
    rect(x, y, w, h, c);
  }
  // Fold the paper into the far hand while lifting the binoculars.
  // This drawing is anchored to the walker, in sprite-pixel coordinates.
  function lookout(g, pose, t, project) {
    const { ready, scan } = pose;
    if (ready <= 0) return;
    const open = ready * (1 - scan);
    const paper = 1 - smooth(0.44, 0.86, scan);
    const handX = 6 + Math.round(6 * scan);
    const handY = -19 - Math.round(11 * scan);
    const elbowX = 2 + Math.round(4 * scan);
    const elbowY = -15 - Math.round(6 * scan);
    g.save();
    if (paper > 0) {
      g.save();
      g.translate(7, -20 + 8 * scan + 4 * (1 - ready));
      g.scale(0.15 + 0.85 * open, ready * paper);
      // Three folded sections, with snow-capped ridges and a glacial lake.
      for (let panel = 0; panel < 3; panel++) {
        const x = panel * 10,
          offset = panel === 1 ? 0 : -2;
        plank(x, offset - 5, 10, 19, panel === 1 ? "#e7bd7e" : "#ffe8ad");
        rect(x, offset - 5, 10, 1, cream);
        rect(x + 9, offset - 4, 1, 17, "#c79862");
      }
      for (const x of [4, 9, 24]) {
        const y = x === 9 ? -3 : -4;
        for (let j = 0; j < 5; j++)
          rect(x - j, y + j, 1 + 2 * j, 1, j < 2 ? "#fffef1" : "#658b85");
      }
      rect(11, 1, 9, 4, "#47a3bb");
      rect(13, 0, 5, 6, "#71d5d1");
      rect(16, 1, 3, 1, "#befff1");
      rect(2, 7, 3, 2, "#66884e");
      rect(23, 7, 4, 2, "#66884e");
      const route = [
        [3, 4],
        [8, 8],
        [13, 10],
        [18, 8],
        [22, 5],
        [27, 2],
      ];
      for (let i = 0; i < route.length; i++) {
        const [x, y] = route[i];
        if (i) {
          const [a, b] = route[i - 1];
          line(a, b, x, y, "#984631", 1);
        }
        rect(x - 1, y - 1, 2, 2, wood);
      }
      const [x, y] = route[project % route.length];
      rect(x - 1, y - 3, 2, 4, ink);
      plank(x - 2, y - 6, 5, 4, red);
      rect(x - 1, y - 5, 2, 2, cream);
      // The thumb grips the lower fold.
      rect(1, 5, 4, 4, ink);
      rect(2, 5, 3, 3, "#ffbd70");
      g.restore();
    }
    for (const [color, size] of [
      [ink, 6],
      ["#f86b2a", 4],
    ]) {
      line(-2, -22, elbowX, elbowY, color, size);
      line(elbowX, elbowY, handX, handY, color, size);
    }
    plank(handX - 1, handY - 1, 3, 3, "#ffb76b");
    if (scan > 0) {
      g.save();
      g.translate(handX - 3, handY - 1);
      g.scale(0.4 + 0.6 * scan, 0.4 + 0.6 * scan);
      // Twin barrels, brass focus wheel, leather grips and blue glass.
      plank(0, -2, 5, 4, "#463449");
      plank(5, -5, 10, 5, steel);
      plank(3, -1, 13, 5, "#394257");
      rect(6, -1, 7, 1, "#9099a1");
      rect(7, -3, 2, 2, gold);
      for (const y of [-5, 0]) {
        plank(13, y, 4, 5, "#28748c");
        rect(15, y, 2, 4, "#92e4ea");
        rect(15, y, 1, 2, cream);
      }
      if (scan > 0.97 && Math.sin(t * 6) > 0.82) star(17, -4, cream, 2);
      plank(3, 2, 4, 3, "#ffbe72");
      g.restore();
    }
    g.restore();
  }
  function camera(g, t, ready, flash, emote) {
    g.save();
    g.translate(16, 0);
    g.scale(ready, ready);
    for (const x of [-8, 0, 9]) {
      line(0, -26, x, -1, ink, 3);
      line(0, -26, x, -1, x ? gold : wood, 1);
      rect(x - 2, -2, 4, 2, ink);
    }
    plank(-4, -27, 9, 3, wood);
    plank(-6, -36, 13, 9, steel);
    rect(-6, -35, 13, 2, "#d7e0d6");
    plank(-3, -39, 6, 3, ink);
    rect(-2, -39, 4, 2, cream);
    plank(7, -34, 6, 6, steel);
    plank(12, -35, 3, 8, ink);
    rect(13, -34, 2, 6, "#6ddaea");
    rect(13, -33, 2, 2, cream);
    rect(-4, -32, 2, 2, red);
    if (flash > 0) {
      glow(g, 0, -39, 24 * flash, "#fff3a2");
      star(1, -39, cream, Math.round(flash * 10));
    }
    if (!emote) {
      line(-17, -22, -14, -26, ink, 6);
      line(-14, -26, -7, -29, ink, 5);
      line(-17, -22, -14, -26, "#ff7b34", 4);
      line(-14, -26, -7, -29, red, 3);
      rect(-10, -31, 4, 4, "#ffc07b");
    }
    g.restore();
  }
  // A miniature sunset printed on a white-bordered photo, with the
  // corresponding year stamped into the lower margin.
  function photo(g, pose, year, phase, room) {
    const amount = smooth(0.09, 0.45, phase) * (1 - smooth(2.55, 3.1, phase));
    if (!amount) return;
    const z = Math.min(pose.z, room / 52);
    g.save();
    g.translate(
      pose.x - (25 + 20 * amount) * pose.z,
      pose.y - (21 * amount + 8) * z,
    );
    g.scale(z * amount, z * amount);
    g.rotate(-0.15);
    plank(-17, -21, 34, 43, "#fff6dc");
    const hue = ["#773a8f", "#984399", "#b43a70", "#453775"][year];
    rect(-15, -19, 30, 30, hue);
    rect(-15, -11, 30, 19, "#f67255");
    rect(-15, -6, 30, 15, "#ffba55");
    const x = -9 + year * 5;
    rect(x - 4, -7, 8, 6, cream);
    rect(x - 3, -8, 6, 8, cream);
    for (let i = -15; i < 15; i++) {
      const k = Math.min(4, -4 + Math.abs(i + 12), -7 + Math.abs(i - 11));
      rect(i, k, 1, 11 - k, "#914070");
      const j = Math.min(7, -1 + Math.abs(i + 9), -2 + Math.abs(i - 14));
      rect(i, j, 1, 11 - j, "#37204b");
    }
    // One landscape detail for each year in the journal.
    if (year === 0) {
      for (const x of [8, 12]) {
        rect(x, -4, 1, 13, ink);
        for (let j = 1; j <= 3; j++) rect(x - j, j * 3 - 7, 2 * j + 1, 3, ink);
      }
    } else if (year === 1) {
      rect(-14, 3, 28, 2, ink);
      for (let x = -12; x < 14; x += 8) rect(x, 1, 2, 9, ink);
    } else if (year === 2) {
      for (let x = -14; x < 14; x += 4) {
        const y = 1 + Math.round(Math.sin(x) * 4);
        rect(x, y, 4, 10 - y, ink);
        rect(x + 1, y + 1, 1, 2, gold);
      }
    } else {
      rect(-9, -10, 1, 16, ink);
      rect(-8, -10, 7, 4, red);
      star(8, -15, cream, 1);
    }
    g.fillStyle = ink;
    g.font = "12px Pixel,monospace";
    g.textAlign = "center";
    g.fillText(String(2023 + year), 0, 20);
    g.restore();
  }
  function log(g, ready) {
    g.save();
    g.scale(ready, ready);
    plank(-13, -10, 27, 10, wood);
    rect(-12, -10, 24, 2, "#e7924e");
    rect(-10, -7, 15, 1, "#592e31");
    rect(-10, -4, 10, 1, "#df8446");
    plank(7, -10, 8, 9, "#ffbb67");
    rect(9, -8, 5, 5, wood);
    rect(10, -7, 3, 3, "#ffd287");
    g.restore();
  }
  // Rasterize the whole flag on one integer grid before scaling. Painting
  // individual strips under a fractional transform left seams in the cloth.
  let pennant;
  function flag(g, t, amount) {
    if (!amount) return;
    if (!pennant) {
      pennant = document.createElement("canvas");
      pennant.width = 32;
      pennant.height = 60;
    }
    const sprite = pennant.getContext("2d");
    sprite.clearRect(0, 0, 32, 60);
    const box = (x, y, w, h, color) => {
      sprite.fillStyle = color;
      sprite.fillRect(x, y, w, h);
    };
    const ridge = [
      "      ##        ",
      "     ####   #   ",
      "    ###### ###  ",
      "   ###  ####### ",
      "  ###    ### ###",
      " ###      #   ##",
      "###            #",
    ];
    for (let x = 1; x <= 27; x++) {
      const wind = (28 - x) / 27;
      const top = 7 + Math.round(2.3 * wind * Math.sin(t * 4 + wind * 6));
      box(x, top, 1, 18, ink);
      if (x === 1) continue;
      box(
        x,
        top + 1,
        1,
        16,
        Math.cos(t * 4 + wind * 6) > 0.04 ? "#ee3924" : "#d82622",
      );
      box(x, top + 1, 1, 2, "#ff7632");
      box(x, top + 16, 1, 1, "#ad2328");
      for (let y = 0; y < ridge.length; y++) {
        if (ridge[y][x - 7] === "#") box(x, top + 5 + y, 1, 1, cream);
      }
    }
    box(27, 4, 4, 56, ink);
    box(28, 5, 2, 54, "#ce7841");
    box(28, 5, 1, 53, "#ffbe65");
    box(26, 1, 6, 6, ink);
    box(27, 2, 4, 4, gold);
    box(27, 2, 2, 2, cream);
    for (const y of [9, 21]) {
      box(26, y, 4, 2, ink);
      box(27, y, 3, 1, cream);
    }
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(pennant, -49, -60 * amount, 32, 60 * amount);
    g.restore();
  }
  function roast(g, t, reach, raise, emote) {
    const up = raise * 9 + Math.sin(t * 2) * 1.3;
    const start = emote ? -31 : -17;
    line(6, start, reach, -17 - up, ink, 2);
    line(6, start, reach, -18 - up, wood, 1);
    plank(reach - 3, -21 - up, 7, 6, "#ffe5b1");
    rect(reach - 2, -21 - up, 6, 3, "#fffbe2");
    rect(reach - 3, -16 - up, 7, 1, "#db7536");
    if (!emote) {
      rect(4, -19, 4, 4, ink);
      rect(5, -19, 3, 3, "#ffba66");
    }
  }
  function fireworks(g, w, h, age) {
    for (let i = 0; i < 3; i++) {
      const f = clamp((age - 0.38 * i) / 1.35);
      if (!f || f >= 1) continue;
      const x = w * [0.23, 0.68, 0.42][i],
        y = h * [0.185, 0.16, 0.105][i],
        r = Math.min(w * 0.13, h * 0.125);
      const color = ["#ffbd4f", "#74f4ff", "#ffa0b9"][i];
      if (f < 0.2) {
        const k = y + (1 - f / 0.2) * h * 0.28;
        for (let j = 0; j < 14; j++) rect(x, k + 2 * j, 2, 1, color);
        star(x, k, cream);
        continue;
      }
      g.save();
      g.globalAlpha = 1 - smooth(0.62, 1, f);
      const u = (f - 0.2) / 0.8;
      for (let n = 0; n < 24; n++) {
        const a = (n * Math.PI) / 12;
        for (let k = 0; k < 4; k++) {
          const q = Math.max(0, u - k * 0.036),
            d = q * (2 - q) * r * (n % 2 ? 0.7 : 1);
          rect(
            x + Math.cos(a) * d,
            y + Math.sin(a) * d + r * 0.34 * q * q,
            k ? 1 : 2,
            k ? 1 : 2,
            k ? color : cream,
          );
        }
      }
      g.restore();
    }
  }
  return { lookout, camera, photo, flag, log, roast, fireworks };
}
