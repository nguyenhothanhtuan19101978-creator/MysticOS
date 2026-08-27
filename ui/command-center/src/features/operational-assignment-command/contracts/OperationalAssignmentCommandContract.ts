export interface OperationalAssignment {

  id: string;

  journey: string;

  objective: string;

  owner: string;

  domain: string;

  resource: string[];

  status:
    | "PLANNING"
    | "ASSIGNED"
    | "RUNNING"
    | "REVIEW"
    | "COMPLETED";


  evidenceRequired: boolean;

  createdAt: string;

}


export interface OperationalAssignmentCommandContract {

  getAssignments():
    OperationalAssignment[];


  createAssignment(
    assignment: OperationalAssignment
  ):
    void;

}

