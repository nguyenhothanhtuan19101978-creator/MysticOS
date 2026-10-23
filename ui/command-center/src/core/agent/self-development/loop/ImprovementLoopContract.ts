export type ImprovementLoopStage =

    "OBSERVE" |
    "ANALYZE" |
    "PLAN" |
    "EXECUTE" |
    "LEARN";



export interface ImprovementLoopContract {


    loopId:

        string;



    stage:

        ImprovementLoopStage;



    objective:

        string;



    source:

        string;



    startedAt:

        number;



    completedAt?:

        number;
}