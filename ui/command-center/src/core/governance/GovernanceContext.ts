/**
 * MysticOS Governance Context Contract v1.0
 *
 * Role:
 * - Provide evaluation context for governance rules
 * - Carry runtime action information
 * - Separate intelligence from authority decision
 */





export type GovernanceSeverity =

    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";







export interface GovernanceContext {


    /**
     * Requested runtime action
     */
    action:string;





    /**
     * Risk severity level
     */
    severity:
        GovernanceSeverity;





    /**
     * Intelligence confidence
     */
    confidence:string;





    /**
     * Target runtime component
     */
    component:string;





    /**
     * Can system recover safely?
     */
    recoverable:boolean;





    /**
     * Origin of request
     */
    source:string;



}