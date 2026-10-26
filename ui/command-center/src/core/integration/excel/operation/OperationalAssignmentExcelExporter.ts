export class OperationalAssignmentExcelExporter {


 export(
  rows: unknown[]
 ){

  return {

    file:
    "OperationalAssignment.xlsx",

    rows

  };

 }


}
