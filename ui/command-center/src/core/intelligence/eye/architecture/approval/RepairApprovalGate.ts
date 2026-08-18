/**
 * MCK-EYE-003.6
 *
 * Repair Approval Gate
 */


import {
 RepairSimulation
}
from "./RepairSimulation";


import {
 RepairApprovalDecision
}
from "./RepairApprovalDecision";



export class RepairApprovalGate {



 evaluate(
  simulation:RepairSimulation
 )
 :
 RepairApprovalDecision
 {



 if(
  simulation.riskLevel==="CRITICAL"
 ){


 return {


  repairId:
  simulation.repairId,


  status:
  "REJECTED",


  reason:
  "Critical risk requires manual review",


  decidedAt:
  new Date().toISOString()


 };


 }



 return {


  repairId:
  simulation.repairId,


  status:
  "APPROVED",


  reason:
  "Simulation passed approval policy",


  decidedAt:
  new Date().toISOString()


 };


 }



}