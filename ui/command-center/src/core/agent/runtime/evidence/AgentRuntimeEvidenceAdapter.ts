import type {

    AgentRuntimeEvidenceContract

} from "./AgentRuntimeEvidenceContract";



export class AgentRuntimeEvidenceAdapter {



    private readonly history:

        AgentRuntimeEvidenceContract[] = [];



    capture(

        evidence:
            AgentRuntimeEvidenceContract

    ): AgentRuntimeEvidenceContract {



        const recorded:

            AgentRuntimeEvidenceContract = {


                ...evidence,


                trace: [

                    ...evidence.trace,

                    "Runtime evidence captured",

                    "Lifecycle observation stored"

                ],


                timestamp:
                    Date.now()
            };



        this.history.push(
            recorded
        );



        return recorded;
    }




    getHistory():

        AgentRuntimeEvidenceContract[] {


        return [

            ...this.history

        ];
    }
}