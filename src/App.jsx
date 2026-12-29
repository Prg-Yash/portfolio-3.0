import { useCallback, useState } from "react";
import { projects, trail } from "./content";
import { useClimb, useTrailControls } from "./useClimb";
import Scenery from "./components/Scenery";
import Checkpoint from "./components/Checkpoint";
import { Header, Footer } from "./components/Hud";
import TrailDialog from "./components/TrailDialog";

export default function App() {
  const [dialog, setDialog] = useState(null);
  const [index, setIndex] = useState(0);
  const [year, setYear] = useState(0);
  const climb = useClimb(Boolean(dialog));
  const cycle = useCallback(
    (d) => setIndex((i) => (i + d + projects.length) % projects.length),
    [],
  );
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
          index={index}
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
          project={projects[index]}
          close={() => setDialog(null)}
        />
      )}
    </>
  );
}
