export interface ExecutiveView {


 id:string;


 title:string;


 description:string;


 priority:
 | "low"
 | "medium"
 | "high"
 | "critical";


 value:number;


}