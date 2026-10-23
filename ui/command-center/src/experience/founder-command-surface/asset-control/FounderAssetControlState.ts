export type FounderAssetControlStatus =
  | "IDLE"
  | "COMMAND_CREATED"
  | "WAITING_EXECUTION"
  | "COMPLETED";


export interface FounderAssetControlState {

  assetId: string;

  action?: string;

  status: FounderAssetControlStatus;

  updatedAt: number;

}

