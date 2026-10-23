import type { PlanningStrategyContract } from "../contract/PlanningStrategyContract";
import type { PlanningEvidenceContract } from "../contract/PlanningEvidenceContract";


export interface PlanningEvidenceAdapterContract {

    capturePlanningEvidence(
        strategy: PlanningStrategyContract
    ): PlanningEvidenceContract;


    getEvidenceHistory():
        PlanningEvidenceContract[];
}