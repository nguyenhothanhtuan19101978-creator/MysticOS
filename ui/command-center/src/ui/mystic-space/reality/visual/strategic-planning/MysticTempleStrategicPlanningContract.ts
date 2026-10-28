export type MysticStrategicPriority =
    | "STABILITY"
    | "GROWTH"
    | "EVOLUTION"
    | "RECOVERY";


export interface MysticRealityStrategicContext {


    realityId:
    string;


    currentState:
    string;


    civilizationKnowledge:
    number;


    adaptationCapacity:
    number;


    governanceApproval:
    number;

}



export interface MysticRealityStrategicPlan {


    realityId:
    string;


    priority:
    MysticStrategicPriority;


    objective:
    string;


    confidence:
    number;


    estimatedImpact:
    number;


    timestamp:
    number;

}