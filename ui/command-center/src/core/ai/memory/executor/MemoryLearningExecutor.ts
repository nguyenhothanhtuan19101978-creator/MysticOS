import {
 LearningExecutorPolicy
}
from "./LearningExecutorPolicy";


import type {
 MemoryGoal
}
from "../goals/MemoryGoal";


import type {
 LearningAction
}
from "./LearningAction";



export class MemoryLearningExecutor {



 private policy =
  new LearningExecutorPolicy();




 execute(
  goals:MemoryGoal[]
 ):LearningAction[] {



  return goals.map(

   goal =>

    this.policy
    .create(
     goal
    )

  );


 }



}