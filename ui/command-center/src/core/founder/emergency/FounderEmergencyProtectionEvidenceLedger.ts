export type FounderProtectionEvidenceEvent =
    | "REQUEST_CREATED"
    | "GATEWAY_APPROVED"
    | "PROTECTION_ENFORCED"
    | "PROTECTION_BLOCKED";



export interface FounderEmergencyProtectionEvidenceRecord {


    id:
        string;


    event:
        FounderProtectionEvidenceEvent;


    action:
        string;


    status:
        "PROTECTED"
        | "BLOCKED";


    reason:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderEmergencyProtectionEvidenceLedger {


    private readonly records:
        FounderEmergencyProtectionEvidenceRecord[] = [];



    append(
        record:
            FounderEmergencyProtectionEvidenceRecord
    ):
        FounderEmergencyProtectionEvidenceRecord {


        this.records.push(record);

        return record;
    }



    latest():

        FounderEmergencyProtectionEvidenceRecord | undefined {


        return this.records[
            this.records.length - 1
        ];
    }



    getAll():

        FounderEmergencyProtectionEvidenceRecord[] {


        return [
            ...this.records
        ];
    }
}