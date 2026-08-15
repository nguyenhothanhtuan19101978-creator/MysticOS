export interface OperationalLearningSignal {


sourceEvidenceId:string;


agentId:string;


signalType:
| "SUCCESS"
| "FAILURE"
| "IMPROVEMENT";


description:string;


createdAt:string;


}

