export type LearningActionType =

 | "GENERATE_INSIGHT"

 | "STRENGTHEN_MEMORY"

 | "REDUCE_MEMORY_WEIGHT";



export interface LearningAction {


 type:
  LearningActionType;


 memoryId:string;


 description:string;


 executedAt:number;


}