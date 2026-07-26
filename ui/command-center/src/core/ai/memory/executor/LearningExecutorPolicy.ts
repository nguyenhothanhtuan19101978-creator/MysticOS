import type {
 MemoryGoal
}
from "../goals/MemoryGoal";


import type {
 LearningAction
}
from "./LearningAction";



export class LearningExecutorPolicy {



 create(
  goal:MemoryGoal
 ):LearningAction {



  switch(
   goal.action
  ){


   case "PROMOTE":

    return {

     type:
      "GENERATE_INSIGHT",

     memoryId:
      goal.memoryId,

     description:
      "Generate new insight from memory",

     executedAt:
      Date.now()

    };



   case "REINFORCE":

    return {

     type:
      "STRENGTHEN_MEMORY",

     memoryId:
      goal.memoryId,

     description:
      "Increase memory retention strength",

     executedAt:
      Date.now()

    };



   case "DECAY":

    return {

     type:
      "REDUCE_MEMORY_WEIGHT",

     memoryId:
      goal.memoryId,

     description:
      "Reduce obsolete memory influence",

     executedAt:
      Date.now()

    };



   default:

    throw new Error(
     "Unsupported learning goal"
    );


  }


 }



}