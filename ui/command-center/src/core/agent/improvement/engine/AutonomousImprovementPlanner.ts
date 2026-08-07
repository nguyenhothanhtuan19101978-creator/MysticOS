import type {

    ImprovementPlanningContract

} from "../contract/ImprovementPlanningContract";


import type {

    ImprovementPlanContract,

    ImprovementAction

} from "../contract/ImprovementPlanContract";



export class AutonomousImprovementPlanner

    implements ImprovementPlanningContract {



    createPlan(

        issue:

            any

    ): ImprovementPlanContract {



        const action:

            ImprovementAction = {


            actionId:

                `action-${Date.now()}`,



            type:

                this.detectAction(issue),



            description:

                this.createDescription(issue),



            priority:

                issue?.severity ??

                "MEDIUM"

        };



        return {


            planId:

                `plan-${Date.now()}`,



            issueId:

                issue?.issueId ??

                "unknown",



            objective:

                "Improve repository quality and stability",



            actions:

                [

                    action

                ],



            confidence:

                issue?.confidence ??

                0.5,



            createdAt:

                Date.now()

        };
    }




    private detectAction(

        issue:

            any

    ) {


        switch(issue?.category) {


            case "ARCHITECTURE":

                return "REFACTOR";


            case "BUILD":

                return "FIX";


            case "DEPENDENCY":

                return "OPTIMIZE";


            default:

                return "ANALYZE";
        }
    }




    private createDescription(

        issue:

            any

    ) {


        return (

            `Analyze improvement opportunity: ` +

            (

                issue?.title ??

                "unknown issue"

            )

        );
    }
}