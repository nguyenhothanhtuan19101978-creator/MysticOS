export type MysticTemplePresenceState =
  | "dormant"
  | "active"
  | "awakened"
  | "living";

export interface MysticTempleVisualRealityState {
  realityId: string;
  presence: MysticTemplePresenceState;
  atmosphere: number;
  illumination: number;
  activityLevel: number;
  timestamp: number;
}

export interface MysticTempleVisualRealityContract {
  getVisualState(): MysticTempleVisualRealityState;
}