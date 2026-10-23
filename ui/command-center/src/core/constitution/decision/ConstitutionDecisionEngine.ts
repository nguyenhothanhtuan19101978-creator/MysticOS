import type { ConstitutionDecisionContext } from "./ConstitutionDecisionContext";
import type { ConstitutionDecisionResult } from "./ConstitutionDecisionResult";


export interface ConstitutionDecisionEngine {

    evaluate(
        context: ConstitutionDecisionContext
    ): ConstitutionDecisionResult;

}