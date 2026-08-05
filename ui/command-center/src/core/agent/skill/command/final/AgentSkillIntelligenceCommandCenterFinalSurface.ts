/**
 * MysticOS Agent Skill Intelligence Command Center Final Surface
 *
 * MCK-083.11.4
 *
 * Final read-only observation surface
 * for Agent Skill Intelligence.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillIntelligenceCommandCenterFinalContract
} from "./AgentSkillIntelligenceCommandCenterFinalContract";

import type {
    AgentSkillCommandCenterFinalEvidence
} from "./evidence/AgentSkillCommandCenterFinalEvidenceBridge";



export interface AgentSkillIntelligenceCommandCenterFinalSurface {


    contract:
        AgentSkillIntelligenceCommandCenterFinalContract;


    evidence:
        AgentSkillCommandCenterFinalEvidence;


    generatedAt:
        number;
}