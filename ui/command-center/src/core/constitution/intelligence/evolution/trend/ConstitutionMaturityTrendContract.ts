export type MaturityTrendStatus =

    | "GROWING"

    | "STABLE"

    | "DECLINING";



export interface MaturitySnapshot {


    snapshotId:

        string;


    maturityIndex:

        number;


    timestamp:

        number;

}



export interface ConstitutionMaturityTrendReport {


    constitutionId:

        string;


    status:

        MaturityTrendStatus;


    previousIndex:

        number;


    currentIndex:

        number;


    delta:

        number;


    generatedAt:

        number;

}