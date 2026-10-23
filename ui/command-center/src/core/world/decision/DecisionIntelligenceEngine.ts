import type {
    WorldDecisionContract,
    DecisionPriority
} from "./WorldDecisionContract";


import type {
    DecisionContext
} from "./DecisionContextBuilder";



export class DecisionIntelligenceEngine {



    generate(

        context:
            DecisionContext

    ):
        WorldDecisionContract {



        const priority =
            this.determinePriority(

                context

            );



        const decisionType =
            this.determineDecisionType(

                context

            );



        return {


            decisionId:
                `DECISION-${Date.now()}`,



            world:
                context.world,



            decisionType,



            priority,



            status:
                "PROPOSED",



            contextId:
                context.contextId,



            reasoning:
                this.buildReasoning(

                    context

                ),



            confidence:
                context.confidence,



            createdAt:
                Date.now()

        };

    }





    private determineDecisionType(

        context:
            DecisionContext

    ):
        string {



        if (

            context.patternDetected

        ) {


            return "SYSTEM_REVIEW_REQUIRED";

        }



        return "OBSERVATION_REVIEW";

    }





    private determinePriority(

        context:
            DecisionContext

    ):
        DecisionPriority {



        if (

            context.confidence >= 0.85

        ) {


            return "HIGH";

        }



        if (

            context.confidence >= 0.6

        ) {


            return "MEDIUM";

        }



        return "LOW";

    }





    private buildReasoning(

        context:
            DecisionContext

    ):
        string {



        if (

            context.patternDetected

        ) {


            return (

                "Cross world pattern detected. " +

                "Decision review required."

            );

        }



        return (

            "Observation requires evaluation."

        );

    }


}