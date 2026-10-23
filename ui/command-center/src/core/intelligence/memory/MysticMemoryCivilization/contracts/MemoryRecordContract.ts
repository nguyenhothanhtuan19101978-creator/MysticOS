export type MemoryCategory =
 | "founder"
 | "architecture"
 | "reality"
 | "evidence"
 | "decision"
 | "learning"
 | "checkpoint";


export interface MemoryRecord<T = unknown>{

 id:string;

 category:MemoryCategory;

 source:string;

 subject:string;

 timestamp:number;

 payload:T;

}
