export interface OperationalAssignmentExcelRow {

  id: string;

  journey: string;

  objective: string;

  owner: string;

  domain: string;

  resource: string;

  status: string;

}


export interface OperationalAssignmentExcelContract {


  exportRows():

  OperationalAssignmentExcelRow[];


  importRows(
    rows: OperationalAssignmentExcelRow[]
  ):

  void;


}