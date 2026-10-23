import type {
    MCKAgentEvidenceRecord
} from "./MCKAgentEvidenceContract";


import type {
    MCKCheckpointRecord
} from "./MCKCheckpointContract";



export class MCKEvidenceCheckpointSynchronizer {



    synchronize(

        sessionId:
            string,


        mckId:
            string,


        step:
            string

    ) {


        const evidence:
            MCKAgentEvidenceRecord =
        {


            evidenceId:
                `EVIDENCE-${Date.now()}`,


            sessionId,


            mckId,


            action:
                step,


            status:
                "VERIFIED",


            timestamp:
                Date.now()

        };



        const checkpoint:
            MCKCheckpointRecord =
        {


            checkpointId:
                `CHECKPOINT-${Date.now()}`,


            mckId,


            completedStep:
                step,


            status:
                "COMPLETED",


            evidenceId:
                evidence.evidenceId,


            timestamp:
                Date.now()

        };



        return {


            evidence,


            checkpoint


        };

    }

}