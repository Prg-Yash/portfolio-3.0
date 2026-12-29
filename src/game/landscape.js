import { clamp, mix, smooth } from "./route.js";
import { trail } from "../content.js";
export function createLandscape(land, layers) {
  const staticLayer = document.createElement("canvas");
  let g = land.getContext("2d"),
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
  let w,
    h,
    r,
    phone,
    step,
    anchor,
    cam,
    base,
    ground,
    progress,
    sunlight,
    night;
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
  function resize() {
    cached = -1;
    const W = innerWidth,
      H = innerHeight;
    phone = W / H < 0.81;
    h = phone
      ? Math.min(700, round((H / W) * 310))
      : Math.min(540, round((1040 * H) / W));
    w = round((W / H) * h);
    r = h / 480;
    land.width = w;
    land.height = h;
    staticLayer.width = w;
    staticLayer.height = h;
    g.imageSmoothingEnabled = false;
    step = Math.max(720, round(w * 1.15));
    anchor = round(w * (phone ? 0.46 : 0.344));
    makeGround();
  }
  function makeGround() {
    if (!rock.naturalWidth) return;
    ground = document.createElement("canvas");
    const a = (ground.width = round(h * 1.68)),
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
  function fireplace(pos, t) {
    const x = pos - cam + anchor,
      y = foot(pos);
    if (x < -50 || x > w + 70) return;
    const size = phone ? 0.96 : r;
    g.save();
    g.translate(round(x), round(y));
    g.scale(size, size);
    const light = g.createRadialGradient(
      0,
      -12,
      1,
      0,
      -12,
      65 + Math.sin(t * 8) * 4,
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
      const peak = round(16 + 8 * Math.sin(t * 8 + i) + 6 * (1 - Math.abs(i)));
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
  function hiker(X, Y, t, distance, dir, walking) {
    // An articulated sprite. Each foot samples the same height field as the terrain.
    const z = phone ? 1.67 : Math.max(0.95, r * 1.52),
      stride = distance / (z * 6.4),
      bob = walking
        ? Math.round(Math.abs(Math.sin(stride)) * 2)
        : Math.round(Math.sin(t * 2.5) * 0.55);
    g.save();
    g.translate(round(X), round(Y));
    g.scale(dir * z, z);
    rect(-11, -1, 23, 2, "#27172b9c");
    const skin = "#fdab64",
      lite = "#ffda92",
      red = "#e74724",
      orange = "#ff802d",
      hair = "#34212b";
    function leg(j) {
      const phase = (stride / Math.PI + j) % 2,
        s = phase < 1 ? Math.cos(phase * Math.PI) : 2 * phase - 3,
        q = phase < 1 ? -Math.sin(phase * Math.PI) : 0;
      let x = walking ? -9 * s : j ? 3 : -4,
        up = walking ? Math.max(0, -q) * 5 : 0;
      const y = -2 - up + (foot(cam + dir * x * z) - Y) / z;
      const u = x * 0.46 + up * 0.85 + 1,
        v = (y - 13 + bob) * 0.5;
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
    rect(-4, -26, 10, 2, "#ffbe47");
    rect(5, -25, 2, 3, "#f15816");
    const swing = walking ? -Math.cos(stride) * 4 : 0;
    let wrist = 5 + swing;
    line(wrist + 2, -22, wrist - 1, -3 - bob, ink, 1.5);
    rect(wrist + 1, -23, 2, 4, "#553336");
    line(-2, -22, 0, -17, ink, 6);
    line(0, -17, wrist, -19, ink, 5);
    line(-2, -22, 0, -17, orange, 4);
    line(0, -17, wrist, -19, red, 3);
    rect(wrist - 1, -21, 4, 4, ink);
    rect(wrist, -21, 3, 3, skin);
    rect(wrist, -21, 3, 1, lite);
    g.restore();
  }
  function scene(p, t, walking, dir) {
    progress = p;
    night = smooth(3.1, 4, p);
    sunlight = smooth(0.1, 0.95, p);
    const alpha = [1, sunlight, smooth(2.08, 3, p), night];
    layers.forEach((el, i) => {
      let a = i < 3 && alpha[i + 1] === 1 ? 0 : alpha[i];
      if (el.style.opacity !== String(a)) el.style.opacity = String(a);
      if (a)
        el.style.transform =
          "translateX(" +
          clamp((i - (i === 2 ? -0.96 : 0) - p) * (phone ? 4 : 2.5), -3, 3) +
          "%)";
    });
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
      g = staticLayer.getContext("2d");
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
      if (!walking) cached = p;
    }
    g = target;
    if (!walking) g.drawImage(staticLayer, 0, 0);
    if (night > 0) {
      const tx = anchor + step * 4 - cam + w * (phone ? 0.32 : 0.31);
      const tw = phone ? w * 0.39 : Math.min(h * 0.41, w * 0.26);
      if (tent.naturalWidth)
        g.drawImage(
          tent,
          tx - tw / 2,
          foot(step * 4 + w * 0.31) -
            (tw * tent.height) / tent.width +
            tw * 0.135,
          tw,
          (tw * tent.height) / tent.width,
        );
      fireplace(step * 4 + (phone ? -0.24 : 0.15) * w, t);
    }
    hiker(anchor, foot(cam), t, cam, dir, walking);
    if (!walking && p < 0.05) {
      const X = anchor,
        Y = foot(cam) - (phone ? 90 : r * 81) + Math.sin(t * 3) * 2;
      for (let i = 0; i < 5; i++)
        rect(X - 6 + i, Y + i * 1.4, 13 - 2 * i, 2, ink);
      for (let i = 0; i < 3; i++)
        rect(X - 4 + i, Y + 1 + i * 1.5, 9 - 2 * i, 1.8, "#ffdc51");
    }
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
  resize();
  window.addEventListener("resize", resize);
  return {
    draw: scene,
    dispose() {
      window.removeEventListener("resize", resize);
      rock.onload = null;
      tree.onload = null;
    },
  };
}
