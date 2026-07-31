// src/core/runtime/RuntimeAdaptiveLearning.ts


/**
 * Runtime Adaptive Learning
 *
 * MCK-002.5.2
 *
 * Analyzes runtime experiences
 * and adapts future behavior.
 */



export type LearningPatternType =

    | "SUCCESS"

    | "FAILURE"

    | "OPTIMIZATION"

    | "RECOVERY"

    | "UNKNOWN";







export type AdaptationStatus =

    | "DETECTED"

    | "ANALYZING"

    | "APPLIED"

    | "IGNORED";







export interface LearningExperience {


    id:string;


    runtimeId:string;


    pattern:
        LearningPatternType;


    action:string;


    result:boolean;


    impact:number;


    timestamp:number;


}







export interface AdaptiveBehavior {


    id:string;


    pattern:
        LearningPatternType;


    strategy:string;


    confidence:number;


    status:
        AdaptationStatus;


    createdAt:number;


}







export class RuntimeAdaptiveLearning {



    private experiences:
        LearningExperience[] =
        [];



    private behaviors:
        AdaptiveBehavior[] =
        [];







    /**
     * Learn from experience
     */
    learn(

        runtimeId:string,

        action:string,

        result:boolean,

        impact:number

    ):
    LearningExperience {



        const experience:
        LearningExperience = {


            id:
                crypto.randomUUID(),


            runtimeId,


            action,


            result,


            impact,


            pattern:

                result

                ?

                "SUCCESS"

                :

                "FAILURE",


            timestamp:
                Date.now()


        };



        this.experiences.push(
            experience
        );



        this.analyzePattern(
            experience
        );



        return experience;

    }







    /**
     * Analyze learning pattern
     */
    private analyzePattern(

        experience:
        LearningExperience

    ):void {



        const behavior:
        AdaptiveBehavior = {


            id:
                crypto.randomUUID(),


            pattern:
                experience.pattern,


            strategy:

                experience.result

                ?

                "Maintain successful behavior"

                :

                "Avoid failed behavior",



            confidence:

                Math.min(

                    100,

                    Math.abs(
                        experience.impact
                    )

                ),



            status:
                "DETECTED",



            createdAt:
                Date.now()


        };



        this.behaviors.push(
            behavior
        );


    }







    /**
     * Apply adaptation
     */
    apply(

        behaviorId:string

    ):
    AdaptiveBehavior | undefined {



        const behavior =
            this.findBehavior(
                behaviorId
            );



        if(!behavior){

            return undefined;

        }



        behavior.status =
            "APPLIED";



        return behavior;

    }







    /**
     * Find behavior
     */
    findBehavior(

        id:string

    ):
    AdaptiveBehavior | undefined {



        return this.behaviors.find(

            item =>
            item.id === id

        );

    }







    /**
     * Experience history
     */
    experiencesAll():

    LearningExperience[] {


        return [

            ...this.experiences

        ];

    }







    /**
     * Behavior history
     */
    behaviorsAll():

    AdaptiveBehavior[] {


        return [

            ...this.behaviors

        ];

    }







    /**
     * Metrics
     */
    status(){


        return {


            experiences:
                this.experiences.length,


            behaviors:
                this.behaviors.length,


            applied:

                this.behaviors.filter(

                    item =>
                    item.status
                    ===
                    "APPLIED"

                ).length


        };


    }


}







export const runtimeAdaptiveLearning =
    new RuntimeAdaptiveLearning();
