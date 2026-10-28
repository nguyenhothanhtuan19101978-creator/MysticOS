import { ArgumentEvaluationModel }
from "./ArgumentEvaluationModel";

import { ReasoningConsensusManager }
from "./ReasoningConsensusManager";

import { StrategicReasoningOutput }
from "./StrategicReasoningOutput";


export class CollectiveReasoningEngine {


    private evaluator =
        new ArgumentEvaluationModel();


    private consensus =
        new ReasoningConsensusManager();


    private output =
        new StrategicReasoningOutput();



    reason(
        argumentsList: unknown[]
    ) {


        const evaluations =
            argumentsList.map(argument =>
                this.evaluator.evaluate(
                    argument
                )
            );


        const conclusion =
            this.consensus.reach(
                evaluations
            );


        return this.output.generate(
            conclusion
        );

    }


}
