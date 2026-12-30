import { FlagNote } from "./FlagNote";
import { Contact } from "../components/Checkpoint";
import { useRef, useLayoutEffect, useState } from "react";
import { runGame, formatTime, snapshot } from "./controller";
import { startRun } from "./physics";
import { gems } from "./course";
import { drawLogo } from "../game/logo";
import { SoundIcon, ClockIcon } from "../components/Icons";
import "./game.css";

function Heart({ full }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 15 13">
      <path
        fill="#130e26"
        d="M2 0h4v1h3V0h4v2h2v5h-2v2h-2v2H9v2H6v-2H4V9H2V7H0V2h2Z"
      />
      <path
        fill={full ? "#fa4254" : "#665370"}
        d="M2 1h4v2h3V1h4v2h1v3h-2v2h-2v2H8v1H7v-1H5V8H3V6H1V3h1Z"
      />
      {full && <path fill="#ffbba9" d="M3 2h2v1H4v1H3v1H2V3h1Z" />}
    </svg>
  );
}
function Gem() {
  return (
    <svg viewBox="0 0 14 12" aria-label="Crystals">
      <path
        fill="#6dfaff"
        d="M3 0h8v1h1v2h2v2h-2v2h-2v2H8v2H6V9H4V7H2V5H0V3h2V1h1Z"
      />
      <path fill="#009ccf" d="M1 4h4l2 7zm8 0h4l-6 7Z" />
      <path fill="white" d="M3 1h3v1H4v1H2V2h1Z" />
    </svg>
  );
}
function Star() {
  return (
    <svg viewBox="0 0 13 13" aria-label="Stars">
      <path
        fill="#ffc135"
        d="M6 0h1v2h1v2h5v2h-2v2H9v1h1v3H8v-1H5v1H3V9h1V8H2V6H0V4h5V2h1Z"
      />
      <path fill="#fff39a" d="M6 3h1v3H4V5h2Z" />
    </svg>
  );
}
function GameTitle({ best }) {
  const canvas = useRef();
  useLayoutEffect(() => {
    drawLogo(canvas.current, "SUMMIT RUSH");
  }, []);
  return (
    <div className="race-title">
      <canvas ref={canvas} aria-label="Summit Rush" role="img" />
      <div>Reach the summit. Collect all 4 stars.</div>
      {best > 0 && <small>Race your ghost · {formatTime(best)}</small>}
    </div>
  );
}
function Menu({ info, command, exit }) {
  const won = info.mode === "won",
    out = info.mode === "out";
  const ref = useRef();
  useLayoutEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [info.mode]);
  return (
    <div className={"race-veil " + (won ? "victory" : "")}>
      <section
        className="race-menu"
        role="dialog"
        aria-label="Game menu"
        aria-modal="true"
      >
        <div className="race-kicker">
          {won ? "04 / SUMMIT CAMP" : "SUMMIT RUSH"}
        </div>
        <h2>
          {won ? "Summit reached!" : out ? "Out of hearts" : "Game paused"}
        </h2>
        {won ? (
          <>
            <div className="finish-stars">
              {[1, 2, 3, 4].map((n) => (
                <i key={n} style={{ opacity: n > info.stars ? 0.23 : 1 }}>
                  <Star />
                </i>
              ))}
            </div>
            <p>
              {info.deaths === 0 ? "Flawless climb!" : info.deaths + " falls"} ·{" "}
              {info.crystals} / {gems} crystals
            </p>
            <p>
              {info.newBest ? "New best!" : "Time"} {info.time}{" "}
              {!info.newBest && " · Best " + formatTime(info.best)}
            </p>
            <div className="finish-contact">
              <Contact compact />
            </div>
          </>
        ) : out ? (
          <p>
            Pick up at your last flag with three hearts and a 10 second penalty.
          </p>
        ) : (
          <>
            <p>
              Move with A / D or ← / →. Hold Space, W or ↑ for a longer jump.
              Hold S or ↓ to duck or drop faster.
            </p>
            <p>
              Red flags save your climb. Every 10 crystals restores a heart.
              Find a gold star on each stretch.
            </p>
          </>
        )}
        <button
          ref={ref}
          className="pixel orange"
          onClick={() => command(won ? "restart" : out ? "retry" : "pause")}
        >
          {won ? "Race your ghost" : out ? "Retry from flag" : "Resume"}
        </button>
        {!won && (
          <button className="pixel pale" onClick={() => command("restart")}>
            Restart run
          </button>
        )}
        <button className="back-trail" onClick={exit}>
          Back to portfolio
        </button>
      </section>
    </div>
  );
}
function KeyPad({ controller }) {
  const release = (e) => {
    e.currentTarget.classList.remove("held");
    controller.current?.release(e.pointerId);
  };
  return (
    <div className="game-pad">
      {["left", "right", "down", "jump"].map((action, i) => (
        <button
          key={action}
          className={"pixel " + (i === 3 ? "orange" : "pale")}
          aria-label={["Move left", "Move right", "Duck or drop", "Jump"][i]}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.classList.add("held");
            controller.current.press(e.pointerId, action);
          }}
          onPointerCancel={release}
          onPointerUp={release}
          onLostPointerCapture={release}
        >
          <svg
            viewBox="0 0 20 20"
            style={{ transform: "rotate(" + [-90, 90, 180, 0][i] + "deg)" }}
          >
            <path d="M8 1h4v3h3v3h3v4h-6v7H8v-7H2V7h3V4h3Z" />
          </svg>
        </button>
      ))}
    </div>
  );
}
export default function Game({ climb, exit }) {
  const root = useRef(),
    meter = useRef(),
    controller = useRef();
  const [info, setInfo] = useState(() => snapshot(startRun(), 0));
  const { sound, setSound } = climb;
  const command = (name) => controller.current?.command(name);
  useLayoutEffect(() => {
    const el = root.current;
    const opener = document.activeElement;
    document.body.classList.add("playing");
    controller.current = runGame({
      world: climb.scenery.current,
      forest: climb.forest.current,
      fire: climb.fire.current,
      meter: meter.current,
      root: el,
      update: setInfo,
      sound,
    });
    return () => {
      controller.current.dispose();
      document.body.classList.remove("playing");
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  const menu = ["paused", "out", "won"].includes(info.mode);
  return (
    <div
      className="race"
      ref={root}
      tabIndex={-1}
      aria-label="Summit Rush game"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div inert={menu || info.mode === "checkpoint"}>
        <button
          className="pixel pale race-exit"
          onClick={exit}
          aria-label="Back to portfolio"
        >
          <svg aria-hidden="true" viewBox="0 0 18 16">
            <path d="M8 0h2v4H7v2h10v4H7v2h3v4H8v-2H5v-2H3v-2H1V6h2V4h2V2h3z" />
          </svg>
          <span>Back to portfolio</span>
        </button>
        <div inert={info.mode === "celebrate"}>
          <div className="race-bar">
            <div className="race-stats hud-board">
              <span aria-label={info.hearts + " hearts"} className="hearts">
                {[1, 2, 3].map((i) => (
                  <Heart key={i} full={i <= info.hearts} />
                ))}
              </span>
              <span>
                <Gem />
                {info.crystals}
              </span>
              <span>
                <Star />
                {info.stars}/4
              </span>
            </div>
            <div className="race-route">
              <div>
                {info.checkpoint < 4
                  ? "0" +
                    (info.mode === "checkpoint"
                      ? info.checkpoint
                      : info.checkpoint + 1) +
                    "  /  "
                  : ""}
                {info.area}
              </div>
              <div className="race-line">
                <b ref={meter} />
                {[0, 1, 2, 3, 4].map((n) => (
                  <i key={n} className={n <= info.checkpoint ? "lit" : ""} />
                ))}
              </div>
            </div>
            <div className="race-buttons">
              <div className="race-time hud-board">
                <ClockIcon />
                {info.time}
              </div>
              <button
                className="pixel pale square"
                id="game-audio"
                title="Sound"
                aria-pressed={sound}
                aria-label={sound ? "Mute game" : "Turn sound on"}
                onClick={() => {
                  setSound(!sound);
                  controller.current.sound(!sound);
                }}
              >
                <SoundIcon />
              </button>
              <button
                className="pixel pale square"
                aria-label="Pause game"
                title="Pause game (Esc)"
                onClick={() => command("pause")}
              >
                <svg viewBox="0 0 18 18">
                  <path d="M3 2h4v14H3zM11 2h4v14h-4z" />
                </svg>
              </button>
            </div>
          </div>
          {info.mode === "ready" && <GameTitle best={info.best} />}
          <div className="race-tip" aria-live="polite">
            {info.tip}
          </div>
          <div className="race-help">
            <span>
              <kbd>A</kbd>
              <kbd>D</kbd> or <kbd>←</kbd>
              <kbd>→</kbd> Move
            </span>
            <span>
              <kbd>Space</kbd> / <kbd>W</kbd> Jump
            </span>
            <span>
              <kbd>S</kbd> Duck
            </span>
            <span>
              <kbd>Esc</kbd> Pause
            </span>
          </div>
          <KeyPad controller={controller} />
        </div>
      </div>
      {info.mode === "checkpoint" && (
        <FlagNote
          checkpoint={info.checkpoint}
          onContinue={() => command("continue")}
          exit={exit}
        />
      )}
      {menu && <Menu info={info} command={command} exit={exit} />}
    </div>
  );
}
