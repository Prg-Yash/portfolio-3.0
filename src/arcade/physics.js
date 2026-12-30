import { clamp } from "../game/route.js";
import {
  ledges,
  flags,
  finish,
  rope,
  wireY,
  dangers,
  elevation,
  gates,
  lift,
  loot,
  obstacleX,
} from "./course.js";

export const dt = 1 / 120;
// Keep the running jump arc intact for returning players and saved ghosts.
export const bridgeLifetime = 1.06;
const edgeGrace = 0.145,
  footRadius = 9;
const run = 188,
  gravity = 1020;
function spawn(s) {
  const { x, ground } = flags[s.checkpoint];
  Object.assign(s, {
    x,
    y: ground.y,
    vx: 0,
    vy: 0,
    face: 1,
    floor: ground,
    duck: false,
    zip: false,
    grace: edgeGrace,
    buffer: 0,
    jumpAge: 1,
    land: 0,
    collapse: {},
    hurt: 0,
    invincible: 0,
    camReset: true,
  });
}
export function startRun() {
  const s = {
    status: "ready",
    hearts: 3,
    checkpoint: 0,
    clock: 0,
    time: 0,
    stars: 0,
    crystals: 0,
    found: new Set(),
    deaths: 0,
    retries: 0,
    events: [],
    notice: "",
    noticeTime: 0,
    finishTime: 0,
  };
  spawn(s);
  return s;
}
export function resumeFlag(s) {
  if (s.status !== "checkpoint") return;
  s.status = "play";
  s.noticeTime = 0;
}
export function retry(s) {
  if (s.status !== "out") return;
  s.retries++;
  s.clock += 10;
  s.hearts = 3;
  s.status = "play";
  spawn(s);
  message(s, "Back on the trail  +10s");
}
function message(s, text) {
  s.notice = text;
  s.noticeTime = 1.65;
}
function event(s, type, x = s.x, y = s.y) {
  s.events.push({ type, x, y });
}
export function surface(l, s) {
  const age = s.time - (s.collapse[l.id] ?? Infinity);
  return age > bridgeLifetime ? null : l.y + lift(l, s.time);
}
function hit(s, reason) {
  if (s.hurt > 0) return;
  s.hearts--;
  s.deaths++;
  s.hurt = 0.65;
  s.vx = 0;
  s.vy = 0;
  s.zip = false;
  message(s, reason);
  event(s, "hit", s.x, s.y + 17);
}
function pickup(s) {
  for (const p of loot) {
    if (
      s.found.has(p.id) ||
      Math.abs(s.x - p.x) > 17 ||
      p.y < s.y - 9 ||
      p.y > s.y + (s.duck ? 29 : 49)
    )
      continue;
    s.found.add(p.id);
    event(s, p.star ? "star" : "gem", p.x, p.y);
    if (p.star) {
      s.stars++;
      message(s, "Summit star  " + s.stars + " / 4");
    } else if (++s.crystals % 10 === 0 && s.hearts < 3) {
      s.hearts++;
      message(s, "10 crystals   +1 heart");
    }
  }
}
// jumpPressed is a rising edge. jump is held while the key or finger stays down.
export function step(s, input) {
  if (s.status === "ready") {
    if (!input.move && !input.jumpPressed && !input.down) return;
    s.status = "play";
  }
  if (s.status !== "play") return;
  s.clock += dt;
  s.time += dt;
  for (const id in s.collapse)
    if (s.time - s.collapse[id] > 3) delete s.collapse[id];
  s.noticeTime = Math.max(0, s.noticeTime - dt);
  if (s.hurt > 0) {
    s.hurt -= dt;
    if (s.hurt <= 0) {
      if (s.hearts === 0) s.status = "out";
      else {
        spawn(s);
        s.invincible = 0.8;
      }
    }
    return;
  }
  s.invincible = Math.max(0, s.invincible - dt);
  s.land = Math.max(0, s.land - dt);
  s.buffer = input.jumpPressed ? 0.19 : Math.max(0, s.buffer - dt);
  const m = input.move || 0;
  if (m) s.face = m;
  if (s.zip) {
    s.x = clamp(s.x + m * 255 * dt, rope.start, rope.end);
    s.y = wireY(s.x) - 44;
    pickup(s);
    if (
      (s.x === rope.end && m > 0) ||
      (s.x === rope.start && m < 0) ||
      input.down
    ) {
      s.zip = false;
      s.vy = -10;
      s.vx = m * 110;
      s.buffer = 0;
    }
    return;
  }
  const floor = s.floor;
  if (floor) {
    const y = surface(floor, s);
    if (y === null) {
      s.floor = null;
      event(s, "break");
    } else s.y = y;
  }
  s.grace = s.floor ? edgeGrace : Math.max(0, s.grace - dt);
  const under = gates.some(
    (o) => Math.abs(s.x - o.x) < 26.99 && s.y < o.y + 31 && s.y > o.y - 5,
  );
  s.duck = !!s.floor && (under || !!input.down);
  if (s.buffer > 0 && s.grace > 0 && !under) {
    s.floor = null;
    s.grace = 0;
    s.buffer = 0;
    s.vy = 414;
    s.jumpAge = 0;
    s.duck = false;
    s.land = 0;
    event(s, "jump");
  }
  const accel = s.floor ? (s.floor.kind === "ice" ? 830 : 1920) : 1180;
  const dx = m * (s.duck ? 92 : run) - s.vx;
  s.vx += clamp(dx, -accel * dt, accel * dt);
  const prevX = s.x;
  s.x = clamp(s.x + s.vx * dt, 43, finish + 35);
  // A low log blocks a standing walker. Enter crouched, then stay low
  // automatically until the backpack clears the far edge.
  for (const o of gates) {
    if (
      Math.abs(s.x - o.x) < 27 &&
      s.y >= o.y - 4 &&
      s.y < o.y + 135 &&
      !s.duck
    ) {
      s.x = o.x + Math.sign(prevX - o.x || -1) * 27;
      s.vx = 0;
    }
  }
  if (
    s.floor &&
    (s.x < s.floor.x - footRadius || s.x > s.floor.x + s.floor.w + footRadius)
  )
    s.floor = null;
  if (!s.floor) {
    const old = s.y;
    s.jumpAge += dt;
    if (!input.jump && s.jumpAge > 0.09 && s.vy > 160) s.vy = 160;
    s.vy -= gravity * dt * (input.down ? 2.35 : 1);
    s.y += s.vy * dt;
    if (
      s.x >= rope.start &&
      s.x < rope.end - 36 &&
      s.y + 44 >= wireY(s.x) &&
      (old + 44 <= wireY(s.x) + 2 || prevX < rope.start) &&
      !input.down &&
      s.vy > 0
    ) {
      s.zip = true;
      s.floor = null;
      s.vx = 0;
      s.vy = 0;
      s.y = wireY(s.x) - 44;
      event(s, "zip");
      message(s, "Cable grip   •   Move right");
      return;
    }
    for (const l of ledges) {
      if (s.x < l.x - footRadius || s.x > l.x + l.w + footRadius) continue;
      const y = surface(l, s);
      if (y === null || old < y - 4 || s.y > y || s.vy > 0) continue;
      if (s.vy < -95) {
        s.land = 0.115;
        event(s, "land", s.x, y);
      }
      s.floor = l;
      s.y = y;
      s.vy = 0;
      if (l.kind === "bridge" && s.collapse[l.id] === undefined) {
        s.collapse[l.id] = s.time;
        event(s, "crack");
      }
      break;
    }
  }
  if (!s.floor && s.y < elevation(s.x) - 110) {
    hit(s, "Missed the ledge");
    return;
  }
  for (const ob of dangers) {
    const rock = ob.kind === "rock";
    if (
      Math.abs(s.x - obstacleX(ob, s.time)) < (rock ? 17 : 14) &&
      s.y < ob.y + (rock ? 21 : 13) &&
      s.y >= ob.y - 6
    ) {
      hit(s, rock ? "Jump over the boulder" : "Jump over the thorns");
      return;
    }
  }
  pickup(s);
  const next = flags[s.checkpoint + 1];
  if (s.x >= next.x && s.floor) {
    s.checkpoint++;
    if (s.checkpoint === flags.length - 1) {
      s.status = "won";
      s.vx = 0;
      s.duck = false;
      s.noticeTime = 0;
      event(s, "win");
    } else {
      s.hearts = Math.min(3, s.hearts + 1);
      // The next physics tick must already be frozen, even during a long frame.
      s.status = "checkpoint";
      s.vx = 0;
      s.buffer = 0;
      s.duck = false;
      s.land = 0;
      event(s, "flag");
    }
  }
}
