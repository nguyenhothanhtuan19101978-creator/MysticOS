export interface RealityValidationReport {

 id:string;

 surface:string;

 realityGap:
  | "LOW"
  | "MEDIUM"
  | "HIGH";


 issues:string[];

 recommendations:string[];

}
