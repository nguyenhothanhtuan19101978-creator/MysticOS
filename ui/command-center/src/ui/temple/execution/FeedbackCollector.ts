// src/ui/temple/execution/FeedbackCollector.ts


export class FeedbackCollector {



    collect(

        action:string

    ){


        return {


            action,


            feedback:

                "LEARNING_DATA",


            timestamp:

                Date.now()


        };


    }


}