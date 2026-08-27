export type FounderCommandIntentType =
  | "ASSET_OPERATION"
  | "MISSION_UPDATE"
  | "DECISION_REQUEST";


export interface FounderCommandIntent {

  intentId: string;

  type: FounderCommandIntentType;

  target?: string;

  instruction: string;

  createdAt: number;

}

