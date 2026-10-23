import type {
 LearningAction
}
from "../executor/LearningAction";


import type {
 MemoryFeedback
}
from "./MemoryFeedback";



export class FeedbackAnalyzer {



 analyze(
  action:LearningAction
 ):MemoryFeedback {



  return {


   memoryId:
    action.memoryId,


   action:
    action.type,


   success:
    true,


   score:
    this.calculateScore(
     action
    ),


   message:
    `Learning action ${action.type} completed`,


   createdAt:
    Date.now()


  };


 }



 private calculateScore(
  action:LearningAction
 ):number {


  switch(
   action.type
  ){


   case "GENERATE_INSIGHT":

    return 0.9;



   case "STRENGTHEN_MEMORY":

    return 0.8;



   case "REDUCE_MEMORY_WEIGHT":

    return 0.6;


  }


 }



}