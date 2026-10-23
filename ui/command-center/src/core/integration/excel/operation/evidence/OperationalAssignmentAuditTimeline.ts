import type {
 OperationalAssignmentAuditRecord
}
from "./contracts/OperationalAssignmentAuditContract";


export class OperationalAssignmentAuditTimeline {


 private records:
 OperationalAssignmentAuditRecord[] = [];


 record(
  audit:OperationalAssignmentAuditRecord
 ){

  this.records.push(audit);

 }


 timeline(
  assignmentId:string
 ){

  return this.records.filter(
   item =>
    item.assignmentId === assignmentId
  );

 }


}
