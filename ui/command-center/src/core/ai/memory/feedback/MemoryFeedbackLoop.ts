import {
 FeedbackAnalyzer
}
from "./FeedbackAnalyzer";


import type {
 LearningAction
}
from "../executor/LearningAction";


import type {
 MemoryFeedback
}
from "./MemoryFeedback";



export class MemoryFeedbackLoop {



 private analyzer =
  new FeedbackAnalyzer();




 process(

  actions:
  LearningAction[]

 ):MemoryFeedback[] {



  return actions.map(

   action =>

    this.analyzer
    .analyze(
     action
    )

  );


 }



}