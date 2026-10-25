/**
 * MysticOS Governance Evidence Contract
 *
 * MCK-UI-REALITY-009.5
 *
 * Boundary:
 *
 * Command Evidence
 *        ↓
 * Governance Observation
 *
 *
 * MUST NOT contain:
 * - governance decision logic
 * - authorization logic
 * - runtime execution
 */


export type GovernanceEvidenceStatus =

    | "COMPLIANT"

    | "REJECTED"

    | "UNKNOWN";





export interface GovernanceEvidence {


    /**
     * Evidence identifier
     */
    id:
        string;



    /**
     * Source command
     */
    commandId:
        string;



    /**
     * Command action
     */
    action:
        string;



    /**
     * Governance state
     */
    status:
        GovernanceEvidenceStatus;



    /**
     * Human readable explanation
     */
    explanation:
        string;



    /**
     * Evidence timestamp
     */
    createdAt:
        number;

}