/**
 * MysticOS Agent Skill Intelligence Governance Certified Surface
 *
 * MCK-083.13.4
 *
 * Final read-only certified governance surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - permission grant logic
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillIntelligenceGovernanceCertificationContract
} from "./AgentSkillIntelligenceGovernanceCertificationContract";

import type {
    AgentSkillIntelligenceGovernanceCertificationEvidenceSurface
} from "./evidence/AgentSkillIntelligenceGovernanceCertificationEvidenceSurface";



export interface AgentSkillIntelligenceGovernanceCertifiedSurface {


    certification:
        AgentSkillIntelligenceGovernanceCertificationContract;


    evidence:
        AgentSkillIntelligenceGovernanceCertificationEvidenceSurface;


    certifiedAt:
        number;
}