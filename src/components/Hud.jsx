import { useEffect, useState } from "react";
import { trail } from "../content";
import { lastStop } from "../game/route";
import { MapIcon, SoundIcon, ExpandIcon, PeakIcon, ClockIcon } from "./Icons";

export function Header({ climb, showMap }) {
  const { sound, setSound } = climb;
  const [available, setAvailable] = useState(document.fullscreenEnabled);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const update = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setAvailable(false);
    }
  }
  return (
    <header>
      <button className="pixel pale" id="map" onClick={showMap}>
        <MapIcon />
        Trail Map
      </button>
      <div className="actions">
        <button
          className="pixel pale square"
          id="audio"
          onClick={() => setSound(!sound)}
          aria-label={sound ? "Mute sound" : "Turn sound on"}
          aria-pressed={sound}
          title="Sound"
        >
          <SoundIcon />
        </button>
        {available && (
          <button
            className="pixel pale square"
            id="expand"
            onClick={toggle}
            aria-label={full ? "Exit fullscreen" : "Enter fullscreen"}
            title="Fullscreen"
          >
            <ExpandIcon />
          </button>
        )}
      </div>
    </header>
  );
}

export function Footer({ climb }) {
  const { altitude, clock, stop, moving, advance, travel } = climb;
  const last = stop === lastStop;
  const button = last
    ? "Restart"
    : stop === 3
      ? "Summit"
      : trail[stop + 1].name;
  return (
    <footer>
      <div id="level">
        <PeakIcon />
        <span ref={altitude} />
        <i />
        <ClockIcon />
        <time ref={clock} />
      </div>
      {!moving &&
        (stop === 0 ? (
          <div id="hint">
            Scroll or use <kbd>←</kbd>
            <kbd>→</kbd> to move
          </div>
        ) : (
          <div id="controls">
            <button
              className="pixel pale square"
              aria-label="Previous checkpoint"
              onClick={() => advance(-1)}
            >
              ‹
            </button>
            <button
              id="ahead"
              className="pixel orange small"
              onClick={() => (last ? travel(0, false) : advance(1))}
              aria-label={
                last ? "Restart climb" : "Continue to " + trail[stop + 1].name
              }
            >
              {button}
            </button>
          </div>
        ))}
    </footer>
  );
}
