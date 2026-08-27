import type {
 OperationalAssignmentExcelRow
}
from "./contracts/OperationalAssignmentExcelContract";


export class OperationalAssignmentExcelMapper {


 mapToRow(
  assignment:any
 ):OperationalAssignmentExcelRow {


  return {

   id: assignment.id,

   journey: assignment.journey,

   objective: assignment.objective,

   owner: assignment.owner,

   domain: assignment.domain,

   resource:
    assignment.resource.join(","),

   status:
    assignment.status

  };

 }


}
