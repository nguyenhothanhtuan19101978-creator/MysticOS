export type FounderCommandStatus =
  | "CREATED"
  | "BOUND"
  | "READY"
  | "COMPLETED";


export interface FounderCommandRuntimeState {

  commandId: string;

  status: FounderCommandStatus;

  commandType?: string;

  payload?: string;

  updatedAt: number;

}

