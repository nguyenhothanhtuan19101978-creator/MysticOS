export const RuntimeState = {

  CREATED: "CREATED",

  INITIALIZING: "INITIALIZING",

  RUNNING: "RUNNING",

  STOPPING: "STOPPING",

  STOPPED: "STOPPED"

} as const;



export type RuntimeState =
typeof RuntimeState[keyof typeof RuntimeState];
