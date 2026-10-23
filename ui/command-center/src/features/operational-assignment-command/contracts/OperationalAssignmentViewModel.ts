export interface OperationalAssignmentViewModel {

  id: string;

  journey: string;

  owner: string;

  route: string;

  departureTime: string;

  arrivalTime: string;

  status:
    | "PLANNED"
    | "ACTIVE"
    | "COMPLETED"
    | "CANCELLED";

  evidenceCount: number;

}

