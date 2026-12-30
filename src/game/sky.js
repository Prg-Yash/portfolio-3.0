import { mix, clamp, smooth } from "./route.js";

// The solar arc and the first light of the moon use the same continuous
// trail coordinate as the terrain. No timers to rewind on a direction change.
export function orbit(p, portrait = false) {
  const sunset = portrait ? 0.715 : 0.473;
  const sunrise = portrait ? 0.645 : 0.506;
  const q = p / 3;
  const x = mix(
    portrait ? 0.815 : 0.8,
    portrait ? 0.247 : 0.14,
    0.38 * q + (0.62 * (1 - Math.cos(Math.PI * q))) / 2,
  );
  const y =
    mix(sunrise, sunset, q) -
    (mix(sunrise, sunset, 0.5) - 0.079) * Math.sin(Math.PI * q);
  const moon = smooth(3.24, 4, p);
  return {
    x,
    y,
    light: 1 - smooth(3.01, 3.28, p),
    moonX: 0.95 - 0.14 * moon,
    moonY: mix(
      portrait ? 0.65 : 0.54,
      portrait ? 0.177 : 0.261,
      Math.sin((moon * Math.PI) / 2),
    ),
    moon: smooth(3.41, 3.77, p),
  };
}

// Source artwork contains a stationary disk. Sample each of its scanlines
// from clear sky on both sides, feathering at the rim. Done once per asset.
const disks = [
  [[0.779, 0.506, 0.034], null, [0.152, 0.475, 0.0235], [0.817, 0.262, 0.045]],
  [[0.77, 0.646, 0.037], null, [0.171, 0.726, 0.028], [0.815, 0.176, 0.051]],
];
function plate(image, index) {
  const width = image.naturalWidth,
    height = image.naturalHeight;
  const mobile = width < height;
  const disk = disks[Number(mobile)][index];
  if (!disk) return { image };
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  const ctx = layer.getContext("2d");
  ctx.drawImage(image, 0, 0);
  const [x, y, r] = disk.map((n, i) =>
    Math.round(n * (i === 1 ? height : width)),
  );
  const b = Math.floor(r * (index === 3 ? 1.8 : 1.39));
  const patch = ctx.getImageData(x - b, y - b, 2 * b, 2 * b);
  const data = patch.data;
  let moon;
  if (index === 3) {
    moon = document.createElement("canvas");
    moon.width = moon.height = r * 2;
    const m = moon.getContext("2d");
    m.beginPath();
    m.arc(r, r, r * 0.951, 0, Math.PI * 2);
    m.clip();
    m.drawImage(image, r - x, r - y);
  }
  for (let j = 0; j < 2 * b; j++) {
    const row = j * 8 * b;
    for (let i = 0; i < 2 * b; i++) {
      const weight = 1 - smooth(r * 1.04, b, Math.hypot(i - b, j - b));
      if (!weight) continue;
      for (let c = 0; c < 3; c++) {
        const dest = row + i * 4 + c;
        const tone = mix(data[row + c], data[row + 8 * b - 4 + c], i / (2 * b));
        data[dest] = mix(data[dest], tone, weight);
      }
    }
  }
  ctx.putImageData(patch, x - b, y - b);
  return { image: layer, moon };
}
export function createSky(canvas, layers) {
  const ctx = canvas.getContext("2d", { alpha: false });
  let last = "",
    tiles = [];
  return (p, width, height) => {
    const w = Math.round(width * 1.55),
      h = Math.round(height * 1.55);
    const portrait = w <= h;
    for (const [i, l] of layers.entries()) {
      if (l.complete && l.naturalWidth && tiles[i]?.src !== l.currentSrc) {
        tiles[i] = { ...plate(l, i), src: l.currentSrc };
        last = "";
      }
    }
    const key = [p, w, h].join("/");
    if (last === key) return;
    last = key;
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
    }
    const time = orbit(p, portrait);
    const phase = p < 1 ? 0 : p < 2 ? 1 : p < 3 ? 2 : 3;
    const weight = phase === 1 ? 0 : smooth(0.025, 0.97, p - phase);
    const from = phase === 0 ? 0 : phase === 3 ? 2 : 1;
    const to = phase === 1 ? 1 : from + 1;
    const paint = (i, overlay) => {
      const texture = tiles[i]?.image;
      if (!texture) return;
      const imgWidth = texture.naturalWidth || texture.width;
      const imgHeight = texture.naturalHeight || texture.height;
      const aspect = imgWidth / imgHeight;
      const W = portrait
        ? Math.max(h * aspect, w * 1.1)
        : w * (w / h < 1.55 ? 1.19 : 1.07);
      const H = (portrait ? W / aspect : h) * 1.045;
      const start = [0, 1.5, 3, 4][i];
      const bias = portrait ? [0.74, 0.5, 0.18, 0.81][i] : 0.5;
      const left =
        (w - W) * bias +
        w * clamp((start - p) * (portrait ? 0.029 : 0.022), -0.042, 0.042);
      const top =
        (h - H) * 0.52 + h * clamp((p - start) * 0.018, -0.021, 0.021);
      // Very slow, independent vertical parallax in the mountain ranges.
      // Distant high clouds change first. Ridge and valley layers lag behind
      // with an atmospheric veil through the brief overlap of mountain peaks.
      const draw = (a, b, opacity) => {
        if (opacity <= 0) return;
        ctx.globalAlpha = opacity;
        ctx.drawImage(
          texture,
          0,
          ((a - top) * imgHeight) / H,
          imgWidth,
          ((b - a) * imgHeight) / H,
          Math.round(left),
          a,
          Math.ceil(W),
          b - a,
        );
      };
      if (!overlay || weight >= 1) draw(0, h, 1);
      else if (weight > 0) {
        for (let y = 0; y < h; y += 22) {
          const valley = smooth(0.28, 0.68, y / h);
          const f = mix(weight, smooth(0.22, 0.83, weight), valley);
          draw(y, Math.min(y + 22, h), f);
        }
      }
      ctx.globalAlpha = 1;
    };
    ctx.fillStyle = "#f0a782";
    ctx.fillRect(0, 0, w, h);
    if (weight < 1 || !tiles[to]) paint(from, false);
    if (weight > 0) paint(to, !!tiles[from]);
    function tint(tone, amount) {
      if (amount <= 0) return;
      ctx.globalAlpha = amount;
      ctx.fillStyle = tone;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    const dusk = smooth(1.93, 2.83, p) * (1 - smooth(2.83, 3, p));
    const night = smooth(3, 4, p);
    tint("#ffbd76", 0.235 * dusk);
    tint("#481f74", 0.18 * Math.sin(night * Math.PI));
    const haze = ctx.createLinearGradient(0, 0, 0, h);
    haze.addColorStop(0, "#fff7ef00");
    haze.addColorStop(0.27, "#fff7ef00");
    haze.addColorStop(
      0.54,
      phase === 3 ? "#8e74bf" : phase === 2 ? "#ffcd98" : "#fff4d9",
    );
    haze.addColorStop(0.89, "#ffdfc500");
    tint(haze, 0.38 * Math.sin(Math.PI * weight) ** 4);
    const glow = (x, y, r, c1, c2) => {
      const rad = ctx.createRadialGradient(x, y, r * 0.47, x, y, r * 5);
      rad.addColorStop(0, c1);
      rad.addColorStop(0.34, c2);
      rad.addColorStop(1, "#ffda9c00");
      ctx.fillStyle = rad;
      ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    };
    if (time.light > 0) {
      const x = Math.round(w * time.x),
        y = Math.round(h * time.y);
      const warm = 1 - smooth(0, 0.85, p) + smooth(2, 2.99, p);
      const r = Math.round(
        Math.min(h * 0.064, w * 0.061) * (0.75 + 0.25 * warm),
      );
      ctx.globalAlpha = time.light;
      glow(
        x,
        y,
        r,
        "rgba(255," +
          Math.round(249 - 42 * warm) +
          "," +
          Math.round(203 - 121 * warm) +
          ",.84)",
        "#ffe19f5e",
      );
      const unit = Math.max(1, Math.round(h / 420));
      const horizon = h * (portrait ? 0.734 : 0.505);
      for (let k = -r; k < r; k += unit) {
        const span = Math.round(Math.sqrt(r * r - k * k) / unit) * unit;
        if (p > 2.75 && y + k > horizon) break;
        const altitude = k / r;
        ctx.fillStyle =
          "rgb(255," +
          Math.round(254 - 6 * warm - 5 * altitude) +
          "," +
          Math.round(242 - 49 * warm - 18 * altitude) +
          ")";
        ctx.fillRect(x - span, y + k, 2 * span, unit);
      }
      ctx.globalAlpha = 1;
    }
    if (time.moon && tiles[3]?.moon) {
      const r = Math.round(Math.min(h * 0.073, w * 0.061)),
        x = time.moonX * w,
        y = time.moonY * h;
      ctx.globalAlpha = time.moon;
      glow(x, y, r, "#ffe4bbba", "#ffeda52f");
      ctx.drawImage(
        tiles[3].moon,
        Math.round(x - r),
        Math.round(y - r),
        r * 2,
        r * 2,
      );
      ctx.globalAlpha = 1;
    }
  };
}
