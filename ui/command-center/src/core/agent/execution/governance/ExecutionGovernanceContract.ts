import type {
    ExecutionTaskContract
} from "../contract/ExecutionTaskContract";


import type {
    ExecutionEvidenceContract
} from "../contract/ExecutionEvidenceContract";



export interface ExecutionGovernanceContract {


    validateExecution(

        task: ExecutionTaskContract,

        evidence: ExecutionEvidenceContract

    ): ExecutionGovernanceResult;



    getGovernanceState():

        "READY" |
        "APPROVED" |
        "REJECTED";
}



export interface ExecutionGovernanceResult {


    approved: boolean;


    confidence: number;


    reason: string;


    timestamp: number;
}