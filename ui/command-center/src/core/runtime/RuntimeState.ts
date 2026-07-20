export const RuntimeState = {
  BOOTING: "BOOTING",
  INITIALIZING: "INITIALIZING",
  READY: "READY",
  RUNNING: "RUNNING",
  SHUTDOWN: "SHUTDOWN",
} as const;

export type RuntimeState =
  (typeof RuntimeState)[keyof typeof RuntimeState];