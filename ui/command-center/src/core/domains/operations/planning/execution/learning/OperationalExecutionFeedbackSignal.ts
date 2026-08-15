export interface OperationalExecutionFeedbackSignal {


id:string;


auditId:string;


routeId:string;


driverId:string;


outcome:
| "SUCCESS"
| "DEVIATION"
| "FAILURE";


learning:string;


timestamp:string;


}
