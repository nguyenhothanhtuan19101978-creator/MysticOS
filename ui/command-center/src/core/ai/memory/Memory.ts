export type MemoryType =
 | "experience"
 | "knowledge"
 | "decision";



export interface Memory {


 id:string;


 agentId:string;


 type:MemoryType;


 content:string;


 timestamp:number;


}