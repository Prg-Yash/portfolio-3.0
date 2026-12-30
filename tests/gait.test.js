import test from "node:test";
import assert from "node:assert/strict";
import { advanceGait, footStep } from "../src/game/gait.js";

for (const dir of [1, -1]) {
  test(
    (dir === 1 ? "Uphill" : "Downhill") +
      ": stance locks to the ground and the lifted boot swings forward",
    () => {
      for (const z of [1.67, 1.71, 0.95, 1.32]) {
        let gait = null,
          previous,
          plants = 0;
        for (let i = 0; i < 500; i++) {
          const x = 1800 + dir * i * 0.62;
          gait = advanceGait(gait, x, z, dir);
          const feet = [0, 1].map((j) => {
            const foot = footStep(gait.phase, j);
            return { ...foot, world: x + dir * z * foot.x };
          });
          assert.equal(feet.filter((f) => f.planted).length, 1);
          feet.forEach((foot, j) => {
            if (!previous) return;
            const last = previous[j];
            if (foot.planted && last.planted) {
              assert.ok(Math.abs(foot.world - last.world) < 1e-8);
              assert.equal(foot.lift, 0);
            } else if (!foot.planted && !last.planted) {
              assert.ok(dir * (foot.world - last.world) > 0);
              assert.ok(foot.lift >= 0);
            } else if (foot.planted) plants++;
          });
          previous = feet;
        }
        assert.ok(plants > 7);
      }
    },
  );
}
test("Turning around mirrors the pose without moving either boot off its mark", () => {
  for (let i = 1; i < 100; i++) {
    const x = 300,
      z = 1.67,
      phase = i / 50;
    const back = advanceGait({ x, direction: 1, phase }, x, z, -1);
    for (const j of [0, 1]) {
      const before = footStep(phase, j),
        after = footStep(back.phase, j);
      assert.ok(Math.abs(before.x + after.x) < 1e-8);
      assert.ok(Math.abs(before.lift - after.lift) < 1e-8);
    }
  }
});
