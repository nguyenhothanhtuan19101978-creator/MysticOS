import type {
    MCKRecoveryDecision
} from "./MCKRecoveryContract";



export interface MCKRecoveryEvidence {


    recovery:
        string;


    approved:
        boolean;


    timestamp:
        number;

}



export class MCKRecoveryEvidenceAdapter {



    create(

        decision:
            MCKRecoveryDecision

    ):
        MCKRecoveryEvidence {


        return {


            recovery:
                decision.action,



            approved:
                decision.approved,



            timestamp:
                Date.now()

        };

    }

}