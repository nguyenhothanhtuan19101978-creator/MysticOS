import {
    AwarenessPriorityLearning
}
from "./AwarenessPriorityLearning";


interface PriorityHistoryEntry {

    domain?: string;

    frequency?: number;

}


export class AwarenessPriorityLearningEngine {


    learn(
        history: PriorityHistoryEntry[]
    ): AwarenessPriorityLearning {


        const priority:
            Record<string, string> =
            {};


        history.forEach(
            item =>
            {


                const domain =
                    item.domain;


                if (!domain) {
                    return;
                }


                const frequency =
                    item.frequency
                    ??
                    0;


                priority[domain] =
                    frequency >= 3
                        ?
                        "HIGH"
                        :
                        "NORMAL";


            }

        );


        const result:
            AwarenessPriorityLearning = {


            source:
                "MYSTIC_EYE",


            type:
                "AWARENESS_PRIORITY_LEARNING",


            priority,


            authority:
                "PERCEPTION_ONLY"


        };


        return result;


    }


}