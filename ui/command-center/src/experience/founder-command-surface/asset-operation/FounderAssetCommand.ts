export type FounderAssetAction =
  | "INSPECT"
  | "ACTIVATE"
  | "PAUSE"
  | "EVOLVE";


export interface FounderAssetCommand {

  assetId: string;

  action: FounderAssetAction;

  createdAt: number;

}

