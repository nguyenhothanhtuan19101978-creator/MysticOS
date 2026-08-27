export class OperationalAssignmentExcelImporter {


 import(
  rows:any[]
 ){

  return rows.map(row => ({

    ...row,

    imported:
      true

  }));

 }


}