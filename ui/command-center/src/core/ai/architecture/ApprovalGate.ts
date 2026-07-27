/**
 * MysticOS Architecture Intelligence
 *
 * Approval Gate
 *
 * Controls evolution execution permission.
 *
 * MCK-019.C.6.6.5
 */





import type {
    ArchitectureRepairPlan
} from "./ArchitectureRepairPlan";






export interface ApprovalResult {


    approved:boolean;


    reason:string;


}








export class ApprovalGate {







    evaluate(
        plan:ArchitectureRepairPlan
    ):
    ApprovalResult {




        if(
            plan.priority === "CRITICAL"
        ){

            return {

                approved:false,


                reason:
                "Critical evolution requires manual approval."

            };

        }







        return {

            approved:true,


            reason:
            "Evolution action approved."

        };


    }





}