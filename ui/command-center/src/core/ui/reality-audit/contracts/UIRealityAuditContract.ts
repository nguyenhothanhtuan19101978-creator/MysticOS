export interface UIRealityAuditContract {

 id:string;

 surface:string;

 codeStatus:
  | "FOUND"
  | "MISSING";


 runtimeStatus:
  | "CONNECTED"
  | "DISCONNECTED";


 visualStatus:
  | "VISIBLE"
  | "DEGRADED"
  | "UNKNOWN";


 realityGap:
  | "LOW"
  | "MEDIUM"
  | "HIGH";


 recommendation:string;

}
