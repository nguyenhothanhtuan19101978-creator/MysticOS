import type {
    RegressionResult
} from "../../src/core/contracts";


import type {
    ArchitectureDecision
} from "../../src/core/governance-intelligence/decision-memory";


import {
    intelligentRegressionGuard
} from "../../src/core/governance-intelligence/decision-memory";



export class ArchitectureDecisionGateway {


    evaluate(
        regression: RegressionResult,
        decisions: ArchitectureDecision[],
        target:string

    ){

        return intelligentRegressionGuard.evaluate(
            regression,
            decisions,
            target
        );

    }


}



export const architectureDecisionGateway =
    new ArchitectureDecisionGateway();

