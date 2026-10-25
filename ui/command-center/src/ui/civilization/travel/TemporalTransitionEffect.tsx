interface Props {
  progress: number;
}

export function TemporalTransitionEffect({ progress }: Props) {
  return (
    <div
      data-testid="temporal-transition-effect"

      className="temporal-transition-effect"

      data-progress={progress}
    >
      âœ¦ Temporal Transition âœ¦
    </div>
  );
}
