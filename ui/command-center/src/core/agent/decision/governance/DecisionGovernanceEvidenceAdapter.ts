import type { AgentDecisionEvidence } from "../AgentDecisionEvidence";

import type { DecisionGovernanceEvaluationResult } from "./DecisionGovernanceEvaluationResult";
import type { DecisionGovernanceEvidenceMapper } from "./DecisionGovernanceEvidenceMapper";

export class DecisionGovernanceEvidenceAdapter {

    private readonly mapper:
        DecisionGovernanceEvidenceMapper;

    constructor(
        mapper: DecisionGovernanceEvidenceMapper,
    ) {
        this.mapper = mapper;
    }

    adapt(
        evaluation: DecisionGovernanceEvaluationResult,
    ): AgentDecisionEvidence {

        return this.mapper.map(
            evaluation,
        );

    }

}