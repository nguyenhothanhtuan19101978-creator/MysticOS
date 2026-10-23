export type FounderIntentPriority =

    | "VISIONARY"
    | "STRATEGIC"
    | "FOUNDATIONAL";



export type FounderIntentStatus =

    | "PROPOSED"
    | "ACCEPTED"
    | "ARCHIVED";




export interface FounderIntentContract {


    intentId:

        string;



    founderId:

        string;



    title:

        string;



    description:

        string;



    priority:

        FounderIntentPriority;



    status:

        FounderIntentStatus;



    createdAt:

        number;



}