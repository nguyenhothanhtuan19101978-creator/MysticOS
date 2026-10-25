import { CurrentTimelineState } from "./TimelineConsciousnessState";

export function LivingTimelinePulse() {
  return (
    <div
      data-testid="living-timeline-pulse"

      className="living-timeline-pulse"
    >
      ðŸŒŠ Timeline Consciousness
      <div>
        Era:
        {CurrentTimelineState.currentEra}
      </div>
      <div>
        Energy:
        {CurrentTimelineState.timelineEnergy}%
      </div>
    </div>
  );
}
