import { unlockAudio } from "./audio/player";
import { lesson } from "./content/lessons";
import { SceneEngine } from "./engine/SceneEngine";

export function App() {
  return (
    <div className="app-shell" onPointerDownCapture={() => unlockAudio()}>
      <header className="app-header">
        <h1 className="app-title">HSK Journey</h1>
        <p className="app-subtitle">Chapter 1 · Beijing, first sounds</p>
      </header>
      <SceneEngine lesson={lesson} />
    </div>
  );
}
