import { decisionEngine } from "./DecisionEngine";
import { decisionRegistry } from "./DecisionRegistry";

export class DecisionRuntime {

    async run() {

        await decisionEngine.evaluate(

            decisionRegistry.all()

        );

    }

}

export const decisionRuntime =

    new DecisionRuntime();