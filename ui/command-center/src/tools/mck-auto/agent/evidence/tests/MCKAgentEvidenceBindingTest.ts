import {

    MCKAgentEvidenceBinder

} from "../MCKAgentEvidenceBinder";



export class MCKAgentEvidenceBindingTest {


    run(){


        const binder =
            new MCKAgentEvidenceBinder();



        const result =
            binder.record({

                sessionId:
                    "AUTO-SESSION-017.3",


                mckId:
                    "MCK-AUTO-017.3",


                step:
                    "EVIDENCE_BINDING",


                executionId:
                    "EXEC-001",


                result:
                    "SUCCESS",


                timestamp:
                    Date.now()

            });



        return {


            success:
                result.recorded,


            evidenceId:
                result.evidenceId

        };

    }

}