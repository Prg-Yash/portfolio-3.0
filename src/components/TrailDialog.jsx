import { useRef, useLayoutEffect, useState, useMemo } from "react";
import { gsap } from "gsap";
import {
  about,
  trail,
  skillCategories,
  skills,
  skillConnections,
  extraTechnologies,
  projects,
  eras,
  milestones,
} from "../content";
import { readings } from "../game/route";

const skillById = Object.fromEntries(skills.map((s) => [s.id, s]));

function FullBio({ open }) {
  return (
    <>
      <div className="label">Pine Pass · About</div>
      <h2 id="dialog-title">About Yash Nimse</h2>
      {about.paragraphs.map((text, i) => (
        <p key={i}>{text}</p>
      ))}
      <div className="stats dialog-stats">
        {about.stats.map(([num, label]) => (
          <span key={label}>
            <b>{num}</b>
            {label}
          </span>
        ))}
      </div>
      <h3>Snapshot</h3>
      <ul className="dialog-list">
        {about.highlights.map((item) => (
          <li key={item.label}>
            <b>{item.label}:</b>{" "}
            {item.url ? (
              <a href={item.url} target="_blank" rel="noopener">
                {item.value}
              </a>
            ) : (
              item.value
            )}
          </li>
        ))}
      </ul>
      <div className="dialog-actions">
        <button className="pixel orange small" onClick={() => open("skills")}>
          Open my toolkit
        </button>
        <button className="pixel pale small" onClick={() => open("timeline")}>
          Full timeline
        </button>
      </div>
    </>
  );
}

function Toolkit() {
  const [cat, setCat] = useState("ALL");
  const activeMeta =
    skillCategories.find((c) => c.id === cat) || skillCategories[0];
  const shown = useMemo(
    () => (cat === "ALL" ? skills : skills.filter((s) => s.category === cat)),
    [cat],
  );
  return (
    <>
      <div className="label">Pine Pass · Skills</div>
      <h2 id="dialog-title">My toolkit</h2>
      <div className="tabs dialog-tabs" role="group" aria-label="Skill category">
        {skillCategories.map((c) => {
          const count =
            c.id === "ALL"
              ? skills.length
              : skills.filter((s) => s.category === c.id).length;
          return (
            <button
              key={c.id}
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
            >
              {c.label} ({count})
            </button>
          );
        })}
      </div>
      <p className="cat-desc">{activeMeta.description}</p>
      <div className="skill-list">
        {shown.map((skill) => {
          const related = skillConnections
            .filter(([a, b]) => a === skill.id || b === skill.id)
            .map(([a, b]) => skillById[a === skill.id ? b : a]?.name)
            .filter(Boolean);
          return (
            <article className="skill-card" key={skill.id}>
              <div className="skill-head">
                <strong>{skill.name}</strong>
                <span className="skill-cat">{skill.category}</span>
                <span className="skill-pct">{skill.level}%</span>
              </div>
              <div className="skill-bar" aria-hidden="true">
                <i style={{ width: `${skill.level}%` }} />
              </div>
              <p>{skill.description}</p>
              {related.length > 0 && (
                <div className="chip-row">
                  <span className="chip-label">Used with:</span>
                  {related.map((name) => (
                    <span className="chip" key={name}>
                      {name}
                    </span>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
      <div className="extra-stack">
        <h3>Also worked with</h3>
        <div className="chip-row">
          {extraTechnologies.map((tech) => (
            <span className="chip" key={tech}>
              {tech}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

function Details({ project, projectIndex, projectCount, cycle, open }) {
  return (
    <>
      <div className="label">
        {project.sector} · {project.year} · {projectIndex + 1} / {projectCount}
      </div>
      <h2 id="dialog-title">{project.title}</h2>
      <p className="dialog-subtitle">{project.category}</p>
      <img alt={project.title + " website"} src={project.cover} />
      <p>{project.description}</p>
      <div className="chip-row stack-chips">
        {project.tags.map((tag) => (
          <span className="chip" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <div className="dialog-actions">
        {project.url ? (
          <a
            target="_blank"
            rel="noopener"
            className="pixel orange small"
            href={project.url}
          >
            Visit website
          </a>
        ) : (
          <span className="status-pill">Live link coming soon</span>
        )}
        <button className="pixel pale small" onClick={() => open("archive")}>
          All works ({projects.length})
        </button>
        {projectCount > 1 && (
          <div className="dialog-pager">
            <button
              className="pixel pale square"
              aria-label="Previous project"
              onClick={() => cycle(-1)}
            >
              ‹
            </button>
            <button
              className="pixel pale square"
              aria-label="Next project"
              onClick={() => cycle(1)}
            >
              ›
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function Archive({ selectProject }) {
  const [filter, setFilter] = useState("ALL");
  const shown = useMemo(
    () =>
      filter === "ALL" ? projects : projects.filter((p) => p.sector === filter),
    [filter],
  );
  const personalCount = projects.filter((p) => p.sector === "PERSONAL").length;
  const clientCount = projects.filter((p) => p.sector === "CLIENT").length;
  return (
    <>
      <div className="label">Glacier Lake · Complete Archive</div>
      <h2 id="dialog-title">All works ({projects.length})</h2>
      <div className="tabs dialog-tabs" role="group" aria-label="Filter archive">
        <button aria-pressed={filter === "ALL"} onClick={() => setFilter("ALL")}>
          All ({projects.length})
        </button>
        <button
          aria-pressed={filter === "PERSONAL"}
          onClick={() => setFilter("PERSONAL")}
        >
          Personal ({personalCount})
        </button>
        <button
          aria-pressed={filter === "CLIENT"}
          onClick={() => setFilter("CLIENT")}
        >
          Client ({clientCount})
        </button>
      </div>
      <div className="archive-grid">
        {shown.map((p) => (
          <button
            className="archive-card"
            key={p.id}
            onClick={() => selectProject(p.id)}
          >
            <img src={p.cover} alt={p.title} loading="lazy" />
            <div className="archive-body">
              <div className="archive-meta">
                <span>{p.sector}</span>
                <span>{p.year}</span>
              </div>
              <strong>{p.title}</strong>
              <span className="archive-sub">{p.category}</span>
            </div>
          </button>
        ))}
      </div>
    </>
  );
}

const timelineFilters = [
  { id: "ALL", label: "All" },
  { id: "hackathon", label: "Hackathons" },
  { id: "win", label: "Wins" },
  { id: "internship", label: "Internships" },
  { id: "leadership", label: "Leadership" },
  { id: "venture", label: "Ventures" },
  { id: "education", label: "Education" },
  { id: "achievement", label: "Achievements" },
];

function FullTimeline() {
  const [type, setType] = useState("ALL");
  const activeEras = eras
    .map((era) => ({
      ...era,
      items: milestones.filter(
        (m) => m.era === era.id && (type === "ALL" || m.type === type),
      ),
    }))
    .filter((era) => era.items.length > 0);
  return (
    <>
      <div className="label">Sunset Ridge · Complete Journey</div>
      <h2 id="dialog-title">Full timeline ({milestones.length})</h2>
      <div
        className="tabs dialog-tabs"
        role="group"
        aria-label="Filter milestones"
      >
        {timelineFilters.map((f) => {
          const count =
            f.id === "ALL"
              ? milestones.length
              : milestones.filter((m) => m.type === f.id).length;
          return (
            <button
              key={f.id}
              aria-pressed={type === f.id}
              onClick={() => setType(f.id)}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </div>
      <div className="timeline-full">
        {activeEras.map((era) => (
          <section className="era-group" key={era.id}>
            <div className="era-group-head">
              <h3>
                {era.name} <small>{era.fullRange}</small>
              </h3>
              <span>{era.tagline}</span>
            </div>
            <ul className="timeline-list">
              {era.items.map((m) => (
                <li className="timeline-item" key={`${m.year}-${m.title}`}>
                  <div className="ms-top">
                    <span className={`ms-badge ms-${m.type}`}>{m.type}</span>
                    <span className="ms-year">{m.year}</span>
                  </div>
                  <strong>{m.title}</strong>
                  <div className="ms-org">
                    {m.organization} · {m.location}
                  </div>
                  <p>{m.description}</p>
                  <div className="ms-hi">{m.highlight}</div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

export default function TrailDialog({
  type,
  close,
  climb,
  project,
  projectIndex,
  projectCount,
  cycle,
  selectProject,
  open,
  replay,
}) {
  const dialog = useRef(null),
    paper = useRef(null);
  const { travel, target, reduced } = climb;
  const wide = type === "skills" || type === "archive" || type === "timeline";
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node.open) node.showModal();
    const animation =
      !reduced &&
      gsap.fromTo(
        paper.current,
        { scale: 0.97, opacity: 0.4 },
        { scale: 1, opacity: 1, duration: 0.2 },
      );
    return () => {
      if (animation) animation.revert();
    };
  }, [type, reduced]);
  useLayoutEffect(() => {
    const node = dialog.current;
    return () => {
      if (node.open) node.close();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className={wide ? "wide" : undefined}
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
        {type === "about" && <FullBio open={open} />}
        {type === "skills" && <Toolkit />}
        {type === "project" && (
          <Details
            project={project}
            projectIndex={projectIndex}
            projectCount={projectCount}
            cycle={cycle}
            open={open}
          />
        )}
        {type === "archive" && <Archive selectProject={selectProject} />}
        {type === "timeline" && <FullTimeline />}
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
                  travel(i, false);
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
            {replay && (
              <button className="replay" onClick={replay}>
                ▶ Replay intro
              </button>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
