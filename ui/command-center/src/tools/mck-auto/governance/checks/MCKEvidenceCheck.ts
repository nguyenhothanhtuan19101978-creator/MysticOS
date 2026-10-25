export interface EvidenceCheckResult {


    available:
        boolean;


}


export class MCKEvidenceCheck {


    verify(
        evidenceId?: string
    ):
        EvidenceCheckResult {


        return {


            available:
                !!evidenceId


        };


    }

}