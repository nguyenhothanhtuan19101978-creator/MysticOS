export type MysticTempleState =
  | "dormant"
  | "awakening"
  | "active"
  | "focused";

export interface MysticTempleRuntimeState {
  state: MysticTempleState;
  focusTarget?: string;
  interactionEnabled: boolean;
}

export const defaultMysticTempleState:
MysticTempleRuntimeState = {
  state: "dormant",
  interactionEnabled: true
};
