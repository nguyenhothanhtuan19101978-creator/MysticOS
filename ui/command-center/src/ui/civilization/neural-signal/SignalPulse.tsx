import type { NeuralSignal } from "./NeuralSignalState";

interface Props {
  signal: NeuralSignal;
}

export function SignalPulse({ signal }: Props) {
  return (
    <div
      data-testid="signal-pulse"

      className="signal-pulse"

      data-status={signal.status}
    >
      âš¡
      {signal.source}
      â†’
      {signal.target}
      <div>
        Intensity:
        {signal.intensity}%
      </div>
    </div>
  );
}
