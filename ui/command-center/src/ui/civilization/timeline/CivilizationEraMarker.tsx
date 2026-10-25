import type { TimelineEra } from "./TimelineConsciousnessState";

interface Props {
  era: TimelineEra;

  title: string;
}

export function CivilizationEraMarker({ era, title }: Props) {
  return (
    <div
      data-testid="civilization-era-marker"

      className="civilization-era-marker"
    >
      <div>{era}</div>

      <div>{title}</div>
    </div>
  );
}
