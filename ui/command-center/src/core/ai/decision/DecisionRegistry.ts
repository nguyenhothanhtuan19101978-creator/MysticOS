import type {
 Decision
} from "./Decision";



class DecisionRegistry {


 private decisions:
 Record<string,Decision> = {};



 register(
  decision:Decision
 ){

  this.decisions[
   decision.id
  ] = decision;


  console.log(
   "🔮 Decision Registered:",
   decision.question
  );

 }



 get(
  id:string
 ){

  return this.decisions[id];

 }



 getAll(){

  return Object.values(
   this.decisions
  );

 }



}



export const decisionRegistry =
 new DecisionRegistry();