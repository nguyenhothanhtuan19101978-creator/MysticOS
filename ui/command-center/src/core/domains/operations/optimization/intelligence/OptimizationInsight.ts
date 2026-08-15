import type { OptimizationScore }
from "./OptimizationScore";


export interface OptimizationInsight {


id:string;


scenarioId:string;


summary:string;


recommendation:string;


score:OptimizationScore;


}
