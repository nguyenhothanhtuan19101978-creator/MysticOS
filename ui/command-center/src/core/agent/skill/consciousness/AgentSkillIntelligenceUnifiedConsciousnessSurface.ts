/**
 * MysticOS Agent Skill Intelligence Unified Consciousness Surface
 *
 * MCK-083.16.4
 *
 * Final read-only unified consciousness intelligence surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillIntelligenceUnifiedConsciousnessContract
} from "./AgentSkillIntelligenceUnifiedConsciousnessContract";

import type {
    AgentSkillIntelligenceUnifiedConsciousnessEvidenceSurface
} from "./evidence/AgentSkillIntelligenceUnifiedConsciousnessEvidenceSurface";



export interface AgentSkillIntelligenceUnifiedConsciousnessSurface {


    consciousness:
        AgentSkillIntelligenceUnifiedConsciousnessContract;


    evidence:
        AgentSkillIntelligenceUnifiedConsciousnessEvidenceSurface;


    observedAt:
        number;
}