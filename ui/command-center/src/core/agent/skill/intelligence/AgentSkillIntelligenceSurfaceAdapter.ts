/**
 * MysticOS Agent Skill Intelligence Surface Adapter
 *
 * MCK-083.5.4
 *
 * Combines skill intelligence snapshot
 * with evidence surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - mission control
 */


import type {
    AgentSkillIntelligenceSnapshot
} from "./AgentSkillIntelligenceSnapshot";

import type {
    AgentSkillIntelligenceEvidenceSurface
} from "./evidence/AgentSkillIntelligenceEvidenceSurface";



export interface AgentSkillIntelligenceSurface {


    snapshot:
        AgentSkillIntelligenceSnapshot;


    evidence:
        AgentSkillIntelligenceEvidenceSurface;


    generatedAt:
        number;
}



export class AgentSkillIntelligenceSurfaceAdapter {


    createSurface(
        snapshot:
            AgentSkillIntelligenceSnapshot,

        evidence:
            AgentSkillIntelligenceEvidenceSurface
    ):
        AgentSkillIntelligenceSurface {


        return {

            snapshot,

            evidence,

            generatedAt:
                Date.now()
        };
    }
}