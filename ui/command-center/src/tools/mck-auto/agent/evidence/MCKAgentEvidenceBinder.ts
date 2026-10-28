import type {

    MCKAgentEvidenceRequest,

    MCKAgentEvidenceResult

} from "./MCKAgentEvidenceBindingContract";



export class MCKAgentEvidenceBinder {



    record(

        request:
            MCKAgentEvidenceRequest

    ):
        MCKAgentEvidenceResult {



        const evidenceId =

            `EVIDENCE-${request.mckId}-${Date.now()}`;



        return {


            evidenceId,


            recorded:
                true,


            timestamp:
                Date.now()

        };

    }

}