export type OpeningState =
  | "initializing"
  | "awakening"
  | "revealing"
  | "stabilizing"
  | "ready";


export interface RealityOpeningSequenceState {

  state: OpeningState;

  startedAt:number;

  completedAt?:number;

}
