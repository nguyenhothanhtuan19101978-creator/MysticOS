// src/core/feedback/FeedbackCollector.ts


import type {

    Feedback

}

from "./Feedback";





export class FeedbackCollector {



private feedbacks:

Feedback[]

=

[];





collect(

    feedback:Feedback

){


    this.feedbacks.push(

        feedback

    );


}





all(){

    return [

        ...this.feedbacks

    ];

}



}