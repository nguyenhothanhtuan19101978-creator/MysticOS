export interface IntelligenceHeartbeatProps {
  level: number;
}

export function IntelligenceHeartbeat({ level }: IntelligenceHeartbeatProps) {
  return (
    <div
      data-testid="intelligence-heartbeat"

      data-level={level}
    >
      â—‰
    </div>
  );
}
