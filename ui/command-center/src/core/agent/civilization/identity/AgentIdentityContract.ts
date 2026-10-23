export type AgentStatus =

    "ACTIVE" |
    "INACTIVE" |
    "SUSPENDED";



export type AgentRole =

    "PLANNER" |
    "EXECUTOR" |
    "MEMORY" |
    "GOVERNANCE" |
    "OBSERVER";



export interface AgentIdentityContract {


    agentId:

        string;



    name:

        string;



    role:

        AgentRole;



    capabilities:

        string[];



    authority:

        string[];



    status:

        AgentStatus;



    createdAt:

        number;

}