import type {
    ExecutionEvidenceContract
} from "../../execution/contract/ExecutionEvidenceContract";



export interface ImprovementFeedbackSignal {


    sourceExecutionId:

        string;



    success:

        boolean;



    confidence:

        number;



    learningMessage:

        string;



    createdAt:

        number;
}



export class ImprovementFeedbackEvidenceAdapter {



    private readonly signals:

        ImprovementFeedbackSignal[] = [];



    adapt(

        evidence:

            ExecutionEvidenceContract

    ): ImprovementFeedbackSignal {



        const signal:

            ImprovementFeedbackSignal = {


            sourceExecutionId:

                evidence.executionId,


            success:

                evidence.status === "COMPLETED",


            confidence:

                evidence.confidence,


            learningMessage:

                evidence.status === "COMPLETED"

                    ?

                    "Execution pattern can be reused"

                    :

                    "Execution pattern requires improvement",


            createdAt:

                Date.now()

        };



        this.signals.push(

            signal

        );



        return signal;

    }



    getSignals():

        ImprovementFeedbackSignal[] {


        return [

            ...this.signals

        ];

    }

}