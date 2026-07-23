import {
 agentRegistry
} from "../AgentRegistry";


import type {
 Agent
} from "../Agent";


import type {
 Task
} from "../tasks/Task";


import type {
 MatchingScore
} from "./MatchingScore";



class AgentMatcher {



 findBestAgent(
  task:Task
 ):Agent | null {



  const agents =
   agentRegistry.getAll();



  const scores:
   MatchingScore[] =
   agents.map(agent=>({


    agentId:
     agent.id,


    score:
     this.calculateScore(
      task,
      agent
     )


   }));



  scores.sort(
   (a,b)=>b.score-a.score
  );



  const best =
   scores[0];



  if(!best){

   return null;

  }



  return (
   agentRegistry.get(
    best.agentId
   )
   || null
  );


 }



 private calculateScore(
  task:Task,
  agent:Agent
 ){


  let score = 0;



  // Intelligence factor

  score +=
   agent.intelligence;



  // Department matching

  if(
   task.description
   .toLowerCase()
   .includes(
    agent.department
    .toLowerCase()
   )
  ){

   score += 20;

  }



  // Availability

  if(
   agent.status==="idle"
  ){

   score += 10;

  }



  return score;


 }



}



export const agentMatcher =
 new AgentMatcher();