import type {
 MemoryDecisionAction
}
from "../decision/MemoryDecision";



export interface MemoryGoal {


 id:string;


 memoryId:string;


 action:
  MemoryDecisionAction;


 description:string;


 priority:number;


 createdAt:number;


}