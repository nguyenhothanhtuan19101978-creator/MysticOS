export interface TransitionMemoryRecord {
  from: string;

  to: string;

  time: string;
}

export const LatestTransitionMemory: TransitionMemoryRecord = {
  from: "Command Nexus",

  to: "Future Civilization Realm",

  time: new Date().toISOString(),
};
