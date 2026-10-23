export interface UIPredictionReport {

 id:string;

 targetSurface:string;

 riskLevel:
  | "LOW"
  | "MEDIUM"
  | "HIGH";


 probability:number;


 risks:string[];


 recommendations:string[];

}
