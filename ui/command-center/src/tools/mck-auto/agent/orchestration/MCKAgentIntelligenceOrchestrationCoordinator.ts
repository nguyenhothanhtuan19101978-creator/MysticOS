import {

    MCKAgentIntelligenceOrchestrator

} from "../intelligence/MCKAgentIntelligenceOrchestrator";


import {

    MCKAgentDecisionIntelligenceEngine

} from "../decision/MCKAgentDecisionIntelligenceEngine";


import {

    MCKAgentRecommendationPlanningEngine

} from "../planning/MCKAgentRecommendationPlanningEngine";


import {

    MCKAgentGovernanceIntelligenceEngine

} from "../governance/MCKAgentGovernanceIntelligenceEngine";


import type {

    MCKAgentOrchestrationRequest,

    MCKAgentOrchestrationResult

} from "./MCKAgentIntelligenceOrchestrationContract";



export class MCKAgentIntelligenceOrchestrationCoordinator {



    private readonly intelligence:

        MCKAgentIntelligenceOrchestrator;



    private readonly decision:

        MCKAgentDecisionIntelligenceEngine;



    private readonly planning:

        MCKAgentRecommendationPlanningEngine;



    private readonly governance:

        MCKAgentGovernanceIntelligenceEngine;





    constructor(){


        this.intelligence =

            new MCKAgentIntelligenceOrchestrator();



        this.decision =

            new MCKAgentDecisionIntelligenceEngine();



        this.planning =

            new MCKAgentRecommendationPlanningEngine();



        this.governance =

            new MCKAgentGovernanceIntelligenceEngine();

    }





    orchestrate(

        request:

            MCKAgentOrchestrationRequest

    ):

        MCKAgentOrchestrationResult {



        const insight =

            this.intelligence.analyze({

                sessionId:

                    request.sessionId,


                mckId:

                    request.mckId,


                runtimeState:

                    request.runtimeState,


                evidenceCount:

                    request.evidenceCount

            });





        const decision =

            this.decision.decide(

                insight

            );





        const plan =

            this.planning.createPlan(

                decision

            );





        const governance =

            this.governance.evaluate({

                planId:

                    plan.planId,


                mckId:

                    plan.mckId,


                objective:

                    plan.objective,


                confidence:

                    plan.confidence,


                timestamp:

                    Date.now()

            });





        return {


            insight:

                insight.description,


            decision:

                decision.action,


            plan:

                plan.planId,


            governance:

                governance.decision,


            approved:

                governance.decision ===

                "APPROVED",


            timestamp:

                Date.now()

        };

    }

}