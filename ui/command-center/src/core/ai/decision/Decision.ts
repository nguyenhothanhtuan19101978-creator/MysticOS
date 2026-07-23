export type DecisionStatus =
 | "pending"
 | "analyzing"
 | "completed";



export interface Decision {


 id:string;


 question:string;


 options:string[];


 selected?:string;


 confidence:number;


 reasoning:string;


 status:DecisionStatus;


 createdAt:number;


}