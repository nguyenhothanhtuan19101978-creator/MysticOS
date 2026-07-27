/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Governor
 *
 * High level governance controller.
 *
 * MCK-019.C.6.6.3
 */



import {
    GovernanceEngine
} from "./GovernanceEngine";


import type {
    GovernanceMetrics
} from "./GovernanceEngine";


import type {
    GovernanceDecision
} from "./GovernanceDecision";








export class ArchitectureGovernor {



    private engine:
    GovernanceEngine;







    constructor(){


        this.engine =
            new GovernanceEngine();


    }







    review(
        metrics:GovernanceMetrics
    ):
    GovernanceDecision {


        return this.engine.evaluate(
            metrics
        );


    }




}