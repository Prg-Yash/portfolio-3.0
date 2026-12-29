import { useRef, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { trail } from "../content";
import { readings } from "../game/route";

function Toolkit() {
  return (
    <>
      <div className="label">Pine Pass</div>
      <h2 id="dialog-title">My toolkit</h2>
      <h3>Web & mobile</h3>
      <p>
        React, Next.js, TypeScript, React Native, Tailwind CSS, GSAP and
        Three.js.
      </p>
      <h3>Backend & data</h3>
      <p>Node.js, Express, PostgreSQL, Prisma, Firebase, MongoDB and Neo4j.</p>
      <h3>AI & infrastructure</h3>
      <p>Python, FastAPI, Gemini, AWS, Docker and Cloudflare.</p>
    </>
  );
}
function Details({ project }) {
  return (
    <>
      <div className="label">
        {project.category} · {project.year}
      </div>
      <h2 id="dialog-title">{project.title}</h2>
      <img alt={project.title + " website"} src={project.cover} />
      <p>{project.description}</p>
      <p>
        <b>Built with</b> {project.stack}
      </p>
      <a
        target="_blank"
        rel="noopener"
        className="pixel orange small"
        href={project.url}
      >
        Visit website
      </a>
    </>
  );
}
export default function TrailDialog({ type, close, climb, project }) {
  const dialog = useRef(null),
    paper = useRef(null);
  const { travel, target, reduced } = climb;
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    const animation =
      !reduced &&
      gsap.fromTo(
        paper.current,
        { scale: 0.97, opacity: 0.4 },
        { scale: 1, opacity: 1, duration: 0.2 },
      );
    return () => {
      if (animation) animation.revert();
      node.close();
    };
  }, [reduced]);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="paper" ref={paper}>
        <button
          className="pixel pale square"
          aria-label="Close"
          id="close"
          onClick={close}
        >
          ×
        </button>
        {type === "skills" && <Toolkit />}
        {type === "project" && <Details project={project} />}
        {type === "map" && (
          <>
            <div className="label">The climb</div>
            <h2 id="dialog-title">Trail map</h2>
            {trail.map(({ name, place }, i) => (
              <button
                className={"waypoint" + (i === target ? " active" : "")}
                key={place}
                onClick={() => {
                  close();
                  travel(i, true);
                }}
              >
                <b />
                <span>
                  {name}
                  <small>{place}</small>
                </span>
                <em>{readings(i).altitude}</em>
              </button>
            ))}
          </>
        )}
      </div>
    </dialog>
  );
}
