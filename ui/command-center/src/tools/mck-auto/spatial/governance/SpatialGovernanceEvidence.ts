export interface SpatialGovernanceEvidence {

    module: string;

    approved: boolean;

    confidence: number;

    timestamp: number;

}



export function createSpatialGovernanceEvidence(
    decision: {
        approved: boolean;
        confidence: number;
        timestamp: number;
    }
): SpatialGovernanceEvidence {


    return {

        module:
            "MCK-SPACE-001.9",


        approved:
            decision.approved,


        confidence:
            decision.confidence,


        timestamp:
            decision.timestamp

    };

}