export interface SceneBackdropProps {
  background: string;
  /** Name of the scene effect triggered by a step, e.g. `open_gate`. */
  effect: string | null;
}

/**
 * Decorative scene background. Every visual is CSS-only and uses tokens; the
 * background name comes from the lesson JSON.
 */
export function SceneBackdrop({ background, effect }: SceneBackdropProps) {
  if (background === "security_gate") {
    const open = effect === "open_gate";
    return (
      <div
        className="backdrop backdrop-gate"
        data-open={open ? "true" : "false"}
        aria-hidden="true"
      >
        <div className="gate-post gate-post-left" />
        <div className="gate-post gate-post-right" />
        <div className="gate-barrier" />
        <div className="gate-light" />
      </div>
    );
  }
  return <div className="backdrop" aria-hidden="true" />;
}
