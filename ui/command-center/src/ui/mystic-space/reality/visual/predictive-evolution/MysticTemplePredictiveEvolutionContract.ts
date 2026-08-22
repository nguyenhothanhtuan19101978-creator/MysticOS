export type MysticEvolutionDirection =
    | "ASCENDING"
    | "TRANSFORMING"
    | "STABLE"
    | "DECLINING";


export interface MysticEvolutionPredictionInput {


    realityId:
    string;


    memoryGrowthRate:
    number;


    learningEfficiency:
    number;


    adaptationVelocity:
    number;


    governanceQuality:
    number;


}



export interface MysticEvolutionForecast {


    realityId:
    string;


    direction:
    MysticEvolutionDirection;


    probability:
    number;


    civilizationPotential:
    number;


    explanation:
    string;


    timestamp:
    number;

}