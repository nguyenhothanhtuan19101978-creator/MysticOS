export type AgentCouncilCommandType =

    "STATUS" |
    "MEMBERS" |
    "DELEGATIONS" |
    "CONFLICTS" |
    "DECISIONS";



export interface AgentCouncilCommandContract {


    commandId:

        string;



    type:

        AgentCouncilCommandType;



    createdAt:

        number;

}