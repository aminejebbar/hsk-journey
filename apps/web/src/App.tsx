import { useEffect, useState } from "react";
import { unlockAudio } from "./audio/player";
import { lesson } from "./content/lessons";
import { SceneEngine } from "./engine/SceneEngine";
import { ToneGame } from "./game/ToneGame";

type Mode = "lesson" | "game";

function modeFromHash(): Mode {
  return typeof window !== "undefined" && window.location.hash === "#game" ? "game" : "lesson";
}

export function App() {
  const [mode, setMode] = useState<Mode>(modeFromHash);

  useEffect(() => {
    const onHashChange = () => setMode(modeFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div className="app-shell" onPointerDownCapture={() => unlockAudio()}>
      <header className="app-header">
        <h1 className="app-title">HSK Journey</h1>
        <p className="app-subtitle">Chapter 1 · Beijing, first sounds</p>
        <nav className="app-nav" aria-label="Modes">
          <a
            className={`button button-small${mode === "lesson" ? " button-primary" : ""}`}
            href="#lesson"
            aria-current={mode === "lesson" ? "page" : undefined}
          >
            Lesson
          </a>
          <a
            className={`button button-small${mode === "game" ? " button-primary" : ""}`}
            href="#game"
            aria-current={mode === "game" ? "page" : undefined}
          >
            Tone game
          </a>
        </nav>
      </header>
      {mode === "game" ? <ToneGame /> : <SceneEngine lesson={lesson} />}
    </div>
  );
}
