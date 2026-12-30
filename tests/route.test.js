import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { trail, projects } from "../src/content.js";
import { nextStop, readings, easeWalk } from "../src/game/route.js";
test("Journey stays within the route", () => {
  assert.equal(nextStop(0, -1), 0);
  assert.equal(nextStop(4, 1), 4);
  assert.equal(nextStop(3, -1), 2);
  assert.equal(nextStop(1, 1), 2);
});
test("Travel begins and ends at the exact checkpoint", () => {
  assert.equal(easeWalk(0), 0);
  assert.equal(easeWalk(1), 1);
  for (let i = 1; i <= 100; i++)
    assert.ok(easeWalk(i / 100) >= easeWalk((i - 1) / 100));
});
test("Clock and altitude match all checkpoints", () => {
  assert.deepEqual(
    trail.map((_, i) => readings(i).time),
    ["06:00 AM", "08:55 AM", "01:20 PM", "06:00 PM", "09:00 PM"],
  );
  assert.equal(readings(0.5).altitude, "1,530 m");
  assert.equal(readings(4).altitude, "3,890 m");
});
test("Local artwork, screenshots and ambience are bundled", () => {
  for (const asset of [
    ...projects.map((p) => p.cover),
    ...["dawn", "day", "evening", "summit"].flatMap((s) => [
      "art/" + s + ".webp",
      "art/" + s + "-mobile.webp",
    ]),
    "art/blue-hour.webp",
    "art/tree.webp",
    "art/tent.webp",
    "art/ground.webp",
    "art/fire.mp3",
    "art/forest.mp3",
  ]) {
    assert.ok(
      existsSync(new URL("../public/" + asset, import.meta.url)),
      asset,
    );
  }
});

import { reverseTarget } from "../src/game/route.js";
test("Quick reversals always finish at integer checkpoints", () => {
  assert.equal(reverseTarget(1.72, -1), 1);
  assert.equal(reverseTarget(1.41, 1), 2);
  assert.equal(reverseTarget(3, -1), 3);
});
