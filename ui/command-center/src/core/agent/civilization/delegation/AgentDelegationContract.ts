export type DelegationStatus =

    "REQUESTED" |
    "ACCEPTED" |
    "REJECTED" |
    "COMPLETED";



export interface AgentDelegationContract {


    delegationId:

        string;



    sourceAgentId:

        string;



    targetAgentId:

        string;



    objective:

        string;



    requiredCapability:

        string;



    status:

        DelegationStatus;



    createdAt:

        number;



    completedAt?:

        number;

}