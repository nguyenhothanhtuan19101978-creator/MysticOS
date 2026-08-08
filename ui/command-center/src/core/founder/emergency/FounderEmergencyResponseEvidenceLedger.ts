import type {
    FounderEmergencyResponseAssessment
} from "./FounderEmergencyResponseIntelligenceContract";


export type FounderEmergencyEvidenceEvent =
    | "SIGNAL_RECEIVED"
    | "SCENARIO_ANALYZED"
    | "RESPONSE_RECOMMENDED";



export interface FounderEmergencyEvidenceRecord {


    id:
        string;


    event:
        FounderEmergencyEvidenceEvent;


    scenario:
        FounderEmergencyResponseAssessment["scenario"];


    severity:
        FounderEmergencyResponseAssessment["severity"];


    responseOptions:
        string[];


    requiresFounderDecision:
        boolean;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderEmergencyResponseEvidenceLedger {


    private readonly records:
        FounderEmergencyEvidenceRecord[] = [];



    append(
        record:
            FounderEmergencyEvidenceRecord
    ):
        FounderEmergencyEvidenceRecord {


        this.records.push(record);

        return record;
    }



    latest():

        FounderEmergencyEvidenceRecord | undefined {


        return this.records[
            this.records.length - 1
        ];
    }



    getAll():

        FounderEmergencyEvidenceRecord[] {


        return [
            ...this.records
        ];
    }
}