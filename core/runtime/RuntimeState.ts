export const RuntimeState = {
  Booting: "Booting",
  Ready: "Ready",
  Error: "Error",
} as const;

export type RuntimeState =
  (typeof RuntimeState)[keyof typeof RuntimeState];