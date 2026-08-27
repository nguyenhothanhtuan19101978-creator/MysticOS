export interface OperationalAssignmentRealityState {

  assignmentId:string;

  realityNode:string;

  operationalState:
    | "PLANNED"
    | "ACTIVE"
    | "BLOCKED"
    | "COMPLETED";

  progress:number;

  updatedAt:string;

}


export interface OperationalAssignmentRealityContract {

  synchronize(
    state:OperationalAssignmentRealityState
  ):void;


  getRealityState(
    assignmentId:string
  ):
  OperationalAssignmentRealityState | undefined;

}