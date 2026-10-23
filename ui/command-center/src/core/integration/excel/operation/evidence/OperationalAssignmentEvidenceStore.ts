import type {
 OperationalAssignmentEvidence
}
from "./contracts/OperationalAssignmentEvidenceContract";


export class OperationalAssignmentEvidenceStore {


 private records:
 OperationalAssignmentEvidence[] = [];


 append(
  evidence: OperationalAssignmentEvidence
 ){

  this.records.push(evidence);

 }


 getByAssignment(
  assignmentId:string
 ){

  return this.records.filter(
   item =>
    item.assignmentId === assignmentId
  );

 }


}
