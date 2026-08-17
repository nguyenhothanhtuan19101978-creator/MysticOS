export interface RealityFeedbackContract {

 id:string;

 source:
  | "MYSTIC_EYES"
  | "RUNTIME";


issue:string;


severity:
 | "LOW"
 | "MEDIUM"
 | "HIGH";


}
