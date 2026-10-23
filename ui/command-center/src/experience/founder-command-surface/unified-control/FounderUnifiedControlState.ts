export type FounderUnifiedControlMode =
  | "IDLE"
  | "ASSET_OPERATION"
  | "DECISION_OPERATION"
  | "COMBINED";


export interface FounderUnifiedControlState {

  sessionId: string;

  mode: FounderUnifiedControlMode;

  activeTarget?: string;

  updatedAt: number;

}

