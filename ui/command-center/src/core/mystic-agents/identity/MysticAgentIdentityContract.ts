export type MysticAgentOrigin =

    "MCK-AUTO" |
    "FOUNDER_CREATED" |
    "SYSTEM_GENERATED";



export type MysticAgentLifecycle =

    "CREATED" |
    "INITIALIZING" |
    "ACTIVE" |
    "SUSPENDED" |
    "RETIRED";



export type MysticAgentClass =

    "BUILDER" |
    "GUARDIAN" |
    "RESEARCHER" |
    "EXECUTOR" |
    "EVOLUTION";



export interface MysticAgentIdentityContract {


    agentId:

        string;



    name:

        string;



    description:

        string;



    agentClass:

        MysticAgentClass;



    origin:

        MysticAgentOrigin;



    purpose:

        string;



    lifecycle:

        MysticAgentLifecycle;



    createdAt:

        number;



    updatedAt:

        number;

}