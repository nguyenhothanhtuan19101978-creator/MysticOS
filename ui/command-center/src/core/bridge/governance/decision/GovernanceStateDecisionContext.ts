/**
 * MCK-BRIDGE-002.3.2
 * Governance State Decision Context
 */


import type {
    ConstitutionalStateContract
} from "../state/ConstitutionalStateContract";


export interface GovernanceStateDecisionContext {


    decisionId:
        string;


    state:
        ConstitutionalStateContract;


    requestedBy:
        string;


    timestamp:
        string;

}