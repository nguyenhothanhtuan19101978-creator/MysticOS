/**
 * MCK-BRAIN-ARCH-001
 *
 * Architecture Reasoning
 */


export class ArchitectureReasoner {



 analyze(
  risk:string
 )
 {


 switch(risk){


 case "CRITICAL":

  return {

   action:
   "REPAIR_REQUIRED",

   priority:
   "HIGH"

  };



 case "HIGH_RISK":

  return {

   action:
   "PLAN_IMPROVEMENT",

   priority:
   "MEDIUM"

  };



 case "WARNING":

  return {

   action:
   "MONITOR",

   priority:
   "LOW"

  };



 default:

  return {

   action:
   "NO_ACTION",

   priority:
   "NONE"

  };


 }


 }


}