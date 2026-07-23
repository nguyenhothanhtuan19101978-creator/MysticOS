export interface MemoryRecord {

  id: string;

  timestamp: number;

  type: string;

  description: string;

  payload?: Record<string, unknown>;

}