/**
 * MysticOS Agent Skill Intelligence Living World Surface
 *
 * MCK-083.15.4
 *
 * Final read-only Living World intelligence surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillIntelligenceLivingWorldContract
} from "./AgentSkillIntelligenceLivingWorldContract";

import type {
    AgentSkillIntelligenceLivingWorldEvidenceSurface
} from "./evidence/AgentSkillIntelligenceLivingWorldEvidenceSurface";



export interface AgentSkillIntelligenceLivingWorldSurface {


    livingWorld:
        AgentSkillIntelligenceLivingWorldContract;


    evidence:
        AgentSkillIntelligenceLivingWorldEvidenceSurface;


    observedAt:
        number;
}