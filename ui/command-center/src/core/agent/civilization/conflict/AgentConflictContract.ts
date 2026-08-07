export type ConflictStatus =

    "DETECTED" |
    "RESOLVED" |
    "ESCALATED";



export type ConflictDecision =

    "FIRST_AGENT" |
    "SECOND_AGENT" |
    "REVIEW";



export interface AgentConflictContract {


    conflictId:

        string;



    firstAgentId:

        string;



    secondAgentId:

        string;



    firstProposal:

        string;



    secondProposal:

        string;



    firstConfidence:

        number;



    secondConfidence:

        number;



    decision?:

        ConflictDecision;



    status:

        ConflictStatus;



    reason?:

        string;



    createdAt:

        number;



    resolvedAt?:

        number;

}