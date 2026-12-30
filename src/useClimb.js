import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { departureTime } from "./game/poses";
import { createLandscape } from "./game/landscape";
import {
  legDuration,
  lastStop,
  reverseTarget,
  easeWalk,
  mix,
  nextStop,
  readings,
  smooth,
} from "./game/route";

// Keep per-frame work out of the component tree. React only needs the start
// and end of each walk, while the canvas needs the precise trail position.
export function useClimb(paused, project, year) {
  const sky = useRef(null),
    actor = useRef(null),
    hit = useRef(null),
    panel = useRef(null);
  const canvas = useRef(null),
    skies = useRef(null),
    altitude = useRef(null),
    clock = useRef(null);
  const forest = useRef(null),
    fire = useRef(null);
  const [sound, setSound] = useState(false);
  const [stop, setStop] = useState(0);
  const [moving, setMoving] = useState(false);
  const [target, setTarget] = useState(0);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const scenery = useRef(null);
  const motion = useRef({
    taps: 0,
    position: 0,
    leg: null,
    paused: false,
    reduced,
  });
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  useLayoutEffect(() => {
    motion.current.project = project;
    motion.current.year = year;
    motion.current.paused = paused;
    if (motion.current.leg) motion.current.leg.lastTime = performance.now();
    motion.current.reduced = reduced;
  }, [paused, reduced, project, year]);

  const travel = useCallback((to, instant = false) => {
    const state = motion.current;
    if (to < 0 || to > lastStop) return;
    setTarget(to);
    if (instant || state.reduced || to === state.position) {
      state.leg = null;
      state.position = to;
      setStop(to);
      setMoving(false);
      return;
    }
    const delay = state.leg ? 0 : 1000 * departureTime(state.position);
    state.leg = {
      delay,
      start: state.position,
      to,
      elapsed: -delay,
      lastTime: performance.now(),
      duration: Math.sqrt(Math.abs(to - state.position)) * legDuration,
    };
    setMoving(true);
  }, []);
  const advance = useCallback(
    (direction) => {
      const { position, leg } = motion.current;
      if (leg) {
        if (Math.sign(leg.to - leg.start) !== direction)
          travel(reverseTarget(position, direction));
      } else travel(nextStop(position, direction));
    },
    [travel],
  );

  useEffect(() => {
    const tracks = [forest.current, fire.current];
    let disposed = false;
    const update = () => {
      for (const track of tracks) {
        if (sound && !document.hidden)
          track.play().catch((err) => {
            if (!disposed && err.name !== "AbortError") setSound(false);
          });
        else track.pause();
      }
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", update);
      tracks.forEach((track) => track.pause());
    };
  }, [sound]);

  useLayoutEffect(() => {
    const state = motion.current;
    const world = createLandscape(
      canvas.current,
      [...skies.current.querySelectorAll("img")],
      sky.current,
      actor.current,
      hit.current,
      panel,
      state,
    );
    scenery.current = world;
    let frame,
      previous = performance.now(),
      lastDraw = -Infinity,
      shown = -1,
      time = 0;
    // Exclude time spent in background tabs and pause menus from the hike.
    function resetClock() {
      previous = performance.now();
      if (state.leg) state.leg.lastTime = previous;
    }
    document.addEventListener("visibilitychange", resetClock);
    function tick(now) {
      frame = requestAnimationFrame(tick);
      const delta = Math.max(0, now - previous);
      previous = now;
      if (document.hidden || state.paused) return;
      const leg = state.leg;
      time += delta;
      if (leg) {
        leg.elapsed += Math.max(0, now - leg.lastTime);
        leg.lastTime = Math.max(now, leg.lastTime);
        state.position = mix(
          leg.start,
          leg.to,
          easeWalk(leg.elapsed / leg.duration),
        );
        if (leg.elapsed >= leg.duration || state.reduced) {
          state.position = leg.to;
          state.leg = null;
          setStop(leg.to);
          setMoving(false);
        }
      }
      const p = state.position;
      if (shown === p && now - lastDraw < (state.reduced ? 180 : 31)) return;
      if (shown !== p) {
        const values = readings(p);
        altitude.current.textContent = values.altitude;
        clock.current.textContent = values.time;
        const fade = smooth(2.9, 3.98, p);
        forest.current.volume = 0.64 * (1 - fade);
        fire.current.volume = 0.67 * fade;
        shown = p;
      }
      lastDraw = now;
      world.draw(
        p,
        state.reduced ? 0 : time / 1000,
        !!state.leg,
        leg && leg.start > leg.to ? -1 : 1,
      );
    }
    tick(previous);
    return () => {
      document.removeEventListener("visibilitychange", resetClock);
      cancelAnimationFrame(frame);
      scenery.current = null;
      world.dispose();
    };
  }, []);
  return {
    scenery,
    sky,
    actor,
    hit,
    panel,
    stoke: () => {
      motion.current.embers = performance.now();
    },
    greet: () => {
      motion.current.taps++;
    },
    canvas,
    skies,
    altitude,
    clock,
    forest,
    fire,
    sound,
    setSound,
    stop,
    moving,
    reduced,
    target,
    travel,
    advance,
  };
}

export function useTrailControls({ paused, advance, showMap, cycle }) {
  useEffect(() => {
    if (paused) return;
    let lastWheel = 0,
      lastInnerScroll = 0,
      origin;
    const direction = (e) =>
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const getActiveScroller = () => {
      const note = document.querySelector("main .note");
      if (!note) return null;
      const inner = note.querySelector(".note-scroll");
      if (inner && inner.scrollHeight > inner.clientHeight + 2) return inner;
      if (note.scrollHeight > note.clientHeight + 2) return note;
      return null;
    };
    function wheel(e) {
      if (e.ctrlKey) return;
      const isVertical = Math.abs(e.deltaY) >= Math.abs(e.deltaX);
      const delta = direction(e);
      if (Math.abs(delta) < 1) return;
      const now = Date.now();
      if (isVertical) {
        const scroller = getActiveScroller();
        if (scroller) {
          const canScroll =
            e.deltaY > 0
              ? scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop > 2
              : scroller.scrollTop > 2;
          if (canScroll) {
            lastInnerScroll = now;
            if (!scroller.contains(e.target)) {
              e.preventDefault();
              scroller.scrollTop += e.deltaY;
            }
            return;
          }
          // Brief edge lock prevents momentum scrolling from kicking off the checkpoint.
          if (now - lastInnerScroll < 700) {
            e.preventDefault();
            return;
          }
        }
      }
      e.preventDefault();
      if (Math.abs(delta) < 4) return;
      if (now - lastWheel > 260) advance(Math.sign(delta));
      lastWheel = now;
    }
    function down(e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
      if (e.key.toLowerCase() === "m") {
        showMap();
        return;
      }
      if (e.key === " " && e.target.closest("button,a")) return;
      const forward = ["ArrowRight", "ArrowDown", "PageDown", " "];
      const backward = ["ArrowLeft", "ArrowUp", "PageUp"];
      if (forward.includes(e.key) || backward.includes(e.key)) {
        e.preventDefault();
        advance(forward.includes(e.key) ? 1 : -1);
      }
    }
    function begin(e) {
      if (e.touches.length !== 1) {
        origin = null;
        return;
      }
      const el = e.target;
      const inNote = el.closest?.(".note");
      const scrollEl = inNote
        ? el.closest?.(".note-scroll") || inNote
        : null;
      origin = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        el,
        inNote: Boolean(inNote),
        scrollEl,
        startTop: scrollEl ? scrollEl.scrollTop : 0,
      };
    }
    function cancel() {
      origin = null;
    }
    function end(e) {
      if (!origin) return;
      const { x, y, el, inNote, scrollEl, startTop } = origin;
      origin = null;
      const dx = x - e.changedTouches[0].clientX,
        dy = y - e.changedTouches[0].clientY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
        if (el.closest?.(".gallery")) cycle(Math.sign(dx));
        else advance(Math.sign(dx));
      } else if (Math.abs(dy) > 44) {
        // Swiping outside the card always moves the hiker immediately.
        if (!inNote) {
          advance(Math.sign(dy));
          return;
        }
        // Inside a card, only move if the card itself didn't scroll in this gesture.
        const scrolled =
          scrollEl && Math.abs(scrollEl.scrollTop - startTop) > 4;
        const canStillScroll =
          scrollEl &&
          (dy > 0
            ? scrollEl.scrollHeight - scrollEl.clientHeight - scrollEl.scrollTop > 2
            : scrollEl.scrollTop > 2);
        if (!scrolled && !canStillScroll) advance(Math.sign(dy));
      }
    }
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", down);
    window.addEventListener("touchstart", begin, { passive: true });
    window.addEventListener("touchcancel", cancel, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", down);
      window.removeEventListener("touchstart", begin);
      window.removeEventListener("touchcancel", cancel);
      window.removeEventListener("touchend", end);
    };
  }, [paused, advance, showMap, cycle]);
}
