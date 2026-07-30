import { ContextPriorityModel } from "./ContextPriorityModel";

export class ContextFocusEvaluator {

    private priorityModel =
        new ContextPriorityModel();


    evaluate(context: unknown) {

        const priority =
            this.priorityModel.calculate(context);

        return {
            context,
            confidence: 0.5,
            ...priority
        };

    }

}
