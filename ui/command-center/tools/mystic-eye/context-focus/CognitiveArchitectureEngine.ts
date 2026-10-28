import { CognitiveStateModel }
from "./CognitiveStateModel";

import { AttentionResourceManager }
from "./AttentionResourceManager";

import { CognitiveGovernance }
from "./CognitiveGovernance";


export class CognitiveArchitectureEngine {


    private state =
        new CognitiveStateModel();


    private attention =
        new AttentionResourceManager();


    private governance =
        new CognitiveGovernance();



    process(
        context: unknown
    ) {


        const cognitiveState =
            this.state.evaluate(
                context
            );


        const allocation =
            this.attention.allocate(
                cognitiveState
            );


        const approval =
            this.governance.review();



        return {

            cognitiveState,

            allocation,

            approval

        };

    }


}
