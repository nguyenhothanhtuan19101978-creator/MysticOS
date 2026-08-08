export type MCKAgentGovernanceDecision =
    | "APPROVED"
    | "BLOCKED";


export interface MCKAgentGovernanceRequest {


    mckId:
        string;


    agentAction:
        string;


    founderIntent:
        string;


    constitutionAligned:
        boolean;


    timestamp:
        number;

}



export interface MCKAgentGovernanceResult {


    decision:
        MCKAgentGovernanceDecision;


    reason:
        string;


    governanceEvidenceId:
        string;


    timestamp:
        number;

}