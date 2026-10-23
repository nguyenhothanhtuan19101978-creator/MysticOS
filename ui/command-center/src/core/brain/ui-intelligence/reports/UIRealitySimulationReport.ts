export interface UIRealitySimulationReport {

 id:string;

 targetSurface:string;

 scenario:string;

 impact:
  | "POSITIVE"
  | "NEUTRAL"
  | "NEGATIVE";


 confidence:number;

 findings:string[];

}
