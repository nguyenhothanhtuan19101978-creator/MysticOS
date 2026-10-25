export interface MissionJourneyRecord {
  mission: string;

  enteredAt: string;
}

export const CurrentMissionJourney: MissionJourneyRecord = {
  mission: "Intelligence Awakening",

  enteredAt: new Date().toISOString(),
};
