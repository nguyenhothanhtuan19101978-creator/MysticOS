import type {
    GovernanceLearningSignal
}
from "./GovernanceLearningSignal";




export class GovernanceLearningRegistry {



    private signals:
        GovernanceLearningSignal[] = [];




    register(
        signal:GovernanceLearningSignal
    ):void {


        this.signals.push(
            signal
        );

    }





    getAll():
        GovernanceLearningSignal[] {


        return [
            ...this.signals
        ];

    }





    findByDecision(
        decisionId:string
    ) {


        return this.signals.filter(

            signal =>
                signal.decisionId === decisionId

        );

    }



}





export const governanceLearningRegistry =
    new GovernanceLearningRegistry();

