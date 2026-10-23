import type { ArchitectureRepairPlan } from "../contracts/ArchitectureRepairPlan";


export class RepairAuthorityGuard {


 static validate(
    plan:ArchitectureRepairPlan
 ){

    if(!plan.simulation.passed){

        return {
          allowed:false,
          reason:
          "Simulation failed"
        };

    }


    if(!plan.approval.approved){

        return {
          allowed:false,
          reason:
          "Missing approval"
        };

    }


    return {

       allowed:true,

       reason:
       "Execution authorized"

    };

 }

}