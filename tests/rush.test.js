import test from "node:test";
import assert from "node:assert/strict";
import {
  dt,
  startRun,
  step,
  resumeFlag,
  retry,
  surface,
} from "../src/arcade/physics.js";
import {
  gates,
  flags,
  gems,
  loot,
  ledges,
  finish,
} from "../src/arcade/course.js";
import { record, replay } from "../src/arcade/replay.js";
import { controls } from "../src/arcade/input.js";
import { formatTime } from "../src/arcade/controller.js";
function advance(s, n, input = {}) {
  for (let i = 0; i < n; i++) step(s, input);
}
test("The game waits for movement. Pause stops physics and the time trial.", () => {
  const s = startRun();
  advance(s, 120);
  assert.equal(s.clock, 0);
  advance(s, 20, { move: 1 });
  assert(s.x > 128);
  const before = { ...s, status: "paused" };
  s.status = "paused";
  advance(s, 40, { move: -1, jumpPressed: true });
  assert.deepEqual(s, before);
});
test("Buffered taps work even if released before the next frame. Two fingers work together.", () => {
  const keys = controls(),
    s = startRun();
  keys.press(1, "right");
  keys.release(1);
  for (let k = 0; k < 22; k++) step(s, keys.sample());
  assert(s.x > 133 && s.vx === 0);
  keys.press(1, "left");
  keys.press(2, "jump");
  step(s, keys.sample());
  assert(s.vy > 0 && s.vx < 0);
  assert(!keys.sample().jumpPressed);
  keys.clear();
  assert.equal(keys.sample().move, 0);
});
test("Holding jump gives extra height. No midair re-jumps.", () => {
  function height(held) {
    const s = startRun();
    step(s, { jump: true, jumpPressed: true });
    advance(s, 30, { jump: held });
    const vy = s.vy;
    step(s, { jump: held, jumpPressed: true });
    assert(s.vy < vy);
    return s.y;
  }
  assert(height(true) > height(false) + 25);
});
test("A late jump after leaving the cliff and a buffered jump on landing both work", () => {
  const s = startRun();
  while (s.floor) step(s, { move: 1 });
  advance(s, 5, { move: 1 });
  step(s, { jumpPressed: true, jump: true, move: 1 });
  assert(s.vy > 0);
  advance(s, 87, { move: 1, jump: true });
  assert(!s.floor && s.vy < 0);
  step(s, { move: 1, jumpPressed: true, jump: true });
  advance(s, 12, { move: 1, jump: true });
  assert(s.vy > 0);
});
test("Three misses offer a timed retry. Bridges reset after collapsing.", () => {
  const s = startRun();
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 260 && s.hurt === 0; j++) step(s, { move: 1 });
    assert(s.hurt > 0);
    advance(s, 90);
  }
  assert.equal(s.status, "out");
  const old = s.clock;
  retry(s);
  assert.equal(s.hearts, 3);
  assert.equal(s.clock, old + 10);
  assert.equal(s.x, flags[0].x);
  const bridge = ledges.find((l) => l.kind === "bridge");
  s.collapse[bridge.id] = s.time;
  advance(s, 110);
  assert.equal(surface(bridge, s), bridge.y);
  advance(s, 24);
  assert.equal(surface(bridge, s), null);
  advance(s, 270);
  assert.equal(surface(bridge, s), bridge.y);
});
test("A gate stops the walker until they crouch, then releases them on the far side", () => {
  const s = startRun();
  s.x = gates[0].x - 40;
  s.floor = ledges[3];
  s.y = s.floor.y;
  advance(s, 50, { move: 1 });
  assert.equal(s.x, gates[0].x - 27);
  advance(s, 13, { move: 1, down: true });
  advance(s, 70, { move: 1 });
  assert(s.x > gates[0].x + 27 && !s.duck);
});
// End to end runs with actual button inputs. No changing world coordinates,
// teleporting, ignoring collisions, or skipping the cable and moving lifts.
for (const collect of [false, true])
  test(
    collect
      ? "All four stars and every crystal in a single run"
      : "Finish a fast run with no optional stars",
    () => {
      const s = startRun(),
        track = [];
      const seen = [];
      const jumps = [
        260, 545, 814, 990, 1220, 1402, 1620, 1894, 2045, 2299, 2517, 2757,
        2972, 3145, 3438, 3665, 3934, 4086, 4325, 4518, 4757, 5040, 5554, 5777,
        6040, 6193, 6416, 6644, 6894, 7045, 7296, 7500, 7695,
      ];
      let wait = 0,
        zip = false,
        held = false;
      for (let i = 0; i < 60 / dt && s.status !== "won"; i++) {
        const down = gates.some(
          (g) => s.x > g.x - 32 && s.x < g.x + 29 && s.floor,
        );
        const star = loot.find((p) => p.star && !s.found.has(p.id));
        const onStar =
          collect &&
          star &&
          s.x > star.x - (s.floor?.kind === "ice" ? 27 : 10) &&
          s.x < star.x + 30;
        const jump = !!s.floor && (onStar || s.x >= jumps[0]);
        if (jump && !onStar) jumps.shift();
        if (jump && onStar) wait = 102;
        held = !!jump || (!s.floor && s.vy > 0);
        step(s, {
          move: wait-- > 0 ? 0 : 1,
          jump: held,
          jumpPressed: jump,
          down,
        });
        if (s.status === "checkpoint") {
          seen.push(s.checkpoint);
          const before = structuredClone(s);
          advance(s, 240, { move: 1, jumpPressed: true, down: true });
          assert.deepEqual(s, before);
          assert.equal(s.vx, 0);
          resumeFlag(s);
          assert.equal(s.x, before.x);
          assert.equal(s.clock, before.clock);
        }
        if (s.zip) zip = true;
        record(track, s);
        assert.equal(s.deaths, 0, "fell at " + s.x);
      }
      assert.deepEqual(seen, [1, 2, 3]);
      assert.equal(s.status, "won");
      assert(s.x >= finish && s.checkpoint === 4 && zip);
      assert.equal(s.stars, collect ? 4 : 0);
      assert.equal(s.crystals, gems);
      const ghost = JSON.parse(JSON.stringify(track));
      assert(replay(ghost, 2).x > 360);
      assert.equal(replay(ghost, 90), null);
      assert(formatTime(s.clock).startsWith("00:4"));
    },
  );
test("Late jumps still register 125 ms after leaving a platform", () => {
  const s = startRun();
  while (s.floor) step(s, { move: 1 });
  advance(s, 15, { move: 1 });
  step(s, { move: 1, jumpPressed: true, jump: true });
  assert(s.vy > 0);
});
test("Coming back to a saved flag does not re-open the portfolio card", () => {
  const s = startRun();
  const flag = flags[1];
  s.status = "play";
  s.x = flag.x - 1;
  s.floor = flag.ground;
  s.y = flag.ground.y;
  s.vx = 188;
  step(s, { move: 1 });
  assert.equal(s.status, "checkpoint");
  resumeFlag(s);
  advance(s, 25, { move: -1 });
  assert(s.x < flag.x);
  advance(s, 50, { move: 1 });
  assert(s.x > flag.x);
  assert.equal(s.status, "play");
  assert.equal(s.events.filter((e) => e.type === "flag").length, 1);
});
