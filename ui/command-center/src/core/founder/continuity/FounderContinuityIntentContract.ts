export type FounderContinuityEvent =
  | "DECISION_RECORDED"
  | "ACTION_RECORDED"
  | "EXECUTION_COMPLETED"
  | "FEEDBACK_RECEIVED"
  | "ADAPTATION_CREATED"
  | "RESTORE"
  | "ACTIVATE"
  | "DEACTIVATE"
  | "REFLECT"
  | "SYNC";


export interface FounderContinuityIntent {

  id?: string;

  type?: FounderContinuityEvent;


  domain?: string;


  statement?: string;


  purpose?: string;


  authority?: string;


  timestamp?: number;


  value?: string;

}