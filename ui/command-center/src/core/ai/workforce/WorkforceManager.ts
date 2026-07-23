import {
 departmentRegistry
}
from "./DepartmentRegistry";



class WorkforceManager {



 assignAgent(

  departmentId:string,

  agentId:string

 ){


  const department =
   departmentRegistry.get(
    departmentId
   );



  if(!department){

   console.error(
    "Department not found"
   );

   return false;

  }



  department.agents.push(
   agentId
  );



  console.log(

   "🤖 Agent Assigned:",

   agentId,

   "→",

   department.name

  );



  return true;


 }



}



export const workforceManager =
 new WorkforceManager();