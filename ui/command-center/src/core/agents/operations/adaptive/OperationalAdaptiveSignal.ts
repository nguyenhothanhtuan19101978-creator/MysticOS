export interface OperationalAdaptiveSignal {


agentId:string;


sourceLearningId:string;


adaptationType:
| "CONFIDENCE_UPDATE"
| "PATTERN_UPDATE"
| "REASONING_UPDATE";


description:string;


createdAt:string;


}

