import type {

    FounderIdentityRecord,

    FounderEvidence

} from "./FounderIdentityContract";




export class FounderIdentityRuntime {



    createIdentity(

        founderId:
        string,

        displayName:
        string,

        evidence:
        FounderEvidence[]

    ):
    FounderIdentityRecord {


        return {


            founderId,


            displayName,


            presence:

            evidence.length > 0

            ?

            "KNOWN"

            :

            "UNKNOWN",


            evidence

        };

    }

}