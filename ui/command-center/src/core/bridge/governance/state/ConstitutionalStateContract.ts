/**
 * MCK-BRIDGE-002.3.1
 * Constitutional State Contract
 *
 * Governance boundary contract
 */

export interface ConstitutionalStateContract {


    /**
     * State identity
     */
    stateId:
        string;


    /**
     * Origin world
     */
    sourceWorld:
        string;


    /**
     * Constitution version
     */
    constitutionVersion:
        string;


    /**
     * Applicable rules
     */
    ruleSet:
        string[];


    /**
     * Governance approval flag
     */
    approved:
        boolean;


    /**
     * Creation timestamp
     */
    timestamp:
        string;


    /**
     * Evidence trace
     */
    evidenceId?:
        string;

}