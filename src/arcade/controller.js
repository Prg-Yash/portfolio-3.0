import { controls } from "./input.js";
import { record, replay } from "./replay.js";
import { startRun, dt, step, retry, resumeFlag } from "./physics.js";
import { clamp, smooth } from "../game/route.js";
import { trail } from "../content.js";

const binding = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  KeyW: "jump",
  Space: "jump",
  ArrowUp: "jump",
  KeyS: "down",
  ArrowDown: "down",
};
const storage = "summit-rush.v1";
export function formatTime(seconds) {
  const n = Math.floor(seconds * 10);
  return (
    Math.floor(n / 600)
      .toString()
      .padStart(2, "0") +
    ":" +
    (Math.floor(n / 10) % 60).toString().padStart(2, "0") +
    "." +
    (n % 10)
  );
}
function hint(s) {
  if (s.hurt > 0) return s.notice;
  const x = s.x;
  if (x > 153 && x < 293) return "Hold jump for distance";
  if (x > 885 && x < 1030) return "Jump over the thorns";
  if (
    (x > 1065 && x < 1190) ||
    (x > 3250 && x < 3385) ||
    (x > 7155 && x < 7282)
  )
    return "Hold ↓ and move to duck";
  if (x > 2065 && x < 2240) return "Ice • Brake early";
  if (x > 2250 && x < 2510) return "Weak bridge • Keep moving";
  if ((x > 3015 && x < 3190) || (x > 6965 && x < 7080))
    return "Jump the rolling rock";
  if (x > 4260 && x < 4470) return "Time your jump onto the lift";
  if (x > 4850 && x < 5105 && !s.zip) return "Jump up to catch the cable";
  if (s.zip) return "Move along the cable";
  if (x > 7305 && x < 7510) return "Last bridges • Keep moving";
  return s.noticeTime > 0 ? s.notice : "";
}
export function snapshot(s, best) {
  return {
    newBest: s.newBest,
    hearts: s.hearts,
    crystals: s.crystals,
    stars: s.stars,
    checkpoint: s.checkpoint,
    mode: s.status === "won" && s.finishTime < 1.7 ? "celebrate" : s.status,
    tip: s.status === "play" ? hint(s) : "",
    best,
    time: formatTime(s.clock),
    deaths: s.deaths,
    area: trail[
      s.status === "checkpoint" ? s.checkpoint : Math.min(4, s.checkpoint + 1)
    ].place,
  };
}
// Short synthesized game effects share the portfolio's opt-in sound switch.
function effects() {
  let ctx;
  function unlock() {
    if (!window.AudioContext) return;
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  }
  return {
    unlock,
    dispose: () => ctx?.close(),
    play(type) {
      if (!ctx || ctx.state !== "running") return;
      const tone = {
        jump: [190, 540, 0.13],
        gem: [1220, 1950, 0.09],
        land: [109, 34, 0.07],
        hit: [315, 44, 0.34],
        star: [640, 2250, 0.29],
        flag: [410, 1160, 0.28],
        win: [320, 2050, 0.59],
        crack: [128, 68, 0.15],
        break: [157, 34, 0.19],
        zip: [255, 815, 0.12],
      }[type];
      if (!tone) return;
      const [start, end, length] = tone,
        osc = ctx.createOscillator(),
        volume = ctx.createGain(),
        t = ctx.currentTime;
      osc.type = type === "hit" || type === "crack" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(start, t);
      osc.frequency.exponentialRampToValueAtTime(end, t + length);
      volume.gain.setValueAtTime(0.0001, t);
      volume.gain.exponentialRampToValueAtTime(0.095, t + 0.008);
      volume.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(volume).connect(ctx.destination);
      osc.start();
      osc.stop(t + length + 0.02);
    },
  };
}
export function runGame({ world, forest, fire, update, meter, sound, root }) {
  let s = startRun(),
    last = performance.now(),
    acc = 0,
    lastRender = -Infinity,
    frame,
    age = 0,
    stored = 0,
    track = [],
    ghost = [],
    prior,
    lastUI = "",
    audioOn = sound;
  try {
    const pb = JSON.parse(localStorage.getItem(storage));
    if (pb && Number.isFinite(pb.time) && Array.isArray(pb.track)) {
      stored = pb.time;
      ghost = pb.track;
    }
  } catch {}
  const volumes = [forest.volume, fire.volume],
    sfx = effects(),
    keys = controls();
  const sync = () => {
    const info = snapshot(s, stored),
      key = JSON.stringify(info);
    if (key !== lastUI) {
      lastUI = key;
      update(info);
    }
  };
  const clear = () => {
    keys.clear();
    root.querySelectorAll(".held").forEach((el) => el.classList.remove("held"));
  };
  const press = (id, action) => {
    if (audioOn) sfx.unlock();
    if (s.status !== "play" && s.status !== "ready") return;
    keys.press(id, action);
  };
  const release = keys.release;
  function command(name) {
    clear();
    if (name === "pause") {
      if (s.status === "paused") s.status = prior;
      else if (s.status === "ready" || s.status === "play") {
        prior = s.status;
        s.status = "paused";
      }
    } else if (name === "restart") {
      s = startRun();
      track = [];
      age = 0;
    } else if (name === "retry") retry(s);
    else if (name === "continue") resumeFlag(s);
    last = performance.now();
    acc = 0;
    sync();
    if (s.status !== "paused") root.focus({ preventScroll: true });
  }
  function keydown(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (s.status === "checkpoint") {
      if (e.code === "Escape") {
        e.preventDefault();
        if (!e.repeat) command("continue");
      }
      // A key held during arrival must not activate the newly focused button.
      if (e.repeat && (e.code === "Space" || e.code === "Enter"))
        e.preventDefault();
      return;
    }
    if (
      (e.code === "Escape" || e.code === "KeyP") &&
      ["paused", "ready", "play"].includes(s.status)
    ) {
      e.preventDefault();
      if (!e.repeat) command("pause");
    } else if (binding[e.code] && ["ready", "play"].includes(s.status)) {
      if (e.code === "Space" && e.target.closest("button")) return;
      e.preventDefault();
      if (!e.repeat) press(e.code, binding[e.code]);
    }
  }
  const keyup = (e) => release(e.code);
  const blur = () => {
    clear();
    if (s.status === "play") command("pause");
  };
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const elapsed = clamp((now - last) / 1000, 0, 0.1);
    last = now;
    if (document.hidden) return;
    const paused =
      s.status === "paused" || s.status === "out" || s.status === "checkpoint";
    if (paused && now - lastRender < 180) return;
    if (s.status === "ready" && now - lastRender < 30) {
      last -= elapsed * 1000;
      return;
    }
    lastRender = now;
    if (!paused) {
      age += elapsed;
      if (s.status === "won") s.finishTime += elapsed;
      else {
        acc += elapsed;
        while (acc >= dt) {
          step(s, keys.sample());
          if (s.status === "play") record(track, s);
          acc -= dt;
        }
      }
      for (const e of s.events) {
        if (audioOn) sfx.play(e.type);
        if (e.type === "hit" || e.type === "flag") clear();
        if (e.type === "win") {
          clear();
          if (!stored || s.clock < stored) {
            stored = s.clock;
            ghost = track;
            s.newBest = true;
            try {
              localStorage.setItem(
                storage,
                JSON.stringify({ time: stored, track }),
              );
            } catch {}
          }
        }
      }
    }
    s.ghost = s.status === "play" ? replay(ghost, s.clock) : null;
    const p = world.race(s, paused ? 0 : elapsed, age);
    const fade = smooth(3.32, 4, p);
    forest.volume = 0.51 * (1 - fade);
    fire.volume = 0.55 * fade;
    meter.style.transform = "scaleX(" + p / 4 + ")";
    s.events.length = 0;
    sync();
  }
  world.gameMode(true);
  root.focus({ preventScroll: true });
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("blur", blur);
  document.addEventListener("visibilitychange", blur);
  tick(last);
  return {
    press,
    release,
    command,
    sound(on) {
      audioOn = on;
      if (on) sfx.unlock();
      root.focus({ preventScroll: true });
    },
    dispose() {
      cancelAnimationFrame(frame);
      world.gameMode(false);
      forest.volume = volumes[0];
      fire.volume = volumes[1];
      sfx.dispose();
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", blur);
    },
  };
}
