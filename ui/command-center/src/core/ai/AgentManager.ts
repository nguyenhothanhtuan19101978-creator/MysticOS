import {
 agentRegistry
} from "./AgentRegistry";



class AgentManager {


 activate(
  id:string
 ){

  const agent =
   agentRegistry.get(id);



  if(!agent){

   console.error(
    "Agent not found",
    id
   );

   return false;

  }



  agent.status =
   "working";



  console.log(
   "⚡ Agent Activated:",
   agent.name
  );



  return true;

 }



}



export const agentManager =
 new AgentManager();