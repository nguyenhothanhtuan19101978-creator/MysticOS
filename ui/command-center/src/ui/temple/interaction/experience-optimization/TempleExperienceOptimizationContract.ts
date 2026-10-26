export type TempleExperienceQuality =

    | "LOW"
    | "NORMAL"
    | "GOOD"
    | "OPTIMAL";



export interface TempleExperienceOptimization {


    surfaceId:string;


    quality:
    TempleExperienceQuality;


    score:number;


    recommendation:string;


}
