/**
 * MysticOS Architecture Intelligence
 *
 * Self Healing Advisor
 *
 * High level architecture improvement advisor.
 *
 * MCK-019.C.6.6.4
 */



import {
    RecommendationEngine
} from "./RecommendationEngine";


import type {
    GovernanceDecision
} from "./GovernanceDecision";


import type {
    ArchitectureRepairPlan
} from "./ArchitectureRepairPlan";








export class SelfHealingAdvisor {







    advise(
        decision:GovernanceDecision
    ):
    ArchitectureRepairPlan[] {


        return RecommendationEngine.generate(
            decision
        );


    }







}