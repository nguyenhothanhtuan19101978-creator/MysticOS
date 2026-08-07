import type {

    ExperiencePatternContract

} from "../pattern/ExperiencePatternContract";


import type {

    DecisionMemoryContract

} from "./DecisionMemoryContract";



export class DecisionMemoryAdapter {



    private readonly decisions:

        DecisionMemoryContract[] = [];



    adapt(

        pattern:

            ExperiencePatternContract

    ): DecisionMemoryContract {



        const decision:

            DecisionMemoryContract = {


            decisionId:

                crypto.randomUUID(),



            context:

                pattern.signature,



            recommendation:

                this.createRecommendation(

                    pattern

                ),



            confidence:

                this.calculateConfidence(

                    pattern

                ),



            sourcePatternId:

                pattern.patternId,



            createdAt:

                Date.now()

        };



        this.decisions.push(

            decision

        );



        return decision;

    }



    private createRecommendation(

        pattern:

            ExperiencePatternContract

    ): string {



        return (

            `Optimize future action based on pattern: ${pattern.signature}`

        );

    }



    private calculateConfidence(

        pattern:

            ExperiencePatternContract

    ): number {



        const value =

            Math.min(

                pattern.occurrences / 10,

                1

            );



        return Number(

            value.toFixed(2)

        );

    }



    getDecisions():

        DecisionMemoryContract[] {



        return [

            ...this.decisions

        ];

    }

}