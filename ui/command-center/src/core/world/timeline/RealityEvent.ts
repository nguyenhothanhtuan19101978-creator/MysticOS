export interface RealityEvent {
  id: string;

  timestamp: number;

  objectId: string;

  type: "created" | "updated" | "deleted";

  description: string;
}