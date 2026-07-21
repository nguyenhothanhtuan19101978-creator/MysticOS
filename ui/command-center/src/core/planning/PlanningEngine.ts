import type { Plan } from "./Plan";

export class PlanningEngine {

    async generate(

        plan: Plan

    ) {

        console.log(

            "PLAN:",

            plan.title

        );

        console.table(

            plan.steps

        );

        return {

            success: true,

            totalSteps:

                plan.steps.length,

            estimatedHours:

                plan.estimatedHours,

        };

    }

}

export const planningEngine =

    new PlanningEngine();