export interface OperationalAssignmentSyncResult {

  imported: number;

  exported: number;

  validationPassed: boolean;

  evidenceCreated: boolean;

}


export interface OperationalAssignmentSyncContract {


  synchronize():

  Promise<OperationalAssignmentSyncResult>;


}