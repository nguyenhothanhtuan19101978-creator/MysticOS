/**
 * MysticOS Agent Skill Constitutional Governance Contract
 *
 * MCK-083.9.1
 *
 * Defines constitutional alignment
 * boundary for Agent Skill Intelligence.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


export type ConstitutionalAlignmentState =
    | "ALIGNED"
    | "WARNING"
    | "VIOLATION";



export interface AgentSkillConstitutionalGovernanceContract {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Constitution alignment state
     */
    alignment:
        ConstitutionalAlignmentState;


    /**
     * Governance authority boundary
     */
    authorityBoundary: {

        canObserve: boolean;

        canRecommend: boolean;

        canExecute: boolean;
    };


    /**
     * Immutable constitution reference
     */
    constitutionReference: string;


    /**
     * Evidence references
     */
    evidenceIds: string[];


    /**
     * Creation timestamp
     */
    timestamp: number;
}