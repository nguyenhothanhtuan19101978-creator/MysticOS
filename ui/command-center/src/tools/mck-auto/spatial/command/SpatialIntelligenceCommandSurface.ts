import type { SpatialGovernanceDecision } from "../governance/SpatialGovernanceDecision";
import type { SpatialCommandState } from "./SpatialCommandState";


export class SpatialIntelligenceCommandSurface {


    expose(
        decision: SpatialGovernanceDecision
    ): SpatialCommandState {


        return {

            module:
                "MCK-SPACE-002.0",


            status:
                decision.approved
                    ? "APPROVED"
                    : "REVIEW",


            approved:
                decision.approved,


            confidence:
                decision.confidence,


            timestamp:
                Date.now()

        };

    }

}