import { planningRegistry } from "./PlanningRegistry";
import { planningEngine } from "./PlanningEngine";

export class PlanningRuntime {

    async boot() {

        for (

            const plan

            of planningRegistry.all()

        ) {

            await planningEngine.generate(

                plan

            );

        }

    }

}

export const planningRuntime =

    new PlanningRuntime();