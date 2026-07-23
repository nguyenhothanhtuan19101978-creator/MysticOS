import {
 decisionRegistry
} from "./DecisionRegistry";


import type {
 Decision
} from "./Decision";


import {
 reasoningEngine
} from "../reasoning/ReasoningEngine";



class DecisionManager {



 create(
  decision:Decision
 ){

  decisionRegistry.register(
   decision
  );

 }



 updateResult(

  id:string,

  selected:string,

  confidence:number,

  reasoning:string

 ){


  const decision =
   decisionRegistry.get(
    id
   );



  if(!decision){

   return false;

  }



  decision.selected =
   selected;


  decision.confidence =
   confidence;


  decision.reasoning =
   reasoning;


  decision.status =
   "completed";


  return true;

 }



 analyze(
  id:string
 ){


  const decision =
   decisionRegistry.get(
    id
   );



  if(!decision){

   return null;

  }



  const scores =
   reasoningEngine.analyze(
    decision
   );



  const best =
   reasoningEngine.recommend(
    scores
   );



  return {


   scores,


   recommendation:
    best.option,


   confidence:
    best.score


  };


 }



}



export const decisionManager =
 new DecisionManager();