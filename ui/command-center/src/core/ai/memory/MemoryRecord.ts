export type MemoryCategory =
  | "experience"
  | "knowledge"
  | "insight";


export type MemorySource =
  | "execution"
  | "agent"
  | "system"
  | "external"
  | "founder_awareness";


export interface MemoryRecord {


  id:string;


  agentId:string;


  category:MemoryCategory;


  source:MemorySource;


  content: unknown;


  importance:number;


  confidence:number;


  createdAt:number;


  updatedAt:number;

}
