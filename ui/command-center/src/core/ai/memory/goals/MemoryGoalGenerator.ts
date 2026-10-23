import {
 MemoryGoalPolicy
}
from "./MemoryGoalPolicy";


import type {
 MemoryGoal
}
from "./MemoryGoal";


import type {
 MemoryDecision
}
from "../decision/MemoryDecision";



export class MemoryGoalGenerator {



 private policy =
  new MemoryGoalPolicy();




 generate(

  decisions:
  Map<string,MemoryDecision>

 ):MemoryGoal[] {



  const goals:
   MemoryGoal[] = [];




  decisions.forEach(

   (decision,memoryId)=>{


    if(
     decision.action === "IGNORE"
    ){

     return;

    }



    goals.push({

     id:
      `goal-${Date.now()}-${memoryId}`,



     memoryId,



     action:
      decision.action,



     description:
      this.policy
      .generateDescription(
       decision
      ),



     priority:
      this.policy
      .priority(
       decision
      ),



     createdAt:
      Date.now()


    });


   }

  );



  return goals;


 }



}