import { useLayoutEffect, useEffect, useState, useRef } from "react";
import { gsap } from "gsap";
import { drawLogo } from "../game/logo";
import {
  about,
  trail,
  eras,
  milestones,
  contact,
  socialLinks,
  projects as allProjects,
} from "../content";
import { PlayIcon } from "./Icons";

function Home({ begin }) {
  const title = useRef(null);
  useLayoutEffect(() => {
    drawLogo(title.current);
  }, []);
  return (
    <>
      <h1 aria-label="Yash Nimse">
        <canvas ref={title} id="name" />
      </h1>
      <div className="role">{about.role}</div>
      <button className="pixel orange" id="begin" onClick={begin}>
        <PlayIcon />
        Start Climb
      </button>
    </>
  );
}

export function About({ open }) {
  const body = (
    <>
      <p className="bio-lead">{about.paragraphs[0]}</p>
      <div className="stats">
        {about.stats.map(([num, label]) => (
          <span key={label}>
            <b>{num}</b>
            {label}
          </span>
        ))}
      </div>
      <div className="meta-strip">
        {about.highlights.map((item) => (
          <div className="meta-row" key={item.label}>
            <span className="meta-k">{item.label}</span>
            <span className="meta-v">
              {item.url ? (
                <a href={item.url} target="_blank" rel="noopener">
                  {item.value}
                </a>
              ) : (
                item.value
              )}
            </span>
          </div>
        ))}
      </div>
    </>
  );
  return (
    <>
      <div className="note-head">
        <h2>{about.greeting}</h2>
      </div>
      {open ? (
        <div className="note-body note-scroll">{body}</div>
      ) : (
        body
      )}
      {open && (
        <div className="note-actions note-foot">
          <button className="pixel small orange" onClick={() => open("skills")}>
            Open my toolkit
          </button>
          <button className="pixel small pale" onClick={() => open("about")}>
            Full bio
          </button>
        </div>
      )}
    </>
  );
}

const sectors = [
  { id: "ALL", label: "All", count: allProjects.length },
  {
    id: "PERSONAL",
    label: "Personal",
    count: allProjects.filter((p) => p.sector === "PERSONAL").length,
  },
  {
    id: "CLIENT",
    label: "Client",
    count: allProjects.filter((p) => p.sector === "CLIENT").length,
  },
];

function Work({ open, sector, setSector, projects, cycle, index, reduced }) {
  const project = projects[index] || allProjects[0],
    card = useRef(null);
  useLayoutEffect(() => {
    if (reduced || !card.current) return;
    const tween = gsap.fromTo(
      card.current,
      { opacity: 0.25 },
      { opacity: 1, duration: 0.26 },
    );
    return () => tween.kill();
  }, [index, sector, reduced]);
  const details = () => open("project");
  return (
    <>
      <div className="note-head">
        <h2>Selected work</h2>
        <div className="tabs" role="group" aria-label="Filter projects">
          {sectors.map((s) => (
            <button
              key={s.id}
              aria-pressed={sector === s.id}
              onClick={() => setSector(s.id)}
            >
              {s.label} ({s.count})
            </button>
          ))}
        </div>
      </div>
      <div className="note-body note-scroll work-body">
        <div className="gallery">
          <button
            className="pixel pale square"
            aria-label="Previous project"
            onClick={() => cycle(-1)}
          >
            ‹
          </button>
          <button
            id="project"
            ref={card}
            aria-label="Project details"
            onClick={details}
          >
            <img src={project.cover} alt={project.title + " website"} />
            <strong>{project.title}</strong>
          </button>
          <button
            className="pixel pale square"
            aria-label="Next project"
            onClick={() => cycle(1)}
          >
            ›
          </button>
        </div>
        <div id="projectsub" aria-live="polite">
          <span className="proj-meta">
            {index + 1} / {projects.length} · {project.sector} · {project.year}
          </span>
          <span className="proj-tagline">{project.category}</span>
        </div>
      </div>
      <div className="note-actions note-foot">
        <button className="pixel orange small" onClick={details}>
          View project
        </button>
        <button className="pixel pale small" onClick={() => open("archive")}>
          All works ({allProjects.length})
        </button>
      </div>
    </>
  );
}

const typeLabel = {
  education: "Education",
  win: "Win",
  hackathon: "Hackathon",
  internship: "Internship",
  leadership: "Leadership",
  venture: "Venture",
  achievement: "Achievement",
};

export function Experience({ open, year, setYear }) {
  const era = eras[year] || eras[0];
  const eraItems = milestones.filter((m) => m.era === era.id);
  const listRef = useRef(null);
  const [hasMore, setHasMore] = useState(false);

  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const check = () => {
      setHasMore(el.scrollHeight - el.clientHeight - el.scrollTop > 4);
    };
    check();
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [year]);

  return (
    <>
      <div className="note-head journey-head">
        <div className="journey-top">
          <h2>My journey</h2>
          <div id="years" className="years" role="group" aria-label="Journey eras">
            {eras.map((e, i) => (
              <button
                key={e.id}
                aria-pressed={i === year}
                onClick={() => setYear(i)}
              >
                {e.range}
              </button>
            ))}
          </div>
        </div>
        <div className="era-head">
          <h3>
            {era.name} <small>({era.fullRange})</small>
            <span className="era-tagline"> · {era.tagline}</span>
          </h3>
          <span className="era-count">{eraItems.length} milestones</span>
        </div>
      </div>
      <div className="milestone-wrap" data-more={hasMore ? "true" : "false"}>
        <ul
          className="milestone-mini note-scroll story"
          ref={listRef}
          aria-live="polite"
        >
          {eraItems.map((m) => (
            <li key={`${m.year}-${m.title}`}>
              <div className="ms-top">
                <span className={`ms-badge ms-${m.type}`}>
                  {typeLabel[m.type] || m.type}
                </span>
                <span className="ms-year">{m.year}</span>
              </div>
              <strong>{m.title}</strong>
              <span className="ms-org">
                {m.organization} · {m.location}
              </span>
              <span className="ms-hi">{m.highlight}</span>
            </li>
          ))}
        </ul>
      </div>
      {open && (
        <div className="note-actions note-foot">
          <button
            className="pixel orange small"
            onClick={() => open("timeline")}
          >
            Full timeline ({milestones.length})
          </button>
          {hasMore && <span className="scroll-hint">Scroll for more ↓</span>}
        </div>
      )}
    </>
  );
}

export function Contact({ compact = false }) {
  const mail = useRef(null),
    phoneRef = useRef(null),
    timer = useRef(),
    phoneTimer = useRef();
  const [message, setMessage] = useState("Copy email");
  const [phoneMsg, setPhoneMsg] = useState("Copy phone");
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(phoneTimer.current);
    },
    [],
  );
  async function copyValue(value, nodeRef, setLabel, resetLabel, timerRef) {
    try {
      await navigator.clipboard.writeText(value);
      setLabel("Copied!");
    } catch {
      if (!nodeRef.current) return;
      const selection = getSelection(),
        range = document.createRange();
      range.selectNodeContents(nodeRef.current);
      selection.removeAllRanges();
      selection.addRange(range);
      setLabel("Selected");
    }
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setLabel(resetLabel), 2100);
  }
  if (compact) {
    return (
      <>
        <h3>Get in touch with Yash</h3>
        <div className="contact-lines">
          <a className="mail" ref={mail} href={"mailto:" + contact.email}>
            {contact.email}
          </a>
        </div>
        <div className="note-actions">
          <button
            className="pixel small orange"
            onClick={() =>
              copyValue(contact.email, mail, setMessage, "Copy email", timer)
            }
            aria-live="polite"
          >
            {message}
          </button>
        </div>
        <div className="socials">
          {socialLinks.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noopener">
              {label}
            </a>
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      <div className="note-head">
        <h2>{contact.heading}</h2>
      </div>
      <div className="note-body note-scroll contact-body">
        <p className="contact-sub">{contact.subline}</p>
        <div className="contact-lines">
          <a className="mail" ref={mail} href={"mailto:" + contact.email}>
            {contact.email}
          </a>
          <a
            className="phone"
            ref={phoneRef}
            href={"tel:" + contact.phone.replace(/\s+/g, "")}
          >
            {contact.phone}
          </a>
        </div>
        <div className="socials">
          {socialLinks.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noopener">
              {label}
            </a>
          ))}
        </div>
        <div className="contact-foot">
          <span>{contact.location}</span>
          <span>·</span>
          <span>{contact.copyright}</span>
        </div>
      </div>
      <div className="note-actions note-foot">
        <button
          className="pixel small orange"
          onClick={() =>
            copyValue(contact.email, mail, setMessage, "Copy email", timer)
          }
          aria-live="polite"
        >
          {message}
        </button>
        <button
          className="pixel small pale"
          onClick={() =>
            copyValue(
              contact.phone,
              phoneRef,
              setPhoneMsg,
              "Copy phone",
              phoneTimer,
            )
          }
          aria-live="polite"
        >
          {phoneMsg}
        </button>
      </div>
    </>
  );
}

const ids = ["home", "about", "work", "history", "contact"];
export default function Checkpoint({
  climb,
  open,
  sector,
  setSector,
  projects,
  index,
  cycle,
  year,
  setYear,
}) {
  const { stop, moving, reduced, advance } = climb;
  const panel = climb.panel;
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    if (!moving && stop !== 0) node.focus({ preventScroll: true });
    if (reduced) return;
    const animation = gsap.fromTo(
      node,
      {
        autoAlpha: moving ? 1 : 0,
        yPercent: -50,
        xPercent: -50,
        x: 0,
        y: moving ? 0 : 17,
      },
      {
        autoAlpha: moving ? 0 : 1,
        y: moving ? -12 : 0,
        duration: moving ? 0.2 : 0.38,
        ease: "power2.out",
      },
    );
    return () => animation.revert();
  }, [stop, moving, reduced]);
  return (
    <section
      ref={panel}
      tabIndex={-1}
      id={ids[stop]}
      className={stop ? "stop note" : "stop"}
      inert={moving}
    >
      {stop > 0 && <div className="label">{trail[stop].place}</div>}
      {stop === 0 && <Home begin={() => advance(1)} />}
      {stop === 1 && <About open={open} />}
      {stop === 2 && (
        <Work
          open={open}
          sector={sector}
          setSector={setSector}
          projects={projects}
          cycle={cycle}
          index={index}
          reduced={reduced}
        />
      )}
      {stop === 3 && (
        <Experience open={open} year={year} setYear={setYear} />
      )}
      {stop === 4 && <Contact />}
    </section>
  );
}
