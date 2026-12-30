export default function Scenery({ climb }) {
  const greeting =
    (!climb.moving &&
      [
        null,
        null,
        "Look through the binoculars",
        "Take a sunset photo",
        "Celebrate at camp",
      ][climb.stop]) ||
    "Say hi to the hiker";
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
        <canvas id="sky" ref={climb.sky} />
        <canvas id="land" ref={climb.canvas} />
        <div id="shade" />
      </div>
      <canvas id="actor" ref={climb.actor} aria-hidden="true" />
      <button
        id="greet"
        aria-label={greeting}
        title={greeting}
        ref={climb.hit}
        onClick={climb.greet}
      />
      {climb.stop === 4 && !climb.moving && (
        <button
          id="stoke"
          title="Stoke the fire"
          aria-label="Stoke the fire"
          onClick={climb.stoke}
        />
      )}
      <audio ref={climb.forest} loop preload="none" src="./art/forest.mp3" />
      <audio ref={climb.fire} loop preload="none" src="./art/fire.mp3" />
    </>
  );
}
