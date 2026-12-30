import { useRef, useLayoutEffect } from "react";
import { drawLogo } from "../game/logo";
import { cable } from "../game/cable";
import { smooth } from "../game/route";

export default function Intro({ finish }) {
  const veil = useRef(null),
    title = useRef(null),
    scene = useRef(null),
    bar = useRef(null),
    number = useRef(null);
  useLayoutEffect(() => {
    const node = veil.current;
    node.showModal();
    drawLogo(title.current, "THE CLIMB");
    const images = [...document.querySelectorAll("#skies img")];
    for (const name of ["blue-hour", "tree", "ground", "tent"]) {
      const pic = new Image();
      pic.src = "./art/" + name + ".webp";
      images.push(pic);
    }
    let done = 0;
    const resources = [
      ...images.map((im) => im.decode()),
      document.fonts.ready,
    ];
    resources.forEach((task) =>
      task.then(
        () => done++,
        () => done++,
      ),
    );
    let start, frame, ready;
    const paint = cable(scene.current);
    function draw(now) {
      start ??= now;
      const t = (now - start) / 1000;
      const value = Math.min(
        1,
        t / 3.6,
        t > 7 ? 1 : 0.13 + (0.87 * done) / resources.length,
      );
      const pc = Math.floor(value * 100);
      bar.current.style.width = pc + "%";
      number.current.textContent = pc + "%";
      paint(t, value);
      if (value >= 1) {
        ready ??= t;
        const open = smooth(0.12, 0.7, t - ready);
        // Uneven, pixel-stepped columns reveal the dawn.
        if (open > 0) {
          const points = ["0% 0%", "100% 0%"];
          for (let i = 19; i >= 0; i--) {
            const y =
              (Math.round(
                48 *
                  (1 -
                    open -
                    Math.sin(open * Math.PI) *
                      (0.07 * Math.sin(i * 2) + 0.13 * Math.cos(i * 0.31))),
              ) /
                48) *
              100;
            points.push(i * 5 + 5 + "% " + y + "%", i * 5 + "% " + y + "%");
          }
          node.style.clipPath = "polygon(" + points.join(",") + ")";
        }
        if (open >= 1) {
          finish();
          return;
        }
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      node.close();
    };
  }, [finish]);
  return (
    <dialog
      id="intro"
      ref={veil}
      aria-label="The Climb, loading"
      onCancel={finish}
    >
      <canvas ref={scene} aria-hidden="true" />
      <div className="mast">
        <span>YASH NIMSE</span>
        <canvas ref={title} aria-label="The Climb" />
      </div>
      <div className="boarding">
        <div>
          Ascending to base camp <span ref={number}>0%</span>
        </div>
        <div className="track">
          <div ref={bar} />
        </div>
        <button onClick={finish}>
          Skip intro <span>»</span>
        </button>
      </div>
    </dialog>
  );
}
