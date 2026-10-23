import type {
    ExecutionEvidenceContract
} from "../contract/ExecutionEvidenceContract";


export interface ExecutionEvidenceAdapterContract {


    captureExecutionEvidence(
        evidence: ExecutionEvidenceContract
    ): ExecutionEvidenceContract;



    getEvidenceHistory():

        ExecutionEvidenceContract[];
}