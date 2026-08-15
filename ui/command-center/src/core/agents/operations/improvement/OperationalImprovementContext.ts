import type {
    OperationalCapabilityGap
} from "./OperationalCapabilityGap";

import type {
    OperationalImprovementEvidence
} from "./OperationalImprovementEvidence";

export interface OperationalImprovementContext {

    agentId:string;

    capabilities:string[];

    gaps:OperationalCapabilityGap[];

    evidence:OperationalImprovementEvidence[];

}
