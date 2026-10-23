export type StrategicAwarenessExecutionStatus =
  | "ACCEPTED"
  | "EXECUTED"
  | "REJECTED"
  | "FAILED";


export interface StrategicAwarenessCommandExecutionEvidence {

  readonly evidenceId:string;

  readonly commandId:string;

  readonly command:string;

  readonly status:
    StrategicAwarenessExecutionStatus;


  readonly executedAt:number;


  readonly message:string;

}


export interface StrategicAwarenessCommandExecutionEvidenceProvider {

  record(
    evidence:
      StrategicAwarenessCommandExecutionEvidence
  ):
    StrategicAwarenessCommandExecutionEvidence;


  latest():
    readonly StrategicAwarenessCommandExecutionEvidence[];

}
