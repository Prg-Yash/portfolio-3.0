import { useLayoutEffect, useEffect, useState, useRef } from "react";
import { gsap } from "gsap";
import { drawLogo } from "../game/logo";
import { trail, journey, email, socialLinks, projects } from "../content";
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
      <div className="role">Full-stack Developer</div>
      <button className="pixel orange" id="begin" onClick={begin}>
        <PlayIcon />
        Start Climb
      </button>
    </>
  );
}
function About({ open }) {
  return (
    <>
      <h2>Hey, I’m Yash!</h2>
      <p>
        I’m a full-stack developer from Mumbai and co-founder of{" "}
        <a href="https://devally.in/" target="_blank" rel="noopener">
          DevAlly
        </a>
        . I build web apps, mobile experiences and AI tools. Between projects, I
        study computer engineering at SIES GST.
      </p>
      <div className="stats">
        <span>
          <b>5+</b>Years building
        </span>
        <span>
          <b>25+</b>Client projects
        </span>
        <span>
          <b>5×</b>Hackathon wins
        </span>
      </div>
      <button className="pixel small orange" onClick={() => open("skills")}>
        Open my toolkit
      </button>
    </>
  );
}
function Work({ open, cycle, index, reduced }) {
  const project = projects[index],
    card = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const tween = gsap.fromTo(
      card.current,
      { opacity: 0.25 },
      { opacity: 1, duration: 0.26 },
    );
    return () => tween.kill();
  }, [index, reduced]);
  const details = () => open("project");
  return (
    <>
      <h2>Selected work</h2>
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
        {index + 1} / {projects.length} · {project.category}
      </div>
      <button className="pixel orange small" onClick={details}>
        View project
      </button>
    </>
  );
}
function Experience({ year, setYear }) {
  const [heading, story] = journey[year];
  return (
    <>
      <h2>My journey</h2>
      <div id="years">
        {journey.map(([label], i) => (
          <button
            key={label}
            aria-pressed={i === year}
            onClick={() => setYear(i)}
          >
            {2023 + i}
          </button>
        ))}
      </div>
      <div id="story" aria-live="polite">
        <h3>{heading}</h3>
        <p>{story}</p>
      </div>
    </>
  );
}
function Contact() {
  const mail = useRef(null),
    timer = useRef();
  const [message, setMessage] = useState("Copy email");
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email copied!");
    } catch {
      if (!mail.current) return;
      const selection = getSelection(),
        range = document.createRange();
      range.selectNodeContents(mail.current);
      selection.removeAllRanges();
      selection.addRange(range);
      setMessage("Email selected");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage("Copy email"), 2100);
  }
  return (
    <>
      <h2>Let’s build together.</h2>
      <a className="mail" ref={mail} href={"mailto:" + email}>
        {email}
      </a>
      <button className="pixel small orange" onClick={copy} aria-live="polite">
        {message}
      </button>
      <div className="socials">
        {socialLinks.map(([label, url]) => (
          <a key={label} href={url}>
            {label}
          </a>
        ))}
      </div>
    </>
  );
}
const ids = ["home", "about", "work", "history", "contact"];
export default function Checkpoint({
  climb,
  open,
  index,
  cycle,
  year,
  setYear,
}) {
  const { stop, moving, reduced, advance } = climb;
  const panel = useRef(null);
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
        <Work open={open} cycle={cycle} index={index} reduced={reduced} />
      )}
      {stop === 3 && <Experience year={year} setYear={setYear} />}
      {stop === 4 && <Contact />}
    </section>
  );
}
