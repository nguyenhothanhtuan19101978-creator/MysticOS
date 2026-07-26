/**
 * MysticOS Autonomous Safety Controller
 *
 * MCK-003.GOV.SEC.6.2
 *
 * Purpose:
 * - Control autonomous actions
 * - Evaluate risk
 * - Prevent unsafe execution
 */


import type {
    SafetyPolicy,
    RiskLevel
}
from "./SafetyPolicy";


import type {
    SafetyAssessment
}
from "./SafetyAssessment";


import type {
    SafetyAudit
}
from "./SafetyAudit";







export class AutonomousSafetyController {



    private policy:
        SafetyPolicy;



    private audits:
        SafetyAudit[] = [];







    constructor(

        policy:SafetyPolicy

    ){


        this.policy =
            policy;


    }








    evaluate(

        agentId:string,

        action:string

    ):SafetyAssessment {



        const risk =

            this.calculateRisk(
                action
            );





        const approved =

            this.compareRisk(
                risk
            );






        const assessment:
        SafetyAssessment = {


            action,


            risk,


            approved,


            reason:

                approved

                ?

                "Safety Check Passed"

                :

                "Risk Level Too High"


        };





        this.createAudit(

            agentId,

            action,

            risk,

            approved

        );





        return assessment;


    }








    private calculateRisk(

        action:string

    ):RiskLevel {



        if(
            action.includes(
                "DELETE"
            )
        ){

            return "CRITICAL";

        }



        if(
            action.includes(
                "SYSTEM"
            )
        ){

            return "HIGH";

        }




        if(
            action.includes(
                "WRITE"
            )
        ){

            return "MEDIUM";

        }





        return "LOW";


    }








    private compareRisk(

        risk:RiskLevel

    ):boolean {



        const level =

        [

            "LOW",

            "MEDIUM",

            "HIGH",

            "CRITICAL"

        ];



        return (

            level.indexOf(risk)

            <=

            level.indexOf(
                this.policy.maxRiskAllowed
            )

        );


    }








    getAudit(){

        return [

            ...this.audits

        ];

    }








    private createAudit(

        agentId:string,

        action:string,

        risk:RiskLevel,

        approved:boolean

    ){



        this.audits.push(

        {


            id:

                "safety-"

                +

                Date.now(),


            agentId,


            action,


            risk,


            approved,


            timestamp:

                Date.now()


        }

        );


    }


}