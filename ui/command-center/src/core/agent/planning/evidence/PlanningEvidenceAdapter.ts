import type { PlanningStrategyContract } from "../contract/PlanningStrategyContract";
import type { PlanningEvidenceContract } from "../contract/PlanningEvidenceContract";

import type { PlanningEvidenceAdapterContract }
    from "./PlanningEvidenceAdapterContract";


export class PlanningEvidenceAdapter
    implements PlanningEvidenceAdapterContract {


    private readonly history:
        PlanningEvidenceContract[] = [];



    capturePlanningEvidence(
        strategy: PlanningStrategyContract
    ): PlanningEvidenceContract {


        const evidence: PlanningEvidenceContract = {

            planningId:
                `planning-${Date.now()}`,

            goalId:
                "generated-goal",

            strategyId:
                strategy.id,

            confidence:
                strategy.confidence,


            reasoningTrace: [

                "Planning strategy received",

                "Evidence captured",

                "Planning confidence recorded"

            ],


            timestamp:
                Date.now()
        };


        this.history.push(evidence);


        return evidence;
    }



    getEvidenceHistory():
        PlanningEvidenceContract[] {

        return [
            ...this.history
        ];
    }
}