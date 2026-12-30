import { useEffect, useState } from "react";
import { trail } from "../content";
import { lastStop } from "../game/route";
import { MapIcon, SoundIcon, ExpandIcon, PeakIcon, ClockIcon } from "./Icons";

export function Header({ climb, showMap, play }) {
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
      <div className="actions">
        <button className="pixel pale" id="map" onClick={showMap}>
          <MapIcon />
          Trail Map
        </button>
        <button className="pixel game-entry" onClick={play}>
          <svg aria-hidden="true" viewBox="0 0 26 20">
            <path d="M4 2h6v2h6V2h6v3h2v4h1v9h-6v-2h-2v-2H9v2H7v2H1V9h1V5h2Z" />
            <path fill="#fff5cc" d="M6 6h2v2h2v2H8v2H6v-2H4V8h2Z" />
            <path fill="#ef6543" d="M19 6h3v3h-3Z" />
            <path fill="#62ede2" d="M15 9h3v3h-3Z" />
          </svg>
          Game Mode
        </button>
      </div>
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
