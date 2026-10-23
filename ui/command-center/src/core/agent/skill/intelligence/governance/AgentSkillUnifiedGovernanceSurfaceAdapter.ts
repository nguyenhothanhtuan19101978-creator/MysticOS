/**
 * MysticOS Agent Skill Unified Governance Surface Adapter
 *
 * MCK-083.8.4
 *
 * Combines unified intelligence governance
 * snapshot with evidence surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - runtime mutation
 */


import type {
    AgentSkillUnifiedIntelligenceGovernanceSnapshot
} from "./AgentSkillUnifiedIntelligenceGovernanceSnapshot";

import type {
    AgentSkillUnifiedGovernanceEvidenceSurface
} from "./evidence/AgentSkillUnifiedGovernanceEvidenceSurface";



export interface AgentSkillUnifiedGovernanceSurface {


    snapshot:
        AgentSkillUnifiedIntelligenceGovernanceSnapshot;


    evidence:
        AgentSkillUnifiedGovernanceEvidenceSurface;


    generatedAt:
        number;
}



export class AgentSkillUnifiedGovernanceSurfaceAdapter {


    createSurface(
        snapshot:
            AgentSkillUnifiedIntelligenceGovernanceSnapshot,

        evidence:
            AgentSkillUnifiedGovernanceEvidenceSurface
    ):
        AgentSkillUnifiedGovernanceSurface {


        return {

            snapshot,

            evidence,

            generatedAt:
                Date.now()
        };
    }
}