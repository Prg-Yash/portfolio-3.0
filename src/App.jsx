import Game from "./arcade/Game";
import Intro from "./components/Intro";
import { useCallback, useMemo, useState } from "react";
import { projects, trail } from "./content";
import { useClimb, useTrailControls } from "./useClimb";
import Scenery from "./components/Scenery";
import Checkpoint from "./components/Checkpoint";
import { Header, Footer } from "./components/Hud";
import TrailDialog from "./components/TrailDialog";

export default function App() {
  const [intro, setIntro] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const finish = useCallback(() => setIntro(false), []);
  const [playing, setPlaying] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [sector, setSector] = useState("ALL");
  const [index, setIndex] = useState(0);
  const [year, setYear] = useState(0);

  const filteredProjects = useMemo(
    () =>
      sector === "ALL" ? projects : projects.filter((p) => p.sector === sector),
    [sector],
  );
  const safeIndex =
    filteredProjects.length > 0 ? index % filteredProjects.length : 0;

  // Keep global project index in sync for hiker checkpoint animation cues.
  const activeProject = filteredProjects[safeIndex] || projects[0];
  const globalProjectIndex = Math.max(
    0,
    projects.findIndex((p) => p.id === activeProject.id),
  );

  const climb = useClimb(
    playing || Boolean(dialog),
    globalProjectIndex,
    year,
  );

  const changeSector = useCallback((next) => {
    setSector(next);
    setIndex(0);
  }, []);

  const cycle = useCallback(
    (d) =>
      setIndex(
        (i) => (i + d + filteredProjects.length) % filteredProjects.length,
      ),
    [filteredProjects.length],
  );

  const selectProject = useCallback((projectId) => {
    const pos = projects.findIndex((p) => p.id === projectId);
    if (pos >= 0) {
      setSector("ALL");
      setIndex(pos);
      setDialog("project");
    }
  }, []);

  const showMap = useCallback(() => setDialog("map"), []);
  useTrailControls({
    paused: playing || intro || Boolean(dialog),
    advance: climb.advance,
    showMap,
    cycle,
  });
  const stop = trail[climb.stop];

  return (
    <>
      {intro && <Intro finish={finish} />}
      <Scenery climb={climb} />
      {playing && <Game climb={climb} exit={() => setPlaying(false)} />}
      <div className="portfolio" inert={playing} hidden={playing}>
        <Header climb={climb} showMap={showMap} play={() => setPlaying(true)} />
        <main>
          <Checkpoint
            key={climb.stop}
            climb={climb}
            open={setDialog}
            sector={sector}
            setSector={changeSector}
            projects={filteredProjects}
            index={safeIndex}
            cycle={cycle}
            year={year}
            setYear={setYear}
          />
        </main>
        <Footer climb={climb} />
        <div className="sr" aria-live="polite">
          {stop.place}, {stop.name}, {stop.height} metres
        </div>
      </div>
      {dialog && (
        <TrailDialog
          replay={() => {
            setDialog(null);
            climb.travel(0, true);
            setIntro(true);
          }}
          type={dialog}
          climb={climb}
          project={activeProject}
          projectIndex={safeIndex}
          projectCount={filteredProjects.length}
          cycle={cycle}
          selectProject={selectProject}
          open={setDialog}
          close={() => setDialog(null)}
        />
      )}
    </>
  );
}
