export const CompanionState = {
  OFFLINE: "OFFLINE",

  INITIALIZING: "INITIALIZING",

  READY: "READY",

  THINKING: "THINKING",

  RESPONDING: "RESPONDING",

  LEARNING: "LEARNING",
} as const;

export type CompanionState =
  (typeof CompanionState)[keyof typeof CompanionState];
