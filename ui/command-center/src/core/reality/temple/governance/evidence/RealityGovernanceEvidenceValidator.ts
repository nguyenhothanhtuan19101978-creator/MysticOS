import type {
    RealityGovernanceEvidence
} from "./RealityGovernanceEvidenceContract";


export class RealityGovernanceEvidenceValidator {

    validate(
        evidence: RealityGovernanceEvidence
    ): boolean {

        return Boolean(
            evidence.id &&
            evidence.decisionId &&
            evidence.source
        );

    }

}
