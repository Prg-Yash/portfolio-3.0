import test from "node:test";
import assert from "node:assert/strict";
import { orbit } from "../src/game/sky.js";
import { arrive, dismount } from "../src/game/poses.js";

for (const portrait of [false, true]) {
  test(
    "Continuous celestial motion, " + (portrait ? "portrait" : "landscape"),
    () => {
      let last = orbit(0, portrait);
      for (let j = 1; j <= 400; j++) {
        const now = orbit(j / 100, portrait);
        if (j <= 300) assert.ok(now.x < last.x);
        if (j <= 100) assert.ok(now.y < last.y);
        if (j > 200 && j <= 300) assert.ok(now.y > last.y);
        assert.ok(now.moonY <= last.moonY);
        assert.ok(Math.abs(now.y - last.y) < 0.01);
        assert.ok(now.light * now.moon === 0);
        last = now;
      }
      assert.equal(last.moon, 1);
      assert.equal(last.light, 0);
    },
  );
}
test("Ladder aligns to panel. Hiker can leave during any phase.", () => {
  const ground = { x: 160, y: 424, z: 1.6 },
    edge = { rail: 80, base: 431, top: 126, seat: 199, scale: 1.26 };
  const start = arrive(0, ground, edge);
  assert.equal(start.x, ground.x);
  assert.equal(start.y, ground.y);
  const climbing = arrive(1.2, ground, edge);
  assert.equal(climbing.x, edge.rail);
  assert.ok(climbing.climb);
  assert.equal(climbing.roll, 1);
  const seated = arrive(3, ground, edge);
  assert.equal(seated.x, edge.seat);
  assert.ok(Math.abs(seated.y - 14 * edge.scale - edge.top) < 1e-8);
  assert.ok(seated.seated);
  for (const pose of [start, climbing, arrive(2.7, ground, edge), seated]) {
    assert.equal(dismount(0, pose, ground).y, pose.y);
    assert.equal(dismount(0.55, pose, ground).y, ground.y);
    assert.equal(dismount(0.55, pose, ground).x, ground.x);
  }
});

import {
  survey,
  rest,
  leave,
  trailAnchor,
  departureTime,
} from "../src/game/poses.js";
import { easeWalk } from "../src/game/route.js";
import { createProps } from "../src/game/checkpoints.js";

test("Glacier Lake switches from map to binoculars in place", () => {
  const origin = { x: 260, y: 450, z: 1.5 };
  assert.equal(survey(6, origin, 1.4, 10).scan, 0);
  assert.equal(survey(6, origin, 1.4, 0.8).scan, 1);
  assert.equal(survey(6, origin, 1.4, 2.3).scan, 0);
  for (let i = 0; i < 120; i++) {
    const pose = survey(i / 20, origin, 1.4, 10);
    assert.equal(pose.x, origin.x);
    assert.equal(pose.y, origin.y);
    assert.ok(!pose.walking && !pose.airborne);
  }
});
for (const phone of [true, false]) {
  const width = phone ? 310 : 1020,
    step = Math.max(720, Math.round(width * 1.15));
  for (const stop of [2, 3, 4]) {
    test(
      (phone ? "Portrait" : "Landscape") +
        " stop " +
        stop +
        " never backtracks while packing up or moving on",
      () => {
        for (const dir of stop === 4 ? [-1] : [1, -1]) {
          const origin = {
            x: trailAnchor(stop, width, phone),
            y: 450,
            z: 1.67,
            dir,
          };
          for (const time of [0, 0.2, 0.5, 0.9, 1.12, 2, 3.5, 6]) {
            const previous =
              stop === 2
                ? survey(time, origin, 1.3, 0.7)
                : {
                    ...rest(time, origin, 1.36, -1),
                    camera: stop === 3,
                    camp: stop === 4,
                  };
            const delay = departureTime(stop);
            for (let frame = 0; frame <= 32; frame++) {
              const pose = leave((frame / 32) * delay, previous, origin);
              assert.equal(pose.x, previous.x);
              assert.equal(pose.y, previous.y);
              assert.equal(pose.walking, false);
              if (frame === 32) {
                assert.equal(pose.dir, dir);
                assert.equal(pose.packing, 0);
              }
            }
          }
          let screen = origin.x,
            world = stop * step,
            scroll = world - screen;
          for (let i = 1; i <= 240; i++) {
            const progress = stop + dir * easeWalk(i / 240);
            const x = trailAnchor(progress, width, phone);
            const camera = progress * step - x;
            assert.ok((x - screen) * dir >= -1e-9);
            assert.ok((camera - scroll) * dir > 0);
            assert.ok((camera + x - world) * dir > 0);
            screen = x;
            scroll = camera;
            world = camera + x;
          }
        }
      },
    );
  }
}
test("Summit flag is connected to the pole on every frame before scaling", () => {
  const props = createProps({ rect() {}, line() {} });
  const pixels = Array.from({ length: 60 }, () => Array(32));
  const sprite = {
    clearRect() {
      pixels.forEach((row) => row.fill(null));
    },
    fillRect(x, y, w, h) {
      for (let j = y; j < y + h; j++)
        for (let i = x; i < x + w; i++) pixels[j][i] = this.fillStyle;
    },
  };
  const original = globalThis.document;
  globalThis.document = {
    createElement() {
      return {
        getContext() {
          return sprite;
        },
      };
    },
  };
  try {
    for (let i = 0; i < 90; i++) {
      let draws = 0;
      const ctx = {
        save() {},
        restore() {},
        drawImage() {
          draws++;
          assert.equal(this.imageSmoothingEnabled, false);
        },
      };
      props.flag(ctx, i / 60, 1);
      assert.equal(draws, 1);
      for (let x = 1; x <= 28; x++) {
        const column = pixels.map((row) => row[x]);
        const a = column.findIndex(Boolean),
          b = column.findLastIndex(Boolean);
        assert.ok(a >= 0 && b - a >= 17);
        assert.ok(column.slice(a, b + 1).every(Boolean));
        assert.ok(pixels[15][x]);
      }
    }
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});
