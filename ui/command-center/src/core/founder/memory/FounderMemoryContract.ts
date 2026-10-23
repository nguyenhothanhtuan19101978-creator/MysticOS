export type FounderMemoryCategory =

    | "VISION"
    | "DECISION"
    | "PRINCIPLE"
    | "EVOLUTION";



export type FounderMemorySignificance =

    | "CORE"
    | "IMPORTANT"
    | "REFERENCE";



export interface FounderMemoryContract {


    memoryId:

        string;



    founderId:

        string;



    category:

        FounderMemoryCategory;



    content:

        string;



    significance:

        FounderMemorySignificance;



    createdAt:

        number;



}