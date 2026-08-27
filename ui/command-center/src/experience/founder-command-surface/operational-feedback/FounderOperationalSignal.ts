export type FounderOperationalSignalType =
  | "RECEIVED"
  | "PROCESSING"
  | "COMPLETED"
  | "REFLECTED";


export interface FounderOperationalSignal {

  signalId: string;

  type: FounderOperationalSignalType;

  source: string;

  message: string;

  createdAt: number;

}

