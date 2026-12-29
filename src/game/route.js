import { trail } from "../content.js";

export const legDuration = 3800;
export const lastStop = trail.length - 1;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, f) => a + (b - a) * f;
export function smooth(a, b, t) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}

// A short acceleration and braking phase brackets each constant-speed walk.
export function easeWalk(f) {
  const k = 0.12;
  f = clamp(f);
  if (f === 0 || f === 1) return f;
  return (
    (f < k
      ? (f * f) / (2 * k)
      : f > 1 - k
        ? 1 - k - (1 - f) ** 2 / (2 * k)
        : f - k / 2) /
    (1 - k)
  );
}
export function nextStop(index, direction) {
  return clamp(index + direction, 0, lastStop);
}
const number = new Intl.NumberFormat("en-US");
export function readings(progress) {
  const p = clamp(progress, 0, lastStop),
    i = Math.min(Math.floor(p), lastStop - 1);
  const a = trail[i],
    b = trail[i + 1];
  const height = Math.round(mix(a.height, b.height, p - i));
  const minutes = Math.round(mix(a.minutes, b.minutes, p - i));
  const hour = Math.floor(minutes / 60) % 12 || 12;
  const pad = (n) => String(n).padStart(2, "0");
  return {
    altitude: number.format(height) + " m",
    time:
      pad(hour) + ":" + pad(minutes % 60) + (minutes >= 720 ? " PM" : " AM"),
  };
}

// Reversing twice must still lead to a checkpoint, never a fractional index.
export function reverseTarget(position, direction) {
  return direction < 0 ? Math.floor(position) : Math.ceil(position);
}
