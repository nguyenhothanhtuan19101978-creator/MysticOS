import type {
 LearningActionType
}
from "../executor/LearningAction";



export interface MemoryFeedback {


 memoryId:string;


 action:
  LearningActionType;


 success:boolean;


 score:number;


 message:string;


 createdAt:number;


}