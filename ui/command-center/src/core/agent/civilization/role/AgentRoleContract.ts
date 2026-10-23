export type AgentRoleLevel =

    "CORE" |
    "SERVICE" |
    "ASSISTANT";



export interface AgentRoleContract {


    roleId:

        string;



    roleName:

        string;



    description:

        string;



    level:

        AgentRoleLevel;



    capabilities:

        string[];



    createdAt:

        number;

}