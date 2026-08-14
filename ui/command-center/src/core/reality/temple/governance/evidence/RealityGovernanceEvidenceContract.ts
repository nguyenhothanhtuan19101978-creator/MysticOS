export interface RealityGovernanceEvidence {

    id: string;

    decisionId: string;

    source: string;

    description: string;

    confidence: number;

}


export interface RealityGovernanceEvidenceContract {

    generateEvidence(
        decisionId: string,
        source: string
    ): RealityGovernanceEvidence;


    validateEvidence(
        evidence: RealityGovernanceEvidence
    ): boolean;

}
