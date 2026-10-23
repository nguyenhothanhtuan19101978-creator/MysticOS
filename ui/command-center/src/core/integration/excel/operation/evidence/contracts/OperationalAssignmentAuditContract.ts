export interface OperationalAssignmentAuditRecord {

  assignmentId: string;

  previousState: string;

  newState: string;

  changedBy: string;

  timestamp: string;

}


export interface OperationalAssignmentAuditContract {


  record(
    audit: OperationalAssignmentAuditRecord
  ): void;


  timeline(
    assignmentId:string
  ):
  OperationalAssignmentAuditRecord[];

}