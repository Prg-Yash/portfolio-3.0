import { mix, smooth, clamp } from "./route.js";

// Coordinates are evaluated from the current card rectangle, so opening a
// different project or rotating the phone doesn't leave the hiker floating.
export function arrive(age, origin, edge) {
  const { x, y, z } = origin;
  const { rail, base, top, seat, scale } = edge;
  const walk = smooth(0.08, 0.87, age),
    up = clamp((age - 0.89) / 1.63);
  const vault = smooth(2.52, 2.98, age);
  const climbY = mix(base, top + scale * 14, up);
  const onRail = age >= 0.87 && age < 2.52;
  return {
    x: mix(mix(x, rail, walk), seat, vault),
    y: mix(y, climbY, walk) - Math.sin(Math.PI * vault) * scale * 16,
    z: mix(z, scale, walk),
    dir: walk < 1 && rail < x ? -1 : 1,
    walking: walk > 0 && walk < 1,
    climb: onRail,
    airborne: age >= 2.52 && age < 2.98,
    seated: age >= 2.98,
    roll: smooth(0.12, 0.78, age),
  };
}
export function dismount(age, previous, origin) {
  const u = clamp(age / 0.55);
  return {
    x: mix(previous.x, origin.x, u),
    y: mix(previous.y, origin.y, u * u) - Math.sin(Math.PI * u) * origin.z * 28,
    z: mix(previous.z, origin.z, u),
    dir: previous.x < origin.x ? 1 : -1,
    airborne: true,
  };
}

// Frame the next stop during the hike itself. The camera moves in the
// same direction as the walker, with no correction when a panel closes.
export function trailAnchor(p, width, phone) {
  const [start, lake, ridge] = phone
    ? [0.46, 0.47, 0.53]
    : [0.344, 0.45, 0.545];
  const x =
    mix(start, lake, smooth(1, 2, p)) + (ridge - lake) * smooth(2, 3, p);
  return x * width;
}

// Ground interactions stay at exactly the same trail coordinate, even
// when they are interrupted before the gear is completely unpacked.
export function rest(age, origin, scale, dir) {
  return {
    ...origin,
    z: mix(origin.z, scale, smooth(0.04, 0.48, age)),
    dir,
    walking: false,
    ready: smooth(0.17, 0.59, age),
  };
}
export function survey(age, origin, z, action, reduced = false) {
  const pose = rest(age, origin, z, 1);
  const elapsed = action < 2.7 ? action : age - 0.93;
  pose.lookout = pose.ready > 0;
  pose.scan = reduced
    ? action < 1.6
      ? 1
      : 0
    : pose.ready * smooth(0, 0.42, elapsed) * (1 - smooth(1.6, 2.1, elapsed));
  return pose;
}

export const packSeconds = 0.28;
export function departureTime(stop) {
  if (stop === 0) return 0;
  if (stop === 1) return 0.55;
  return packSeconds;
}
export function leave(age, previous, origin) {
  if (previous.ready == null) return dismount(age, previous, origin);
  const pack = 1 - smooth(0, packSeconds, age);
  return {
    ...origin,
    walking: false,
    z: mix(origin.z, previous.z, pack),
    dir: pack > 0.04 ? previous.dir : origin.dir,
    packing: pack * previous.ready,
    lookout: previous.lookout && pack > 0,
    scan: (previous.scan ?? 0) * pack,
    ready: previous.ready * pack,
    gear: previous,
  };
}
