export type FounderLegacyEvidenceType =
    | "VISION_RECORD"
    | "ARCHITECTURE_DECISION"
    | "GOVERNANCE_DECISION"
    | "EVOLUTION_MILESTONE";


export interface FounderLegacyEvidence {

    id: string;

    legacyRecordId: string;

    type:
        FounderLegacyEvidenceType;

    description: string;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderLegacyEvidenceLayer {


    private readonly evidence:
        FounderLegacyEvidence[] = [];


    record(
        item:
            FounderLegacyEvidence
    ):
        FounderLegacyEvidence {


        this.evidence.push(item);

        return item;
    }


    getEvidence():

        FounderLegacyEvidence[] {


        return [
            ...this.evidence
        ];
    }


    findByLegacyRecord(
        legacyRecordId: string
    ):
        FounderLegacyEvidence[] {


        return this.evidence.filter(
            item =>
                item.legacyRecordId ===
                legacyRecordId
        );
    }
}

