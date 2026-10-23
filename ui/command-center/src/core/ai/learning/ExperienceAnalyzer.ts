import type {
 ExecutionResult
} from "../execution/ExecutionResult";



class ExperienceAnalyzer {



 analyze(
  result:ExecutionResult
 ){


  return {

   type:"experience" as const,


   content:
   `Agent ${result.agentId} completed task ${result.taskId}`,


   timestamp:
   result.timestamp


  };


 }



}



export const experienceAnalyzer =
 new ExperienceAnalyzer();