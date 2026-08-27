export class OperationalAssignmentExcelExporter {


 export(
  rows:any[]
 ){

  return {

    file:
    "OperationalAssignment.xlsx",

    rows

  };

 }


}