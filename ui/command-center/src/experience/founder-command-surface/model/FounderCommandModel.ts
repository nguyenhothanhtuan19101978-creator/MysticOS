export interface FounderCommandModel {

  founderId: string;

  mission: string;

  activeFocus: string;

  assets: FounderAsset[];

  currentDecision?: string;

  continuitySignal?: string;

}


export interface FounderAsset {

  id: string;

  name: string;

  type: string;

  status:
    | "ACTIVE"
    | "PAUSED"
    | "EVOLVING";

}

