export const MemoryEvent = {

  CREATED:
    "memory.created",

  UPDATED:
    "memory.updated",

  RECALLED:
    "memory.recalled"

} as const;


export type MemoryEvent =
  typeof MemoryEvent[keyof typeof MemoryEvent];