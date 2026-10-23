export interface RealityReasoningInsight {


civilizationId:string;


reasoningScore:number;


recommendation:
| "observe"
| "adjust"
| "advance";


confidence:number;


timestamp:number;


}
