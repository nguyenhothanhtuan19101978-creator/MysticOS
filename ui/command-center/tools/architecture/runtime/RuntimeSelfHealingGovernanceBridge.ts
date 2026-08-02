import {
    RuntimeGuardianDecision
} from "./RuntimeGuardianEngine";





export type HealingPermission =

    | "DENIED"
    | "ALLOWED";







export interface RuntimeHealingRequest {


    timestamp:string;


    permission:HealingPermission;


    reason:string;


    severity:string;


    action:string;


}









export class RuntimeSelfHealingGovernanceBridge {






    createRequest(

        decision:RuntimeGuardianDecision

    ):RuntimeHealingRequest {





        const permission =

            this.resolvePermission(

                decision

            );







        return {


            timestamp:

                new Date()
                    .toISOString(),



            permission,



            reason:

                decision.message,



            severity:

                decision.severity,



            action:

                decision.action


        };



    }








    private resolvePermission(

        decision:RuntimeGuardianDecision

    ):HealingPermission {



        if(

            decision.action === "PROTECTION"

        ){

            return "ALLOWED";

        }





        return "DENIED";

    }






}