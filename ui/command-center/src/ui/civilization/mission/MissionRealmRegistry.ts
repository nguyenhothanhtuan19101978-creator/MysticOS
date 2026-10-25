import { CivilizationMissionLayers } from "./MissionLayerState";

export function MissionRealmRegistry() {
  return CivilizationMissionLayers.map((mission) => ({
    missionId: mission.id,

    realm: mission.realm,

    available: mission.status !== "LOCKED",
  }));
}
