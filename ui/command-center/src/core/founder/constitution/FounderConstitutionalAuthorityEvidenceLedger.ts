export type FounderConstitutionalEvidenceEvent =
    | "AUTHORITY_RECEIVED"
    | "CONSTITUTION_VALIDATED"
    | "RUNTIME_APPROVED"
    | "RUNTIME_REJECTED";


export interface FounderConstitutionalEvidenceRecord {

    id: string;

    event:
        FounderConstitutionalEvidenceEvent;

    founderAuthority:
        "FOUNDER";

    constitutionValidated:
        boolean;

    runtimeAction:
        string;

    result:
        "APPROVED"
        | "REJECTED";

    reason:
        string;

    timestamp:
        number;
}



export class FounderConstitutionalAuthorityEvidenceLedger {


    private readonly records:
        FounderConstitutionalEvidenceRecord[] = [];



    append(
        record:
            FounderConstitutionalEvidenceRecord
    ):
        FounderConstitutionalEvidenceRecord {

        this.records.push(record);

        return record;
    }



    getAll():

        FounderConstitutionalEvidenceRecord[] {

        return [
            ...this.records
        ];
    }



    latest():

        FounderConstitutionalEvidenceRecord | undefined {

        return this.records[
            this.records.length - 1
        ];
    }
}