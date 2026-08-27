import type {
 OperationalAssignmentRealityState
}
from "./contracts/OperationalAssignmentRealityContract";


export class OperationalAssignmentRealityMapper {


 map(
  assignment:any
 ):
 OperationalAssignmentRealityState {


  return {

   assignmentId:
    assignment.id,


   realityNode:
    assignment.domain,


   operationalState:
    assignment.status,


   progress:
    assignment.progress ?? 0,


   updatedAt:
    new Date().toISOString()

  };


 }


}
