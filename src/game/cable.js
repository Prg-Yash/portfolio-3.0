// A little suspended gondola, drawn in local pixel units around its axle.
export function cable(canvas) {
  const ctx = canvas.getContext("2d"),
    ink = "#160e2d",
    gold = "#ffbc57",
    red = "#e34729",
    cream = "#fff6b6",
    dark = "#87253a";
  const box = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function spark(x, y) {
    box(x - 2, y, 5, 1, "#fed3a5");
    box(x, y - 2, 1, 5, cream);
  }
  return (t, f) => {
    const ratio = innerWidth / innerHeight,
      h = Math.min(550, Math.round(900 / ratio)),
      w = Math.round(h * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 29; i++) {
      ctx.globalAlpha = Math.max(0, Math.sin(i * 17 + t * 3));
      spark(w * ((i * 0.414) % 1), h * (0.02 + ((i * 0.291) % 0.38)));
    }
    for (let i = 0; i < 46; i++) {
      ctx.globalAlpha = (1 - i / 46) * 0.87;
      box(
        w * (1 - t * 0.29) + i * 2,
        h * (0.01 + t * 0.11) - i * 0.56,
        2,
        1,
        cream,
      );
    }
    ctx.globalAlpha = 1;
    const z = Math.min(h / 390, w / 200),
      wire = (x) =>
        h * (0.458 - (0.177 * x) / w + 0.041 * Math.sin((x / w) * Math.PI));
    for (let x = 0; x < w; x++) {
      box(x, wire(x) - 7, 1, 1, "#2b153c");
      box(x, wire(x), 1, 3, ink);
      box(x, wire(x), 1, 1, "#754263");
    }
    const X = w * (0.06 + 0.89 * f);
    ctx.save();
    ctx.translate(Math.round(X), Math.round(wire(X)));
    ctx.scale(z, z);
    for (let i of [-8, 6]) {
      let y = i > 0 ? -1 : 0;
      box(i - 3, y - 2, 7, 6, ink);
      box(i - 2, y - 3, 5, 8, ink);
      box(i - 1, y - 1, 3, 3, "#af7690");
    }
    box(-11, 2, 22, 4, ink);
    box(-9, 3, 18, 1, "#d79281");
    ctx.rotate(0.048 * Math.sin(t * 4.7));
    box(-3, 5, 6, 16, ink);
    box(-2, 5, 2, 14, "#92617a");
    box(-9, 17, 18, 4, ink);
    box(-23, 20, 46, 39, ink);
    box(-26, 24, 52, 31, ink);
    box(-20, 19, 40, 43, ink);
    box(-22, 22, 44, 34, dark);
    box(-24, 25, 48, 28, red);
    box(-22, 22, 44, 3, red);
    box(-20, 22, 40, 1, gold);
    box(-24, 26, 48, 20, ink);
    for (let [x, b] of [
      [-22, 9],
      [-11, 22],
      [13, 9],
    ]) {
      box(x, 28, b, 16, "#d86a37");
      box(x, 29, b, 14, gold);
      box(x + 1, 30, b - 2, 11, cream);
      box(x, 29, 1, 15, "#ff9742");
    }
    // Beanie, face and waving hand.
    box(-8, 40, 13, 4, ink);
    box(-7, 31, 12, 11, ink);
    box(-5, 30, 8, 1, ink);
    box(-4, 34, 8, 6, "#ffb468");
    box(-7, 35, 5, 5, "#3a1e34");
    box(2, 35, 1, 3, ink);
    box(-8, 32, 14, 3, ink);
    box(-7, 33, 12, 1, "#ff8027");
    box(-5, 31, 8, 2, red);
    box(-5, 41, 9, 3, red);
    box(5, 40, 3, 4, ink);
    let dx = Math.round(Math.sin(t * 12));
    box(5 + dx, 37, 4, 5, ink);
    box(6 + dx, 37, 2, 3, "#ff9e54");
    box(-23, 47, 46, 2, gold);
    box(-22, 54, 44, 3, dark);
    box(-18, 57, 36, 2, "#431f3a");
    box(-5, 48, 10, 7, ink);
    for (let i = -3; i <= 3; i++)
      box(i, 50 + Math.abs(i), 1, 4 - Math.abs(i), cream);
    for (let x of [-21, 18]) {
      box(x, 51, 4, 3, ink);
      box(x + 1, 51, 2, 2, cream);
    }
    ctx.restore();
  };
}
