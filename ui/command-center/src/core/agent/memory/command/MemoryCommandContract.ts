export type MemoryCommandType =

    "STATUS" |
    "HISTORY" |
    "PATTERNS" |
    "INSIGHTS";



export interface MemoryCommandContract {


    commandId:

        string;



    type:

        MemoryCommandType;



    limit?:

        number;



    createdAt:

        number;

}