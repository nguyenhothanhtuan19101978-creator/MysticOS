import type { FounderStrategicIntentRecord }
from "./FounderStrategicIntentMemory";

import {
    FounderStrategicIntentMemory
}
from "./FounderStrategicIntentMemory";



export interface IntentRecallResult {

    matches:
        FounderStrategicIntentRecord[];

    timestamp:
        number;
}



export class FounderIntentRecallEngine {



    private memory:
        FounderStrategicIntentMemory;



    constructor(
        memory:
            FounderStrategicIntentMemory
    ) {

        this.memory =
            memory;
    }



    recallByCategory(

        category:
            FounderStrategicIntentRecord["category"]

    ):
        IntentRecallResult {


        return {

            matches:
                this.memory.findByCategory(
                    category
                ),

            timestamp:
                Date.now()
        };
    }
}
