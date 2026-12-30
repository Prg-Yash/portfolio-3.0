import { gsap } from "gsap";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";

// Keep panel transitions in time with real-time canvas motion on slow frames.
gsap.ticker.lagSmoothing(0);
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
