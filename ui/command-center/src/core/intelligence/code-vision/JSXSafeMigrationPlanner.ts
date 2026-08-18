import {
    JSXSafeMigrationPlan
} from "./JSXSafeMigrationPlan";


import {
    JSXRefactoringSimulationResult
} from "./JSXRefactoringSimulationEngine";


export class JSXSafeMigrationPlanner {


    plan(
        simulation: JSXRefactoringSimulationResult
    ): JSXSafeMigrationPlan[] {


        if(
            !simulation.safe
        ){
            return [];
        }


        return [
            {

                id:
                "migration-" +
                simulation.targetNodeId,


                action:
                "EXTRACT_COMPONENT",


                targetNodeId:
                simulation.targetNodeId,


                description:
                "Safely extract JSX node into isolated component",


                risk:
                "LOW",


                confidence:
                0.95,


                reversible:
                true,


                approved:
                false

            }
        ];

    }

}