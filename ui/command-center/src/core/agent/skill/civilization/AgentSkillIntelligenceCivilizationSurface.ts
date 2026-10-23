/**
 * MysticOS Agent Skill Intelligence Civilization Surface
 *
 * MCK-083.14.4
 *
 * Final read-only civilization intelligence surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillIntelligenceCivilizationContract
} from "./AgentSkillIntelligenceCivilizationContract";

import type {
    AgentSkillIntelligenceCivilizationEvidenceSurface
} from "./evidence/AgentSkillIntelligenceCivilizationEvidenceSurface";



export interface AgentSkillIntelligenceCivilizationSurface {


    civilization:
        AgentSkillIntelligenceCivilizationContract;


    evidence:
        AgentSkillIntelligenceCivilizationEvidenceSurface;


    observedAt:
        number;
}