export type AgentCapability =

    "OBSERVE" |
    "ANALYZE" |
    "PLAN" |
    "EXECUTE" |
    "LEARN";



export type AgentAuthority =

    "READ" |
    "PROPOSE" |
    "EXECUTE_APPROVED";



export type GovernanceDecision =

    "ALLOW" |
    "DENY" |
    "REVIEW";



export interface AgentGovernanceContract {


    agentId:

        string;



    capability:

        AgentCapability;



    authority:

        AgentAuthority;



    decision:

        GovernanceDecision;



    reason:

        string;



    timestamp:

        number;

}