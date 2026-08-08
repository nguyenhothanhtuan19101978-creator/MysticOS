export type EmergencyEvidenceEvent =
    | "KEY_ACTIVATED"
    | "AUTHORITY_VERIFIED"
    | "PROTECTION_TRIGGERED"
    | "STATE_CHANGED";


export interface MysticOSEmergencyEvidenceRecord {

    id: string;

    event:
        EmergencyEvidenceEvent;

    state: string;

    reason: string;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class MysticOSEmergencyProtectionEvidenceLedger {


    private readonly records:
        MysticOSEmergencyEvidenceRecord[] = [];


    append(
        record:
            MysticOSEmergencyEvidenceRecord
    ):
        MysticOSEmergencyEvidenceRecord {


        this.records.push(record);

        return record;
    }


    getRecords():

        MysticOSEmergencyEvidenceRecord[] {


        return [
            ...this.records
        ];
    }


    latest():

        MysticOSEmergencyEvidenceRecord | undefined {


        return this.records[
            this.records.length - 1
        ];
    }
}