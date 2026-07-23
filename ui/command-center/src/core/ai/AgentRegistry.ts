import type {
 Agent
} from "./Agent";



class AgentRegistry {


 private agents:
 Record<string,Agent> = {};



 register(
  agent:Agent
 ){

  this.agents[agent.id]=agent;


  console.log(
   "🤖 Agent Registered:",
   agent.name
  );

 }



 get(
  id:string
 ){

  return this.agents[id];

 }



 getAll(){

  return Object.values(
   this.agents
  );

 }



}



export const agentRegistry =
 new AgentRegistry();