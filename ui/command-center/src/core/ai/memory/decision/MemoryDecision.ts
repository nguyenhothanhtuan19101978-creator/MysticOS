export type MemoryDecisionAction =

 | "REINFORCE"

 | "DECAY"

 | "PROMOTE"

 | "IGNORE";



export interface MemoryDecision {


 action:
  MemoryDecisionAction;


 reason:string;


 confidence:number;


}