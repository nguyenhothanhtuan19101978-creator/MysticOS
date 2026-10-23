export interface OperationalAssignmentEvidence {

  id: string;

  assignmentId: string;

  action: string;

  source:
    | "FOUNDER"
    | "EXCEL"
    | "SYSTEM";

  timestamp: string;

  details: string;

}


export interface OperationalAssignmentEvidenceContract {

  append(
    evidence: OperationalAssignmentEvidence
  ): void;


  getByAssignment(
    assignmentId: string
  ): OperationalAssignmentEvidence[];

}