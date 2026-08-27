export interface RealitySyncResult {

 assignmentId:string;

 synchronized:boolean;

 realityUpdated:boolean;

 evidenceGenerated:boolean;

}


export interface OperationalAssignmentRealitySyncContract {


 sync(
  assignmentId:string
 ):
 Promise<RealitySyncResult>;


}