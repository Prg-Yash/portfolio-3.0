// Record only poses, never raw key presses. One sample per ten physics ticks.
// Gaps in the timeline include respawns and the retry penalty.
const hz = 12,
  limit = hz * 900;
export function record(track, s) {
  const n = Math.floor(s.clock * hz);
  if (n < track.length || n >= limit) return;
  const flags =
    Number(s.face < 0) +
    2 * Number(!s.floor) +
    4 * Number(s.duck) +
    8 * Number(s.zip) +
    16 * Number(Math.abs(s.vx) > 4);
  track[n] = s.hurt > 0 ? null : [Math.round(s.x), Math.round(s.y), flags];
}
export function replay(track, time) {
  const n = Math.floor(time * hz),
    a = track[n],
    b = track[n + 1] || a;
  if (
    !Array.isArray(a) ||
    !Array.isArray(b) ||
    !a.every(Number.isFinite) ||
    !b.every(Number.isFinite)
  )
    return null;
  const t = time * hz - n,
    flags = a[2];
  return {
    x: a[0] + (b[0] - a[0]) * t,
    y: a[1] + (b[1] - a[1]) * t,
    face: flags & 1 ? -1 : 1,
    floor: !(flags & 2),
    duck: flags & 4,
    zip: flags & 8,
    vx: flags & 16,
    land: 0,
  };
}
