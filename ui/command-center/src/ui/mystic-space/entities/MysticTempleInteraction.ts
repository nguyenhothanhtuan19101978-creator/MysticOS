export type MysticTempleInteraction =
  | "hover"
  | "select"
  | "focus"
  | "activate";

export interface MysticTempleInteractionEvent {
  type: MysticTempleInteraction;
  target: string;
  timestamp: number;
}
