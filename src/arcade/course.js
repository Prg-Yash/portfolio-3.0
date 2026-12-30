// World units are sprite pixels, with positive Y uphill. Each ledge is
// [left edge, altitude, width, surface]. A full running jump spans 152 px.
import { clamp, mix } from "../game/route.js";

export const ledges = [
  [-500, 0, 790],
  [360, 20, 225],
  [665, 55, 180],
  [907, 75, 340],
  [1318, 110, 114],
  [1508, 128, 143],
  [1728, 146, 340],
  [2142, 173, 185, "ice"],
  [2398, 192, 148, "bridge"],
  [2620, 202, 168, "ice"],
  [2862, 220, 134, "bridge"],
  [3085, 244, 376],
  [3550, 280, 144, "ice"],
  [3772, 296, 340],
  [4197, 328, 150],
  [4410, 350, 132, "lift"],
  [4608, 373, 169],
  [4845, 408, 262],
  [5440, 361, 146],
  [5675, 394, 132],
  [5890, 425, 326],
  [6308, 451, 130, "bridge"],
  [6524, 472, 137, "lift"],
  [6753, 497, 164, "ice"],
  [7002, 517, 318],
  [7404, 546, 120, "bridge"],
  [7619, 572, 95, "bridge"],
  [7804, 604, 575],
].map(([x, y, w, kind = "rock"], id) => ({ x, y, w, kind, id }));

export const flags = [128, 1870, 3910, 6010, 7980].map((x) => ({
  x,
  ground: ledges.find((l) => l.x <= x && l.x + l.w >= x),
}));
export const finish = flags.at(-1).x;
export const rope = { start: 5024, end: 5502 };
export const wireY = (x) => 490 - (x - rope.start) * 0.144;
export const dangers = [
  [1060, "thorn"],
  [1963, "thorn"],
  [3220, "rock"],
  [4000, "thorn"],
  [6112, "thorn"],
  [7121, "rock"],
].map(([x, kind]) => ({
  x,
  kind,
  y: ledges.find((l) => l.x <= x && l.x + l.w >= x).y,
}));
export const rockRate = 1.95;
export function obstacleX(ob, t) {
  return ob.x + (ob.kind === "rock" ? Math.sin(t * rockRate) * 28 : 0);
}
export const gates = [1168, 3360, 7255].map((x) => ({
  x,
  y: ledges.find((l) => l.x <= x && l.x + l.w >= x).y,
}));
export function lift(l, t) {
  return l.kind === "lift" ? Math.sin(t * 2.0) * 16 : 0;
}
export const loot = [];
const gem = (x, y, star = false) => loot.push({ x, y, star, id: loot.length });
for (let i = 0; i < ledges.length - 1; i++) {
  const a = ledges[i],
    b = ledges[i + 1],
    edge = a.x + a.w;
  if (edge < rope.start || edge > rope.end) {
    const x = (b.x + edge) / 2;
    gem(x, a.y + 84);
    if ([0, 2, 6, 10, 14, 20, 24].includes(i)) {
      gem(x - 46, a.y + 53);
      gem(x + 46, b.y + 51);
    }
  }
}
for (let i = 0; i < 5; i++) gem(5140 + 55 * i, wireY(5140 + 55 * i) - 22);
for (const l of [1, 7, 14, 23])
  gem(ledges[l].x + ledges[l].w * 0.47, ledges[l].y + 94, true);
export const gems = loot.filter((p) => !p.star).length;
export const progress = (x) => {
  const i = clamp(flags.findIndex((f) => f.x > x) - 1, 0, 3);
  return x >= finish
    ? 4
    : i + clamp((x - flags[i].x) / (flags[i + 1].x - flags[i].x));
};
// The camera follows the terrain profile rather than the player's jump.
export function elevation(x) {
  let a = ledges[0];
  for (const b of ledges.slice(1)) {
    const start = a.x + a.w - 65,
      end = b.x + 65;
    if (x < end) return mix(a.y, b.y, clamp((x - start) / (end - start)));
    a = b;
  }
  return a.y;
}
