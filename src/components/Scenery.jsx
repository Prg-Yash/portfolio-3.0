export default function Scenery({ climb }) {
  return (
    <>
      <div id="world" aria-hidden="true">
        <div id="skies" ref={climb.skies}>
          {["dawn", "day", "evening", "summit"].map((name) => (
            <picture key={name}>
              <source
                media="(max-aspect-ratio: 1/1)"
                srcSet={"./art/" + name + "-mobile.webp"}
              />
              <img
                src={"./art/" + name + ".webp"}
                fetchPriority={name === "dawn" ? "high" : "auto"}
                alt=""
              />
            </picture>
          ))}
        </div>
        <canvas id="land" ref={climb.canvas} />
        <div id="shade" />
      </div>
      <audio ref={climb.forest} loop preload="none" src="./art/forest.mp3" />
      <audio ref={climb.fire} loop preload="none" src="./art/fire.mp3" />
    </>
  );
}
