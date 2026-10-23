import type {

    GovernanceFeedback

}

from "./GovernanceFeedback";





export class GovernanceLearningMemory {



    private feedbacks:

        GovernanceFeedback[];





    constructor(){


        this.feedbacks = [];

    }





    record(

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





    clear():void {


        this.feedbacks = [];

    }



}





export const governanceLearningMemory =

    new GovernanceLearningMemory();

