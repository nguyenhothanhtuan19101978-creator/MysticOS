export interface PredictionContract {

 id:string;

 subject:string;

 scenario:string;

 confidence:number;

 impact:
 "low" |
 "medium" |
 "high";

 recommendation:string;

 evidence:string[];

}
