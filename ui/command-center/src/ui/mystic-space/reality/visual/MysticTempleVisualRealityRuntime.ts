import type {
    MysticTempleVisualRealityContract,
    MysticTempleVisualRealityState
} from "./MysticTempleVisualRealityContract";


import {
    MysticTempleRealityLearningFeedback
} from "./learning/MysticTempleRealityLearningFeedback";

import {
    MysticTempleRealityAdaptationRuntime
} from "./adaptation/MysticTempleRealityAdaptationRuntime";

export class MysticTempleVisualRealityRuntime
implements MysticTempleVisualRealityContract {


    private learning =
        new MysticTempleRealityLearningFeedback();
    
private adaptation =
    new MysticTempleRealityAdaptationRuntime();

    private state:
    MysticTempleVisualRealityState = {

        realityId:
        "mystic-temple",

        presence:
        "living",

        atmosphere:
        1,

        illumination:
        1,

        activityLevel:
        0.5,

        timestamp:
        Date.now()

    };



    getVisualState(){

    const adaptation =
        this.adaptation.evaluate(this.state);


    return {

        ...this.state,

        adaptationLevel:
        adaptation.adaptationLevel

    };

}



    updateActivity(
        level:number
    ){

        const next = {

            ...this.state,

            activityLevel:
            level,

            timestamp:
            Date.now()

        };


        const learning =
            this.learning.evaluate(next);



        this.state = {

            ...next,

            activityLevel:
            learning.recommendedActivity

        };

    }

}