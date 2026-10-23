export interface VisualRealityObservation {

 id:string;

 surface:string;

 renderState:
  | "VISIBLE"
  | "BLANK"
  | "UNKNOWN";


 layoutState:
  | "HEALTHY"
  | "BROKEN";


 runtimeState:
  | "CONNECTED"
  | "DISCONNECTED";


 observations:string[];

}
