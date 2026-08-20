import type { JSXRefactoringSimulation } from "./JSXRefactoringSimulation";
import type { JSXSafeMigrationPlan } from "./JSXSafeMigrationPlan";


export class JSXSafeMigrationPlanner {

    plan(
        simulation: JSXRefactoringSimulation,
    ): JSXSafeMigrationPlan[] {

        if (
            simulation.safe !== true
        ) {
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
                    false,

            },
        ];
    }
}
