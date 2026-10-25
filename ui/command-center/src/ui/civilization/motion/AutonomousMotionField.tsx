import type { AutonomousMotionState } from "./AutonomousMotionState";

interface Props {
  motion: AutonomousMotionState;
}

export function AutonomousMotionField({ motion }: Props) {
  return (
    <div
      data-testid="autonomous-motion-field"

      className="autonomous-motion-field"

      data-state={motion.state}
    >
      âœ¦ Civilization Consciousness Flow
    </div>
  );
}
