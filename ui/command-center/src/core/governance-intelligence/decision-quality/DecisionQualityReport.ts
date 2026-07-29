import type {
    DecisionQualityScore
}
from "./DecisionQualityScore";




export interface DecisionQualityReport {


    generatedAt:number;


    total:number;


    averageScore:number;


    decisions:
        DecisionQualityScore[];


}

