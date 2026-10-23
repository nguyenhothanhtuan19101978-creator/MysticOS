/**
 * MCK-ARCHITECT-AUTO-002-A
 *
 * Architect Brain Decision Engine
 */


import type {

  ArchitectRecommendationContract,

} from "../memory/ArchitectRecommendationContract";



import {

  createArchitectBrainDecision,

} from "./ArchitectBrainDecisionContract";



import type {

  ArchitectBrainDecisionContract,

} from "./ArchitectBrainDecisionContract";





export class ArchitectBrainDecisionEngine {


  evaluate(

    recommendation:
      ArchitectRecommendationContract,

  ):
    ArchitectBrainDecisionContract {



    const priority =
      recommendation.automationCandidate
        ? "HIGH"
        : "MEDIUM";



    const action =
      recommendation.automationCandidate
        ? "AUTOMATE"
        : "PLAN";



    return createArchitectBrainDecision(

      recommendation.id,

      priority,

      action,

      recommendation.automationCandidate
        ? "Automation candidate detected"
        : "Architecture improvement requires planning",

    );


  }


}