import { useLayoutEffect, useRef, useState } from "react";
import { About, Experience } from "../components/Checkpoint";
import { projects, trail, eras } from "../content";

function ProjectBook() {
  const [index, setIndex] = useState(0);
  const project = projects[index];
  const change = (offset) =>
    setIndex((i) => (i + offset + projects.length) % projects.length);
  return (
    <>
      <h2>Selected work</h2>
      <div className="project-strip">
        <button
          className="pixel pale square"
          aria-label="Previous project"
          onClick={() => change(-1)}
        >
          ‹
        </button>
        {project.url ? (
          <a
            href={project.url}
            target="_blank"
            rel="noopener"
            aria-label={"Visit " + project.title}
          >
            <img src={project.cover} alt={project.title + " website"} />
          </a>
        ) : (
          <img src={project.cover} alt={project.title + " website"} />
        )}
        <button
          className="pixel pale square"
          aria-label="Next project"
          onClick={() => change(1)}
        >
          ›
        </button>
      </div>
      <div aria-live="polite" className="project-caption">
        <h3>
          {project.url ? (
            <a href={project.url} target="_blank" rel="noopener">
              {project.title} ↗
            </a>
          ) : (
            project.title
          )}{" "}
          <small>
            {index + 1} / {projects.length}
          </small>
        </h3>
        <p>{project.description}</p>
      </div>
    </>
  );
}

export function FlagNote({ checkpoint, onContinue, exit }) {
  const [year, setYear] = useState(eras.length - 1);
  const button = useRef(null);
  useLayoutEffect(() => {
    button.current?.focus({ preventScroll: true });
  }, []);
  const stop = trail[checkpoint];
  return (
    <div className="race-veil at-flag">
      <section
        className="race-menu flag-note"
        aria-modal="true"
        role="dialog"
        aria-label={stop.name + " at " + stop.place}
      >
        <div className="flag-ribbon">
          <svg viewBox="0 0 18 18" aria-hidden="true">
            <path fill="#ffdd81" d="M2 1H4V17H2Z" />
            <path fill="#ff5630" d="M4 2H11V3H16V11H10V10H4Z" />
            <path fill="#fff9cd" d="M5 8L8 4L10 7L12 5L15 9H12L10 8L8 6L7 8Z" />
          </svg>
          {String(checkpoint).padStart(2, "0")} · {stop.place}
        </div>
        <div className="flag-body" tabIndex={0}>
          {checkpoint === 1 && <About />}
          {checkpoint === 2 && <ProjectBook />}
          {checkpoint === 3 && <Experience year={year} setYear={setYear} />}
        </div>
        <div className="flag-actions">
          <button className="pixel orange" ref={button} onClick={onContinue}>
            Continue climb <span aria-hidden="true">›</span>
          </button>
          <button className="back-trail" onClick={exit}>
            Back to portfolio
          </button>
        </div>
      </section>
    </div>
  );
}
