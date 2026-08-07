export type SelfDevelopmentCommandType =

    "STATUS" |
    "START" |
    "TRANSITION" |
    "LEARNING";



export interface SelfDevelopmentCommandContract {


    commandId:

        string;



    type:

        SelfDevelopmentCommandType;



    payload?:

        Record<string, unknown>;



    createdAt:

        number;

}