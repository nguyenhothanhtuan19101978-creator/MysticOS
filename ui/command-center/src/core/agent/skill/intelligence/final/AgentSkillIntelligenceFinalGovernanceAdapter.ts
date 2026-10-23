/**
 * MysticOS Agent Skill Intelligence Final Governance Adapter
 *
 * MCK-083.10.2
 *
 * Produces final governance snapshot
 * from unified governance surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillIntelligenceFinalGovernanceSnapshot
} from "./AgentSkillIntelligenceFinalGovernanceSnapshot";

import type {
    AgentSkillUnifiedGovernanceSurface
} from "../governance/AgentSkillUnifiedGovernanceSurface";



export class AgentSkillIntelligenceFinalGovernanceAdapter {


    createSnapshot(
        surface:
            AgentSkillUnifiedGovernanceSurface,

    ):
        AgentSkillIntelligenceFinalGovernanceSnapshot {


        return {

            skillId:
                surface.snapshot.skillId,


            health:
                surface.snapshot.state === "HEALTHY"
                    ? "HEALTHY"
                    : "DEGRADED",


            intelligence: {

                capabilityType:
                    surface.snapshot.capability.type,

                confidence:
                    surface.snapshot.capability.confidence
            },


            governance: {

                level:
                    surface.snapshot.governance.level,

                status:
                    surface.snapshot.governance.status
            },


            constitution: {

                alignment:
                    "ALIGNED",

                reference:
                    "MysticOS-Constitution-v1.0"
            },


            evidenceIds:
                surface.evidence.intelligenceEvidenceIds
                    .concat(
                        surface.evidence.governanceEvidenceIds
                    ),


            timestamp:
                Date.now()
        };
    }
}