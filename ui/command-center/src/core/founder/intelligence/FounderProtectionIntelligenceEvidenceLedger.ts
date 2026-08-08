import type {
    FounderProtectionAssessment
} from "./FounderProtectionIntelligenceContract";


export type FounderProtectionEvidenceEvent =
    | "SIGNAL_ANALYZED"
    | "RISK_ASSESSED"
    | "RECOMMENDATION_CREATED";


export interface FounderProtectionEvidenceRecord {

    id:
        string;


    event:
        FounderProtectionEvidenceEvent;


    riskLevel:
        FounderProtectionAssessment["riskLevel"];


    confidence:
        number;


    recommendation:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderProtectionIntelligenceEvidenceLedger {


    private readonly records:
        FounderProtectionEvidenceRecord[] = [];



    append(
        record:
            FounderProtectionEvidenceRecord
    ):
        FounderProtectionEvidenceRecord {


        this.records.push(record);

        return record;
    }



    latest():

        FounderProtectionEvidenceRecord | undefined {


        return this.records[
            this.records.length - 1
        ];
    }



    getAll():

        FounderProtectionEvidenceRecord[] {


        return [
            ...this.records
        ];
    }
}