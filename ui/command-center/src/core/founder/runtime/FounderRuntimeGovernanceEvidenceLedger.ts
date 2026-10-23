export type FounderRuntimeEvidenceEvent =
    | "AUTHORITY_CHECKED"
    | "PROTECTION_EVALUATED"
    | "RUNTIME_ALLOWED"
    | "RUNTIME_BLOCKED";


export interface FounderRuntimeEvidenceRecord {

    id: string;

    event:
        FounderRuntimeEvidenceEvent;

    operation:
        string;

    result:
        "ALLOWED"
        | "BLOCKED";

    authority:
        "FOUNDER";

    reason:
        string;

    timestamp:
        number;
}



export class FounderRuntimeGovernanceEvidenceLedger {


    private readonly records:
        FounderRuntimeEvidenceRecord[] = [];


    append(
        record:
            FounderRuntimeEvidenceRecord
    ):
        FounderRuntimeEvidenceRecord {


        this.records.push(record);

        return record;
    }



    getAll():

        FounderRuntimeEvidenceRecord[] {


        return [
            ...this.records
        ];
    }



    latest():

        FounderRuntimeEvidenceRecord | undefined {


        return this.records[
            this.records.length - 1
        ];
    }
}