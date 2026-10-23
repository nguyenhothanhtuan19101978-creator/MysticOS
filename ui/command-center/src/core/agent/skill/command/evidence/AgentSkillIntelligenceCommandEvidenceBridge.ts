/**
 * MysticOS Agent Skill Intelligence Command Evidence Bridge
 *
 * MCK-083.6.4
 *
 * Bridges intelligence command responses
 * with evidence references.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - mission control
 */


import type {
    AgentSkillIntelligenceCommandResponse
} from "../AgentSkillIntelligenceCommand";



export interface AgentSkillIntelligenceCommandEvidence {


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
     * Referenced evidence ids
     */
    referencedEvidenceIds: string[];


    /**
     * Creation timestamp
     */
    timestamp: number;
}



export class AgentSkillIntelligenceCommandEvidenceBridge {


    createEvidence(
        response:
            AgentSkillIntelligenceCommandResponse
    ):
        AgentSkillIntelligenceCommandEvidence {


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