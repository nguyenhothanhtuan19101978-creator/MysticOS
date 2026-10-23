import type {
    ArchitectureDecision
} from "../ArchitectureDecision";


export interface DecisionMemorySnapshot {


    timestamp:
        number;


    totalDecisions:
        number;


    approvedDecisions:
        number;


    deprecatedDecisions:
        number;


    rejectedDecisions:
        number;


    decisions:
        ArchitectureDecision[];


}
