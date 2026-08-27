export type FounderRealityIntentType =
  | "OBSERVE"
  | "ALIGN"
  | "ACTIVATE"
  | "EVOLVE";


export interface FounderRealityIntent {

  intentId: string;

  type: FounderRealityIntentType;

  target: string;

  instruction: string;

  source:
    "FOUNDER_SURFACE";

  createdAt: number;

}

