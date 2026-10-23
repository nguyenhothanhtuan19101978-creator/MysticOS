import type {
 Decision
} from "../decision/Decision";


import type {
 OptionScore
} from "./OptionScore";



class ReasoningEngine {



 analyze(
  decision:Decision
 ):OptionScore[] {



  return decision.options.map(
   option => ({


    option,


    score:
     Math.floor(
      Math.random()*40
      +60
     ),


    reason:
    `Evaluated option: ${option}`


   })
  );

 }



 recommend(
  scores:OptionScore[]
 ){


  return scores.sort(

   (a,b)=>
   b.score-a.score

  )[0];


 }



}



export const reasoningEngine =
 new ReasoningEngine();