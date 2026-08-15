import type {
OperationalEvidenceSource
}
from "./OperationalEvidenceSource";


export interface OperationalDecisionEvidence {


id:string;


agentId:string;


decision:string;


sources:
OperationalEvidenceSource[];


confidence:number;


createdAt:string;


}

