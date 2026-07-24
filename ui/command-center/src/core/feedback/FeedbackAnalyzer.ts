// src/core/feedback/FeedbackAnalyzer.ts


import type {

    Feedback

}

from "./Feedback";





export class FeedbackAnalyzer {



analyze(

    feedbacks:Feedback[]

){



    if(

        feedbacks.length === 0

    ){

        return {


            average:0,


            status:"no-data"


        };

    }





    const average =

        feedbacks.reduce(

            (

                total,

                item

            ) =>

            total + item.score,

            0

        )

        /

        feedbacks.length;





    return {


        average,


        status:

        average >= 0.7

        ?

        "healthy"

        :

        "needs-adjustment"



    };



}



}