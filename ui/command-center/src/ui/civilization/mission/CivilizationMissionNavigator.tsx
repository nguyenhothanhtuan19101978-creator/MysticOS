import { CivilizationMissionLayers } from "./MissionLayerState";

export function CivilizationMissionNavigator() {
  return (
    <section
      data-testid="civilization-mission-navigator"

      className="civilization-mission-navigator"
    >
      <h2>ðŸš€ Civilization Mission Layer Navigation</h2>

      {CivilizationMissionLayers.map((mission) => (
        <div key={mission.id}>
          <div>{mission.name}</div>

          <div>
            Realm:
            {mission.realm}
          </div>

          <div>
            Status:
            {mission.status}
          </div>

          <div>
            Progress:
            {mission.progress}%
          </div>
        </div>
      ))}
    </section>
  );
}
