import type {
    FounderControlDomain,
    FounderControlState
} from "./FounderMasterControlPlaneContract";



export type FounderMasterEvidenceEvent =

    | "INTENT_RECEIVED"

    | "DOMAIN_ROUTED"

    | "GOVERNANCE_STATE_UPDATED";



export interface FounderMasterEvidenceRecord {


    id:
        string;


    event:
        FounderMasterEvidenceEvent;


    domain:
        FounderControlDomain;


    governanceStatus:
        FounderControlState["governanceStatus"];


    intent:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderMasterControlPlaneGovernanceEvidenceLedger {



    private readonly records:
        FounderMasterEvidenceRecord[] = [];



    append(

        record:
            FounderMasterEvidenceRecord

    ):
        FounderMasterEvidenceRecord {


        this.records.push(record);

        return record;
    }



    latest():

        FounderMasterEvidenceRecord | undefined {


        return this.records[
            this.records.length - 1
        ];
    }



    getAll():

        FounderMasterEvidenceRecord[] {


        return [
            ...this.records
        ];
    }
}