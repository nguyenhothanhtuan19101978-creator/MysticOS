/**
 * MysticOS Agent Skill Command Center Final Evidence Bridge
 *
 * MCK-083.11.3
 *
 * Bridges final governance evidence
 * into Command Center observation.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillFinalGovernanceEvidenceSurface
} from "../../../intelligence/final/evidence/AgentSkillFinalGovernanceEvidenceSurface";



export interface AgentSkillCommandCenterFinalEvidence {


    skillId: string;


    evidenceIds: string[];


    confidence: number;


    source: string;


    timestamp: number;
}



export class AgentSkillCommandCenterFinalEvidenceBridge {


    bridge(
        evidence:
            AgentSkillFinalGovernanceEvidenceSurface

    ):
        AgentSkillCommandCenterFinalEvidence {


        return {

            skillId:
                evidence.skillId,


            evidenceIds:
                [
                    ...evidence.intelligenceEvidenceIds,
                    ...evidence.governanceEvidenceIds,
                    ...evidence.constitutionalEvidenceIds
                ],


            confidence:
                evidence.confidence,


            source:
                "AgentSkillCommandCenter",


            timestamp:
                Date.now()
        };
    }
}