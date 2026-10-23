/**
 * MysticOS Agent Skill Governance Command Evidence Bridge
 *
 * MCK-083.7.4
 *
 * Bridges governance command responses
 * into evidence records.
 *
 * MUST NOT contain:
 * - approval execution
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillGovernanceCommandResponse
} from "../AgentSkillGovernanceCommand";



export interface AgentSkillGovernanceCommandEvidence {


    /**
     * Evidence identifier
     */
    evidenceId: string;


    /**
     * Related command identifier
     */
    commandId: string;


    /**
     * Command status
     */
    status:
        | "SUCCESS"
        | "NOT_FOUND";


    /**
     * Governance evidence references
     */
    referencedEvidenceIds: string[];


    /**
     * Creation timestamp
     */
    timestamp: number;
}



export class AgentSkillGovernanceCommandEvidenceBridge {


    createEvidence(
        response:
            AgentSkillGovernanceCommandResponse
    ):
        AgentSkillGovernanceCommandEvidence {


        return {

            evidenceId:
                crypto.randomUUID(),

            commandId:
                response.commandId,

            status:
                response.status,

            referencedEvidenceIds:
                response.evidenceIds ?? [],

            timestamp:
                Date.now()
        };
    }
}