import { createArcadeArt } from "../arcade/draw.js";
import { progress as raceProgress, elevation } from "../arcade/course.js";
import { clamp, mix, smooth } from "./route.js";
import { trail } from "../content.js";
import { createProps } from "./checkpoints.js";
import { advanceGait, footStep } from "./gait.js";
import { arrive, survey, rest, leave, trailAnchor } from "./poses.js";
import { createSky } from "./sky.js";
export function createLandscape(land, layers, sky, actor, hit, panel, state) {
  const paintSky = createSky(sky, layers);
  const staticLayer = document.createElement("canvas");
  let g = land.getContext("2d", { willReadFrequently: true }),
    cached = -1;
  const getImage = (name) => {
    const im = new Image();
    im.src = import.meta.env.BASE_URL + "art/" + name + ".webp";
    return im;
  };
  const tree = getImage("tree"),
    rock = getImage("ground"),
    tent = getImage("tent");
  const rand = (n) => {
    let f = Math.sin(n * 93.899 + 35.28) * 43758.42;
    return f - Math.floor(f);
  };
  let w, h, r, phone, step, anchor, cam, base, ground, progress, night;
  const ink = "#21162b",
    floor = Math.floor,
    round = Math.round;
  function rect(x, y, b, d, color) {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), round(b), round(d));
  }
  function line(x, y, u, v, color, size = 1) {
    const steps = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
    for (let i = 0; i <= steps; i++)
      rect(
        mix(x, u, i / steps) - size / 2,
        mix(y, v, i / steps) - size / 2,
        size,
        size,
        color,
      );
  }
  let gait = null,
    arcade = false;
  function resize() {
    gait = null;
    cached = -1;
    const W = innerWidth,
      H = innerHeight;
    phone = W / H < 0.81;
    h = phone
      ? Math.min(700, round((H / W) * 310))
      : Math.min(540, round((1040 * H) / W));
    if (arcade)
      h = Math.max(
        322,
        Math.min(
          930,
          Math.max(368, Math.round((344 * H) / W)),
          Math.round((900 * H) / W),
        ),
      );
    w = round((W / H) * h);
    r = h / 480;
    actor.width = w;
    actor.height = h;
    land.width = w;
    land.height = h;
    staticLayer.width = w;
    staticLayer.height = h;
    g.imageSmoothingEnabled = false;
    step = Math.max(720, round(w * 1.15));

    makeGround();
  }
  function makeGround() {
    if (!rock.naturalWidth) return;
    ground = document.createElement("canvas");
    const a = (ground.width = round(arcade ? 735 : h * 1.68)),
      b = (ground.height = round(a / 3));
    const c = ground.getContext("2d", { willReadFrequently: true });
    c.drawImage(rock, 0, 0, a, b);
    const strip = c.getImageData(0, 0, a, b),
      d = strip.data;
    for (let y = 0; y < b * 0.315; y++)
      for (let x = 0; x < a; x++) {
        const i = 4 * (x + y * a);
        if (
          (d[i + 1] - d[i] > 57 && d[i + 2] - d[i] > 55 && d[i + 1] > 126) ||
          y < b * 0.2
        )
          d[i + 3] = 0;
      }
    c.putImageData(strip, 0, 0);
  }
  rock.onload = () => {
    makeGround();
    cached = -1;
  };
  tree.onload = () => (cached = -1);
  document.fonts.ready.then(() => (cached = -1));
  function height(X) {
    const t = X / step,
      j = floor(t),
      u = t - j;
    if (t < 0) return -step * Math.min(0.01, -t * 0.05);
    if (t > 4) return 4 * step * 0.275 - step * Math.max(0, t - 4.48) * 0.24;
    const v = smooth(0.1, 0.89, u);
    return (
      step *
      (0.275 * (j + v) +
        0.007 * Math.sin(u * Math.PI * 4) * Math.sin(u * Math.PI))
    );
  }
  const foot = (X) => round(base - height(X));
  function terrain() {
    const start = round(cam - anchor),
      gw = ground?.width;
    if (!gw) {
      rect(0, base, w, h, "#30203c");
      return;
    }
    const gh = ground.height,
      bridge = step * 1.36,
      end = step * 1.66;
    const x0 = bridge - start,
      x1 = end - start;
    if (x0 < w && x1 > 0) {
      for (let pos of [bridge, end]) {
        let X = pos - start,
          Y = foot(pos);
        rect(X - 3, Y - 30, 7, h, ink);
        rect(X - 1, Y - 29, 3, h, "#a05032");
        rect(X, Y - 29, 2, h, "#f5a457");
      }
      for (let x = 0; x < x1 - x0; x++) {
        let pos = bridge + x,
          y = foot(pos),
          b = x / (x1 - x0),
          s = round(14 * Math.sin(b * Math.PI));
        const X = x + x0;
        rect(X, y - 29 + s, 1, 3, ink);
        rect(X, y - 29 + s, 1, 1, "#ffe49b");
        if (x % 22 === 0) rect(X, y - 27 + s, 2, 28 - s, "#522d36");
        rect(X, y, 1, 9, ink);
        if (x % 10 > 0) {
          rect(X, y, 1, 6, "#aa5637");
          rect(X, y, 1, 2, "#ffd683");
        }
      }
    }
    for (let i = 0; i < w;) {
      const X = start + i,
        y = foot(X);
      if (X > bridge && X < end) {
        i++;
        continue;
      }
      const u = ((X % gw) + gw) % gw;
      let n = 1;
      while (
        n < gw - u &&
        i + n < w &&
        foot(X + n) === y &&
        !(X < bridge && X + n > bridge)
      )
        n++;
      const top = y - round(gh * 0.292);
      g.drawImage(ground, u, 0, n, gh, i, top, n, gh);
      if (top + gh < h) rect(i, top + gh, n, h - top - gh, "#170e23");
      i += n;
    }
  }
  function pine(x, y, H, flip = false) {
    if (!tree.naturalWidth) return;
    const W = (H * tree.width) / tree.height;
    if (x + W < 0 || x - W > w) return;
    const u = cam + x - anchor;
    if (u + W * 0.65 > step * 1.36 && u - W * 0.65 < step * 1.66) return;
    y = Math.max(
      y,
      foot(u - (flip ? 0.59 : 0.29) * W),
      foot(u + (flip ? 0.29 : 0.59) * W),
    );
    g.save();
    g.translate(round(x), round(y + H * 0.04));
    g.scale(flip ? -1 : 1, 1);
    g.drawImage(tree, -W * 0.33, -H, W, H);
    g.restore();
  }
  function foliage() {
    // The tree line thins as the path rises above the forest.
    const offset = cam;
    const gap = round(99 * r);
    for (
      let i = floor((offset - anchor) / gap) - 2;
      i <= (offset + w) / gap + 2;
      i++
    ) {
      const x = i * gap - offset + anchor;
      if (
        i * gap > step * 1.89 ||
        i === 0 ||
        i === 1 ||
        i === -1 ||
        i === 2 ||
        i === 3 ||
        i === 4
      )
        continue;
      const H = (0.08 + rand(i) * 0.24) * h;
      pine(x, foot(cam + x - anchor), H, i % 2 === 0);
    }
    pine(
      0.02 * w - offset,
      foot(cam + 0.02 * w - offset - anchor),
      h * (phone ? 0.32 : 0.66),
    );
    pine(
      0.09 * w - offset,
      foot(cam + 0.09 * w - offset - anchor),
      h * (phone ? 0.19 : 0.35),
    );
    pine(
      0.976 * w - offset,
      foot(cam + 0.976 * w - offset - anchor),
      h * (phone ? 0.29 : 0.495),
      true,
    );
    pine(
      0.89 * w - offset,
      foot(cam + 0.89 * w - offset - anchor),
      h * (phone ? 0.15 : 0.19),
      true,
    );
    for (let j = 1; j <= 3; j++) {
      const x = anchor + j * step - cam + (j % 2 === 0 ? -0.35 : 0.58) * w;
      pine(x, foot(cam + x - anchor), h * (j === 3 ? 0.24 : 0.47), j % 2 > 0);
    }
  }
  function birds(t) {
    g.globalAlpha = 1 - night;
    for (let flock = 0; flock < 2; flock++) {
      const X =
        ((t * (flock ? 13 : 19) + w * (flock ? 0.24 : 0.74) + cam * 0.12) %
          (w + 230)) -
        40;
      const Y = h * (flock ? 0.175 : 0.145) + Math.sin(t * 0.44 + flock) * 8;
      for (let j = 0; j < (flock ? 3 : 5); j++) {
        const x = X - j * 14 * r,
          y = Y + (j % 2 ? 1 : -1) * j * 4 * r;
        const d = Math.sin(t * 4.2 + 3 * j) * 3 * r;
        for (const s of [-1, 1]) {
          line(x, y, x + 3 * s * r, y + d - 1, "#382340", 1.5 * r);
          line(x + 3 * s * r, y + d - 1, x + 6 * s * r, y + d, "#382340", r);
        }
      }
    }
    g.globalAlpha = 1;
  }
  function weather(t) {
    // Wisps and cloud banks at three different distances.
    g.save();
    for (let i = 0; i < 19; i++) {
      const dep = i % 3;
      let x =
        ((rand(i + 31) * (w + 410) +
          t * (1.4 + dep) +
          4000 -
          cam * (dep + 1) * 0.045) %
          (w + 410)) -
        205;
      let y =
        h * (i < 9 ? 0.54 + rand(i + 14) * 0.19 : 0.065 + rand(i + 9) * 0.18);
      g.globalAlpha = (i < 9 ? 0.085 : 0.09) * (1 - 0.82 * night);
      g.fillStyle = progress < 0.5 ? "#ffe5c3" : "#fff6ee";
      const width = (32 + rand(i) * 83) * r;
      g.beginPath();
      for (let k = 0; k < 12; k++) {
        let q = rand(k * i + 20),
          H = round(q * q * (i < 9 ? 10 : 6) * r + 1);
        g.rect(
          round(x + (k * width) / 12),
          round(y - H),
          round(width * (0.19 + q * 0.23)),
          H,
        );
      }
      g.fill();
    }
    if (night > 0.01) {
      for (let j = 1; j < 79; j++) {
        g.globalAlpha = night * (0.5 + 0.5 * Math.sin(j + t * 1.9));
        const x = rand(j) * w,
          y = rand(j + 81) * h * 0.45;
        rect(x, y, 1, 3, "#fffce0");
        rect(x - 1, y + 1, 3, 1, "#fffce0");
      }
      let s = (t % 9) / 2;
      if (s < 1)
        for (let j = 0; j < 44; j++) {
          g.globalAlpha = night * Math.sin(s * Math.PI) * (1 - j / 44);
          rect(
            w * (0.81 - s * 0.6) + j,
            h * (0.035 + s * 0.26) - j * 0.32,
            2,
            1,
            "#d3f7ff",
          );
        }
    }
    g.restore();
    birds(t);
  }
  function sign(pos, text) {
    const x = anchor + pos - cam;
    if (x < -120 || x > w + 120) return;
    let y = foot(pos);
    g.save();
    g.translate(round(x), round(y));
    const scale = phone ? 0.94 : Math.max(0.78, r);
    g.scale(scale, scale);
    g.font = "16px Pixel,monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let a = Math.ceil(g.measureText(text).width / 2) + 9;
    rect(-4, -49, 9, 51, ink);
    rect(-2, -48, 5, 49, "#874331");
    rect(1, -48, 2, 42, "#ed904a");
    rect(-a - 2, -43, a * 2 + 3, 24, ink);
    rect(-a, -41, a * 2, 19, "#aa502e");
    rect(-a, -41, a * 2, 2, "#f7b866");
    rect(-a, -38, a * 2, 1, "#dc8041");
    rect(-a, -24, a * 2, 2, "#703337");
    for (let j = 0; j < 10; j++)
      rect(rand(j) * a * 1.7 - a, -39 + rand(j + 9) * 14, 4, 1, "#90412f");
    g.fillStyle = "#502037";
    g.fillText(text, 0, -29);
    g.fillStyle = "#fff1aa";
    g.fillText(text, 0, -31);
    g.restore();
  }
  const fireOffset = () => w * (phone ? -0.21 : 0.099);
  function fireplace(pos, t, fixedY) {
    const x = fixedY == null ? pos - cam + anchor : pos,
      y = fixedY ?? foot(pos);
    if (x < -50 || x > w + 70) return;
    const age = (performance.now() - (state.embers ?? -5000)) / 1000;
    const flare = state.reduced
      ? age < 1
        ? 1
        : 0
      : smooth(0, 0.12, age) * (1 - smooth(0.18, 1.8, age));
    const size = arcade ? 1 : phone ? 0.96 : r;
    g.save();
    g.translate(round(x), round(y));
    g.scale(size, size);
    const light = g.createRadialGradient(
      0,
      -12,
      1,
      0,
      -12,
      65 + Math.sin(t * 8) * 4 + 25 * flare,
    );
    light.addColorStop(0, "#ffad33b0");
    light.addColorStop(1, "#ff570000");
    rect(-77, -88, 155, 155, light);
    for (let j = -2; j <= 2; j++) {
      rect(j * 7 - 4, -4 + Math.abs(j), 9, 6, ink);
      rect(j * 7 - 3, -4 + Math.abs(j), 7, 3, "#ad6854");
    }
    // Layer tongues of fire over crossed logs.
    line(-11, -3, 10, -6, "#422338", 5);
    line(-10, -6, 10, -3, "#713936", 4);
    for (let i = -1; i <= 1; i++) {
      const peak = round(
        16 + 18 * flare + 8 * Math.sin(t * 8 + i) + 6 * (1 - Math.abs(i)),
      );
      for (let j = 0; j < peak; j += 2) {
        const frac = j / peak,
          x = i * 6 + round(Math.sin(t * 9 + i + frac * 4) * frac * 4),
          a = 1 + round((1 - frac) * 6);
        rect(x - a, -8 - j, 2 * a, 2, "#ff651e");
        if (a > 1) rect(x - a + 1, -8 - j, 2 * a - 2, 2, "#ffbc28");
        if (a > 3) rect(x - a + 3, -8 - j, 2 * a - 6, 2, "#fff572");
      }
    }
    for (const x of [-10, 9]) {
      rect(x - 2, -5, 5, 5, ink);
      rect(x - 1, -4, 3, 3, "#dc8146");
    }
    if (flare && !state.reduced) {
      for (let i = 0; i < 34; i++) {
        const ts = age * (0.5 + rand(i + 4) * 0.8);
        const vy = 55 + rand(32 + i) * 70;
        g.globalAlpha = (1 - smooth(0.6, 1.36, ts)) * flare;
        rect(
          (rand(i) - 0.5) * ts * 106 + Math.sin(i + ts * 9) * 6,
          -14 - ts * vy + 45 * ts * ts,
          2,
          3,
          i % 2 ? "#ff8f33" : "#fff08c",
        );
      }
      g.globalAlpha = 1;
    }
    for (let j = 0; j < 9; j++) {
      let u = (t * 0.52 + rand(j)) % 1;
      rect(
        Math.sin(j * 32 + u * 7) * 9 + u * 12,
        -15 - 42 * u,
        1.5,
        2,
        "#ffe274",
      );
    }
    g.restore();
  }
  function hiker(X, Y, t, dir, walking, pose, emote) {
    const { climb, seated, airborne, z } = pose;
    const worldX = pose.raceX ?? cam + X - anchor;
    gait = walking ? advanceGait(gait, worldX, z, dir) : null;
    const phase = gait?.phase ?? 0;
    const bob = walking
      ? Math.round(Math.abs(Math.sin(Math.PI * phase)) * 1.5)
      : Math.round(Math.sin(t * 2.5) * 0.55);
    const groundAt = (localX) =>
      arcade ? 0 : (foot(worldX + dir * localX * z) - Y) / z;
    g.save();
    g.translate(round(X), round(Y));
    g.scale(dir * z, z * (pose.squash ?? 1));
    if (!climb && !seated && !airborne) rect(-11, -1, 23, 2, "#27172b9c");
    const skin = "#fdab64",
      lite = "#ffda92",
      red = "#e74724",
      orange = "#ff802d",
      hair = "#34212b";
    function leg(j) {
      const step = footStep(phase, j);
      let x = walking ? step.x : j ? 3 : -4,
        up = walking ? step.lift : 0;
      let y = -2 - up + groundAt(x);
      let u = x * 0.46 + up * 0.85 + 1,
        v = (y - 13 + bob) * 0.5;
      if (pose.camp) {
        x = j ? 9 : 13;
        y = -2;
        u = x - 1;
        v = -11;
      } else if (seated) {
        const swing = Math.sin(t * 3.6 + j * 2.4);
        u = j ? 5 : 10;
        v = -13;
        x = u + 1 + 3 * swing;
        y = -4 - Math.abs(swing) * 1.5;
      } else if (climb) {
        const bend = Math.sin(Y / 5 + j * Math.PI);
        x = j ? -4 : 5;
        y = -6 + 4 * bend;
        u = x + 3;
        v = -10 + 2 * bend;
      } else if (airborne) {
        x = j ? -6 : 8;
        y = j ? -3 : -7;
        u = x + 2;
        v = -11;
      }
      const col = j ? "#475275" : "#293453";
      line(0, -13 + bob, u, v, ink, 6);
      line(u, v, x, y, ink, 6);
      line(0, -13 + bob, u, v, col, 4);
      line(u, v, x, y, col, 3);
      rect(x - 3, y - 2, 7, 4, ink);
      rect(x + 2, y, 4, 2, ink);
      rect(x - 2, y - 2, 5, 2, "#a7512b");
      rect(x - 1, y - 2, 4, 1, "#ffb34c");
    }
    leg(0);
    leg(1);
    g.translate(0, bob);
    // Rear arm, jacket and hood.
    rect(-6, -25, 13, 13, ink);
    rect(-5, -24, 11, 10, red);
    rect(3, -24, 3, 9, orange);
    rect(6, -23, 2, 8, ink);
    rect(-6, -16, 12, 1, "#8b2825");
    rect(6, -17, 3, 2, skin);
    rect(-8, -28, 17, 6, ink);
    rect(-7, -27, 15, 4, orange);
    rect(-6, -25, 13, 2, red);
    // Pack, rolled sleeping mat and brass buckles.
    rect(-13, -25, 9, 13, ink);
    rect(-15, -23, 4, 9, ink);
    rect(-12, -24, 7, 10, "#774133");
    rect(-13, -22, 3, 7, "#ad6339");
    rect(-12, -19, 7, 4, "#bd7742");
    rect(-10, -19, 2, 2, "#ffe084");
    rect(-14, -28, 10, 6, ink);
    rect(-13, -27, 8, 4, "#527780");
    rect(-12, -27, 7, 1, "#accca9");
    rect(-9, -27, 2, 4, ink);
    rect(-5, -24, 3, 10, "#522d2a");
    rect(-4, -22, 1, 6, "#ffb148");
    g.save();
    if (pose.lookout) {
      g.translate(0, -26);
      g.rotate((pose.ready - pose.scan) * 0.21);
      g.translate(0, 26);
    }
    // Profile, bangs, ear, cheek, beanie and rim light.
    rect(-6, -37, 15, 11, ink);
    rect(-7, -35, 2, 7, ink);
    rect(7, -34, 3, 7, ink);
    rect(-5, -35, 13, 8, skin);
    rect(3, -35, 5, 6, lite);
    rect(8, -31, 2, 2, skin);
    rect(-6, -36, 7, 8, hair);
    rect(-3, -35, 9, 2, hair);
    rect(0, -34, 3, 3, hair);
    rect(-4, -29, 4, 2, ink);
    rect(-1, -31, 3, 3, skin);
    rect(0, -30, 1, 1, "#b65033");
    rect(6, -32, 1, Math.sin(t * 2.25) > 0.988 ? 1 : 3, ink);
    rect(4, -29, 2, 1, "#f37c4c");
    rect(-6, -40, 14, 6, ink);
    rect(-4, -42, 10, 3, ink);
    rect(-5, -39, 12, 4, red);
    rect(-3, -41, 8, 3, orange);
    rect(1, -41, 4, 1, "#ffd16b");
    rect(-8, -38, 18, 4, ink);
    rect(-7, -37, 16, 2, "#ff8731");
    rect(4, -37, 5, 1, "#ffe278");
    g.restore();
    rect(-4, -26, 10, 2, "#ffbe47");
    rect(5, -25, 2, 3, "#f15816");
    if (pose.zip) {
      for (const d of [-1, 1]) {
        line(d * 3, -21, d * 11, -32, ink, 6);
        line(d * 11, -32, d * 5, -44, ink, 6);
        line(d * 3, -21, d * 11, -32, orange, 4);
        line(d * 11, -32, d * 5, -44, red, 4);
        rect(d * 5 - 2, -46, 5, 4, lite);
      }
    } else if (pose.lookout) {
      /* Hands are drawn with the map and binoculars. */
    } else if (
      climb ||
      airborne ||
      seated ||
      emote ||
      pose.camera ||
      pose.camp
    ) {
      const wave = emote && !climb;
      const grip = Math.sin(Y / 5) * 5;
      const wrist = climb
        ? 9
        : wave
          ? 14 + (taps % 3 === 0 ? 0 : Math.sin(t * 16) * 3)
          : airborne
            ? 12
            : 5;
      const high = climb ? -25 + grip : wave ? -31 : airborne ? -28 : -15;
      const elbow = climb ? 4 : wave || airborne ? 8 : -1,
        bend = climb ? -20 : wave || airborne ? -22 : -16;
      for (const [c, d] of [
        [ink, 6],
        [orange, 4],
      ]) {
        line(-2, -22, elbow, bend, c, d);
        line(elbow, bend, wrist, high, c, d);
      }
      rect(wrist - 2, high - 2, 5, 5, ink);
      rect(wrist - 1, high - 1, 3, 3, lite);
      if (climb) {
        rect(-8, -27 - grip, 5, 5, ink);
        rect(-7, -26 - grip, 3, 3, skin);
      }
      if (wave) {
        rect(5, -32, 3, 1, ink);
        rect(6, -31, 1, 2, lite);
        rect(7, -28, 2, 1, ink);
      }
    } else {
      // The pole moves with the opposite leg, contacting the same slope.
      const pole = footStep(phase, 0);
      const wrist = walking ? 5 + pole.x * 0.4 : 5;
      const tip = walking ? pole.x + 5 : 4;
      line(
        wrist + 2,
        -22,
        tip,
        groundAt(tip) - bob - (walking ? pole.lift * 0.65 : 0),
        ink,
        1.5,
      );
      rect(wrist + 1, -23, 2, 4, "#553336");
      line(-2, -22, 0, -17, ink, 6);
      line(0, -17, wrist, -19, ink, 5);
      line(-2, -22, 0, -17, orange, 4);
      line(0, -17, wrist, -19, red, 3);
      rect(wrist - 1, -21, 4, 4, ink);
      rect(wrist, -21, 3, 3, skin);
      rect(wrist, -21, 3, 1, lite);
    }
    g.restore();
  }
  function ropeLadder({ rail, top, base, scale, left }, roll, t) {
    if (!roll) return;
    const half = Math.max(3, round(4.2 * scale)),
      span = round((base - top) * roll);
    const ropeW = Math.max(2, round(1.8 * scale)),
      ropeCore = Math.max(1, ropeW - 1),
      rungH = Math.max(3, round(2.6 * scale)),
      knot = Math.max(3, round(3.2 * scale)),
      tetherH = Math.max(2, round(2 * scale));
    // Each rung is tied into both side ropes.
    const bow = (y) =>
      round(
        Math.sin((Math.PI * y) / (base - top)) *
          (1 - roll) *
          6 *
          Math.sin(t * 11),
      );
    for (let side of [-1, 1]) {
      const x = rail + side * half;
      line(x, top + 2, left + 3, top + 2, ink, tetherH);
      line(x, top + 1, left + 3, top + 1, "#b05b35", Math.max(1, tetherH - 1));
      if (roll === 1) {
        rect(x - ropeW / 2, top, ropeW, span, ink);
        rect(x - ropeCore / 2, top, ropeCore, span, "#ffba69");
        for (let y = 0; y < span; y += 5)
          rect(x - ropeCore / 2, top + y, ropeCore, 1, "#a65c38");
      } else
        for (let y = 0; y <= span; y++) {
          rect(x + bow(y) - ropeW / 2, top + y, ropeW, 2, ink);
          rect(
            x + bow(y) - ropeCore / 2,
            top + y,
            ropeCore,
            1,
            y % 5 === 0 ? "#a65c38" : "#ffba69",
          );
        }
      const kh = knot / 2;
      rect(x - kh, top - kh, knot, knot, ink);
      rect(x - kh + 1, top - kh + 1, Math.max(1, knot - 2), Math.max(1, knot - 2), "#c97643");
      rect(x, top - kh + 1, 1, 1, "#ffdf82");
    }
    const step = Math.max(9, round(11 * scale));
    for (let i = 7; i < span - 3; i += step) {
      const x = rail + bow(i) - half - 2;
      rect(x, top + i, 2 * half + 4, rungH, ink);
      rect(x + 1, top + i + 1, 2 * half + 2, Math.max(1, rungH - 2), "#bf6236");
      rect(x + 1, top + i + 1, 2 * half + 2, 1, "#ffe894");
    }
  }
  const props = createProps({ rect, line });
  let selection,
    actionAt = -10,
    stoked;
  let arrival = -1,
    arrivedAt,
    lastPose,
    jumpStart,
    taps = 0,
    reactAt = -10;
  const icons = [
    ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"],
    [
      "0001000",
      "0011100",
      "0011100",
      "1111111",
      "0111110",
      "0011100",
      "0110110",
    ],
    ["0000111", "0011111", "0010001", "0010001", "1110111", "1110111"],
  ];
  function reaction(x, y, z, u) {
    const kind = (taps - 1) % 3;
    const icon = icons[kind],
      unit = Math.max(2, round(1.6 * z));
    const xx = clamp(x + z * 15, 2, w - unit * 8),
      yy = Math.max(4, y - (44 + u * 13) * z);
    g.globalAlpha = 1 - smooth(0.72, 1, u);
    for (let k of [1, 0]) {
      icon.forEach((row, j) =>
        [...row].forEach((d, i) => {
          if (d === "1")
            rect(
              xx + i * unit - k * 2,
              yy + j * unit - k * 2,
              unit + 4 * k,
              unit + 4 * k,
              k ? ink : ["#ff4761", "#ffda31", "#7be6ef"][kind],
            );
        }),
      );
    }
    for (let j = 0; j < 7; j++) {
      const angle = (Math.PI * 2 * j) / 7;
      const a = x + Math.cos(angle) * z * (14 + u * 22),
        b = y + Math.sin(angle) * z * (15 + u * 19) - z * 24;
      rect(a - 2, b, 5, 1, "#fffeb0");
      rect(a, b - 2, 1, 5, "#fffeb0");
    }
    g.globalAlpha = 1;
  }
  function animateActor(t, walking, dir) {
    const old = g;
    g = actor.getContext("2d", { willReadFrequently: true });
    g.clearRect(0, 0, w, h);
    const origin = {
      x: anchor,
      y: foot(cam),
      z: phone ? 1.67 : Math.max(0.95, r * 1.52),
      dir,
      walking,
    };
    let pose = origin,
      age = 0,
      action = 10,
      room = 0;
    const reduced = state.reduced;
    const clock = reduced ? performance.now() / 1000 : t;
    const tapped = state.taps !== taps;
    if (!walking && progress > 0 && panel.current?.classList.contains("note")) {
      if (arrival !== progress) {
        arrival = progress;
        arrivedAt = t;
        selection = progress === 2 ? state.project : state.year;
        actionAt = -10;
        stoked = state.embers;
      }
      const bounds = panel.current.getBoundingClientRect();
      const left = (bounds.left * w) / innerWidth,
        top = (bounds.top * h) / innerHeight;
      const scale = Math.max(
        phone ? 1.15 : 1.25,
        Math.min(origin.z, top / 32, phone ? 1.55 : origin.z),
      );
      const half = Math.max(3, round(4.2 * scale));
      const rail = Math.max(half + 4, left - Math.max(9, round(11 * scale)));
      const edge = {
        rail,
        base: foot(cam + rail - anchor),
        scale,
        top,
        left,
        seat: left + ((bounds.width * w) / innerWidth) * 0.235,
      };
      age = reduced ? 6 : t - arrivedAt;
      const selected = progress === 2 ? state.project : state.year;
      if (selected !== selection || tapped || state.embers !== stoked) {
        actionAt = clock;
        selection = selected;
        stoked = state.embers;
      }
      action = clock - actionAt;
      if (progress === 1) {
        pose = arrive(age, origin, edge);
        ropeLadder(edge, pose.roll, t);
      } else if (progress === 2) {
        const available = origin.y - (bounds.bottom * h) / innerHeight;
        const size = Math.min(origin.z, Math.max(0.68, (available - 5) / 46));
        pose = survey(age, origin, size, action, reduced);
      } else {
        const camp = progress === 4;
        room = origin.y - (bounds.bottom * h) / innerHeight;
        const size = Math.max(
          0.68,
          Math.min(
            origin.z,
            (room - 5) / (camp ? 56 : 44),
            w / (camp ? 172 : 150),
          ),
        );
        pose = rest(age, origin, size, camp && !phone ? 1 : -1);
        if (camp) {
          pose.reach = Math.abs(fireOffset()) / size;
          pose.flag = smooth(0.22, 0.75, age);
          pose.ready = smooth(0.76, 1.19, age);
          pose.camp = age >= 0.2;
          pose.seated = pose.ready > 0.5;
          pose.y -= Math.sin(Math.PI * pose.ready) * size * 4;
          pose.show = action < 2.5 ? action : age - 0.79;
          if (!reduced) props.fireworks(g, w, h, pose.show);
        } else {
          pose.camera = pose.ready > 0;
          pose.photo = action < 3.1 ? action : age - 0.76;
          if (reduced) pose.photo = action < 2.55 ? 0.7 : 5;
        }
      }
    } else {
      // Gear and route share a clock. Even a skipped frame cannot start
      // a second movement or make the hiker turn back towards the sign.
      if (arrival > 0 && walking && lastPose) jumpStart = lastPose;
      arrival = -1;
      const leg = state.leg;
      if (jumpStart && leg && leg.elapsed < 0)
        pose = leave((leg.elapsed + leg.delay) / 1000, jumpStart, origin);
      else jumpStart = null;
    }
    if (pose.walking || pose.lookout) pose.y = foot(cam + pose.x - anchor);
    lastPose = { ...pose };
    if (state.taps !== taps) {
      reactAt = state.reduced ? performance.now() / 1000 : t;
      taps = state.taps;
    }
    const u = ((state.reduced ? performance.now() / 1000 : t) - reactAt) / 1.28;
    const emote =
      (walking || progress !== 2) && !pose.lookout && u >= 0 && u < 1;
    if (
      emote &&
      taps % 3 === 1 &&
      !state.reduced &&
      u < 0.41 &&
      !pose.lookout &&
      !pose.camp &&
      !pose.camera &&
      !pose.seated &&
      !pose.climb &&
      !pose.airborne
    ) {
      pose.y -= Math.sin((Math.PI * u) / 0.41) * pose.z * 13;
      pose.airborne = true;
    }
    const { x, y, z } = pose;
    if (!pose.seated && !pose.climb && !pose.airborne) {
      const shadow = (progress - 1.55) * 10;
      g.save();
      g.globalAlpha = 0.32;
      g.fillStyle = ink;
      g.beginPath();
      g.ellipse(
        x + shadow,
        y,
        16 + Math.abs(shadow) * 0.85,
        3,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
      g.restore();
    }
    function local(draw) {
      g.save();
      g.translate(round(x), round(y));
      g.scale(z * pose.dir, z);
      draw();
      g.restore();
    }
    if (pose.packing > 0) {
      const gear = pose.gear;
      g.save();
      g.translate(gear.x, gear.y);
      g.scale(gear.dir * gear.z, gear.z);
      if (gear.camera) props.camera(g, t, pose.packing, 0, true);
      if (gear.camp) {
        props.flag(g, t, pose.packing);
        props.log(g, pose.packing);
      }
      g.restore();
    }
    if (pose.camp)
      local(() => {
        props.log(g, pose.ready);
        props.flag(g, t, pose.flag);
      });
    hiker(
      x,
      y,
      t,

      pose.dir,
      pose.walking,
      pose,
      emote || (taps % 3 === 0 && u >= 0 && u < 1.46),
    );
    if (pose.lookout) local(() => props.lookout(g, pose, t, state.project));
    if (pose.camera) {
      const flash =
        pose.photo >= 0 && !reduced ? 1 - smooth(0.03, 0.24, pose.photo) : 0;
      local(() => props.camera(g, t, pose.ready, flash, emote));
      props.photo(g, pose, state.year, pose.photo, room);
    }
    if (pose.camp && pose.flag > 0 && pose.flag < 1) {
      local(() => {
        const grip = -27 * pose.flag;
        line(-3, -22, -11, -16, ink, 6);
        line(-11, -16, -20, grip, ink, 5);
        line(-3, -22, -11, -16, "#ff8228", 4);
        line(-11, -16, -20, grip, "#eb502b", 3);
        rect(-22, grip - 2, 5, 5, ink);
        rect(-21, grip - 1, 3, 3, "#ffda8b");
      });
    }
    if (pose.camp && pose.ready > 0.6)
      local(() =>
        props.roast(
          g,
          t,
          pose.reach,
          reduced ? 0 : 1 - smooth(0.12, 1.42, action),
          emote,
        ),
      );
    // Whistle to call a tiny bluebird down to the hiker's hand.
    if (
      taps &&
      taps % 3 === 0 &&
      u >= 0 &&
      u < 2.55 &&
      !pose.climb &&
      !pose.lookout &&
      !state.reduced
    ) {
      const fly = 1 - smooth(0, 0.68, u) + smooth(1.38, 2.55, u);
      const s = pose.dir;
      const xBird = x + s * z * (15 + fly * 70),
        yBird = y - z * (36 + fly * 39) - Math.sin(fly * 10) * 5;
      g.save();
      g.translate(round(xBird), round(yBird));
      g.scale(z * s, z);
      g.globalAlpha = 1 - smooth(0.77, 1, fly);
      rect(-5, -3, 9, 7, ink);
      rect(-4, -5, 5, 4, ink);
      rect(-4, -2, 7, 5, "#309bd1");
      rect(-3, -4, 3, 4, "#83f3fc");
      rect(-5, -2, 2, 2, ink);
      rect(-7, 0, 3, 1, "#ffb649");
      rect(-4, 1, 4, 2, "#ffdd8d");
      rect(4, -1, 3, 2, ink);
      const wing = fly ? Math.round(Math.cos(27 * t) * 4) : 1;
      line(1, 0, 5, wing, ink, 4);
      line(1, 0, 5, wing, "#2960a6", 2);
      g.restore();
    }
    if (emote) reaction(x, y, z, state.reduced ? 0.3 : u);
    if (!emote && !walking && progress === 0) {
      const Y = y - 49 * z + Math.sin(t * 3) * 2;
      for (let i = 0; i < 5; i++)
        rect(x - 6 + i, Y + i * 1.4, 13 - 2 * i, 2, ink);
      for (let i = 0; i < 3; i++)
        rect(x - 4 + i, Y + 1 + i * 1.5, 9 - 2 * i, 1.8, "#ffdc51");
    }
    const width = Math.max(44, (32 * z * innerWidth) / w),
      height = Math.max(44, (43 * z * innerHeight) / h);
    const transform =
      "translate3d(" +
      round((x * innerWidth) / w - width / 2) +
      "px," +
      round((y * innerHeight) / h - height) +
      "px,0)";
    if (
      hit.style.transform !== transform ||
      hit.style.width !== width + "px" ||
      hit.style.height !== height + "px"
    )
      Object.assign(hit.style, {
        width: width + "px",
        height: height + "px",
        transform,
      });
    g = old;
  }

  function scene(p, t, walking, dir) {
    progress = p;
    night = smooth(3.1, 4, p);
    paintSky(p, w, h);
    anchor = trailAnchor(p, w, phone);
    cam = p * step;
    base = round(
      h * (phone ? 0.84 : 0.832) +
        height(cam) -
        Math.sin(p * Math.PI * 2) * h * 0.035,
    );
    g.clearRect(0, 0, w, h);
    weather(t);
    const target = g;
    if (!walking && cached !== p) {
      g = staticLayer.getContext("2d", { willReadFrequently: true });
      g.clearRect(0, 0, w, h);
      g.imageSmoothingEnabled = false;
    }
    if (walking || cached !== p) {
      foliage();
      terrain();
      const signs = trail.slice(0, -1).map((stop) => stop.place.toUpperCase());
      signs.forEach((s, j) =>
        sign(j * step - (phone ? 88 : Math.max(89 * r, w * 0.145)), s),
      );
      g.save();
      g.globalCompositeOperation = "source-atop";
      const warmth = 1 - smooth(0, 0.78, p) + smooth(2, 3, p) * (1 - night);
      g.globalAlpha = 0.11 * warmth;
      rect(0, 0, w, h, "#ff872d");
      g.globalAlpha = 0.49 * night;
      rect(0, 0, w, h, "#0a174c");
      g.restore();
      if (!walking) cached = p;
    }
    g = target;
    if (!walking) g.drawImage(staticLayer, 0, 0);
    if (night > 0) {
      const tentPos = step * 4 + w * (phone ? 0.282 : 0.273);
      const tx = anchor + tentPos - cam;
      const tw = phone ? w * 0.39 : Math.min(h * 0.41, w * 0.26);
      if (tent.naturalWidth)
        g.drawImage(
          tent,
          tx - tw / 2,
          foot(tentPos) - (tw * tent.height) / tent.width + tw * 0.135,
          tw,
          (tw * tent.height) / tent.width,
        );
      fireplace(step * 4 + fireOffset(), t);
    }
    animateActor(t, walking, dir);
    if (p > 2.48)
      for (let k = 0; k < 24; k++) {
        const u = Math.sin(t * 1.3 + k * 7);
        g.globalAlpha = (0.5 + 0.5 * u) * smooth(2.48, 3, p);
        rect(
          rand(k + 7) * w + 10 * u,
          h * (0.6 + 0.34 * rand(k - 21)) + Math.sin(k + t) * 8,
          2,
          2,
          "#fff29c",
        );
      }
    g.globalAlpha = 1;
  }
  const drawCourse = createArcadeArt({
    g,
    rect,
    line,
    tree,
    tent,
    props,
    rand,
  });
  let replayGait = null;
  function runner(x, y, t, s, ghost = false) {
    const original = gait;
    if (ghost) gait = replayGait;
    hiker(
      x,
      y,
      t,
      s.face,
      !!s.floor && Math.abs(s.vx) > 4,
      {
        z: 1,
        airborne: !s.floor,
        zip: s.zip,
        raceX: s.x,
        squash: s.duck ? 0.59 : 1 - s.land * 0.77,
      },
      s.status === "won",
    );
    if (ghost) {
      replayGait = gait;
      gait = original;
    }
  }
  function race(s, elapsed, t) {
    if (s.camReset) gait = replayGait = null;
    const p = raceProgress(s.x);
    progress = p;
    night = smooth(3.1, 4, p);
    const offset = Math.min(0.33 * w, Math.max(108, w * 0.27));
    cam = Math.max(128 - offset, s.x - w * 0.34);
    const base = round(h * (phone ? 0.705 : 0.752) + elevation(s.x));
    paintSky(round(p * 600) / 600, w, h);
    g.clearRect(0, 0, w, h);
    const now = state.reduced ? 0 : t;
    weather(now);
    drawCourse(
      s,
      { w, h, left: round(cam), base },
      ground,
      elapsed,
      state.reduced,
      runner,
      (x, y, u) => fireplace(x, u, y),
      now,
    );
    return p;
  }
  resize();
  window.addEventListener("resize", resize);
  return {
    draw: scene,
    race,
    gameMode(active) {
      arcade = active;
      resize();
    },
    dispose() {
      window.removeEventListener("resize", resize);
      rock.onload = null;
      tree.onload = null;
    },
  };
}
