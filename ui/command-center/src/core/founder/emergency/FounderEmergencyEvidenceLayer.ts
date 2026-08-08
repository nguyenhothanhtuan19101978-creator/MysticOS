export type FounderEmergencyEventType =
    | "TRIGGER"
    | "ACTIVATE_PROTECTION"
    | "ENTER_PRESERVATION"
    | "RECOVERY"
    | "RESUME";


export interface FounderEmergencyEvidence {

    id: string;

    eventType: FounderEmergencyEventType;

    reason: string;

    authority: "FOUNDER";

    timestamp: number;

    context?: string;
}


export class FounderEmergencyEvidenceLayer {


    private readonly records:
        FounderEmergencyEvidence[] = [];


    record(
        evidence: FounderEmergencyEvidence
    ): FounderEmergencyEvidence {


        this.records.push(evidence);

        return evidence;
    }


    history():
        FounderEmergencyEvidence[] {

        return [
            ...this.records
        ];
    }


    latest():
        FounderEmergencyEvidence | undefined {

        return this.records[
            this.records.length - 1
        ];
    }
}