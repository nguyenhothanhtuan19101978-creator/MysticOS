export type MemoryCategory =
  | "experience"
  | "knowledge"
  | "insight";


export type MemorySource =
  | "execution"
  | "agent"
  | "system"
  | "external";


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
