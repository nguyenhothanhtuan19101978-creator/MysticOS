export interface ScreenAuditReport {


timestamp:string;


 observations: unknown[];


overall:

"PASS"
|
"WARNING"
|
"FAIL";


}

