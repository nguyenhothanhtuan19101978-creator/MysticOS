import type {
    GovernanceFeedback
}
from "./GovernanceFeedback";




export class GovernanceFeedbackRegistry {



    private feedbacks:
        GovernanceFeedback[] = [];




    register(
        feedback:GovernanceFeedback
    ):void {


        this.feedbacks.push(
            feedback
        );

    }





    getAll():
        GovernanceFeedback[] {


        return [
            ...this.feedbacks
        ];

    }





    findByDecision(
        decisionId:string
    ):
    GovernanceFeedback[] {


        return this.feedbacks.filter(
            item =>
                item.decisionId === decisionId
        );

    }



}




export const governanceFeedbackRegistry =
    new GovernanceFeedbackRegistry();

