export type GovernanceCommandType =

    "STATUS" |
    "PERMISSIONS" |
    "AUDIT";



export interface GovernanceCommandContract {


    commandId:

        string;



    type:

        GovernanceCommandType;



    agentId?:

        string;



    createdAt:

        number;

}