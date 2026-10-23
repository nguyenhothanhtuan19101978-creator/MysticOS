export type MCKDecisionPriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export type MCKDecisionAction =

    | "CONTINUE"

    | "INVESTIGATE"

    | "RECOVER"

    | "WAIT";



export interface MCKAgentDecisionProposal {


    decisionId:

        string;


    mckId:

        string;


    priority:

        MCKDecisionPriority;


    action:

        MCKDecisionAction;


    reason:

        string;


    confidence:

        number;


    timestamp:

        number;

}