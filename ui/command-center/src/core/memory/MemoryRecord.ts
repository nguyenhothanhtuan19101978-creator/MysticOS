export const MemoryType = {

  SYSTEM: "SYSTEM",

  CONVERSATION: "CONVERSATION",

  EXPERIENCE: "EXPERIENCE",

  KNOWLEDGE: "KNOWLEDGE",

  GOAL: "GOAL",

  PROJECT: "PROJECT",

  USER: "USER"

} as const;

export type MemoryType =
  typeof MemoryType[keyof typeof MemoryType];

export interface MemoryRecord {

  id: string;

  key: string;

  type: MemoryType;

  content: string;

  value?: string;

  source?: string;

  entityId?: string;

  timestamp: number;

  createdAt: number;

  updatedAt: number;

  importance: number;

  metadata?: Record<string, unknown>;

}