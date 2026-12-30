// One unit of phase is a step, two units bring the same boot back around.
// Measure the path traveled, not the altitude or a signed camera offset.
const stepLength = 20;
const wrap = (value) => ((value % 2) + 2) % 2;

export function advanceGait(previous, x, scale, direction) {
  if (!previous) return { x, direction, phase: 0.5 };
  const travel = Math.abs(x - previous.x) / (scale * stepLength);
  // Mirroring the body at a turn changes local left/right. Mirror the
  // contact phase once as well, keeping the same foot planted in the world.
  const phase =
    previous.direction === direction ? previous.phase : 1 - previous.phase;
  return { x, direction, phase: wrap(phase + travel) };
}

export function footStep(phase, leg) {
  const p = wrap(phase + leg);
  // During stance the boot travels backward relative to the body at
  // exactly the body's speed. The next half-cycle swings it ahead.
  if (p < 1) return { x: (0.5 - p) * stepLength, lift: 0, planted: true };
  const arc = (p - 1) * Math.PI;
  return {
    x: -stepLength * 0.5 * Math.cos(arc),
    lift: 5 * Math.sin(arc),
    planted: false,
  };
}
