export interface JourneyMemoryEvent {
  id: string;

  realm: string;

  event: string;

  timestamp: string;
}

export const JourneyMemoryStream: JourneyMemoryEvent[] = [
  {
    id: "journey-001",

    realm: "Genesis Realm",

    event: "Founder Civilization Awakening",

    timestamp: new Date().toISOString(),
  },
];
