import { useCallback, useMemo, useState } from "react";
import { projects, trail } from "./content";
import { useClimb, useTrailControls } from "./useClimb";
import Scenery from "./components/Scenery";
import Checkpoint from "./components/Checkpoint";
import { Header, Footer } from "./components/Hud";
import TrailDialog from "./components/TrailDialog";

export default function App() {
  const [dialog, setDialog] = useState(null);
  const [sector, setSector] = useState("ALL");
  const [index, setIndex] = useState(0);
  const [year, setYear] = useState(0);
  const climb = useClimb(Boolean(dialog));

  const filteredProjects = useMemo(
    () =>
      sector === "ALL" ? projects : projects.filter((p) => p.sector === sector),
    [sector],
  );
  const safeIndex =
    filteredProjects.length > 0 ? index % filteredProjects.length : 0;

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
    paused: Boolean(dialog),
    advance: climb.advance,
    showMap,
    cycle,
  });
  const stop = trail[climb.stop];

  return (
    <>
      <Scenery climb={climb} />
      <Header climb={climb} showMap={showMap} />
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
      {dialog && (
        <TrailDialog
          type={dialog}
          climb={climb}
          project={filteredProjects[safeIndex] || projects[0]}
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
