import {
    MCKEvidenceCheckpointSynchronizer
} from "../MCKEvidenceCheckpointSynchronizer";



export class MCKEvidenceCheckpointSynchronizerTest {



    run(){


        const synchronizer =
            new MCKEvidenceCheckpointSynchronizer();



        const result =
            synchronizer.synchronize(

                "AUTO-SESSION-001",

                "MCK-AUTO-016.3",

                "EVIDENCE_SYNC"

            );



        return {


            success:

                result.evidence.status ===
                "VERIFIED"

                &&

                result.checkpoint.status ===
                "COMPLETED",


            evidenceId:

                result.evidence.evidenceId


        };

    }

}