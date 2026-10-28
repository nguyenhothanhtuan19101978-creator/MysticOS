import type {
    MysticTempleVisualRealityState
} from "../MysticTempleVisualRealityContract";


export interface MysticTempleRealityLearningSignal {

    realityId:
    string;

    evolution:
    number;

    recommendedActivity:
    number;

    generatedAt:
    number;

}



export class MysticTempleRealityLearningFeedback {


    evaluate(
        state: MysticTempleVisualRealityState
    ): MysticTempleRealityLearningSignal {


        const evolution =
            Math.min(
                1,
                state.activityLevel * 0.6 +
                state.atmosphere * 0.4
            );


        return {

            realityId:
            state.realityId,


            evolution,


            recommendedActivity:
            Math.min(
                1,
                evolution + 0.1
            ),


            generatedAt:
            Date.now()

        };

    }

}