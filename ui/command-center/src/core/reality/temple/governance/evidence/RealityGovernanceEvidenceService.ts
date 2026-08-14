import {
    RealityGovernanceEvidenceGenerator
} from "./RealityGovernanceEvidenceGenerator";

import {
    RealityGovernanceEvidenceValidator
} from "./RealityGovernanceEvidenceValidator";


export class RealityGovernanceEvidenceService {

    private generator =
        new RealityGovernanceEvidenceGenerator();

    private validator =
        new RealityGovernanceEvidenceValidator();


    createEvidence(
        decisionId: string,
        source: string
    ) {

        const evidence =
            this.generator.generate(
                decisionId,
                source
            );

        return {
            evidence,
            valid:
                this.validator.validate(
                    evidence
                )
        };

    }

}
